// Part of /api/chat: some of its actions. Returns NEXT when the action belongs to a later file.
const crypto = require('crypto');
const rt = require('./_realtime');
const { isPremium, parsePv } = require('./_push_and_premium');
const { cloud, cloudOn, db } = require('./_database');
const { displayNames, findUser, parseExtra, phoneOk } = require('./_profiles');
const { MAX_GROUP, MAX_GROUP_PREM, chanCanPost, chanCanRead, chanRow, cidOf, gid, isChanId, isGroup, lpFetch, lpHits, lpMeta, lpTable } = require('./_channel_helpers');
const { blockState, cleanDesc, cleanGroupUser, cleanUrl, groupCanSend, groupCtx, groupUserTaken, isMember, parsePerms } = require('./_message_notifications');
const NEXT = require('./_route_skip');

module.exports = async (req, res, b, me) => {
    if (b.action === 'group_create') {
      const name = Array.from(String(b.name || '').trim()).slice(0, 250).join('');
      if (!name) return res.status(400).json({ error: 'Give the group a name.' });
      { const lim = (await isPremium(me)) ? 10 : 2; const [og] = await db().query('SELECT COUNT(*) AS n FROM chat_groups WHERE creator = ?', [me]); if (Number(og[0].n) >= lim) return res.status(403).json({ error: lim === 2 ? 'To create a 3rd Group you have to subscribe to Zanply Premium' : 'You reached the limit of 10 groups.', premium: true }); }
      const wanted = Array.from(new Set((Array.isArray(b.members) ? b.members : []).filter((p) => phoneOk(p) && p !== me))).slice(0, ((await isPremium(me)) ? MAX_GROUP_PREM : MAX_GROUP) - 1);
      if (!wanted.length) return res.status(400).json({ error: 'Add at least one member.' });
      const [found] = await db().query('SELECT phone FROM users WHERE phone IN (?)', [wanted]);
      const members = found.map((x) => x.phone);
      if (!members.length) return res.status(400).json({ error: 'None of those people are on Zanply.' });
      const gun = cleanGroupUser(b.username);
      if (gun && (await groupUserTaken(gun, 0))) return res.status(409).json({ error: 'That group username is taken. Pick another one.' });
      const gdesc = cleanDesc(b.description), gphoto = cleanUrl(b.photo_url);
      const [g] = await db().query('INSERT INTO chat_groups (name, creator, username, description, photo_url) VALUES (?, ?, ?, ?, ?)', [name, me, gun, gdesc, gphoto]);
      const rows = [me].concat(members).map((p) => [g.insertId, p]);
      await db().query('INSERT INTO group_members (group_id, phone) VALUES ?', [rows]);
      return res.json({ group: { phone: 'g:' + g.insertId, name, group: true, members: rows.length, photo_url: gphoto, username: gun } });
    }
    if (b.action === 'group_info') {
      if (!isGroup(b.group)) return res.status(403).json({ error: 'You are not in this group.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      const [gr] = await db().query('SELECT name, creator, username, description, photo_url FROM chat_groups WHERE id = ?', [g]);
      const [m] = await db().query('SELECT phone, role FROM group_members WHERE group_id = ?', [g]);
      const phones = m.map((x) => x.phone), mdn = await displayNames(phones), unm = {}, hid = {};
      if (phones.length) {
        const [pr] = await db().query('SELECT phone, username, extra, privacy FROM profiles WHERE phone IN (?)', [phones]).catch(() => [[]]);
        pr.forEach((x) => { if (x.username && parseExtra(x.extra).acct !== 'business') unm[x.phone] = x.username; if (parsePv(x.privacy).hidePhone) hid[x.phone] = true; });
      }
      let pending = 0;
      if (ctx.can('approve')) { const [pc] = await db().query('SELECT COUNT(*) AS n FROM group_requests WHERE group_id = ?', [g]).catch(() => [[{ n: 0 }]]); pending = Number(pc[0].n) || 0; }
      const gg = gr[0] || {}, admins = [gg.creator].concat(m.filter((x) => x.role === 'admin' && x.phone !== gg.creator).map((x) => x.phone));
      return res.json({ name: gg.name || '', creator: gg.creator || '', username: gg.username || '', description: gg.description || '', photo_url: gg.photo_url || '',
        permissions: ctx.perms, admins, my_role: ctx.isOwner ? 'owner' : ctx.isAdmin ? 'admin' : 'member', pending,
        members: m.map((x) => ({ phone: x.phone, name: mdn[x.phone] || '', username: unm[x.phone] || '', hid: !!hid[x.phone], role: x.phone === gg.creator ? 'owner' : x.role })) });
    }
    /* change name / username / description / picture. Admins, or everyone when the admins allowed it. */
    if (b.action === 'group_update') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      if (!(ctx.can('edit') || ctx.perms.edit === 'all')) return res.status(403).json({ error: 'Only admins can change the group info.' });
      const sets = [], vals = [];
      if (b.name !== undefined) { const n = Array.from(String(b.name || '').trim()).slice(0, 250).join(''); if (!n) return res.status(400).json({ error: 'Give the group a name.' }); sets.push('name = ?'); vals.push(n); }
      if (b.username !== undefined) { const u = cleanGroupUser(b.username); if (u && (await groupUserTaken(u, g))) return res.status(409).json({ error: 'That group username is taken. Pick another one.' }); sets.push('username = ?'); vals.push(u); }
      if (b.description !== undefined) { sets.push('description = ?'); vals.push(cleanDesc(b.description)); }
      if (b.photo_url !== undefined) { sets.push('photo_url = ?'); vals.push(cleanUrl(b.photo_url)); }
      if (!sets.length) return res.json({ ok: true });
      await db().query('UPDATE chat_groups SET ' + sets.join(', ') + ' WHERE id = ?', vals.concat([g]));
      return res.json({ ok: true });
    }
    /* add people. With "Require admin approval" on, members who are not admins only send a request. */
    if (b.action === 'group_add') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      if (!(ctx.can('add') || ctx.perms.add === 'all')) return res.status(403).json({ error: 'Only admins can add members.' });
      const wanted = Array.from(new Set((Array.isArray(b.members) ? b.members : []).filter((p) => phoneOk(p) && p !== me))).slice(0, 200);
      if (!wanted.length) return res.status(400).json({ error: 'Pick at least one person.' });
      const [found] = await db().query('SELECT phone FROM users WHERE phone IN (?)', [wanted]);
      if (!found.length) return res.status(404).json({ error: 'That number is not registered to Zanply.' });
      const [have] = await db().query('SELECT phone FROM group_members WHERE group_id = ? AND phone IN (?)', [g, found.map((x) => x.phone)]);
      const hs = new Set(have.map((x) => x.phone)), fresh = found.map((x) => x.phone).filter((p) => !hs.has(p));
      if (!fresh.length) return res.status(400).json({ error: 'They are already in this group.' });
      if (ctx.perms.approval && !ctx.isAdmin) {
        await db().query('INSERT IGNORE INTO group_requests (group_id, phone, added_by) VALUES ?', [fresh.map((p) => [g, p, me])]);
        return res.json({ ok: true, pending: fresh.length });
      }
      const [cn] = await db().query('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?', [g]);
      const cap = (await isPremium(ctx.creator)) ? MAX_GROUP_PREM : MAX_GROUP;
      if (Number(cn[0].n) + fresh.length > cap) return res.status(403).json({ error: 'This group is full.' });
      await db().query('INSERT IGNORE INTO group_members (group_id, phone) VALUES ?', [fresh.map((p) => [g, p])]);
      await db().query('DELETE FROM group_requests WHERE group_id = ? AND phone IN (?)', [g, fresh]).catch(() => {});
      if (rt.on()) await rt.signal(fresh, 'msg', { from: 'g:' + g }).catch(() => {});
      return res.json({ ok: true, added: fresh.length });
    }
    if (b.action === 'group_remove') {
      if (!isGroup(b.group) || !phoneOk(b.member)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      if (!ctx.can('remove')) return res.status(403).json({ error: 'You cannot remove members.' });
      if (b.member === ctx.creator) return res.status(403).json({ error: 'The group owner cannot be removed.' });
      const [t] = await db().query('SELECT role FROM group_members WHERE group_id = ? AND phone = ?', [g, b.member]);
      if (!t.length) return res.json({ ok: true });
      if (t[0].role === 'admin' && !ctx.isOwner) return res.status(403).json({ error: 'Only the group owner can remove an admin.' });
      await db().query('DELETE FROM group_members WHERE group_id = ? AND phone = ?', [g, b.member]);
      if (rt.on()) await rt.signal([b.member], 'msg', { from: 'g:' + g }).catch(() => {});
      return res.json({ ok: true });
    }
    /* make people admins (any admin) or take admin away (owner only) */
    if (b.action === 'group_admin') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      const grant = b.admin !== false, list = (Array.isArray(b.members) ? b.members : (b.member ? [b.member] : [])).filter((p) => phoneOk(p) && p !== ctx.creator).slice(0, 50);
      if (!list.length) return res.status(400).json({ error: 'Pick at least one member.' });
      if (!(grant ? ctx.isAdmin : ctx.isOwner)) return res.status(403).json({ error: grant ? 'Only admins can add admins.' : 'Only the group owner can remove an admin.' });
      await db().query('UPDATE group_members SET role = ? WHERE group_id = ? AND phone IN (?)', [grant ? 'admin' : 'member', g, list]);
      return res.json({ ok: true });
    }
    /* group permissions: who can add / send / edit, approval, and what each admin may do */
    if (b.action === 'group_permissions') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx) return res.status(403).json({ error: 'You are not in this group.' });
      if (!ctx.isAdmin) return res.status(403).json({ error: 'Only admins can change group permissions.' });
      const inp = (b.permissions && typeof b.permissions === 'object') ? b.permissions : {}, o = Object.assign({}, ctx.perms);
      ['edit', 'send', 'add'].forEach((k) => { if (inp[k] === 'all' || inp[k] === 'admins') o[k] = inp[k]; });
      if (typeof inp.approval === 'boolean') o.approval = inp.approval;
      if (ctx.isOwner && inp.adminPerms && typeof inp.adminPerms === 'object') {
        const ap = {};
        Object.keys(inp.adminPerms).filter(phoneOk).slice(0, 200).forEach((ph) => { const v = inp.adminPerms[ph] || {}; ap[ph] = { edit: v.edit !== false, approve: v.approve !== false, add: v.add !== false, remove: v.remove !== false }; });
        o.adminPerms = ap;
      }
      await db().query('UPDATE chat_groups SET perms = ? WHERE id = ?', [JSON.stringify(o), g]);
      return res.json({ ok: true, permissions: o });
    }
    /* people waiting for approval */
    if (b.action === 'group_requests') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx || !ctx.can('approve')) return res.status(403).json({ error: 'Only admins can see join requests.' });
      const [rq] = await db().query('SELECT phone, added_by, created_at FROM group_requests WHERE group_id = ? ORDER BY created_at LIMIT 200', [g]);
      const nm = await displayNames(rq.map((x) => x.phone).concat(rq.map((x) => x.added_by)));
      return res.json({ requests: rq.map((x) => ({ phone: x.phone, name: nm[x.phone] || '', by: x.added_by, by_name: nm[x.added_by] || '' })) });
    }
    if (b.action === 'group_approve') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      const g = gid(b.group), ctx = await groupCtx(g, me);
      if (!ctx || !ctx.can('approve')) return res.status(403).json({ error: 'Only admins can approve members.' });
      const list = (Array.isArray(b.members) ? b.members : []).filter(phoneOk).slice(0, 200);
      if (!list.length) return res.status(400).json({ error: 'Bad request.' });
      if (b.approve !== false) {
        const [rq] = await db().query('SELECT phone FROM group_requests WHERE group_id = ? AND phone IN (?)', [g, list]);
        if (rq.length) await db().query('INSERT IGNORE INTO group_members (group_id, phone) VALUES ?', [rq.map((x) => [g, x.phone])]);
        if (rt.on() && rq.length) await rt.signal(rq.map((x) => x.phone), 'msg', { from: 'g:' + g }).catch(() => {});
      }
      await db().query('DELETE FROM group_requests WHERE group_id = ? AND phone IN (?)', [g, list]);
      return res.json({ ok: true });
    }
    /* join through the group link (/chats/<group username>) */
    if (b.action === 'group_join') {
      const un = cleanGroupUser(b.username);
      if (!un) return res.status(400).json({ error: 'Bad request.' });
      const [gr] = await db().query('SELECT id, name, photo_url, perms FROM chat_groups WHERE LOWER(username) = ? LIMIT 1', [un.toLowerCase()]);
      if (!gr.length) return res.status(404).json({ error: 'This group link is not valid.' });
      const g = gr[0].id, out = { phone: 'g:' + g, name: gr[0].name, group: true, photo_url: gr[0].photo_url || '' };
      if (await isMember(g, me)) return res.json({ group: out, joined: true });
      if (parsePerms(gr[0].perms).approval) { await db().query('INSERT IGNORE INTO group_requests (group_id, phone, added_by) VALUES (?, ?, ?)', [g, me, me]); return res.json({ group: out, pending: true }); }
      await db().query('INSERT IGNORE INTO group_members (group_id, phone) VALUES (?, ?)', [g, me]);
      return res.json({ group: out, joined: true });
    }
    if (b.action === 'group_leave') {
      if (!isGroup(b.group)) return res.status(400).json({ error: 'Bad request.' });
      await db().query('DELETE FROM group_members WHERE group_id = ? AND phone = ?', [gid(b.group), me]);
      const [left] = await db().query('SELECT COUNT(*) AS n FROM group_members WHERE group_id = ?', [gid(b.group)]);
      if (!left[0].n) {
        await db().query('DELETE FROM group_msg_reacts WHERE msg_id IN (SELECT id FROM group_messages WHERE group_id = ?)', [gid(b.group)]).catch(() => {});
        await db().query('DELETE FROM group_messages WHERE group_id = ?', [gid(b.group)]);
        await db().query('UPDATE channels SET linked_group = NULL WHERE linked_group = ?', [gid(b.group)]).catch(() => {});
        await db().query('DELETE FROM chat_groups WHERE id = ?', [gid(b.group)]);
        await db().query('DELETE FROM group_requests WHERE group_id = ?', [gid(b.group)]).catch(() => {});
      }
      return res.json({ ok: true });
    }
    // Photos, videos, voice notes and files. The phone scrambles the file (one-to-one chats) and uploads it straight to
    // Cloudinary. The database only keeps a small record (who, which chat, Cloudinary id) so we can check who may open it.
    if (b.action === 'media_sign') {
      if (!cloudOn()) return res.status(500).json({ error: 'File storage is not set up on the server yet.' });
      const to = String(b.to || '');
      const size = Number(b.size) || 0;
      if (size < 1) return res.status(400).json({ error: 'Bad request.' });
      { const prem = await isPremium(me), cap = (prem ? 150 : 30) * 1024 * 1024; if (size > cap) return res.status(413).json({ error: prem ? 'That file is too big. The limit is 150 MB.' : 'To send a file above 30 MB you have to subscribe to Zanply Premium', premium: !prem }); }
      if (isChanId(to)) {
        const ch = await chanRow(cidOf(to));
        if (!ch || !(await chanCanPost(ch, me))) return res.status(403).json({ error: 'Only the channel owner and admins can send files.' });
      } else if (isGroup(to)) {
        if (!(await isMember(gid(to), me))) return res.status(403).json({ error: 'You are not in this group.' });
        if (!(await groupCanSend(gid(to), me))) return res.status(403).json({ error: 'Only admins can send messages to this group.' });
      } else {
        if (!phoneOk(to) || !(await findUser(to))) return res.status(404).json({ error: "That number isn't on Zanply yet." });
        const bs = await blockState(me, to);
        if (bs.iBlocked) return res.status(403).json({ error: 'You blocked this contact. Unblock them to send messages.', blocked: true });
        if (bs.blockedMe) return res.status(403).json({ error: "You can't message this person." });
      }
      const publicId = 'zucket/' + crypto.randomBytes(16).toString('hex');
      const [r] = await db().query('INSERT INTO cloud_media (owner, peer, size, public_id) VALUES (?, ?, ?, ?)', [me, to, size, publicId]);
      const timestamp = Math.floor(Date.now() / 1000);
      const params = { public_id: publicId, timestamp, type: 'authenticated' };
      const signature = cloud().utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET);
      return res.json({ id: r.insertId, cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, timestamp, signature, public_id: publicId, type: 'authenticated' });
    }
    if (b.action === 'link_preview') {
      const raw = String(b.url || '').trim().slice(0, 500);
      if (!/^https?:\/\/[^\s]+$/i.test(raw)) return res.status(400).json({ error: 'Bad request.' });
      const now = Date.now(), hits = (lpHits.get(me) || []).filter((t) => now - t < 60000);
      if (hits.length >= 40) return res.status(429).json({ error: 'Too many previews. Try again in a minute.' });
      hits.push(now); lpHits.set(me, hits);
      await lpTable();
      const h = crypto.createHash('sha1').update(raw).digest('hex');
      const [c] = await db().query('SELECT data FROM link_previews WHERE h = ? AND created_at > (NOW() - INTERVAL 7 DAY)', [h]);
      if (c[0]) { try { return res.json({ p: JSON.parse(c[0].data) }); } catch (e) {} }
      const got = await lpFetch(raw); let p = null;
      if (got) { const x = lpMeta(got.html, got.url); if (x.t) p = x; }
      await db().query('REPLACE INTO link_previews (h, data) VALUES (?, ?)', [h, JSON.stringify(p)]).catch(() => {});
      return res.json({ p });
    }
    if (b.action === 'media_get') {
      const id = Number(b.id);
      if (!id) return res.status(400).json({ error: 'Bad request.' });
      if (b.c) {
        if (!cloudOn()) return res.status(500).json({ error: 'File storage is not set up on the server yet.' });
        const [m] = await db().query('SELECT owner, peer, public_id FROM cloud_media WHERE id = ?', [id]);
        const row = m[0];
        const allowed = row && (row.owner === me || row.peer === me || (isGroup(row.peer) && (await isMember(gid(row.peer), me))) || (isChanId(row.peer) && (await chanCanRead(cidOf(row.peer), me))));
        if (!allowed) return res.status(404).json({ error: 'File not found.' });
        const url = cloud().url(row.public_id, { resource_type: 'raw', type: 'authenticated', sign_url: true, secure: true });
        return res.json({ url });
      }
      // Old files sent before the move to Cloudinary are still readable from the database.
      const [m] = await db().query('SELECT owner, peer, data FROM media WHERE id = ?', [id]);
      const row = m[0];
      const allowed = row && (row.owner === me || row.peer === me || (isGroup(row.peer) && (await isMember(gid(row.peer), me))) || (isChanId(row.peer) && (await chanCanRead(cidOf(row.peer), me))));
      if (!allowed) return res.status(404).json({ error: 'File not found.' });
      return res.json({ data: Buffer.from(row.data).toString('base64') });
    }

    return NEXT;
};
