// Part of /api/chat: some of its actions. Returns NEXT when the action belongs to a later file.
const crypto = require('crypto');
const { sendCodeEmail } = require('./_mail');
const rt = require('./_realtime');
const { MAX_BODY, SECRET, db } = require('./_database');
const { displayNames, findUser, parseExtra, phoneOk } = require('./_profiles');
const { bizAutoReply, blockState, dmMuteTable, groupCanSend, isMember, notify, notifyGroup, relation, rulePass, ticksHidden, watchAllowed } = require('./_message_notifications');
const { isPremium, parsePv } = require('./_push_and_premium');
const { CHPOST, CP, chanAnn, chanAuth, chanCanPost, chanCanRead, chanPinInfo, chanPolls, chanPublish, chanReactSet, chanReacts, chanRow, chanViews, cidOf, cpFlags, discCounts, discLinked, discReacts, fwdVerify, gid, isChanId, isGroup, sha } = require('./_channel_helpers');
const NEXT = require('./_route_skip');

module.exports = async (req, res, b, me) => {
    if (b.action === 'list') {
      /* the app is open, so everything waiting for me counts as delivered (two grey ticks for the sender) */
      let waiting = [];
      if (rt.on()) { const [ws] = await db().query('SELECT DISTINCT sender FROM messages WHERE receiver = ? AND delivered_at IS NULL', [me]).catch(() => [[]]); waiting = ws.map((x) => x.sender); }
      await db().query('UPDATE messages SET delivered_at = NOW() WHERE receiver = ? AND delivered_at IS NULL', [me]).catch(() => {});
      if (waiting.length) await rt.signal(waiting, 'tick', { from: me });
      const [last] = await db().query(
        `SELECT id, sender, receiver, body, created_at, delivered_at, read_at FROM messages
         WHERE id IN (SELECT MAX(id) FROM messages WHERE sender = ? OR receiver = ?
                      GROUP BY IF(sender = ?, receiver, sender))
           AND id > COALESCE((SELECT d.upto_id FROM chat_deleted d WHERE d.owner = ? AND d.peer = IF(messages.sender = ?, messages.receiver, messages.sender)), 0)
         ORDER BY id DESC LIMIT 100`, [me, me, me, me, me]);
      const others = last.map((m) => (m.sender === me ? m.receiver : m.sender));
      let names = {}, unames = {};
      if (others.length) {
        names = await displayNames(others);
        const [un] = await db().query('SELECT phone, username, extra FROM profiles WHERE phone IN (?) AND username IS NOT NULL', [others]).catch(() => [[]]);
        un.forEach((x) => { if (parseExtra(x.extra).acct !== 'business') unames[x.phone] = x.username; });
      }
      const hideT = {}; for (const o of others) { if (!(o in hideT)) hideT[o] = await ticksHidden(o); }
      const hidMap = {}; if (others.length) { const [hp] = await db().query('SELECT phone, privacy FROM profiles WHERE phone IN (?)', [others]).catch(() => [[]]); hp.forEach((x) => { if (parsePv(x.privacy).hidePhone) hidMap[x.phone] = true; }); }
      const chats = last.map((m, i) => ({
        hid: !!hidMap[others[i]], phone: others[i], name: names[others[i]] || '', username: unames[others[i]] || '', last: m.body,
        mine: m.sender === me, at: m.created_at,
        st: m.sender === me ? (m.read_at && !hideT[others[i]] ? 3 : m.delivered_at ? 2 : 1) : 0 }));
      const [gsAll] = await db().query(
        `SELECT g.id, g.name, g.created_at, g.photo_url, g.username,
           (SELECT id FROM group_messages WHERE group_id = g.id ORDER BY id DESC LIMIT 1) AS mid,
           (SELECT body FROM group_messages WHERE group_id = g.id ORDER BY id DESC LIMIT 1) AS body,
           (SELECT sender FROM group_messages WHERE group_id = g.id ORDER BY id DESC LIMIT 1) AS sender,
           (SELECT created_at FROM group_messages WHERE group_id = g.id ORDER BY id DESC LIMIT 1) AS mat
         FROM chat_groups g JOIN group_members m ON m.group_id = g.id WHERE m.phone = ?`, [me]);
      /* groups this person deleted stay hidden until a newer message arrives */
      const [dgs] = await db().query("SELECT peer, upto_id FROM chat_deleted WHERE owner = ? AND peer LIKE 'g:%'", [me]).catch(() => [[]]);
      const gcut = {}; dgs.forEach((x) => { gcut[x.peer] = Number(x.upto_id) || 0; });
      const gs = gsAll.filter((g) => !(('g:' + g.id) in gcut) || (Number(g.mid) || 0) > gcut['g:' + g.id]);
      let gnames = {};
      const senders = gs.map((g) => g.sender).filter(Boolean);
      if (senders.length) {
        gnames = await displayNames(senders);
      }
      gs.forEach((g) => chats.push({
        phone: 'g:' + g.id, name: g.name, group: true, photo_url: g.photo_url || '', username: g.username || '', last: g.body || '', mine: g.sender === me,
        from: g.sender ? (gnames[g.sender] || g.sender) : '', at: g.mat || g.created_at }));
      try {
        const [cs] = await db().query(
          `SELECT c.id, c.name, c.photo_url, c.owner, c.is_private, c.created_at,
             (SELECT CASE WHEN LEFT(body, 2) = '__' THEN body ELSE LEFT(body, 400) END FROM channel_posts WHERE channel_id = c.id ORDER BY id DESC LIMIT 1) AS body,
             (SELECT created_at FROM channel_posts WHERE channel_id = c.id ORDER BY id DESC LIMIT 1) AS pat
           FROM channels c JOIN channel_subs s ON s.channel_id = c.id WHERE s.phone = ?`, [me]);
        const [ad] = await db().query('SELECT channel_id, perms FROM channel_admins WHERE phone = ?', [me]).catch(() => [[]]);
        const adSet = new Set(ad.map((x) => Number(x.channel_id))), adPerm = new Map(ad.map((x) => [Number(x.channel_id), Number(x.perms)]));
        cs.forEach((c) => chats.push({ phone: 'c:' + c.id, name: c.name, group: true, channel: true, photo_url: c.photo_url || '', owner: c.owner, priv: !!c.is_private, last: c.body || '', mine: c.owner === me || adSet.has(Number(c.id)), canPost: c.owner === me || ((adPerm.get(Number(c.id)) || 0) & CP.post) !== 0, at: c.pat || c.created_at }));
      } catch (e) { console.error(e); }
      chats.sort((a, b) => new Date(b.at) - new Date(a.at));
      return res.json({ chats });
    }
    if (b.action === 'start') {
      if (!phoneOk(b.phone)) return res.status(400).json({ error: 'Enter a valid phone number.' });
      if (b.phone === me) return res.status(400).json({ error: "That's your own number." });
      const u = await findUser(b.phone);
      if (!u) return res.status(404).json({ error: "That number isn't on Zanply yet." });
      try { const [pr] = await db().query('SELECT username, extra FROM profiles WHERE phone = ?', [b.phone]); if (pr && pr[0] && pr[0].username && parseExtra(pr[0].extra).acct !== 'business') u.username = pr[0].username; } catch (e) {}
      return res.json({ user: u });
    }
    if (b.action === 'history') {
      /* messages from before this person deleted the chat are never sent again */
      let after = Number(b.after) || 0;
      { const [fl] = await db().query('SELECT upto_id FROM chat_deleted WHERE owner = ? AND peer = ?', [me, String(b.with || '')]).catch(() => [[]]); if (fl[0]) after = Math.max(after, Number(fl[0].upto_id) || 0); }
      if (isGroup(b.with)) {
        if (!(await isMember(gid(b.with), me))) return res.status(403).json({ error: 'You are not in this group.' });
        const [gr] = await db().query(
          `SELECT gm.id, gm.sender, gm.body, gm.created_at, gm.tp, gm.rp, gm.root_post FROM group_messages gm
           WHERE gm.group_id = ? AND gm.id > ? ORDER BY gm.id ASC LIMIT 200`, [gid(b.with), after]);
        const gdn = await displayNames([...new Set(gr.map((m) => m.sender))]);
        /* comments of a linked channel post: who/what they answer, so the group shows "reply to ..." and can jump to the discussion */
        const rpIds = Array.from(new Set(gr.map((m) => Number(m.rp)).filter((n) => n > 0))); const rpInfo = {};
        if (rpIds.length) { const [rr] = await db().query('SELECT id, sender, body FROM group_messages WHERE id IN (?)', [rpIds]).catch(() => [[]]); const rn = await displayNames(rr.map((x) => x.sender)).catch(() => ({})); rr.forEach((x) => { rpInfo[Number(x.id)] = { from: /^c:/.test(x.sender) ? '' : (rn[x.sender] || x.sender), t: String(x.body).indexOf(CHPOST) === 0 ? '' : String(x.body).slice(0, 120) }; }); }
        const [lkc] = gr.some((m) => m.tp) ? await db().query('SELECT id FROM channels WHERE linked_group = ? LIMIT 1', [gid(b.with)]).catch(() => [[]]) : [[]];
        /* what each comment hangs on: the channel name and the post's text, read from the post's reference row, so every comment can show a quote of its post */
        const pqMap = {}; const pqIds = Array.from(new Set(gr.filter((m) => m.tp && !m.root_post).map((m) => Number(m.tp))));
        if (pqIds.length) { const [pqr] = await db().query('SELECT root_post, body FROM group_messages WHERE group_id = ? AND root_post IN (?)', [gid(b.with), pqIds]).catch(() => [[]]); pqr.forEach((x) => { try { const j = JSON.parse(String(x.body).slice(CHPOST.length)); pqMap[Number(x.root_post)] = { n: j.n || '', t: j.t || '', k: j.k || '' }; } catch (e) {} }); }
        const tpIds = gr.filter((m) => m.tp).map((m) => Number(m.id)), rxm = tpIds.length ? await discReacts(tpIds, me) : {};
        return res.json({ messages: gr.map((m) => {
          const o = { id: m.id, mine: m.sender === me, body: m.body, at: m.created_at, from: /^c:/.test(m.sender) ? '' : (gdn[m.sender] || m.sender) };
          if (m.tp) { o.tp = Number(m.tp); o.rx = rxm[Number(m.id)] || { c: {}, m: '' }; if (lkc[0]) o.ch = 'c:' + lkc[0].id; if (m.root_post) o.root = 1; else if (pqMap[Number(m.tp)]) o.pq = pqMap[Number(m.tp)]; if (m.rp) { o.rp = Number(m.rp); o.rpi = rpInfo[Number(m.rp)] || null; } }
          return o; }) });
      }
      if (isChanId(b.with)) {
        const cid = cidOf(b.with), ch = await chanRow(cid);
        if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
        if (!(await chanCanRead(cid, me))) return res.status(403).json({ error: 'This is a private channel.' });
        /* paged feed: newest page first, older pages with `before`, and only what is new since `after` while the chat is open.
           More than 200 new posts since `after` would leave a gap, so the client is told to reset to the newest page. */
        const bef = Number(b.before) || 0, lim = Math.min(Math.max(parseInt(b.limit, 10) || 30, 1), 50);
        let pr, hasMore, reset = false;
        const newestPage = async (beforeId) => {
          const [rows] = await db().query('SELECT id, body, created_at FROM channel_posts WHERE channel_id = ? AND id > ?' + (beforeId ? ' AND id < ?' : '') + ' ORDER BY id DESC LIMIT ?', beforeId ? [cid, after, beforeId, lim + 1] : [cid, after, lim + 1]);
          return [rows.slice(0, lim).reverse(), rows.length > lim];
        };
        if (bef) { [pr, hasMore] = await newestPage(bef); }
        else if (!Number(b.after)) { [pr, hasMore] = await newestPage(0); }
        else {
          const [rows] = await db().query('SELECT id, body, created_at FROM channel_posts WHERE channel_id = ? AND id > ? ORDER BY id ASC LIMIT 201', [cid, after]);
          if (rows.length > 200) { [pr, hasMore] = await newestPage(0); reset = true; } else pr = rows;
        }
        const track = (Array.isArray(b.track) ? b.track : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 60);
        const ids = Array.from(new Set(pr.map((m) => Number(m.id)).concat(track)));
        const rx = await chanReacts(ids, me);
        /* every post of this channel that is on this person's screen counts as seen (checked against this channel only) */
        let seen = [], upd = {}, others = [], dn = {};
        if (ids.length) { const [own] = await db().query('SELECT id, body, edited, author, no_disc FROM channel_posts WHERE channel_id = ? AND id IN (?)', [cid, ids]).catch(() => [[]]); seen = own.map((x) => Number(x.id)); own.forEach((x) => { dn[Number(x.id)] = Number(x.no_disc) ? 1 : 0; }); own.forEach((x) => { upd[Number(x.id)] = { body: x.body, edited: !!x.edited }; if (x.author && x.author !== me) others.push(Number(x.id)); }); }
        const gone = track.filter((id) => seen.indexOf(id) < 0);
        const au = await chanAuth(ch, me), canP = au.role !== '';
        const vw = await chanViews(ids, me, ch.owner, []);
        const pv = await chanPolls(ids, me);
        const lock = (perm) => (au.role === '' || au.role === 'owner') ? [] : (!(au.perms & perm) ? ids.slice() : ((au.perms & CP.moderate) ? [] : others)); /* posts this person may not edit / delete */
        const noedit = lock(CP.edit), nodel = lock(CP.delete);
        const lgH = await discLinked(ch), dc = lgH ? await discCounts(lgH.id, ids) : {};
        const lkH = lgH ? { id: 'g:' + lgH.id, name: lgH.name, photo_url: lgH.photo_url || '', member: await isMember(lgH.id, me) } : null;
        return res.json({ rx, vw, pv, upd, noedit, nodel, can: cpFlags(au.perms), role: au.role, reactsOff: !!ch.reacts_off, reactSet: chanReactSet(ch), gone, dn, pin: Number(ch.pinned_post) || 0, pinInfo: await chanPinInfo(ch), ann: chanAnn(ch), hasMore, reset, older: !!bef, dl: lgH ? 1 : 0, lk: lkH, dc, messages: pr.map((m) => ({ id: Number(m.id), mine: canP, body: m.body, at: m.created_at, from: '', views: vw[Number(m.id)] || 0, edited: !!(upd[Number(m.id)] && upd[Number(m.id)].edited) })) });
      }
      if (!phoneOk(b.with)) return res.status(400).json({ error: 'Bad request.' });
      /* the chat is open on my screen, so what they sent me is read (blue ticks for them) */
      const seen = b.seen !== false && b.seen !== 0; /* the app says false while the chat is in the background or covered */
      const upd = await db().query(seen
        ? 'UPDATE messages SET delivered_at = COALESCE(delivered_at, NOW()), read_at = NOW() WHERE receiver = ? AND sender = ? AND read_at IS NULL'
        : 'UPDATE messages SET delivered_at = NOW() WHERE receiver = ? AND sender = ? AND delivered_at IS NULL',
        [me, b.with]).catch(() => null);
      if (upd && upd[0] && upd[0].affectedRows && (!seen || !(await ticksHidden(me)))) await rt.signal([b.with], 'tick', { from: me });
      /* newest page first on a new device, or the page before a given message; always returned oldest first */
      const before = Number(b.before) || 0, newest = before > 0 || (!!b.latest && !Number(b.after));
      const [rows] = await db().query(
        `SELECT id, sender, body, created_at, delivered_at, read_at FROM messages
         WHERE id > ? AND id < ? AND ((sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?))
         ORDER BY id ${newest ? 'DESC' : 'ASC'} LIMIT 200`, [after, before || Number.MAX_SAFE_INTEGER, me, b.with, b.with, me]);
      if (newest) rows.reverse();
      /* edits, deletions and reactions of the messages on this screen (the ones already loaded, plus the new ones) */
      const have = (Array.isArray(b.have) ? b.have : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(-200);
      const seenIds = Array.from(new Set(have.concat(rows.map((m) => Number(m.id)))));
      const changes = {};
      if (seenIds.length) try {
        const pair = [me, b.with, b.with, me];
        const of = (id) => changes[id] || (changes[id] = { rx: {} });
        const [ch] = await db().query('SELECT id, body, edited_at, deleted_at FROM messages WHERE id IN (?) AND ((sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)) AND (edited_at IS NOT NULL OR deleted_at IS NOT NULL)', [seenIds, ...pair]);
        ch.forEach((m) => { const c = of(Number(m.id)); if (m.deleted_at) c.d = 1; else { c.e = 1; c.body = m.body; } });
        const [rx] = await db().query('SELECT r.msg_id, r.phone, r.emoji FROM msg_reacts r JOIN messages m ON m.id = r.msg_id WHERE r.msg_id IN (?) AND ((m.sender = ? AND m.receiver = ?) OR (m.sender = ? AND m.receiver = ?))', [seenIds, ...pair]);
        rx.forEach((r) => { of(Number(r.msg_id)).rx[r.phone === me ? 'me' : 'them'] = r.emoji; });
      } catch (e) { console.error('message changes:', e && e.message); } /* new messages must still arrive */
      const hideTk = await ticksHidden(b.with);
      const stOf = (m) => (m.read_at && !hideTk ? 3 : m.delivered_at ? 2 : 1);
      /* new tick state for my earlier messages the app is still tracking */
      let ticks = {};
      const track = (Array.isArray(b.track) ? b.track : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);
      if (track.length) {
        const [ts] = await db().query('SELECT id, delivered_at, read_at FROM messages WHERE id IN (?) AND sender = ? AND receiver = ?', [track, me, b.with]);
        ts.forEach((m) => { ticks[m.id] = stOf(m); });
      }
      return res.json({ changes, ticks, paged: true, more: newest && rows.length === 200, messages: rows.map((m) => ({
        id: m.id, mine: m.sender === me, body: m.body, at: m.created_at, st: m.sender === me ? stOf(m) : 0 })) });
    }
    if (b.action === 'read_all') {
      const [un] = await db().query('SELECT DISTINCT sender FROM messages WHERE receiver = ? AND read_at IS NULL', [me]).catch(() => [[]]);
      await db().query('UPDATE messages SET delivered_at = COALESCE(delivered_at, NOW()), read_at = NOW() WHERE receiver = ? AND read_at IS NULL', [me]).catch(() => {});
      if (un.length && !(await ticksHidden(me))) await rt.signal(un.map((r) => r.sender), 'tick', { from: me });
      return res.json({ ok: true });
    }
    /* ---- chat backup by email: find the account that owns this email, prove it is yours (two-step PIN, or a code sent to the email), then bring its chats in ---- */
    if (b.action === 'backup_lookup' || b.action === 'backup_claim') {
      const em = String(b.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || em.length > 120) return res.status(400).json({ error: 'Enter a valid email address.' });
      const [pr] = await db().query('SELECT phone FROM profiles WHERE LOWER(email) = ? ORDER BY last_active DESC LIMIT 1', [em]);
      if (!pr[0]) return res.json({ found: false });
      const old = pr[0].phone;
      if (old === me) return res.json({ found: true, same: true });
      const [ts] = await db().query('SELECT salt, hash FROM two_step WHERE phone = ?', [old]);
      const mode = ts[0] ? 'pin' : 'code';
      if (b.action === 'backup_lookup') {
        if (mode === 'code') {
          await db().query(`CREATE TABLE IF NOT EXISTS email_otps (id BIGINT AUTO_INCREMENT PRIMARY KEY, owner VARCHAR(20) NOT NULL, email VARCHAR(120) NOT NULL, code_hash CHAR(64) NOT NULL, tries INT NOT NULL DEFAULT 0, used TINYINT NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, expires_at TIMESTAMP NOT NULL, INDEX idx_o (owner))`);
          const [cnt] = await db().query('SELECT COUNT(*) AS n FROM email_otps WHERE owner = ? AND created_at > (NOW() - INTERVAL 1 DAY)', [me]);
          if (cnt[0].n >= 8) return res.status(429).json({ error: 'You have reached today\u2019s limit for code requests. Try again tomorrow.' });
          const code = String(crypto.randomInt(100000, 1000000));
          try { await sendCodeEmail(em, code); } catch (e) { return res.status(502).json({ error: e.message || 'Could not send the code.' }); }
          await db().query('INSERT INTO email_otps (owner, email, code_hash, expires_at) VALUES (?, ?, ?, NOW() + INTERVAL 10 MINUTE)', [me, 'bk:' + em, sha(code + SECRET)]);
        }
        return res.json({ found: true, mode, email: em });
      }
      const secret = String(b.secret || '').trim();
      if (!/^\d{6}$/.test(secret)) return res.status(400).json({ error: mode === 'pin' ? 'Enter the 6-digit two-step verification PIN.' : 'Enter the 6-digit code from your email.' });
      if (mode === 'pin') {
        const tries = (global.__bkTries = global.__bkTries || {}); const k = me + '>' + old; tries[k] = (tries[k] || 0);
        if (tries[k] >= 8) return res.status(429).json({ error: 'Too many wrong tries. Try again later.' });
        if (crypto.scryptSync(secret, ts[0].salt, 32).toString('hex') !== ts[0].hash) { tries[k]++; setTimeout(() => { tries[k] = 0; }, 3600000); return res.status(400).json({ error: 'Wrong PIN. Try again.' }); }
      } else {
        const [rows] = await db().query('SELECT id, code_hash, tries, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS secs FROM email_otps WHERE owner = ? AND email = ? AND used = 0 ORDER BY id DESC LIMIT 1', [me, 'bk:' + em]);
        const o = rows[0];
        if (!o) return res.status(400).json({ error: 'Go back and enter the email again to get a new code.' });
        if (o.secs <= 0) return res.status(400).json({ error: 'That code has expired. Go back and enter the email again.' });
        if (o.tries >= 5) return res.status(429).json({ error: 'Too many wrong tries. Go back and enter the email again.' });
        if (sha(secret + SECRET) !== o.code_hash) { await db().query('UPDATE email_otps SET tries = tries + 1 WHERE id = ?', [o.id]); return res.status(400).json({ error: 'Wrong code. Try again.' }); }
        await db().query('UPDATE email_otps SET used = 1 WHERE id = ?', [o.id]);
      }
      const [ins] = await db().query(
        `INSERT INTO messages (sender, receiver, body, created_at, delivered_at, read_at)
         SELECT IF(m.sender = ?, ?, m.sender), IF(m.receiver = ?, ?, m.receiver), m.body, m.created_at, COALESCE(m.delivered_at, m.created_at), COALESCE(m.read_at, m.created_at)
         FROM messages m
         WHERE (m.sender = ? OR m.receiver = ?) AND NOT ((m.sender = ? AND m.receiver = ?) OR (m.sender = ? AND m.receiver = ?))
           AND NOT EXISTS (SELECT 1 FROM messages x WHERE x.sender = IF(m.sender = ?, ?, m.sender) AND x.receiver = IF(m.receiver = ?, ?, m.receiver) AND x.created_at = m.created_at AND x.body = m.body)
         ORDER BY m.id LIMIT 20000`,
        [old, me, old, me, old, old, old, me, me, old, old, me, old, me]);
      return res.json({ ok: true, count: ins.affectedRows || 0 });
    }
    /* ---- transfer chats to another account (found by email, or by a QR / pairing code shown on that account) ---- */
    if (b.action === 'transfer_code_new') {
      await db().query('CREATE TABLE IF NOT EXISTS transfer_codes (code VARCHAR(12) PRIMARY KEY, owner VARCHAR(20) NOT NULL, expires_at TIMESTAMP NOT NULL, INDEX idx_o (owner))').catch(() => {});
      await db().query('DELETE FROM transfer_codes WHERE owner = ? OR expires_at < NOW()', [me]).catch(() => {});
      const code = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8);
      await db().query('INSERT INTO transfer_codes (code, owner, expires_at) VALUES (?, ?, NOW() + INTERVAL 10 MINUTE)', [code, me]);
      return res.json({ code });
    }
    if (b.action === 'transfer_lookup' || b.action === 'transfer_chat') {
      let target = '';
      if (b.code) {
        await db().query('CREATE TABLE IF NOT EXISTS transfer_codes (code VARCHAR(12) PRIMARY KEY, owner VARCHAR(20) NOT NULL, expires_at TIMESTAMP NOT NULL, INDEX idx_o (owner))').catch(() => {});
        const [c] = await db().query('SELECT owner FROM transfer_codes WHERE code = ? AND expires_at > NOW()', [String(b.code).trim().toUpperCase().slice(0, 12)]);
        target = c[0] ? c[0].owner : '';
      } else {
        const em = String(b.email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || em.length > 120) return res.status(400).json({ error: 'Enter a valid email address.' });
        const [pr] = await db().query('SELECT phone FROM profiles WHERE LOWER(email) = ? ORDER BY last_active DESC LIMIT 1', [em]);
        target = pr[0] ? pr[0].phone : '';
      }
      if (!target) return res.json({ found: false });
      if (target === me) return res.json({ found: false, self: true });
      let needPin = false;
      if (!b.code) {
        const [t2] = await db().query('SELECT salt, hash FROM two_step WHERE phone = ?', [target]);
        if (t2[0]) {
          needPin = true;
          if (b.action === 'transfer_chat') {
            const pin = String(b.pin || '').trim(), tries = (global.__trTries = global.__trTries || {}), k = me + '>' + target; tries[k] = tries[k] || 0;
            if (!/^\d{6}$/.test(pin)) return res.status(400).json({ error: 'Enter the 6-digit two-step verification PIN.' });
            if (tries[k] >= 8) return res.status(429).json({ error: 'Too many wrong tries. Try again later.' });
            if (crypto.scryptSync(pin, t2[0].salt, 32).toString('hex') !== t2[0].hash) { tries[k]++; setTimeout(() => { tries[k] = 0; }, 3600000); return res.status(400).json({ error: 'Wrong PIN. Try again.' }); }
          }
        }
      }
      if (b.action === 'transfer_lookup') return res.json({ found: true, needPin });
      if (!phoneOk(b.peer) || b.peer === me) return res.status(400).json({ error: 'Bad request.' });
      if (b.peer === target) return res.json({ ok: true, count: 0 });
      const [ins] = await db().query(
        `INSERT INTO messages (sender, receiver, body, created_at, delivered_at, read_at)
         SELECT IF(m.sender = ?, ?, m.sender), IF(m.receiver = ?, ?, m.receiver), m.body, m.created_at, COALESCE(m.delivered_at, m.created_at), COALESCE(m.read_at, m.created_at)
         FROM messages m
         WHERE ((m.sender = ? AND m.receiver = ?) OR (m.sender = ? AND m.receiver = ?))
           AND NOT EXISTS (SELECT 1 FROM messages x WHERE x.sender = IF(m.sender = ?, ?, m.sender) AND x.receiver = IF(m.receiver = ?, ?, m.receiver) AND x.created_at = m.created_at AND x.body = m.body)
         ORDER BY m.id LIMIT 20000`,
        [me, target, me, target, me, b.peer, b.peer, me, me, target, me, target]);
      return res.json({ ok: true, count: ins.affectedRows || 0 });
    }
    if (b.action === 'pk_register') {
      const keyId = String(b.keyId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
      let pubDer; try { pubDer = Buffer.from(String(b.pub || ''), 'base64'); const k = crypto.createPublicKey({ key: pubDer, format: 'der', type: 'spki' }); if (k.asymmetricKeyType !== 'ec' || (k.asymmetricKeyDetails || {}).namedCurve !== 'prime256v1') throw new Error('bad'); } catch (e) { return res.status(400).json({ error: 'That passkey could not be created.' }); }
      if (!keyId) return res.status(400).json({ error: 'Bad request.' });
      await db().query('CREATE TABLE IF NOT EXISTS passkeys (id BIGINT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(20) NOT NULL, key_id VARCHAR(40) NOT NULL, pub TEXT NOT NULL, label VARCHAR(60) NOT NULL DEFAULT \'\', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uq_pk (phone, key_id))');
      const [cnt] = await db().query('SELECT COUNT(*) AS n FROM passkeys WHERE phone = ?', [me]);
      if (cnt[0].n >= 5) return res.status(400).json({ error: 'You can keep up to 5 passkeys. Remove one first.' });
      await db().query('INSERT INTO passkeys (phone, key_id, pub, label) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE pub = VALUES(pub), label = VALUES(label)', [me, keyId, pubDer.toString('base64'), String(b.label || '').slice(0, 60)]);
      return res.json({ ok: true });
    }
    if (b.action === 'pk_remove') {
      await db().query('DELETE FROM passkeys WHERE phone = ? AND key_id = ?', [me, String(b.keyId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)]).catch(() => {});
      return res.json({ ok: true });
    }
    if (b.action === 'pk_list') {
      const [r] = await db().query('SELECT key_id, label, created_at FROM passkeys WHERE phone = ? ORDER BY id', [me]).catch(() => [[]]);
      return res.json({ keys: r });
    }
    if (b.action === 'typing') {
      if (!phoneOk(b.to) || b.to === me) return res.json({ ok: true });
      try {
        const [pr] = await db().query('SELECT phone, extra FROM profiles WHERE phone IN (?)', [[me, b.to]]);
        const ps = {}; pr.forEach((r) => { ps[r.phone] = parseExtra(r.extra).pset || {}; });
        const mine = ps[me] || {}, theirs = ps[b.to] || {};
        if (mine.hide_typing && (await isPremium(me))) return res.json({ ok: true });
        /* typing shows to anyone you chat with, unless a narrower setting was chosen */
        const low = (v) => String(v || 'Everyone').toLowerCase();
        if (!rulePass(low(mine.typ_see), await relation(me, b.to))) return res.json({ ok: true });
        if (!rulePass(low(theirs.typ_view), await relation(b.to, me))) return res.json({ ok: true });
        await rt.signal([b.to], 'typing', { from: me });
      } catch (e) {}
      return res.json({ ok: true });
    }
    if (b.action === 'backup_info') {
      await db().query('CREATE TABLE IF NOT EXISTS chat_backups (phone VARCHAR(24) PRIMARY KEY, data LONGTEXT, msg_count INT, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)').catch(() => {});
      const [r] = await db().query('SELECT msg_count, updated_at FROM chat_backups WHERE phone = ?', [me]).catch(() => [[]]);
      return res.json({ backup: r[0] ? { count: r[0].msg_count, at: r[0].updated_at } : null, premium: await isPremium(me) });
    }
    if (b.action === 'backup_now') {
      const prem = await isPremium(me);
      if (b.auto && !prem) return res.status(403).json({ error: 'Automatic backup is part of Zanply Premium.', premium: true });
      await db().query('CREATE TABLE IF NOT EXISTS chat_backups (phone VARCHAR(24) PRIMARY KEY, data LONGTEXT, msg_count INT, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)').catch(() => {});
      const cap = prem ? 20000 : 480;
      const skip = (!prem && Array.isArray(b.skip)) ? b.skip.map(Number).filter((n) => Number.isFinite(n)).slice(0, 5000) : [];
      const [rows] = await db().query('SELECT id, sender, receiver, body, created_at, delivered_at, read_at FROM messages WHERE (sender = ? OR receiver = ?)' + (skip.length ? ' AND id NOT IN (?)' : '') + ' ORDER BY id DESC LIMIT ?', skip.length ? [me, me, skip, cap] : [me, me, cap]);
      const data = JSON.stringify(rows);
      await db().query('INSERT INTO chat_backups (phone, data, msg_count) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), msg_count = VALUES(msg_count)', [me, data, rows.length]);
      return res.json({ ok: true, count: rows.length, limited: !prem });
    }
    if (b.action === 'backup_restore') {
      const [r] = await db().query('SELECT data FROM chat_backups WHERE phone = ?', [me]).catch(() => [[]]);
      if (!r[0]) return res.status(404).json({ error: 'No backup found for this account yet.' });
      let rows = []; try { rows = JSON.parse(r[0].data); } catch (e) {}
      let added = 0;
      for (let i = 0; i < rows.length; i += 200) {
        const part = rows.slice(i, i + 200).filter((m) => m.sender === me || m.receiver === me).map((m) => [m.id, m.sender, m.receiver, m.body, new Date(m.created_at), m.delivered_at ? new Date(m.delivered_at) : null, m.read_at ? new Date(m.read_at) : null]);
        if (!part.length) continue;
        const [ins] = await db().query('INSERT IGNORE INTO messages (id, sender, receiver, body, created_at, delivered_at, read_at) VALUES ?', [part]);
        added += ins.affectedRows || 0;
      }
      return res.json({ ok: true, restored: added, total: rows.length });
    }
    if (b.action === 'msg_info') {
      const id = Number(b.id);
      if (!phoneOk(b.with) || !Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Bad request.' });
      const [rows] = await db().query('SELECT created_at, delivered_at, read_at FROM messages WHERE id = ? AND sender = ? AND receiver = ?', [id, me, b.with]);
      const m = rows[0];
      if (!m) return res.status(404).json({ error: 'Message not found.' });
      const hidden = await ticksHidden(b.with);
      /* very old messages were filled in with the sending time when ticks were added: that is not a real delivery or read time */
      const real = (t) => (t && new Date(t).getTime() !== new Date(m.created_at).getTime() ? t : null);
      return res.json({ sent: m.created_at, delivered: !!m.delivered_at, deliveredAt: real(m.delivered_at), read: !hidden && !!m.read_at, readAt: hidden ? null : real(m.read_at), readHidden: hidden });
    }
    if (b.action === 'msg_unread') {
      const id = Number(b.id);
      if (!phoneOk(b.with) || !Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Bad request.' });
      const [u] = await db().query('SELECT 1 FROM messages WHERE id = ? AND sender = ? AND receiver = ? AND read_at IS NULL AND deleted_at IS NULL', [id, me, b.with]);
      return res.json({ unread: u.length > 0 });
    }
    if (b.action === 'msg_edit' || b.action === 'msg_unsend' || b.action === 'msg_react') {
      const id = Number(b.id);
      if (!phoneOk(b.with) || b.with === me || !Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Bad request.' });
      const [found] = await db().query('SELECT sender, deleted_at, (created_at > NOW() - INTERVAL 15 MINUTE) AS can_edit, (created_at > NOW() - INTERVAL 48 HOUR) AS can_unsend FROM messages WHERE id = ? AND ((sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?))', [id, me, b.with, b.with, me]);
      const msg = found[0];
      if (!msg) return res.status(404).json({ error: 'Message not found.' });
      if (msg.deleted_at) return res.status(410).json({ error: 'That message was deleted.' });
      if (b.action !== 'msg_react' && msg.sender !== me) return res.status(403).json({ error: 'You can only change your own messages.' });
      if (b.action !== 'msg_unsend') { const bs = await blockState(me, b.with); if (bs.iBlocked || bs.blockedMe) return res.status(403).json({ error: "You can't message this person." }); }
      if (b.action === 'msg_edit') {
        const body = String(b.body || '').trim();
        if (!body || body.indexOf('__') === 0) return res.status(400).json({ error: 'Bad request.' });
        if (body.length > MAX_BODY) return res.status(413).json({ error: 'That message is too large to send.' });
        /* one statement, so a message read a moment ago cannot still be changed */
        const [ed] = await db().query('UPDATE messages SET body = ?, edited_at = NOW() WHERE id = ? AND read_at IS NULL', [body, id]);
        if (!ed.affectedRows) return res.status(403).json({ error: 'That message has already been read, so it cannot be edited.' });
      } else if (b.action === 'msg_unsend') {
        if (!Number(msg.can_unsend)) return res.status(403).json({ error: 'Messages can only be deleted for everyone for 48 hours.' });
        await db().query("UPDATE messages SET body = '__deleted__', deleted_at = NOW() WHERE id = ?", [id]);
        await db().query('DELETE FROM msg_reacts WHERE msg_id = ?', [id]);
        const mid = Number(b.media);
        if (Number.isInteger(mid) && mid > 0) await db().query('DELETE FROM cloud_media WHERE id = ? AND owner = ? AND peer = ?', [mid, me, b.with]).catch(() => {});
      } else {
        const emoji = String(b.emoji || '');
        if (emoji && (emoji.length > 16 || !/^\p{Extended_Pictographic}/u.test(emoji))) return res.status(400).json({ error: 'Bad request.' });
        if (emoji) await db().query('REPLACE INTO msg_reacts (msg_id, phone, emoji) VALUES (?, ?, ?)', [id, me, emoji]);
        else await db().query('DELETE FROM msg_reacts WHERE msg_id = ? AND phone = ?', [id, me]);
      }
      await rt.signal([b.with], 'msg', { from: me });
      return res.json({ ok: true });
    }
    if (b.action === 'send') {
      /* broadcast channels are read-only for everyone except the owner and admins: checked before anything else is read from the request */
      if (isChanId(b.to)) {
        const ch0 = await chanRow(cidOf(b.to));
        if (!ch0) return res.status(404).json({ error: 'This channel no longer exists.' });
        if (!(await chanCanPost(ch0, me))) return res.status(403).json({ error: 'This channel is read-only. Only the owner and admins with permission to post can post.', readonly: true });
      }
      const raw = String(b.body || '').trim();
      // an encrypted message cut short can never be decrypted, so refuse it instead of truncating
      if (raw.length > MAX_BODY) return res.status(413).json({ error: 'That message is too large to send.' });
      let body = raw;
      if (body.indexOf(CHPOST) === 0) return res.status(400).json({ error: 'Bad request.' }); /* post references are only ever written by the server */
      if (body.indexOf('__fwd__') === 0) { /* every destination: private chats too, so a hand-made forward cannot dodge the channel's forwarding rule or fake its source */
        const fv = await fwdVerify(body, me, 0);
        if (fv.error) return res.status(fv.status || 400).json({ error: fv.error });
        body = fv.body;
      }
      if (body.indexOf('__album__') === 0) {
        if (!isChanId(b.to)) return res.status(400).json({ error: 'Photo albums can only be posted in channels.' });
        let al = null; try { al = JSON.parse(body.slice(9)); } catch (e) {}
        const its = al && Array.isArray(al.i) ? al.i.slice(0, 10) : [];
        const ids = its.map((x) => Number(x && x.id)).filter((n) => Number.isInteger(n) && n > 0);
        if (ids.length < 2 || ids.length !== its.length || new Set(ids).size !== ids.length) return res.status(400).json({ error: 'Add at least 2 photos.' });
        const [own] = await db().query('SELECT id FROM cloud_media WHERE id IN (?) AND owner = ? AND peer = ?', [ids, me, b.to]);
        if (own.length !== ids.length) return res.status(400).json({ error: 'Those photos could not be checked. Upload them again.' });
        body = '__album__' + JSON.stringify({ t: String(al.t || '').slice(0, 600), i: its.map((x) => ({ id: Number(x.id), w: Math.min(9999, Math.max(0, Number(x.w) || 0)), h: Math.min(9999, Math.max(0, Number(x.h) || 0)) })) });
        if (body.length > 2000) return res.status(400).json({ error: 'The caption is too long.' });
      }
      if (isGroup(b.to)) {
        if (!body) return res.status(400).json({ error: 'Bad request.' });
        const g = gid(b.to);
        if (!(await isMember(g, me))) return res.status(403).json({ error: 'You are not in this group.' });
        if (!(await groupCanSend(g, me))) return res.status(403).json({ error: 'Only admins can send messages to this group.' });
        const [gr] = await db().query('INSERT INTO group_messages (group_id, sender, body) VALUES (?, ?, ?)', [g, me, body]);
        const [gn] = await db().query('SELECT name FROM chat_groups WHERE id = ?', [g]);
        if (rt.on()) { const [gm] = await db().query('SELECT phone FROM group_members WHERE group_id = ? AND phone <> ?', [g, me]); await rt.signal(gm.map((x) => x.phone), 'msg', { from: 'g:' + g }); }
        await notifyGroup(me, g, (gn[0] && gn[0].name) || 'Group', body);
        return res.json({ message: { id: gr.insertId, mine: true, body, at: new Date().toISOString(), from: '' } });
      }
      if (isChanId(b.to)) {
        if (!body) return res.status(400).json({ error: 'Bad request.' });
        const ch = await chanRow(cidOf(b.to));
        if (!ch) return res.status(404).json({ error: 'This channel no longer exists.' });
        if (!(await chanCanPost(ch, me))) return res.status(403).json({ error: 'Only the channel owner and admins with permission to post can send messages.' });
        const newId = await chanPublish(ch, me, body, !!b.silent);
        return res.json({ message: { id: newId, mine: true, body, at: new Date().toISOString(), from: '' } });
      }
      if (!phoneOk(b.to) || !body) return res.status(400).json({ error: 'Bad request.' });
      if (!(await findUser(b.to))) return res.status(404).json({ error: "That number isn't on Zanply yet." });
      const bs = await blockState(me, b.to);
      if (bs.iBlocked) return res.status(403).json({ error: 'You blocked this contact. Unblock them to send messages.', blocked: true });
      if (bs.blockedMe) return res.status(403).json({ error: "You can't message this person." });
      const cid = typeof b.cid === 'string' && /^[\w-]{8,40}$/.test(b.cid) ? b.cid : '';
      /* the same message sent again (the first answer got lost): give back the one already stored */
      const already = async () => {
        const [old] = await db().query('SELECT id, body, created_at, delivered_at, read_at FROM messages WHERE sender = ? AND receiver = ? AND client_id = ?', [me, b.to, cid]).catch(() => [[]]);
        const m = old[0]; if (!m) return null;
        return { message: { id: m.id, mine: true, body: m.body, at: m.created_at, st: m.read_at && !(await ticksHidden(b.to)) ? 3 : m.delivered_at ? 2 : 1 } };
      };
      if (cid) { const dup = await already(); if (dup) return res.json(dup); }
      const plainInsert = () => db().query('INSERT INTO messages (sender, receiver, body) VALUES (?, ?, ?)', [me, b.to, body]);
      let r;
      if (!cid) [r] = await plainInsert();
      else {
        try { [r] = await db().query('INSERT INTO messages (sender, receiver, body, client_id) VALUES (?, ?, ?, ?)', [me, b.to, body, cid]); }
        catch (e) {
          if (e && e.code === 'ER_DUP_ENTRY') { const dup = await already(); if (dup) return res.json(dup); throw e; }
          if (e && e.code === 'ER_BAD_FIELD_ERROR') [r] = await plainInsert(); else throw e;
        }
      }
      /* send the message itself (encrypted as received) so an open chat can show it at once.
         prev = the message before it, so the app never skips one it has not received. Ably limits event size, so big bodies are fetched. */
      const live = { from: me };
      if (rt.on() && body.length <= 16000) {
        try {
          const [pv] = await db().query('SELECT MAX(id) AS id FROM messages WHERE ((sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)) AND id < ?', [me, b.to, b.to, me, r.insertId]);
          live.m = { id: Number(r.insertId), prev: Number(pv[0] && pv[0].id) || 0, body, at: new Date().toISOString() };
        } catch (e) {}
      }
      await rt.signal([b.to], 'msg', live);
      await notify(me, b.to, body);
      await bizAutoReply(me, b.to, r.insertId);
      return res.json({ message: { id: r.insertId, mine: true, body, at: new Date().toISOString(), st: 1 } });
    }
    if (b.action === 'blockstate') {
      if (!phoneOk(b.with)) return res.status(400).json({ error: 'Bad request.' });
      const bs = await blockState(me, b.with);
      return res.json({ blocked: bs.iBlocked });
    }
    if (b.action === 'dm_mute') {
      if (!phoneOk(b.with)) return res.status(400).json({ error: 'Bad request.' });
      await dmMuteTable();
      const until = Math.floor(Number(b.until) || 0);
      if (until > Date.now()) await db().query('INSERT INTO dm_mutes (owner, peer, until_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE until_at = VALUES(until_at)', [me, b.with, until]);
      else await db().query('DELETE FROM dm_mutes WHERE owner = ? AND peer = ?', [me, b.with]);
      return res.json({ ok: true });
    }
    if (b.action === 'block') {
      if (!phoneOk(b.phone) || b.phone === me) return res.status(400).json({ error: 'Bad request.' });
      await db().query('INSERT IGNORE INTO blocks (blocker, blocked) VALUES (?, ?)', [me, b.phone]);
      return res.json({ ok: true });
    }
    if (b.action === 'unblock') {
      if (!phoneOk(b.phone)) return res.status(400).json({ error: 'Bad request.' });
      await db().query('DELETE FROM blocks WHERE blocker = ? AND blocked = ?', [me, b.phone]);
      return res.json({ ok: true });
    }
    if (b.action === 'report') {
      const text = String(b.text || '').trim().slice(0, 2000);
      const about = String(b.to || '');
      if (!text || !(phoneOk(about) || isGroup(about) || isChanId(about))) return res.status(400).json({ error: 'Bad request.' });
      await db().query('INSERT INTO reports (reporter, reported, text) VALUES (?, ?, ?)', [me, about, text]);
      return res.json({ ok: true });
    }
    if (b.action === 'setkey') {
      if (typeof b.key !== 'string' || !/^[A-Za-z0-9+/=]{80,100}$/.test(b.key)) return res.status(400).json({ error: 'Bad request.' });
      await db().query(
        'INSERT INTO user_keys (phone, public_key) VALUES (?, ?) ON DUPLICATE KEY UPDATE public_key = VALUES(public_key)', [me, b.key]);
      return res.json({ ok: true });
    }
    if (b.action === 'getkey') {
      if (!phoneOk(b.phone)) return res.status(400).json({ error: 'Bad request.' });
      const [k] = await db().query('SELECT public_key FROM user_keys WHERE phone = ?', [b.phone]);
      return res.json({ key: k[0] ? k[0].public_key : null });
    }
    // Privacy settings (kept on the server so they follow the account)
    if (b.action === 'privacy_get') {
      const [r] = await db().query('SELECT privacy FROM profiles WHERE phone = ?', [me]);
      let pv = {}; try { pv = JSON.parse((r[0] && r[0].privacy) || '{}'); } catch (e) {}
      return res.json({ privacy: pv });
    }
    if (b.action === 'privacy_set') {
      let pv; try { pv = JSON.parse(String(b.privacy || '{}')); } catch (e) { return res.status(400).json({ error: 'Bad request.' }); }
      const ok = ['everyone', 'contacts', 'except', 'nobody'], clean = {
        lastseen: pv.lastseen === 'except' ? 'contacts' : ['everyone', 'contacts', 'nobody'].includes(pv.lastseen) ? pv.lastseen : 'everyone', online: ['everyone', 'contacts', 'same'].includes(pv.online) ? pv.online : 'everyone',
        photo: ok.includes(pv.photo) ? pv.photo : 'everyone', hidePhone: !!pv.hidePhone, reacts: ['everyone', 'contacts', 'nobody'].includes(pv.reacts) ? pv.reacts : 'everyone',
        ex: { lastseen: (pv.ex && Array.isArray(pv.ex.lastseen) ? pv.ex.lastseen : []).filter(phoneOk).slice(0, 60), photo: (pv.ex && Array.isArray(pv.ex.photo) ? pv.ex.photo : []).filter(phoneOk).slice(0, 60) }
      };
      await db().query('INSERT INTO profiles (phone, privacy) VALUES (?, ?) ON DUPLICATE KEY UPDATE privacy = VALUES(privacy)', [me, JSON.stringify(clean)]);
      return res.json({ ok: true });
    }
    // Real-time token (Ably). Only the channels this person is allowed to watch go into it.
    if (b.action === 'ably_auth') {
      if (!rt.on()) return res.status(503).json({ error: 'Real-time is not set up.' });
      const want = Array.from(new Set((Array.isArray(b.watch) ? b.watch : []).filter(phoneOk))).filter((p) => p !== me).slice(0, 40);
      try {
        return res.json({ token: await rt.tokenRequest(me, await watchAllowed(me, want)) });
      } catch (e) {
        console.error('ably_auth failed', e);
        return res.status(500).json({ error: 'Real-time token failed: ' + String((e && e.message) || e).slice(0, 160) });
      }
    }

    return NEXT;
};
