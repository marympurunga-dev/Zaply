// Part of /api/chat: some of its actions. Returns NEXT when the action belongs to a later file.
const crypto = require('crypto');
const { sendCodeEmail } = require('./_mail');
const { isPremium, parsePv, premInfo } = require('./_push_and_premium');
const { MAX_BODY, SECRET, cloudOn, db } = require('./_database');
const { CHAN_EMOJI, CHAN_SCHED_PREMIUM, CHPOST, CP, CP_ALL, CP_DEFAULT, chanAnn, chanAuth, chanBanned, chanCanModifyPost, chanCanPost, chanCanRead, chanGrantable, chanIsAdmin, chanJoinKey, chanKey, chanPinInfo, chanPing, chanPolls, chanPostBrief, chanReactSet, chanReacts, chanRecount, chanRef, chanRow, chanSchedBody, chanSlugOf, chanStaff, chanSubbed, chanViews, chanWho, cidOf, cpFlags, cpList, cpParse, destroyCloudMedia, discCounts, discDropThread, discEnsureRoot, discLinked, discNotify, discReacts, discSignalGroup, gid, groupIsAdmin, isChanId, isGroup, isOneEmoji, mediaIdsOf, safeEq, sha } = require('./_channel_helpers');
const { displayNames, findUser, phoneOk } = require('./_profiles');
const { blockState, groupCanSend, isMember } = require('./_message_notifications');
const NEXT = require('./_route_skip');

module.exports = async (req, res, b, me) => {
    // Channels: create one, and list the ones I own or follow.
    if (b.action === 'channel_create') {
      const name = Array.from(String(b.name || '').trim()).slice(0, 100).join('');
      if (!name) return res.status(400).json({ error: 'Give the channel a name.' });
      { const lim = (await isPremium(me)) ? 10 : 2; const [oc] = await db().query('SELECT COUNT(*) AS n FROM channels WHERE owner = ?', [me]); if (Number(oc[0].n) >= lim) return res.status(403).json({ error: lim === 2 ? 'To create a 3rd Channel you have to subscribe to Zanply Premium' : 'You reached the limit of 10 channels.', premium: true }); }
      const description = Array.from(String(b.description || '').trim()).slice(0, 255).join('');
      const url = String(b.photo_url || '');
      const photo = cloudOn() && url.length <= 300 && url.indexOf('https://res.cloudinary.com/' + process.env.CLOUDINARY_CLOUD_NAME + '/' + 'image' + '/upload/') === 0 ? url : '';
      const [c] = await db().query('INSERT INTO channels (owner, name, description, photo_url, is_private) VALUES (?, ?, ?, ?, ?)', [me, name, description, photo, b.is_private ? 1 : 0]);
      try { const nc = await chanRow(Number(c.insertId)); if (nc) await chanSlugOf(nc); } catch (e) { console.error(e); }
      await db().query('INSERT INTO channel_subs (channel_id, phone) VALUES (?, ?)', [c.insertId, me]);
      return res.json({ channel: { id: c.insertId, name, description, photo_url: photo, subscribers: 1, is_private: b.is_private ? 1 : 0, owner: me } });
    }
    /* Delete chat / group chat / channel. The chat disappears from every list on every device of this account and its old messages never
       come back. It returns only when a NEW message arrives. The other person keeps their own copy. A channel you own is deleted for everyone. */
    if (b.action === 'chat_delete') {
      const peers = [...new Set((Array.isArray(b.list) ? b.list : [b.with]).map((x) => String(x || '')))].filter(Boolean).slice(0, 200);
      for (const p of peers) {
        if (/^c:\d{1,9}$/.test(p)) {
          const cid = Number(p.slice(2));
          if (cid > 0 && cid < 2147483647) {
            const [own] = await db().query('SELECT owner FROM channels WHERE id = ?', [cid]).catch(() => [[]]);
            if (own[0] && own[0].owner === me) {
              await db().query('DELETE FROM channel_subs WHERE channel_id = ?', [cid]).catch(() => {});
              try { const [dps] = await db().query('SELECT id FROM channel_posts WHERE channel_id = ?', [cid]); for (const dp of dps) await discDropThread(Number(dp.id)); } catch (e) { console.error(e); }
              await db().query('DELETE FROM channel_reacts WHERE post_id IN (SELECT id FROM channel_posts WHERE channel_id = ?)', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_views WHERE post_id IN (SELECT id FROM channel_posts WHERE channel_id = ?)', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_posts WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_mutes WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_prefs WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_drafts WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_admins WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_invites WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_bans WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channel_sched WHERE channel_id = ?', [cid]).catch(() => {});
              await db().query('DELETE FROM channels WHERE id = ?', [cid]).catch(() => {});
            } else if (own[0]) {
              await db().query('DELETE FROM channel_admins WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
              await db().query('DELETE FROM channel_mutes WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
              const [del] = await db().query('DELETE FROM channel_subs WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => [{}]);
              if (del && del.affectedRows) await db().query('UPDATE channels SET subscribers = GREATEST(subscribers - 1, 0) WHERE id = ?', [cid]).catch(() => {});
            }
          }
          continue;
        }
        let upto = 0;
        if (isGroup(p)) { const [r] = await db().query('SELECT COALESCE(MAX(id), 0) AS m FROM group_messages WHERE group_id = ?', [gid(p)]); upto = Number(r[0].m) || 0; }
        else if (phoneOk(p)) { const [r] = await db().query('SELECT COALESCE(MAX(id), 0) AS m FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)', [me, p, p, me]); upto = Number(r[0].m) || 0; }
        else continue;
        await db().query('INSERT INTO chat_deleted (owner, peer, upto_id) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE upto_id = GREATEST(upto_id, VALUES(upto_id)), deleted_at = NOW()', [me, p, upto]);
      }
      return res.json({ ok: true });
    }
    // Stop following a channel (owners cannot unfollow their own channel).
    if (b.action === 'channel_unfollow') {
      const cid = parseInt(String(b.channel || '').replace(/^c:/, ''), 10);
      if (!cid) return res.status(400).json({ error: 'Bad request.' });
      const [own] = await db().query('SELECT owner FROM channels WHERE id = ?', [cid]);
      if (own[0] && own[0].owner === me) return res.status(400).json({ error: 'You own this channel.' });
      await db().query('DELETE FROM channel_admins WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
      const [del] = await db().query('DELETE FROM channel_subs WHERE channel_id = ? AND phone = ?', [cid, me]);
      if (del.affectedRows) await db().query('UPDATE channels SET subscribers = GREATEST(subscribers - 1, 0) WHERE id = ?', [cid]);
      return res.json({ ok: true });
    }
    if (b.action === 'channel_vote') {
      const pid = Number(b.post) || 0, opt = Number(b.opt);
      const [pp] = await db().query('SELECT channel_id, body FROM channel_posts WHERE id = ?', [pid]);
      if (!pp[0] || String(pp[0].body).indexOf('__poll__') !== 0) return res.status(404).json({ error: 'That poll is gone.' });
      const ch0 = await chanRow(pp[0].channel_id);
      if (!ch0 || !((await chanStaff(ch0, me)) || (await chanSubbed(ch0.id, me)))) return res.status(403).json({ error: 'Subscribe to the channel to vote.' });
      let n = 0; try { n = (JSON.parse(String(pp[0].body).slice(8)).o || []).length; } catch (e) {}
      if (!Number.isInteger(opt) || opt < 0 || opt >= Math.min(n, 4)) return res.status(400).json({ error: 'Bad request.' });
      await db().query('INSERT INTO channel_votes (post_id, phone, opt) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE opt = VALUES(opt)', [pid, me, opt]);
      const pv = await chanPolls([pid], me);
      return res.json({ pv: pv[pid] });
    }
    /* ---- channel posts: edit, delete, pin. Each needs its own permission; changing somebody else's post also needs "moderate". ---- */
    if (['channel_post_edit', 'channel_post_delete', 'channel_post_pin', 'channel_post_comments'].indexOf(b.action) > -1) {
      const pid = Number(b.post) || 0;
      const [pp] = await db().query('SELECT channel_id, author FROM channel_posts WHERE id = ?', [pid]);
      if (!pp[0]) return res.status(404).json({ error: 'That post is gone.' });
      const ch = await chanRow(pp[0].channel_id);
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me);
      const need = (b.action === 'channel_post_edit' || b.action === 'channel_post_comments') ? 'edit' : b.action === 'channel_post_delete' ? 'delete' : 'pin';
      if (!au.role || !(au.perms & CP[need])) return res.status(403).json({ error: 'You do not have permission to ' + need + ' posts in this channel.' });
      if (need !== 'pin' && !chanCanModifyPost(au, me, pp[0].author, CP[need])) return res.status(403).json({ error: 'You can only ' + need + ' posts you published. The owner can give you permission to manage other admins\u2019 posts.' });
      if (b.action === 'channel_post_edit') {
        let nb = String(b.body || '').trim();
        if (!nb) return res.status(400).json({ error: 'A post cannot be empty.' });
        if (nb.length > MAX_BODY) return res.status(413).json({ error: 'That post is too large to save.' });
        const [cur] = await db().query('SELECT body FROM channel_posts WHERE id = ?', [pid]);
        const oldBody = String((cur[0] && cur[0].body) || '');
        if (/^__(poll|fwd|game|loc)__/.test(oldBody)) return res.status(400).json({ error: 'This kind of post cannot be edited.' });
        if (nb.indexOf('__media__') === 0) {
          /* text, or a new / replaced / removed picture, video or file: a new file must be one this admin uploaded to this channel */
          let mj = null; try { mj = JSON.parse(nb.slice(9)); } catch (e) {}
          const mid = Number(mj && mj.id);
          if (!mj || !Number.isInteger(mid) || mid < 1) return res.status(400).json({ error: 'Bad request.' });
          let oj = null; if (oldBody.indexOf('__media__') === 0) { try { oj = JSON.parse(oldBody.slice(9)); } catch (e) {} }
          if (oj && Number(oj.id) === mid) {
            if (typeof mj.t === 'string' && mj.t.trim()) oj.t = mj.t.trim(); else delete oj.t;
            nb = '__media__' + JSON.stringify(oj);
          } else {
            const [own] = await db().query('SELECT id FROM cloud_media WHERE id = ? AND owner = ? AND peer = ?', [mid, me, 'c:' + ch.id]);
            if (!own[0]) return res.status(400).json({ error: 'That file could not be checked. Upload it again.' });
            const clean = { id: mid, c: 1, k: ['image', 'video', 'audio', 'file'].indexOf(mj.k) > -1 ? mj.k : 'file', e: mj.e ? 1 : 0 };
            ['m', 'n'].forEach((k) => { if (typeof mj[k] === 'string') clean[k] = mj[k].slice(0, 200); });
            ['w', 'h', 's', 'd'].forEach((k) => { const n = Number(mj[k]); if (Number.isFinite(n) && n >= 0) clean[k] = Math.round(n); });
            if (typeof mj.t === 'string' && mj.t.trim()) clean.t = mj.t.trim();
            nb = '__media__' + JSON.stringify(clean);
          }
        } else if (nb.indexOf('__album__') === 0) {
          /* an album keeps its photos; only the caption can change */
          let aj = null, oa = null; try { aj = JSON.parse(nb.slice(9)); } catch (e) {}
          if (oldBody.indexOf('__album__') === 0) { try { oa = JSON.parse(oldBody.slice(9)); } catch (e) {} }
          if (!aj || !oa || !Array.isArray(oa.i)) return res.status(400).json({ error: 'Bad request.' });
          oa.t = String(aj.t || '').trim().slice(0, 600);
          nb = '__album__' + JSON.stringify(oa);
        } else if (/^__[a-z]+__/.test(nb)) {
          return res.status(400).json({ error: 'Bad request.' });
        }
        await db().query('UPDATE channel_posts SET body = ?, edited = 1 WHERE id = ?', [nb, pid]);
        { const br = chanPostBrief(nb); const [rf] = await db().query('SELECT id, group_id FROM group_messages WHERE root_post = ?', [pid]).catch(() => [[]]);
          for (const r of rf) await db().query('UPDATE group_messages SET body = ? WHERE id = ?', [CHPOST + JSON.stringify({ c: 'c:' + ch.id, n: ch.name, p: pid, k: br.k, t: br.t }), r.id]).catch(() => {}); }
        /* a picture, video or file that was replaced or removed is deleted from storage */
        const keep = mediaIdsOf(nb); await destroyCloudMedia(mediaIdsOf(oldBody).filter((i) => keep.indexOf(i) < 0));
        await chanPing(ch.id, me);
        return res.json({ ok: true, body: nb });
      }
      if (b.action === 'channel_post_delete') {
        await db().query('DELETE FROM channel_reacts WHERE post_id = ?', [pid]).catch(() => {});
        await db().query('DELETE FROM channel_views WHERE post_id = ?', [pid]).catch(() => {});
        await db().query('DELETE FROM channel_votes WHERE post_id = ?', [pid]).catch(() => {});
        const [gone] = await db().query('SELECT body FROM channel_posts WHERE id = ?', [pid]).catch(() => [[]]);
        await db().query('DELETE FROM channel_posts WHERE id = ?', [pid]);
        await discDropThread(pid);
        await db().query('UPDATE channels SET pinned_post = NULL WHERE id = ? AND pinned_post = ?', [ch.id, pid]);
        /* deleted everywhere: the post row, its reactions / views / votes, and any picture, video or file it had in storage */
        await destroyCloudMedia(mediaIdsOf(gone[0] && gone[0].body));
        await chanPing(ch.id, me);
        return res.json({ ok: true });
      }
      if (b.action === 'channel_post_comments') {
        /* only this post: its Discuss button goes away and new comments are refused. The channel's discussion group and the comments already written stay. */
        const off = b.off === true || b.off === 1;
        await db().query('UPDATE channel_posts SET no_disc = ? WHERE id = ?', [off ? 1 : 0, pid]);
        await chanPing(ch.id, me);
        return res.json({ ok: true, off });
      }
      const on = b.pin !== false;
      await db().query('UPDATE channels SET pinned_post = ? WHERE id = ?', [on ? pid : null, ch.id]);
      await chanPing(ch.id, me);
      return res.json({ ok: true, pin: on ? pid : 0 });
    }
    /* ---- views: the app reports posts that were really on screen; each person counts once per post, the owner never counts ---- */
    if (b.action === 'channel_view') {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      if (!(await chanCanRead(cid, me))) return res.status(403).json({ error: 'This is a private channel.' });
      const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 50);
      if (!ids.length) return res.json({ vw: {} });
      const [okr] = await db().query('SELECT id FROM channel_posts WHERE channel_id = ? AND id IN (?)', [cid, ids]);
      const valid = okr.map((x) => Number(x.id));
      /* the owner and admins write the posts, so they never add to the view count (passing `me` as owner switches counting off) */
      const writer = await chanStaff(ch, me);
      return res.json({ vw: await chanViews(valid, me, writer ? me : ch.owner, valid) });
    }
    /* ---- forwarding permission: can I forward this post, and may I post where I want to send it? Called before every forward. ---- */
    if (b.action === 'channel_fwd_check') {
      const src = String(b.channel || ''), pid = Number(b.post) || 0, to = String(b.to || '');
      if (!isChanId(src) || !pid) return res.status(400).json({ error: 'Bad request.' });
      const ch = await chanRow(cidOf(src));
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const [pp] = await db().query('SELECT id FROM channel_posts WHERE id = ? AND channel_id = ?', [pid, ch.id]);
      if (!pp[0]) return res.status(404).json({ error: 'That post is gone.' });
      if (!(await chanCanRead(ch.id, me))) return res.status(403).json({ error: 'This is a private channel.' });
      if (ch.no_fwd && !(await chanStaff(ch, me))) return res.status(403).json({ error: 'The channel owner restricted forwarding.', restricted: true });
      if (isChanId(to)) {
        const dc = await chanRow(cidOf(to));
        if (!dc) return res.status(404).json({ error: 'That channel no longer exists.' });
        if (!(await chanCanPost(dc, me))) return res.status(403).json({ error: 'You do not have permission to post in that channel.' });
      } else if (isGroup(to)) {
        if (!(await isMember(gid(to), me))) return res.status(403).json({ error: 'You are not in that group.' });
        if (!(await groupCanSend(gid(to), me))) return res.status(403).json({ error: 'Only admins can send messages to that group.' });
      } else if (phoneOk(to)) {
        const bs = await blockState(me, to);
        if (bs.iBlocked) return res.status(403).json({ error: 'You blocked this contact.' });
        if (bs.blockedMe) return res.status(403).json({ error: "You can't message this person." });
        if (!(await findUser(to))) return res.status(404).json({ error: "That number isn't on Zanply yet." });
      } else return res.status(400).json({ error: 'Bad request.' });
      return res.json({ ok: true });
    }
    /* ---- announcements: only the owner and admins can create, edit or remove ---- */
    if (b.action === 'channel_announce' || b.action === 'channel_announce_remove') {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      if (!((await chanAuth(ch, me)).perms & CP.announce)) return res.status(403).json({ error: 'You do not have permission to manage announcements.' });
      if (b.action === 'channel_announce_remove') {
        await db().query('UPDATE channels SET ann_title = NULL, ann_body = NULL, ann_at = NULL WHERE id = ?', [ch.id]);
        await chanPing(ch.id, me);
        return res.json({ ok: true, ann: null });
      }
      const title = String(b.title || '').trim().slice(0, 80), body = String(b.body || '').trim().slice(0, 1000);
      if (!title) return res.status(400).json({ error: 'Give the announcement a title.' });
      const at = Date.now();
      await db().query('UPDATE channels SET ann_title = ?, ann_body = ?, ann_at = ? WHERE id = ?', [title, body, at, ch.id]);
      await chanPing(ch.id, me);
      return res.json({ ok: true, ann: { title, body, at } });
    }
    /* ---- channel info / subscribe / unsubscribe / react / mute / settings ---- */
    if (['channel_info', 'channel_subscribe', 'channel_unsubscribe', 'channel_react', 'channel_react_who', 'channel_mute', 'channel_pref', 'channel_draft_get', 'channel_draft_set', 'channel_update'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      if (b.action === 'channel_react_who') {
        const pid = Number(b.post) || 0;
        const [pw] = await db().query('SELECT channel_id FROM channel_posts WHERE id = ?', [pid]);
        if (!pw[0]) return res.status(404).json({ error: 'That post is gone.' });
        if (!(await chanCanRead(pw[0].channel_id, me))) return res.status(403).json({ error: 'This is a private channel.' });
        const em = String(b.emoji || '');
        return res.json(await chanWho(pid, me, em && isOneEmoji(em) ? em : ''));
      }
      if (b.action === 'channel_react') {
        const pid = Number(b.post) || 0;
        const [pp] = await db().query('SELECT channel_id FROM channel_posts WHERE id = ?', [pid]);
        if (!pp[0]) return res.status(404).json({ error: 'That post is gone.' });
        const ch0 = await chanRow(pp[0].channel_id);
        if (!ch0 || !((await chanStaff(ch0, me)) || (await chanSubbed(ch0.id, me)))) return res.status(403).json({ error: 'Subscribe to the channel to react.' });
        const em = String(b.emoji || '');
        if (em && ch0.reacts_off) return res.status(403).json({ error: 'Reactions are turned off in this channel.', reactsOff: true });
        { const rs = chanReactSet(ch0); if (em && rs && rs.indexOf(em) < 0) return res.status(403).json({ error: 'This channel only allows certain reactions.' }); }
        if (!em) await db().query('DELETE FROM channel_reacts WHERE post_id = ? AND phone = ?', [pid, me]);
        else {
          if (!isOneEmoji(em)) return res.status(400).json({ error: 'Pick a single emoji.' });
          if (CHAN_EMOJI.indexOf(em) < 0) {
            const [dc] = await db().query('SELECT COUNT(DISTINCT emoji) AS n, SUM(emoji = ?) AS has FROM channel_reacts WHERE post_id = ?', [em, pid]);
            if (Number(dc[0].n) >= 24 && !Number(dc[0].has)) return res.status(400).json({ error: 'This post already has the maximum number of different reactions.' });
          }
          await db().query('INSERT INTO channel_reacts (post_id, phone, emoji) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE emoji = VALUES(emoji)', [pid, me, em]);
        }
        const rx = await chanReacts([pid], me);
        return res.json({ rx: rx[pid] });
      }
      if (!cid) return res.status(400).json({ error: 'Bad request.' });
      const ch = await chanRow(cid);
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const isAdm = ch.owner !== me && (await chanIsAdmin(cid, me));
      const subbed = ch.owner === me || isAdm || (await chanSubbed(cid, me));
      if (b.action === 'channel_info') {
        if (ch.is_private && !subbed && !(await chanJoinKey(ch, b.k))) return res.status(403).json({ error: 'This is a private channel. Ask the owner for a valid invite link.' });
        let muted = false, muteUntil = 0, noPreview = false;
        if (subbed) {
          const [mm] = await db().query('SELECT until_at FROM channel_mutes WHERE channel_id = ? AND phone = ?', [cid, me]);
          if (mm[0]) {
            const u = mm[0].until_at == null ? 0 : Number(mm[0].until_at);
            if (u && u <= Date.now()) await db().query('DELETE FROM channel_mutes WHERE channel_id = ? AND phone = ? AND until_at <= ?', [cid, me, Date.now()]).catch(() => {});
            else { muted = true; muteUntil = u; }
          }
          const [pf] = await db().query('SELECT no_preview FROM channel_prefs WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => [[]]);
          noPreview = !!(pf[0] && pf[0].no_preview);
        }
        const au = await chanAuth(ch, me), mine = au.role !== '';
        let linkedInfo = null;
        { const lg = await discLinked(ch); if (lg) { const [mc] = await db().query('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?', [lg.id]).catch(() => [[{ n: 0 }]]); linkedInfo = { id: 'g:' + lg.id, name: lg.name, photo_url: lg.photo_url || '', members: Number(mc[0].n) || 0, member: await isMember(lg.id, me), canUnlink: !!(au.role === 'owner' || (au.perms & CP.settings)) }; } }
        return res.json({ channel: { role: au.role, can: cpFlags(au.perms), canPost: (au.perms & CP.post) !== 0, reactsOff: !!ch.reacts_off, reactSet: chanReactSet(ch), isOwner: ch.owner === me, isAdmin: isAdm, linked: linkedInfo, slug: await chanSlugOf(ch), noFwd: !!ch.no_fwd, pin: Number(ch.pinned_post) || 0, pinInfo: await chanPinInfo(ch), ann: chanAnn(ch), id: ch.id, phone: 'c:' + ch.id, name: ch.name, description: ch.description, photo_url: ch.photo_url, subscribers: Number(ch.subscribers), is_private: !!ch.is_private, owner: ch.owner, mine, subscribed: !!subbed, muted, muteUntil, noPreview, verified: !!((await premInfo(ch.owner).catch(() => ({}))) || {}).active, key: (ch.is_private && (au.perms & CP.invites)) ? chanKey(cid, ch.invite_epoch) : '' } });
      }
      if (b.action === 'channel_subscribe') {
        if (!subbed && (await chanBanned(cid, me))) return res.status(403).json({ error: 'You can no longer join this channel.', banned: true });
        const jk = (ch.is_private && !subbed) ? await chanJoinKey(ch, b.k) : null;
        if (ch.is_private && !subbed && !jk) return res.status(403).json({ error: 'This is a private channel. Ask the owner for a valid invite link.' });
        const [ins] = await db().query('INSERT IGNORE INTO channel_subs (channel_id, phone) VALUES (?, ?)', [cid, me]);
        if (ins.affectedRows && jk && jk.invite) { /* a managed link is used up only by a NEW subscriber, and never past its limit */
          const [u] = await db().query('UPDATE channel_invites SET uses = uses + 1 WHERE id = ? AND revoked = 0 AND (expires_at IS NULL OR expires_at > ?) AND (max_uses IS NULL OR uses < max_uses)', [jk.invite, Date.now()]);
          if (!u.affectedRows) { await db().query('DELETE FROM channel_subs WHERE channel_id = ? AND phone = ?', [cid, me]); return res.status(403).json({ error: 'This invite link expired or reached its limit.' }); }
        }
        return res.json({ subscribed: true, subscribers: await chanRecount(cid) });
      }
      if (b.action === 'channel_unsubscribe') {
        if (ch.owner === me) return res.status(400).json({ error: 'You own this channel. You can delete it instead.' });
        await db().query('DELETE FROM channel_admins WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
        await db().query('DELETE FROM channel_subs WHERE channel_id = ? AND phone = ?', [cid, me]);
        await db().query('DELETE FROM channel_mutes WHERE channel_id = ? AND phone = ?', [cid, me]);
        await db().query('DELETE FROM channel_prefs WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
        await db().query('DELETE FROM channel_drafts WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => {});
        return res.json({ subscribed: false, subscribers: await chanRecount(cid) });
      }
      if (b.action === 'channel_mute') {
        if (!subbed) return res.status(403).json({ error: 'Subscribe to the channel first.' });
        if (b.muted) {
          const hrs = Number(b.hours) || 0, until = (hrs > 0 && hrs <= 24 * 366) ? Date.now() + Math.round(hrs * 3600000) : null; /* no hours = until the person turns it back on */
          await db().query('INSERT INTO channel_mutes (channel_id, phone, until_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE until_at = VALUES(until_at)', [cid, me, until]);
          return res.json({ muted: true, until: until || 0 });
        }
        await db().query('DELETE FROM channel_mutes WHERE channel_id = ? AND phone = ?', [cid, me]);
        return res.json({ muted: false });
      }
      if (b.action === 'channel_pref') {
        if (!subbed) return res.status(403).json({ error: 'Subscribe to the channel first.' });
        const np = b.no_preview ? 1 : 0;
        await db().query('INSERT INTO channel_prefs (channel_id, phone, no_preview) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE no_preview = VALUES(no_preview)', [cid, me, np]);
        return res.json({ ok: true, noPreview: !!np });
      }
      if (b.action === 'channel_draft_get' || b.action === 'channel_draft_set') {
        if (!((await chanAuth(ch, me)).perms & (CP.post | CP.schedule))) return res.status(403).json({ error: 'You do not have permission to write drafts here.' });
        if (b.action === 'channel_draft_get') {
          const [dr] = await db().query('SELECT body, UNIX_TIMESTAMP(updated_at) * 1000 AS at FROM channel_drafts WHERE channel_id = ? AND phone = ?', [cid, me]).catch(() => [[]]);
          return res.json({ draft: dr[0] ? dr[0].body : '', at: dr[0] ? Number(dr[0].at) : 0 });
        }
        const text = String(b.body || '').slice(0, 2000);
        if (!text.trim()) await db().query('DELETE FROM channel_drafts WHERE channel_id = ? AND phone = ?', [cid, me]);
        else await db().query('INSERT INTO channel_drafts (channel_id, phone, body) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE body = VALUES(body)', [cid, me, text]);
        return res.json({ ok: true });
      }
      if (b.action === 'channel_update') {
        /* every field has its own permission, and nothing is changed unless ALL requested fields are allowed */
        const au = await chanAuth(ch, me), want = [];
        if (typeof b.is_private !== 'undefined') want.push('owner');
        if (typeof b.no_fwd !== 'undefined') want.push('fwd');
        if (typeof b.reacts_off !== 'undefined' || typeof b.react_set !== 'undefined') want.push('reacts');
        if ((typeof b.name === 'string' && b.name.trim()) || typeof b.description === 'string' || typeof b.photo_url === 'string') want.push('settings');
        if (!want.length) return res.status(400).json({ error: 'Nothing to change.' });
        for (const w of want) {
          if (w === 'owner' ? au.role !== 'owner' : !(au.perms & CP[w])) return res.status(403).json({ error: w === 'owner' ? 'Only the channel owner can change this.' : 'You do not have permission to change this.' });
        }
        if (typeof b.photo_url === 'string' && b.photo_url !== '') {
          const pu = b.photo_url;
          if (!(cloudOn() && pu.length <= 300 && pu.indexOf('https://res.cloudinary.com/' + process.env.CLOUDINARY_CLOUD_NAME + '/image/upload/') === 0)) return res.status(400).json({ error: 'That picture could not be used. Try another one.' });
        }
        let rset;
        if (typeof b.react_set !== 'undefined') {
          if (b.react_set === null || (Array.isArray(b.react_set) && !b.react_set.length)) rset = null;
          else {
            const a = Array.isArray(b.react_set) ? Array.from(new Set(b.react_set.map(String))) : [];
            if (!a.length || a.length > 12 || !a.every(isOneEmoji) || JSON.stringify(a).length > 190) return res.status(400).json({ error: 'Pick up to 12 single emoji.' });
            rset = JSON.stringify(a);
          }
        }
        if (typeof b.is_private !== 'undefined') await db().query('UPDATE channels SET is_private = ? WHERE id = ?', [b.is_private ? 1 : 0, cid]);
        if (typeof b.no_fwd !== 'undefined') await db().query('UPDATE channels SET no_fwd = ? WHERE id = ?', [b.no_fwd ? 1 : 0, cid]);
        if (typeof b.reacts_off !== 'undefined') await db().query('UPDATE channels SET reacts_off = ? WHERE id = ?', [b.reacts_off ? 1 : 0, cid]);
        if (typeof rset !== 'undefined') await db().query('UPDATE channels SET react_set = ? WHERE id = ?', [rset, cid]);
        if (typeof b.name === 'string' && b.name.trim()) await db().query('UPDATE channels SET name = ? WHERE id = ?', [Array.from(b.name.trim()).slice(0, 100).join(''), cid]);
        if (typeof b.description === 'string') await db().query('UPDATE channels SET description = ? WHERE id = ?', [Array.from(b.description.trim()).slice(0, 500).join(''), cid]);
        if (typeof b.photo_url === 'string') await db().query('UPDATE channels SET photo_url = ? WHERE id = ?', [b.photo_url, cid]);
        await chanPing(cid, me);
        return res.json({ ok: true });
      }
    }
    /* ---- channel admins: each admin has their own permissions. The owner can do everything and cannot be changed.
       An admin who holds "admins" can only add admins with permissions they hold themselves (never "admins"), and can only change or remove admins they added. ---- */
    if (['channel_admins', 'channel_admin_add', 'channel_admin_set', 'channel_admin_remove'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me), isOwner = au.role === 'owner', grant = chanGrantable(au);
      if (!isOwner) return res.status(403).json({ error: 'Only the channel owner can add or remove admins.' });
      const names = async (phones) => {
        if (!phones.length) return {};
        const [pr] = await db().query('SELECT phone, name, photo_url FROM profiles WHERE phone IN (?)', [phones]).catch(() => [[]]);
        const m = {}; pr.forEach((x) => { m[x.phone] = { name: x.name || '', photo_url: x.photo_url || '' }; }); return m;
      };
      const allAdmins = async () => { const [ar] = await db().query('SELECT phone, perms, added_by FROM channel_admins WHERE channel_id = ? ORDER BY created_at ASC', [cid]); return ar; };
      const target = async () => (await allAdmins()).find((x) => safeEq(chanRef(cid, x.phone), String(b.ref || '')) || (isOwner && b.phone && x.phone === String(b.phone).replace(/[^\d+]/g, '')));
      if (b.action === 'channel_admin_add') {
        const ph = String(b.phone || '').replace(/[^\d+]/g, '');
        if (!phoneOk(ph)) return res.status(400).json({ error: 'Enter a valid phone number with the country code.' });
        if (ph === ch.owner) return res.status(400).json({ error: 'That is the channel owner.' });
        if (ph === me) return res.status(400).json({ error: 'You are already an admin.' });
        if (!(await findUser(ph))) return res.status(404).json({ error: "That number isn't on Zanply yet." });
        if (await chanBanned(cid, ph)) return res.status(400).json({ error: 'This person is banned from the channel. Unban them first.' });
        if (await chanIsAdmin(cid, ph)) return res.status(400).json({ error: 'That person is already an admin. Edit their permissions instead.' });
        const pm = typeof b.perms === 'undefined' ? (CP_DEFAULT & grant) : cpParse(b.perms);
        if (pm === null) return res.status(400).json({ error: 'Bad request.' });
        if (pm & ~grant) return res.status(403).json({ error: 'You can only give permissions you have yourself.' });
        const [cn] = await db().query('SELECT COUNT(*) AS n FROM channel_admins WHERE channel_id = ?', [cid]);
        if (Number(cn[0].n) >= 20) return res.status(400).json({ error: 'A channel can have up to 20 admins.' });
        await db().query('INSERT IGNORE INTO channel_subs (channel_id, phone) VALUES (?, ?)', [cid, ph]);
        await db().query('INSERT IGNORE INTO channel_admins (channel_id, phone, perms, added_by) VALUES (?, ?, ?, ?)', [cid, ph, pm, me]);
        await chanRecount(cid);
      }
      if (b.action === 'channel_admin_set' || b.action === 'channel_admin_remove') {
        const t = await target();
        if (!t) return res.status(404).json({ error: 'That admin was not found.' });
        if (t.phone === me) return res.status(400).json({ error: 'You cannot change your own role.' });
        if (!isOwner && (t.added_by !== me || (Number(t.perms) & CP.admins))) return res.status(403).json({ error: 'You can only change admins you added.' });
        if (b.action === 'channel_admin_remove') await db().query('DELETE FROM channel_admins WHERE channel_id = ? AND phone = ?', [cid, t.phone]);
        else {
          const pm = cpParse(b.perms);
          if (pm === null) return res.status(400).json({ error: 'Bad request.' });
          if (pm & ~grant) return res.status(403).json({ error: 'You can only give permissions you have yourself.' });
          await db().query('UPDATE channel_admins SET perms = ? WHERE channel_id = ? AND phone = ?', [pm, cid, t.phone]);
        }
      }
      const ar = await allAdmins(), nm = await names(ar.map((x) => x.phone));
      return res.json({ grantable: cpList(grant), isOwner, admins: ar.map((x) => ({ ref: chanRef(cid, x.phone), phone: isOwner ? x.phone : '', name: (nm[x.phone] && nm[x.phone].name) || '', photo_url: (nm[x.phone] && nm[x.phone].photo_url) || '',
        perms: cpList(Number(x.perms) & CP_ALL), mine: x.added_by === me, canEdit: isOwner || (x.added_by === me && !(Number(x.perms) & CP.admins)) })) });
    }
    /* ---- invitation links: the owner, or admins with "invites". The main link can only be reset by the owner; admins manage the links they made. ---- */
    if (['channel_invites', 'channel_invite_create', 'channel_invite_revoke', 'channel_invite_reset'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me), own = au.role === 'owner';
      if (!(au.perms & CP.invites)) return res.status(403).json({ error: 'You do not have permission to manage invitation links.' });
      let epoch = Number(ch.invite_epoch) || 0, made = null;
      if (b.action === 'channel_invite_reset') {
        if (!own) return res.status(403).json({ error: 'Only the channel owner can reset the main link.' });
        epoch += 1; await db().query('UPDATE channels SET invite_epoch = ? WHERE id = ?', [epoch, cid]);
      }
      if (b.action === 'channel_invite_create') {
        const label = Array.from(String(b.label || '').trim()).slice(0, 40).join('');
        const hrs = Number(b.hours) || 0, maxUses = Number(b.max_uses) || 0;
        if (hrs < 0 || hrs > 24 * 366 || maxUses < 0 || maxUses > 100000 || (maxUses && !Number.isInteger(maxUses))) return res.status(400).json({ error: 'Bad request.' });
        const [cn] = await db().query('SELECT COUNT(*) AS n FROM channel_invites WHERE channel_id = ? AND revoked = 0', [cid]);
        if (Number(cn[0].n) >= 30) return res.status(400).json({ error: 'A channel can have up to 30 active links. Revoke one first.' });
        const token = crypto.randomBytes(12).toString('base64url');
        await db().query('INSERT INTO channel_invites (channel_id, token, label, created_by, expires_at, max_uses) VALUES (?, ?, ?, ?, ?, ?)', [cid, token, label, me, hrs > 0 ? Date.now() + Math.round(hrs * 3600000) : null, maxUses > 0 ? maxUses : null]);
        made = token;
      }
      if (b.action === 'channel_invite_revoke') {
        const id = Number(b.id) || 0;
        const [r] = await db().query('SELECT created_by FROM channel_invites WHERE id = ? AND channel_id = ?', [id, cid]);
        if (!r[0]) return res.status(404).json({ error: 'That link was not found.' });
        if (!own && r[0].created_by !== me) return res.status(403).json({ error: 'You can only revoke links you made.' });
        await db().query('UPDATE channel_invites SET revoked = 1 WHERE id = ?', [id]);
      }
      const [ir] = await db().query('SELECT id, token, label, created_by, UNIX_TIMESTAMP(created_at) * 1000 AS at, expires_at, max_uses, uses, revoked FROM channel_invites WHERE channel_id = ?' + (own ? '' : ' AND created_by = ?') + ' ORDER BY id DESC LIMIT 60', own ? [cid] : [cid, me]);
      const now = Date.now();
      return res.json({ isPrivate: !!ch.is_private, canReset: own, primary: ch.is_private ? chanKey(cid, epoch) : '', made, invites: ir.map((x) => ({ id: Number(x.id), token: x.token, label: x.label, mine: x.created_by === me, at: Number(x.at) || 0,
        expires: x.expires_at ? Number(x.expires_at) : 0, maxUses: x.max_uses ? Number(x.max_uses) : 0, uses: Number(x.uses),
        state: x.revoked ? 'revoked' : (x.expires_at && Number(x.expires_at) <= now) ? 'expired' : (x.max_uses && Number(x.uses) >= Number(x.max_uses)) ? 'full' : 'active' })) });
    }
    /* ---- reactions: clear every reaction on one post (the on/off switch and allowed emoji live in channel_update) ---- */
    if (b.action === 'channel_react_clear') {
      const pid = Number(b.post) || 0;
      const [pp] = await db().query('SELECT channel_id FROM channel_posts WHERE id = ?', [pid]);
      if (!pp[0]) return res.status(404).json({ error: 'That post is gone.' });
      const ch = await chanRow(pp[0].channel_id);
      if (!ch || !((await chanAuth(ch, me)).perms & CP.reacts)) return res.status(403).json({ error: 'You do not have permission to control reactions.' });
      await db().query('DELETE FROM channel_reacts WHERE post_id = ?', [pid]);
      await chanPing(ch.id, me);
      return res.json({ ok: true });
    }
    /* ---- scheduled posts: needs both "post" and "schedule". Permissions are checked again when the post goes out. ---- */
    if (['channel_sched_add', 'channel_sched_list', 'channel_sched_cancel'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me), own = au.role === 'owner', mod = own || (au.perms & CP.moderate) !== 0;
      if (!((au.perms & CP.post) && (au.perms & CP.schedule))) return res.status(403).json({ error: 'You do not have permission to schedule posts in this channel.' });
      if (b.action === 'channel_sched_add') {
        if (CHAN_SCHED_PREMIUM && !(await isPremium(ch.owner))) return res.status(403).json({ error: 'Scheduling posts needs Zanply Premium.', premium: true });
        const body = chanSchedBody(b.body);
        if (!body) return res.status(400).json({ error: 'Only text posts and polls can be scheduled.' });
        const secs = Math.floor((Number(b.at) - Date.now()) / 1000);
        if (!(secs >= 20 && secs <= 366 * 86400)) return res.status(400).json({ error: 'Pick a time in the future (within one year).' });
        const [cn] = await db().query('SELECT COUNT(*) AS n FROM channel_sched WHERE channel_id = ? AND done = 0', [cid]);
        if (Number(cn[0].n) >= 50) return res.status(400).json({ error: 'A channel can have up to 50 scheduled posts.' });
        const [r] = await db().query('INSERT INTO channel_sched (channel_id, author, body, silent, send_at) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))', [cid, me, body, b.silent ? 1 : 0, secs]);
        return res.json({ id: Number(r.insertId), at: Number(b.at) });
      }
      if (b.action === 'channel_sched_cancel') {
        const [r] = await db().query('SELECT author FROM channel_sched WHERE id = ? AND channel_id = ? AND done IN (0, 2)', [Number(b.id) || 0, cid]);
        if (!r[0]) return res.status(404).json({ error: 'That scheduled post was not found.' });
        if (!mod && r[0].author !== me) return res.status(403).json({ error: 'You can only cancel posts you scheduled.' });
        await db().query('DELETE FROM channel_sched WHERE id = ? AND channel_id = ?', [Number(b.id) || 0, cid]);
        return res.json({ ok: true });
      }
      const [rows] = await db().query('SELECT id, author, LEFT(body, 400) AS body, silent, done, err, TIMESTAMPDIFF(SECOND, NOW(), send_at) AS secs FROM channel_sched WHERE channel_id = ? AND (done = 0 OR (done = 2 AND send_at > DATE_SUB(NOW(), INTERVAL 2 DAY)))' + (mod ? '' : ' AND author = ?') + ' ORDER BY send_at LIMIT 60', mod ? [cid] : [cid, me]);
      const prev = (t) => { t = String(t || ''); if (t.indexOf('__poll__') === 0) { try { return '\u{1F4CA} ' + String(JSON.parse(t.slice(8)).q || 'Poll'); } catch (e) { return '\u{1F4CA} Poll'; } } return t; };
      return res.json({ items: rows.map((x) => ({ id: Number(x.id), text: prev(x.body).replace(/\s+/g, ' ').trim().slice(0, 140), mine: x.author === me, silent: !!x.silent, failed: x.done === 2, err: x.err, at: Date.now() + Number(x.secs) * 1000 })) });
    }
    /* ---- analytics + subscriber management (owner and admins), all from real data ---- */
    if (['channel_stats', 'channel_members', 'channel_member_remove', 'channel_member_ban', 'channel_bans', 'channel_member_unban'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me); /* analytics: any admin. Subscriber management: only with "subs". */
      if (b.action === 'channel_stats' ? !au.role : !(au.perms & CP.subs)) return res.status(403).json({ error: b.action === 'channel_stats' ? 'Only the channel owner and admins can see this.' : 'You do not have permission to manage subscribers.' });
      const refOf = (ph) => chanRef(cid, ph);
      if (b.action === 'channel_stats') {
        const one = async (sql, args) => { const [r] = await db().query(sql, args).catch(() => [[{}]]); return r[0] || {}; };
        const subs = Number((await one('SELECT COUNT(*) AS n FROM channel_subs WHERE channel_id = ?', [cid])).n) || 0;
        const n7 = Number((await one('SELECT COUNT(*) AS n FROM channel_subs WHERE channel_id = ? AND created_at >= (NOW() - INTERVAL 7 DAY)', [cid])).n) || 0;
        const n30 = Number((await one('SELECT COUNT(*) AS n FROM channel_subs WHERE channel_id = ? AND created_at >= (NOW() - INTERVAL 30 DAY)', [cid])).n) || 0;
        const [dr] = await db().query('SELECT DATE_FORMAT(created_at, \'%Y-%m-%d\') AS d, COUNT(*) AS n FROM channel_subs WHERE channel_id = ? AND created_at >= (NOW() - INTERVAL 13 DAY) GROUP BY d', [cid]).catch(() => [[]]);
        const dm = {}; dr.forEach((x) => { dm[x.d] = Number(x.n); });
        const growth = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); growth.push({ d, n: dm[d] || 0 }); }
        const posts = Number((await one('SELECT COUNT(*) AS n FROM channel_posts WHERE channel_id = ?', [cid])).n) || 0;
        const posts7 = Number((await one('SELECT COUNT(*) AS n FROM channel_posts WHERE channel_id = ? AND created_at >= (NOW() - INTERVAL 7 DAY)', [cid])).n) || 0;
        const vw = await one('SELECT COUNT(*) AS n, COUNT(DISTINCT v.phone) AS u FROM channel_views v JOIN channel_posts p ON p.id = v.post_id WHERE p.channel_id = ?', [cid]);
        const [re] = await db().query('SELECT r.emoji AS e, COUNT(*) AS n FROM channel_reacts r JOIN channel_posts p ON p.id = r.post_id WHERE p.channel_id = ? GROUP BY r.emoji ORDER BY n DESC LIMIT 8', [cid]).catch(() => [[]]);
        const [rp] = await db().query('SELECT id, LEFT(body, 80) AS body, created_at FROM channel_posts WHERE channel_id = ? ORDER BY id DESC LIMIT 100', [cid]).catch(() => [[]]);
        const ids = rp.map((x) => Number(x.id)); const pv = {}, pr = {};
        if (ids.length) {
          const [a1] = await db().query('SELECT post_id, COUNT(*) AS n FROM channel_views WHERE post_id IN (?) GROUP BY post_id', [ids]).catch(() => [[]]); a1.forEach((x) => { pv[x.post_id] = Number(x.n); });
          const [a2] = await db().query('SELECT post_id, COUNT(*) AS n FROM channel_reacts WHERE post_id IN (?) GROUP BY post_id', [ids]).catch(() => [[]]); a2.forEach((x) => { pr[x.post_id] = Number(x.n); });
        }
        const top = rp.map((x) => ({ id: Number(x.id), text: String(x.body || ''), at: x.created_at, views: pv[x.id] || 0, reactions: pr[x.id] || 0 })).sort((a, c) => (c.views + c.reactions) - (a.views + a.reactions)).slice(0, 5);
        /* the single most viewed and most reacted post of the whole channel (real counts) */
        const postStat = async (sql) => {
          const [r] = await db().query(sql, [cid]).catch(() => [[]]); if (!r[0]) return null;
          const id = Number(r[0].post_id), [pp] = await db().query('SELECT body, created_at FROM channel_posts WHERE id = ?', [id]).catch(() => [[]]); if (!pp[0]) return null;
          const v1 = await one('SELECT COUNT(*) AS n FROM channel_views WHERE post_id = ?', [id]), r1 = await one('SELECT COUNT(*) AS n FROM channel_reacts WHERE post_id = ?', [id]);
          let t = String(pp[0].body || '');
          if (t.indexOf('__poll__') === 0) { try { t = '\u{1F4CA} ' + String(JSON.parse(t.slice(8)).q || 'Poll'); } catch (e) { t = '\u{1F4CA} Poll'; } }
          else if (t.indexOf('__media__') === 0) { let cap = ''; try { cap = String(JSON.parse(t.slice(9)).t || ''); } catch (e) {} t = '\u{1F4F7} ' + (cap || 'Media'); }
          else if (t.indexOf('__album__') === 0) { let cap = ''; try { cap = String(JSON.parse(t.slice(9)).t || ''); } catch (e) {} t = '\u{1F5BC} ' + (cap || 'Photo album'); }
          else if (t.indexOf('__fwd__') === 0) t = 'Forwarded post';
          return { id, text: t.replace(/\s+/g, ' ').trim().slice(0, 120), at: pp[0].created_at, views: Number(v1.n) || 0, reactions: Number(r1.n) || 0 };
        };
        const mostViewed = await postStat('SELECT v.post_id, COUNT(*) AS n FROM channel_views v JOIN channel_posts p ON p.id = v.post_id WHERE p.channel_id = ? GROUP BY v.post_id ORDER BY n DESC, v.post_id DESC LIMIT 1');
        const mostReacted = await postStat('SELECT r.post_id, COUNT(*) AS n FROM channel_reacts r JOIN channel_posts p ON p.id = r.post_id WHERE p.channel_id = ? GROUP BY r.post_id ORDER BY n DESC, r.post_id DESC LIMIT 1');
        const views = Number(vw.n) || 0, rtot = re.reduce((t, x) => t + Number(x.n), 0);
        let comments = 0; { const lgS = await discLinked(ch); if (lgS) { const cc = await one('SELECT COUNT(*) AS n FROM group_messages gm JOIN channel_posts p ON p.id = gm.tp WHERE gm.group_id = ? AND gm.root_post IS NULL AND p.channel_id = ?', [lgS.id, cid]); comments = Number(cc.n) || 0; } }
        return res.json({ stats: { comments, subs, new7: n7, new30: n30, growth, posts, posts7, views, viewers: Number(vw.u) || 0, avgViews: posts ? Math.round((views / posts) * 10) / 10 : 0,
          reach: posts && subs ? Math.round((views / posts / subs) * 1000) / 10 : 0, reactions: rtot, reactionsBy: re.map((x) => ({ e: x.e, n: Number(x.n) })), top, mostViewed, mostReacted } });
      }
      if (b.action === 'channel_members') {
        const off = Math.max(0, parseInt(b.offset, 10) || 0);
        const [tot] = await db().query('SELECT COUNT(*) AS n FROM channel_subs WHERE channel_id = ?', [cid]);
        const [sr] = await db().query('SELECT s.phone, s.created_at, p.name, p.username, p.photo_url FROM channel_subs s LEFT JOIN profiles p ON p.phone = s.phone WHERE s.channel_id = ? ORDER BY s.created_at DESC LIMIT 61 OFFSET ?', [cid, off]);
        const [ad] = await db().query('SELECT phone FROM channel_admins WHERE channel_id = ?', [cid]).catch(() => [[]]);
        const adm = new Set(ad.map((x) => x.phone));
        return res.json({ total: Number(tot[0].n), more: sr.length > 60, members: sr.slice(0, 60).map((x) => ({ ref: refOf(x.phone), name: x.name || x.username || 'Subscriber', photo_url: x.photo_url || '', joined: x.created_at, role: x.phone === ch.owner ? 'owner' : (adm.has(x.phone) ? 'admin' : ''), you: x.phone === me })) });
      }
      if (b.action === 'channel_bans') {
        const [bl] = await db().query('SELECT b.phone, b.created_at, p.name, p.username, p.photo_url FROM channel_bans b LEFT JOIN profiles p ON p.phone = b.phone WHERE b.channel_id = ? ORDER BY b.created_at DESC LIMIT 100', [cid]);
        return res.json({ bans: bl.map((x) => ({ ref: refOf(x.phone), name: x.name || x.username || 'Subscriber', photo_url: x.photo_url || '', at: x.created_at })) });
      }
      if (b.action === 'channel_member_unban') {
        const [bl] = await db().query('SELECT phone FROM channel_bans WHERE channel_id = ?', [cid]);
        const hit = bl.find((x) => safeEq(refOf(x.phone), String(b.ref || '')));
        if (!hit) return res.status(404).json({ error: 'That person is not banned.' });
        await db().query('DELETE FROM channel_bans WHERE channel_id = ? AND phone = ?', [cid, hit.phone]);
        return res.json({ ok: true });
      }
      /* channel_member_remove (they may come back) and channel_member_ban (they cannot) */
      const [all] = await db().query('SELECT phone FROM channel_subs WHERE channel_id = ?', [cid]);
      const hit = all.find((x) => safeEq(refOf(x.phone), String(b.ref || '')));
      if (!hit) return res.status(404).json({ error: 'That subscriber is no longer in the channel.' });
      if (hit.phone === ch.owner) return res.status(403).json({ error: "You can't remove the channel owner." });
      if (hit.phone === me) return res.status(400).json({ error: 'Use Leave channel to remove yourself.' });
      const tAdmin = await chanIsAdmin(cid, hit.phone);
      if (tAdmin && au.role !== 'owner') return res.status(403).json({ error: 'Only the owner can remove an admin.' });
      await db().query('DELETE FROM channel_admins WHERE channel_id = ? AND phone = ?', [cid, hit.phone]).catch(() => {});
      await db().query('DELETE FROM channel_subs WHERE channel_id = ? AND phone = ?', [cid, hit.phone]);
      await db().query('DELETE FROM channel_mutes WHERE channel_id = ? AND phone = ?', [cid, hit.phone]).catch(() => {});
      await db().query('DELETE FROM channel_drafts WHERE channel_id = ? AND phone = ?', [cid, hit.phone]).catch(() => {});
      if (b.action === 'channel_member_ban') await db().query('INSERT IGNORE INTO channel_bans (channel_id, phone, banned_by) VALUES (?, ?, ?)', [cid, hit.phone, me]);
      return res.json({ ok: true, subscribers: await chanRecount(cid) });
    }
    /* ---- Patch 3: linked discussion groups. Linking is for the owner and admins who may change channel settings, and only with a group they own or administer.
       Reading and writing comments always needs membership of the linked group: being subscribed to the channel never opens the group. ---- */
    if (b.action === 'channel_resolve') {
      const sl = String(b.slug || '');
      if (!/^[A-Za-z]{13}$/.test(sl)) return res.status(404).json({ error: 'This channel link does not work.' });
      const [rr] = await db().query('SELECT id FROM channels WHERE slug = ?', [sl]);
      if (!rr[0]) return res.status(404).json({ error: 'This channel link does not work. The channel may have been deleted.' });
      return res.json({ id: 'c:' + rr[0].id });
    }
    if (['channel_link_groups', 'channel_link_set', 'channel_link_remove'].indexOf(b.action) > -1) {
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const au = await chanAuth(ch, me);
      if (!au.role || !(au.perms & CP.settings)) return res.status(403).json({ error: 'Only the channel owner and admins who can change settings can link a discussion group.' });
      if (b.action === 'channel_link_groups') {
        const [gs] = await db().query(
          `SELECT g.id, g.name, g.photo_url, g.creator, (SELECT COUNT(*) FROM group_members x WHERE x.group_id = g.id) AS n,
             EXISTS (SELECT 1 FROM channels c2 WHERE c2.linked_group = g.id AND c2.id <> ?) AS taken
           FROM chat_groups g JOIN group_members m ON m.group_id = g.id AND m.phone = ? WHERE (g.creator = ? OR m.role = 'admin') ORDER BY g.id DESC LIMIT 100`, [cid, me, me]);
        return res.json({ current: Number(ch.linked_group) || 0, groups: gs.filter((g) => !Number(g.taken)).map((g) => ({ id: 'g:' + g.id, name: g.name, photo_url: g.photo_url || '', members: Number(g.n), owner: g.creator === me })) });
      }
      if (b.action === 'channel_link_remove') {
        await db().query('UPDATE channels SET linked_group = NULL WHERE id = ?', [cid]);
        await chanPing(cid, me);
        return res.json({ ok: true });
      }
      if (!isGroup(String(b.group || ''))) return res.status(400).json({ error: 'Pick a group.' });
      const g = gid(String(b.group));
      const [gx] = await db().query('SELECT id, name, photo_url FROM chat_groups WHERE id = ?', [g]);
      if (!gx[0]) return res.status(404).json({ error: 'That group no longer exists.' });
      if (!(await groupIsAdmin(g, me))) return res.status(403).json({ error: 'You can only link a group you own or manage as an admin.' });
      const [tk] = await db().query('SELECT id FROM channels WHERE linked_group = ? AND id <> ? LIMIT 1', [g, cid]);
      if (tk[0]) return res.status(409).json({ error: 'That group is already the discussion group of another channel.' });
      await db().query('UPDATE channels SET linked_group = ? WHERE id = ?', [g, cid]);
      await chanPing(cid, me);
      const [mc] = await db().query('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?', [g]);
      return res.json({ ok: true, linked: { id: 'g:' + g, name: gx[0].name, photo_url: gx[0].photo_url || '', members: Number(mc[0].n) || 0, member: true, canUnlink: true } });
    }
    if (['disc_thread', 'disc_send', 'disc_react'].indexOf(b.action) > -1) {
      const brief = (r) => ({ id: Number(r.id), name: r.name, photo_url: r.photo_url || '' });
      if (b.action === 'disc_react') {
        const mid = Number(b.msg) || 0;
        const [mr] = await db().query('SELECT id, group_id, tp FROM group_messages WHERE id = ?', [mid]);
        if (!mr[0] || !mr[0].tp) return res.status(404).json({ error: 'That comment is gone.' });
        if (!(await isMember(Number(mr[0].group_id), me))) return res.status(403).json({ error: 'Join the discussion group to react.' });
        const em = String(b.emoji || '');
        if (!em) await db().query('DELETE FROM group_msg_reacts WHERE msg_id = ? AND phone = ?', [mid, me]);
        else {
          if (!isOneEmoji(em)) return res.status(400).json({ error: 'Pick a single emoji.' });
          if (CHAN_EMOJI.indexOf(em) < 0) { const [dc] = await db().query('SELECT COUNT(DISTINCT emoji) AS n, SUM(emoji = ?) AS has FROM group_msg_reacts WHERE msg_id = ?', [em, mid]); if (Number(dc[0].n) >= 24 && !Number(dc[0].has)) return res.status(400).json({ error: 'This comment already has the maximum number of different reactions.' }); }
          await db().query('INSERT INTO group_msg_reacts (msg_id, phone, emoji) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE emoji = VALUES(emoji)', [mid, me, em]);
        }
        const rx = await discReacts([mid], me);
        await discSignalGroup(Number(mr[0].group_id), me);
        return res.json({ rx: rx[mid] });
      }
      const cid = isChanId(String(b.channel || '')) ? cidOf(b.channel) : (parseInt(b.channel, 10) || 0);
      const pid = Number(b.post) || 0;
      const ch = cid ? await chanRow(cid) : null;
      if (!ch) return res.status(404).json({ error: 'This channel no longer exists.', gone: true });
      const [pp] = await db().query('SELECT id, author, body, no_disc FROM channel_posts WHERE id = ? AND channel_id = ?', [pid, cid]);
      if (!pp[0]) return res.status(404).json({ error: 'That post is gone.' });
      if (Number(pp[0].no_disc)) return res.status(403).json({ error: 'Comments are turned off for this post.', off: true });
      const lg = await discLinked(ch);
      if (!lg) return res.status(404).json({ error: 'This channel has no discussion group.', unlinked: true });
      const member = await isMember(lg.id, me);
      if (!member && !(await chanCanRead(cid, me))) return res.status(403).json({ error: 'This is a private channel.' });
      const shape = async (rows) => {
        const nm = await displayNames(Array.from(new Set(rows.map((x) => x.sender))).filter((p) => !/^c:/.test(p))).catch(() => ({}));
        const hid = {}; const ph = Array.from(new Set(rows.map((x) => x.sender))).filter((p) => !/^c:/.test(p));
        if (ph.length) { const [pv] = await db().query('SELECT phone, privacy FROM profiles WHERE phone IN (?)', [ph]).catch(() => [[]]); pv.forEach((x) => { if (parsePv(x.privacy).hidePhone) hid[x.phone] = true; }); }
        return rows.map((x) => ({ id: Number(x.id), mine: x.sender === me, from: nm[x.sender] || (hid[x.sender] ? 'Zanply user' : x.sender), body: x.body, at: x.created_at, rp: x.rp ? Number(x.rp) : 0 }));
      };
      if (b.action === 'disc_thread') {
        const counts = await discCounts(lg.id, [pid]);
        if (!member) return res.json({ linked: true, member: false, group: Object.assign(brief(lg), { joinable: !!lg.username, username: lg.username || '' }), count: counts[pid] || 0, post: chanPostBrief(pp[0].body), messages: [] });
        const root = await discEnsureRoot(ch, lg.id, pid, null);
        const [rows] = await db().query('SELECT id, sender, body, created_at, rp FROM group_messages WHERE group_id = ? AND tp = ? AND root_post IS NULL ORDER BY id ASC LIMIT 1000', [lg.id, pid]);
        const rx = await discReacts(rows.map((x) => Number(x.id)).concat(root ? [root.id] : []), me);
        const mcn = await db().query('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?', [lg.id]).then((x) => Number(x[0][0].n) || 0).catch(() => 0);
        return res.json({ linked: true, member: true, group: Object.assign(brief(lg), { members: mcn }), post: chanPostBrief(pp[0].body), root: root ? root.id : 0, count: counts[pid] || 0, canSend: await groupCanSend(lg.id, me), rx, messages: await shape(rows) });
      }
      /* disc_send */
      if (!member) return res.status(403).json({ error: 'Join the discussion group to write here.', notMember: true });
      if (!(await groupCanSend(lg.id, me))) return res.status(403).json({ error: 'Only admins can write in this discussion group.' });
      if (await chanBanned(cid, me)) return res.status(403).json({ error: 'You cannot write here.' });
      let body = String(b.body || '').trim();
      if (!body) return res.status(400).json({ error: 'Write something first.' });
      if (body.length > MAX_BODY) return res.status(413).json({ error: 'That message is too large to send.' });
      if (body.indexOf('__loc__') === 0) {
        let lj = null; try { lj = JSON.parse(body.slice(7)); } catch (e) {}
        const la = Number(lj && lj.lat), lo = Number(lj && lj.lng);
        if (!Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) return res.status(400).json({ error: 'That location could not be used.' });
        const lcl = { lat: +la.toFixed(6), lng: +lo.toFixed(6) };
        if (typeof lj.t === 'string' && lj.t.trim()) lcl.t = lj.t.trim().slice(0, 600); /* the caption stays inside the same message, like media captions */
        body = '__loc__' + JSON.stringify(lcl);
      } else if (/^__[a-z]+__/.test(body)) {
        if (body.indexOf('__media__') !== 0) return res.status(400).json({ error: 'Bad request.' });
        let mj = null; try { mj = JSON.parse(body.slice(9)); } catch (e) {}
        const mid = Number(mj && mj.id);
        if (!mj || !Number.isInteger(mid) || mid < 1) return res.status(400).json({ error: 'Bad request.' });
        const [own] = await db().query('SELECT id FROM cloud_media WHERE id = ? AND owner = ? AND peer = ?', [mid, me, 'g:' + lg.id]);
        if (!own[0]) return res.status(400).json({ error: 'That file could not be checked. Upload it again.' });
        const clean = { id: mid, c: 1, k: ['image', 'video', 'audio', 'file'].indexOf(mj.k) > -1 ? mj.k : 'file', e: 0 };
        ['m', 'n'].forEach((k) => { if (typeof mj[k] === 'string') clean[k] = mj[k].slice(0, 200); });
        ['w', 'h', 's', 'd'].forEach((k) => { const n = Number(mj[k]); if (Number.isFinite(n) && n >= 0) clean[k] = Math.round(n); });
        if (typeof mj.t === 'string' && mj.t.trim()) clean.t = mj.t.trim().slice(0, 600);
        body = '__media__' + JSON.stringify(clean);
      }
      const root = await discEnsureRoot(ch, lg.id, pid, null);
      if (!root) return res.status(404).json({ error: 'That post is gone.' });
      let parent = root.id, parentSender = '';
      const want = Number(b.reply_to) || 0;
      if (want) {
        const [pm] = await db().query('SELECT id, sender FROM group_messages WHERE id = ? AND group_id = ? AND tp = ?', [want, lg.id, pid]);
        if (!pm[0]) return res.status(400).json({ error: 'The comment you are answering is gone.' });
        parent = Number(pm[0].id); parentSender = pm[0].sender;
      }
      const [ins] = await db().query('INSERT INTO group_messages (group_id, sender, body, tp, rp) VALUES (?, ?, ?, ?, ?)', [lg.id, me, body, pid, parent]);
      await discSignalGroup(lg.id, me);
      await discNotify(lg.id, lg.name, me, pid, parentSender, body, pp[0].author || ch.owner);
      const counts = await discCounts(lg.id, [pid]);
      return res.json({ message: { id: Number(ins.insertId), mine: true, from: '', body, at: new Date().toISOString(), rp: parent }, count: counts[pid] || 0 });
    }
    if (b.action === 'channel_list') {
      const [r] = await db().query('SELECT c.id, c.name, c.description, c.photo_url, c.subscribers, c.owner, (SELECT 1 FROM channel_admins a WHERE a.channel_id = c.id AND a.phone = ?) AS adm FROM channels c JOIN channel_subs s ON s.channel_id = c.id WHERE s.phone = ? ORDER BY c.id DESC LIMIT 200', [me, me]);
      return res.json({ channels: r.map((x) => ({ id: x.id, name: x.name, description: x.description, photo_url: x.photo_url, subscribers: x.subscribers, mine: x.owner === me || !!x.adm })) });
    }
    // Two-step verification PIN (needs an email on the profile, because email + PIN are used to recover chats).
    if (b.action === 'ts_status') {
      const [t] = await db().query('SELECT phone FROM two_step WHERE phone = ?', [me]);
      return res.json({ enabled: !!t[0] });
    }
    if (b.action === 'ts_set') {
      const pin = String(b.pin || '');
      if (!/^\d{6}$/.test(pin)) return res.status(400).json({ error: 'The PIN must be 6 digits.' });
      const [p] = await db().query('SELECT email FROM profiles WHERE phone = ?', [me]);
      if (!p[0] || !p[0].email) return res.status(400).json({ error: 'Please add your email address to be able to add Two-Step-Verification.', needEmail: true });
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(pin, salt, 32).toString('hex');
      await db().query('INSERT INTO two_step (phone, salt, hash) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE salt = VALUES(salt), hash = VALUES(hash)', [me, salt, hash]);
      return res.json({ enabled: true });
    }
    if (b.action === 'ts_off_send') {
      const [t] = await db().query('SELECT phone FROM two_step WHERE phone = ?', [me]);
      if (!t[0]) return res.json({ enabled: false });
      const [p] = await db().query('SELECT email FROM profiles WHERE phone = ?', [me]);
      const em = p[0] && p[0].email ? String(p[0].email).toLowerCase() : '';
      if (!em) return res.status(400).json({ error: 'Add your email address first.', needEmail: true });
      await db().query(`CREATE TABLE IF NOT EXISTS email_otps (id BIGINT AUTO_INCREMENT PRIMARY KEY, owner VARCHAR(20) NOT NULL, email VARCHAR(120) NOT NULL, code_hash CHAR(64) NOT NULL, tries INT NOT NULL DEFAULT 0, used TINYINT NOT NULL DEFAULT 0, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, expires_at TIMESTAMP NOT NULL, INDEX idx_o (owner))`);
      const [cnt] = await db().query('SELECT COUNT(*) AS n FROM email_otps WHERE owner = ? AND created_at > (NOW() - INTERVAL 1 DAY)', [me]);
      if (cnt[0].n >= 8) return res.status(429).json({ error: 'You have reached today\u2019s limit for code requests. Try again tomorrow.' });
      const code = String(crypto.randomInt(100000, 1000000));
      try { await sendCodeEmail(em, code); } catch (e) { return res.status(502).json({ error: e.message || 'Could not send the code.' }); }
      await db().query('INSERT INTO email_otps (owner, email, code_hash, expires_at) VALUES (?, ?, ?, NOW() + INTERVAL 10 MINUTE)', [me, 'ts-off:' + em, sha(code + SECRET)]);
      return res.json({ ok: true, email: em });
    }
    if (b.action === 'ts_off') {
      const code = String(b.code || '').trim();
      if (!/^\d{6}$/.test(code)) return res.status(400).json({ error: 'Enter the 6-digit code from your email.' });
      const [p] = await db().query('SELECT email FROM profiles WHERE phone = ?', [me]);
      const em = p[0] && p[0].email ? String(p[0].email).toLowerCase() : '';
      const [rows] = await db().query('SELECT id, code_hash, tries, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS secs FROM email_otps WHERE owner = ? AND email = ? AND used = 0 ORDER BY id DESC LIMIT 1', [me, 'ts-off:' + em]);
      const o = rows[0];
      if (!o) return res.status(400).json({ error: 'Ask for a new code first.' });
      if (o.secs <= 0) return res.status(400).json({ error: 'That code has expired. Ask for a new one.' });
      if (o.tries >= 5) return res.status(429).json({ error: 'Too many wrong tries. Ask for a new code.' });
      if (sha(code + SECRET) !== o.code_hash) { await db().query('UPDATE email_otps SET tries = tries + 1 WHERE id = ?', [o.id]); return res.status(400).json({ error: 'Wrong code. Try again.' }); }
      await db().query('UPDATE email_otps SET used = 1 WHERE owner = ?', [me]);
      await db().query('DELETE FROM two_step WHERE phone = ?', [me]);
      return res.json({ enabled: false });
    }
    /* Delete account: the reason is kept anonymously (no phone, no name); everything that belongs to the account is erased */
    if (b.action === 'account_delete') {
      const reason = String(b.reason || '').slice(0, 1000).trim();
      const run = async (sql, p) => { try { await db().query(sql, p); } catch (e) {} };
      if (reason) { await run('CREATE TABLE IF NOT EXISTS delete_feedback (id BIGINT AUTO_INCREMENT PRIMARY KEY, reason TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)'); await run('INSERT INTO delete_feedback (reason) VALUES (?)', [reason]); }
      let myGroups = [], myChannels = [], myStatuses = [];
      try { [myGroups] = await db().query('SELECT id FROM chat_groups WHERE creator = ?', [me]); } catch (e) {}
      try { [myChannels] = await db().query('SELECT id FROM channels WHERE owner = ?', [me]); } catch (e) {}
      try { [myStatuses] = await db().query('SELECT id FROM statuses WHERE owner = ?', [me]); } catch (e) {}
      if (myGroups.length) { const ids = myGroups.map((g) => g.id); await run('DELETE FROM group_messages WHERE group_id IN (?)', [ids]); await run('DELETE FROM group_members WHERE group_id IN (?)', [ids]); await run('DELETE FROM chat_groups WHERE id IN (?)', [ids]); }
      if (myChannels.length) { const ids = myChannels.map((g) => g.id); await run('DELETE FROM channel_admins WHERE channel_id IN (?)', [ids]); await run('DELETE FROM channel_invites WHERE channel_id IN (?)', [ids]); await run('DELETE FROM channel_bans WHERE channel_id IN (?)', [ids]); await run('DELETE FROM channel_sched WHERE channel_id IN (?)', [ids]); await run('DELETE FROM channel_subs WHERE channel_id IN (?)', [ids]); await run('DELETE FROM channels WHERE id IN (?)', [ids]); }
      if (myStatuses.length) { const ids = myStatuses.map((g) => g.id); await run('DELETE FROM status_likes WHERE status_id IN (?)', [ids]); await run('DELETE FROM status_views WHERE status_id IN (?)', [ids]); }
      const jobs = [
        ['DELETE FROM msg_reacts WHERE phone = ? OR msg_id IN (SELECT id FROM messages WHERE sender = ? OR receiver = ?)', [me, me, me]], ['DELETE FROM messages WHERE sender = ? OR receiver = ?', [me, me]], ['DELETE FROM group_messages WHERE sender = ?', [me]], ['DELETE FROM group_members WHERE phone = ?', [me]],
        ['DELETE FROM channel_subs WHERE phone = ?', [me]], ['DELETE FROM channel_admins WHERE phone = ?', [me]], ['DELETE FROM channel_sched WHERE author = ?', [me]], ['DELETE FROM channel_bans WHERE phone = ?', [me]], ['DELETE FROM statuses WHERE owner = ?', [me]], ['DELETE FROM status_likes WHERE viewer = ?', [me]], ['DELETE FROM status_views WHERE viewer = ?', [me]],
        ['DELETE FROM blocks WHERE blocker = ? OR blocked = ?', [me, me]], ['DELETE FROM saved_contacts WHERE owner = ? OR phone = ?', [me, me]],
        ['DELETE FROM chat_walls WHERE owner = ? OR peer = ?', [me, me]], ['DELETE FROM chat_deleted WHERE owner = ? OR peer = ?', [me, me]], ['DELETE FROM media WHERE owner = ? OR peer = ?', [me, me]], ['DELETE FROM cloud_media WHERE owner = ? OR peer = ?', [me, me]],
        ['DELETE FROM push_subs WHERE phone = ?', [me]], ['DELETE FROM fcm_tokens WHERE phone = ?', [me]], ['DELETE FROM user_keys WHERE phone = ?', [me]], ['DELETE FROM two_step WHERE phone = ?', [me]],
        ['DELETE FROM premium WHERE phone = ?', [me]], ['DELETE FROM chat_backups WHERE phone = ?', [me]], ['DELETE FROM passkeys WHERE phone = ?', [me]], ['DELETE FROM email_otps WHERE owner = ?', [me]], ['DELETE FROM phone_otps WHERE owner = ?', [me]],
        ['DELETE FROM reports WHERE reporter = ?', [me]], ['DELETE FROM profiles WHERE phone = ?', [me]], ['DELETE FROM users WHERE phone = ?', [me]]];
      for (const [q, p] of jobs) await run(q, p);
      return res.json({ ok: true });
    }

    return NEXT;
};
