// Part of /api/chat: some of its actions. Returns NEXT when the action belongs to a later file.
const crypto = require('crypto');
const webpush = require('web-push');
const { fcmOn, fcmWhy, sendFcm } = require('./_fcm');
const rt = require('./_realtime');
const { cloud, cloudOn, db, pushOn } = require('./_database');
const { fcmTable, isPremium, statusCols } = require('./_push_and_premium');
const { sha } = require('./_channel_helpers');
const { clip, displayNames } = require('./_profiles');
const { blockState, relation } = require('./_message_notifications');
const NEXT = require('./_route_skip');

module.exports = async (req, res, b, me) => {
    if (b.action === 'testpush') {
      if (!pushOn) return res.status(400).json({ error: 'Server has no push keys. Add the VAPID settings in Vercel and redeploy.' });
      const [subs] = await db().query('SELECT id, sub FROM push_subs WHERE phone = ?', [me]);
      if (!subs.length) return res.status(400).json({ error: 'No notification address is saved for this account. Tap the bell button and allow notifications.' });
      await new Promise((r) => setTimeout(r, 7000));
      const payload = JSON.stringify({ title: 'Zaply test', body: 'If you can see this, notifications work.', tag: 'test', from: '' });
      const results = [];
      for (const r of subs) {
        try { await webpush.sendNotification(JSON.parse(r.sub), payload, { TTL: 60, urgency: 'high' }); results.push('sent'); }
        catch (e) {
          results.push('failed ' + (e.statusCode || '') + ' ' + String(e.body || e.message || '').slice(0, 80));
          if (e.statusCode === 404 || e.statusCode === 410) await db().query('DELETE FROM push_subs WHERE id = ?', [r.id]);
        }
      }
      return res.json({ results });
    }
    // Notification check: what the server has set up, and what it saved for this account
    if (b.action === 'pushdiag') {
      let nWeb = 0, nFcm = 0;
      try { const [w] = await db().query('SELECT COUNT(*) AS n FROM push_subs WHERE phone = ?', [me]); nWeb = Number(w[0].n); } catch (e) {}
      try { await fcmTable(); const [f] = await db().query('SELECT COUNT(*) AS n FROM fcm_tokens WHERE phone = ?', [me]); nFcm = Number(f[0].n); } catch (e) {}
      return res.json({
        vapid: { public: !!process.env.VAPID_PUBLIC_KEY, private: !!process.env.VAPID_PRIVATE_KEY, subject: !!process.env.VAPID_SUBJECT },
        fcm: !!fcmOn(), fcmWhy: fcmOn() ? '' : fcmWhy(), webSubs: nWeb, fcmTokens: nFcm, ably: rt.on() });
    }
    // Sends one real test to every address saved for this account (after a short wait so the app can be closed) and reports each result
    if (b.action === 'pushtest') {
      const out = { web: null, fcm: null };
      let subs = [], rows = [];
      try { [subs] = await db().query('SELECT id, sub FROM push_subs WHERE phone = ?', [me]); } catch (e) {}
      try { if (fcmOn()) { await fcmTable(); [rows] = await db().query('SELECT id, token, chan FROM fcm_tokens WHERE phone = ?', [me]); } } catch (e) {}
      await new Promise((r) => setTimeout(r, 6000));
      if (!pushOn) out.web = 'Server has no VAPID keys';
      else if (!subs.length) out.web = 'No web-push address saved for this account';
      else {
        const payload = JSON.stringify({ title: 'Zanply test', body: 'If you can see this, notifications work.', tag: 'test', from: '' });
        const rs = [];
        for (const r of subs) {
          try { await webpush.sendNotification(JSON.parse(r.sub), payload, { TTL: 60, urgency: 'high' }); rs.push('sent'); }
          catch (e) {
            rs.push('failed ' + (e.statusCode || '') + ' ' + String(e.body || e.message || '').slice(0, 80));
            if (e.statusCode === 404 || e.statusCode === 410) await db().query('DELETE FROM push_subs WHERE id = ?', [r.id]);
          }
        }
        out.web = rs.join(', ');
      }
      if (!fcmOn()) out.fcm = 'Server has no Firebase settings: ' + fcmWhy();
      else if (!rows.length) out.fcm = 'No Firebase token saved for this account';
      else {
        try {
          const errs = [];
          const dead = await sendFcm(rows, { type: 'msg', title: 'Zanply test', body: 'If you can see this, notifications work.', sender: '' }, { errors: errs });
          if (dead && dead.length) await db().query('DELETE FROM fcm_tokens WHERE id IN (' + dead.map(() => '?').join(',') + ')', dead);
          if (errs.length) out.fcm = 'Google refused it: ' + errs[0];
          else out.fcm = dead && dead.length ? 'Google says ' + dead.length + ' of ' + rows.length + ' token(s) are no longer valid and were removed. Reopen the app to register again' : 'accepted by Google for ' + rows.length + ' phone(s)';
        } catch (e) { out.fcm = 'failed: ' + String((e && (e.message || e.code)) || e).slice(0, 140); }
      }
      return res.json(out);
    }
    if (b.action === 'fcmreg') {
      const ft = typeof b.ftoken === 'string' ? b.ftoken.trim() : '';
      if (ft.length < 20 || ft.length > 500) return res.status(400).json({ error: 'Bad request.' });
      await fcmTable();
      const chan = typeof b.chan === 'string' && /^[A-Za-z0-9_]{1,80}$/.test(b.chan) ? b.chan : '';
      await db().query('INSERT INTO fcm_tokens (phone, hash, token, chan) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE phone = VALUES(phone), token = VALUES(token), chan = VALUES(chan)', [me, sha(ft), ft, chan]);
      return res.json({ ok: true, server: fcmOn() });
    }
    if (b.action === 'fcmunreg') {
      if (typeof b.ftoken === 'string') { await fcmTable(); await db().query('DELETE FROM fcm_tokens WHERE hash = ? AND phone = ?', [sha(b.ftoken.trim()), me]); }
      return res.json({ ok: true });
    }
    // ---- Status updates (24 hours). Visible to people I have a chat with or saved, never across a block. ----
    if (b.action === 'status_list') {
      await statusCols();
      const [rows] = await db().query(
        `SELECT s.id, s.owner, s.type, s.text, s.bg, s.url, s.music, s.music_name, s.created_at, s.expires_at,
           (SELECT COUNT(*) FROM status_likes l WHERE l.status_id = s.id) AS likes,
           (SELECT COUNT(*) FROM status_views v WHERE v.status_id = s.id AND v.viewer <> s.owner) AS views,
           EXISTS(SELECT 1 FROM status_likes l WHERE l.status_id = s.id AND l.viewer = ?) AS liked,
           EXISTS(SELECT 1 FROM status_views v WHERE v.status_id = s.id AND v.viewer = ?) AS seen
         FROM statuses s
         WHERE s.expires_at > NOW() AND (s.owner = ? OR (
           (EXISTS (SELECT 1 FROM saved_contacts c WHERE c.owner = s.owner AND c.phone = ?)
            OR EXISTS (SELECT 1 FROM messages m WHERE (m.sender = s.owner AND m.receiver = ?) OR (m.sender = ? AND m.receiver = s.owner)))
           AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.blocker = s.owner AND bl.blocked = ?) OR (bl.blocker = ? AND bl.blocked = s.owner))))
         ORDER BY s.id ASC LIMIT 300`, [me, me, me, me, me, me, me, me]);
      const owners = Array.from(new Set(rows.map((r) => r.owner)));
      const names = owners.length ? await displayNames(owners) : {};
      return res.json({ statuses: rows.map((r) => ({
        id: r.id, phone: r.owner, name: names[r.owner] || '', type: r.type, text: r.text, bg: r.bg, url: r.url, music: r.music || '', music_name: r.music_name || '',
        at: r.created_at, expires: r.expires_at, likes: Number(r.likes) || 0, views: Number(r.views) || 0,
        liked: !!Number(r.liked), seen: !!Number(r.seen), mine: r.owner === me })) });
    }
    // ---- Send feedback: a note plus up to 3 screenshots / videos (stored in the "feedback" table) ----
    if (b.action === 'feedback_sign') {
      if (!cloudOn()) return res.status(500).json({ error: 'File storage is not set up on the server yet.' });
      const publicId = 'zucket/feedback/' + crypto.randomBytes(12).toString('hex');
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = cloud().utils.api_sign_request({ public_id: publicId, timestamp }, process.env.CLOUDINARY_API_SECRET);
      return res.json({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, timestamp, signature, public_id: publicId });
    }
    if (b.action === 'feedback_send') {
      const text = clip(b.text, 1500);
      const base = cloudOn() ? 'https://res.cloudinary.com/' + process.env.CLOUDINARY_CLOUD_NAME + '/' : '';
      const files = (Array.isArray(b.files) ? b.files : []).slice(0, 3).map(String).filter((u) => base && u.length <= 300 && u.indexOf(base) === 0);
      if (!text && !files.length) return res.status(400).json({ error: 'Write your feedback or attach a file.' });
      await db().query('CREATE TABLE IF NOT EXISTS feedback (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(32) NOT NULL, body TEXT, version VARCHAR(16), files TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
      await db().query('INSERT INTO feedback (phone, body, version, files) VALUES (?, ?, ?, ?)', [me, text, clip(b.version, 16), JSON.stringify(files)]);
      return res.json({ ok: true });
    }
    if (b.action === 'status_sign') {
      if (!cloudOn()) return res.status(500).json({ error: 'File storage is not set up on the server yet.' });
      const publicId = 'zucket/status/' + crypto.randomBytes(12).toString('hex');
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = cloud().utils.api_sign_request({ public_id: publicId, timestamp }, process.env.CLOUDINARY_API_SECRET);
      return res.json({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, timestamp, signature, public_id: publicId });
    }
    if (b.action === 'status_post') {
      await statusCols();
      const type = ['image', 'video', 'audio'].indexOf(b.type) > -1 ? b.type : 'text';
      let text = Array.from(String(b.text || '').trim()).slice(0, type === 'text' ? 400 : 200).join(''), bg = '#128c7e', url = '';
      if (type === 'text') {
        if (!text) return res.status(400).json({ error: 'Write something first.' });
        if (/^#[0-9a-f]{6}$/i.test(String(b.bg || ''))) bg = String(b.bg);
      } else {
        url = String(b.url || '');
        const okUrl = cloudOn() && url.length <= 300 && url.indexOf('https://res.cloudinary.com/' + process.env.CLOUDINARY_CLOUD_NAME + '/' + (type === 'image' ? 'image' : 'video') + '/upload/') === 0;
        if (!okUrl) return res.status(400).json({ error: 'Bad request.' });
      }
      let music = '', musicName = '';
      if (type === 'image' && b.music) {
        music = String(b.music);
        if (!(cloudOn() && music.length <= 300 && music.indexOf('https://res.cloudinary.com/' + process.env.CLOUDINARY_CLOUD_NAME + '/video/upload/') === 0)) return res.status(400).json({ error: 'Bad request.' });
        musicName = Array.from(String(b.music_name || '').trim()).slice(0, 100).join('');
      }
      const premU = await isPremium(me); let hrs = [24, 48, 72, 96].indexOf(Number(b.hours)) > -1 ? Number(b.hours) : 24;
      if (hrs > 24 && !premU) return res.status(403).json({ error: 'To use 48h+ Status duration you need Zanply Premium', premium: true });
      const [cnt] = await db().query('SELECT COUNT(*) AS n FROM statuses WHERE owner = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)', [me]).catch(() => db().query('SELECT COUNT(*) AS n FROM statuses WHERE owner = ? AND expires_at > NOW()', [me]));
      { const lim = (await isPremium(me)) ? 13 : 2; if (Number(cnt[0].n) >= lim) return res.status(403).json({ error: lim === 2 ? 'To post a 3rd Status you need to subscribe to Zanply Premium' : 'You reached 13 Status for today.', premium: true }); }
      const [r] = await db().query('INSERT INTO statuses (owner, type, text, bg, url, music, music_name, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))', [me, type, text, bg, url, music, musicName, hrs]);
      /* tidy up: remove updates that expired more than a day ago, with their views and likes */
      db().query('DELETE FROM status_views WHERE status_id IN (SELECT id FROM statuses WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY))').catch(() => {});
      db().query('DELETE FROM status_likes WHERE status_id IN (SELECT id FROM statuses WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY))').catch(() => {});
      db().query('DELETE FROM statuses WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 DAY)').catch(() => {});
      return res.json({ status: { id: r.insertId, phone: me, type, text, bg, url, music, music_name: musicName, at: new Date().toISOString(), likes: 0, views: 0, liked: false, seen: true, mine: true } });
    }
    if (b.action === 'status_view' || b.action === 'status_like') {
      const id = Number(b.id) || 0; if (!id) return res.status(400).json({ error: 'Bad request.' });
      const [st] = await db().query('SELECT id, owner FROM statuses WHERE id = ? AND expires_at > NOW()', [id]);
      if (!st[0]) return res.status(404).json({ error: 'This status is no longer available.' });
      if (st[0].owner === me) return res.json({ ok: true });
      const bs = await blockState(me, st[0].owner), rel = await relation(st[0].owner, me);
      if (bs.iBlocked || bs.blockedMe || !rel.chat) return res.status(403).json({ error: "You can't see this status." });
      if (b.action === 'status_view') await db().query('INSERT IGNORE INTO status_views (status_id, viewer) VALUES (?, ?)', [id, me]);
      else if (b.on) await db().query('INSERT IGNORE INTO status_likes (status_id, viewer) VALUES (?, ?)', [id, me]);
      else await db().query('DELETE FROM status_likes WHERE status_id = ? AND viewer = ?', [id, me]);
      return res.json({ ok: true });
    }
    if (b.action === 'status_delete') {
      const id = Number(b.id) || 0; if (!id) return res.status(400).json({ error: 'Bad request.' });
      const [st] = await db().query('SELECT id FROM statuses WHERE id = ? AND owner = ?', [id, me]);
      if (!st[0]) return res.status(404).json({ error: 'Status not found.' });
      await db().query('DELETE FROM status_views WHERE status_id = ?', [id]);
      await db().query('DELETE FROM status_likes WHERE status_id = ?', [id]);
      await db().query('DELETE FROM statuses WHERE id = ? AND owner = ?', [id, me]);
      return res.json({ ok: true });
    }
    if (b.action === 'pushkey') return res.json({ key: pushOn ? process.env.VAPID_PUBLIC_KEY : '' });
    if (b.action === 'subscribe') {
      const sub = b.sub;
      if (!sub || typeof sub.endpoint !== 'string' || !sub.keys) return res.status(400).json({ error: 'Bad request.' });
      await db().query(
        'INSERT INTO push_subs (phone, hash, sub) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE phone = VALUES(phone), sub = VALUES(sub)',
        [me, sha(sub.endpoint), JSON.stringify(sub)]);
      return res.json({ ok: true });
    }
    if (b.action === 'unsubscribe') {
      if (typeof b.endpoint === 'string') await db().query('DELETE FROM push_subs WHERE hash = ? AND phone = ?', [sha(b.endpoint), me]);
      return res.json({ ok: true });
    }

    return NEXT;
};
