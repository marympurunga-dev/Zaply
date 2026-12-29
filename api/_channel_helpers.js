// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const crypto = require('crypto');
const { fcmOn, fcmWhy, sendFcm } = require('./_fcm');
const rt = require('./_realtime');
const dnsP = require('dns').promises, netM = require('net');
const { SECRET, cloud, cloudOn, db, pushOn } = require('./_database');
const { fcmPush, fcmTable, parsePv, premInfo, pushTo } = require('./_push_and_premium');
const { displayNames, findUser } = require('./_profiles');

const sha = (x) => crypto.createHash('sha256').update(String(x)).digest('hex');
const MAX_GROUP = 100000;
 // free: 100,000 members
const MAX_GROUP_PREM = 1000000;
 // Premium: 1M members
const MEDIA_MAX = 10 * 1024 * 1024;
 // Cloudinary free plan allows 10 MB per raw file
const isGroup = (x) => typeof x === 'string' && /^g:\d{1,9}$/.test(x);
const gid = (x) => Number(x.slice(2));
/* ---- channels: ids look like "c:12". One owner, any number of subscribers. Only the owner posts; subscribers read and react. ---- */
const isChanId = (x) => typeof x === 'string' && /^c:\d{1,9}$/.test(x);
const cidOf = (x) => Number(String(x).slice(2));
const CHAN_EMOJI = ['\u{1F44D}', '\u2764\uFE0F', '\u{1F525}', '\u{1F602}', '\u{1F62E}', '\u{1F622}', '\u{1F64F}'];
async function chanRow(id) {
  const [r] = await db().query('SELECT id, owner, name, description, photo_url, subscribers, is_private, created_at, pinned_post, no_fwd, ann_title, ann_body, ann_at, reacts_off, react_set, invite_epoch, linked_group, slug FROM channels WHERE id = ?', [id]);
  return r[0] || null;
}
/* any single emoji can be used as a reaction (flags, skin tones and joined emoji included) */
function isOneEmoji(s) {
  s = String(s || ''); const a = Array.from(s);
  return a.length >= 1 && a.length <= 12 && s.length <= 28 && /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200D\uFE0F\u20E3]+$/u.test(s) && /[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(s);
}
/* a forwarded post travels as __fwd__ + JSON. For groups and channels the server rebuilds it from the real post, so the source name and text cannot be faked. */
async function fwdVerify(body, me, depth) {
  let j; try { j = JSON.parse(String(body).slice(7)); } catch (e) { return { error: 'Bad request.' }; }
  const ph = String(j && j.c || ''), pid = Number(j && j.p) || 0;
  if (!isChanId(ph) || !pid) return { error: 'Bad request.' };
  const ch = await chanRow(cidOf(ph));
  if (!ch) return { error: 'This channel no longer exists.', status: 404 };
  const [pp] = await db().query('SELECT id, body FROM channel_posts WHERE id = ? AND channel_id = ?', [pid, ch.id]);
  if (!pp[0]) return { error: 'That post is gone.', status: 404 };
  if (!(await chanCanRead(ch.id, me))) return { error: 'This is a private channel.', status: 403 };
  if (ch.no_fwd && !(await chanStaff(ch, me))) return { error: 'The channel owner restricted forwarding.', status: 403 };
  let t = String(pp[0].body || ''), k = 'text';
  if (t.indexOf('__fwd__') === 0) { if ((depth || 0) > 0) return { error: 'Bad request.' }; try { const inner = JSON.parse(t.slice(7)); return await fwdVerify('__fwd__' + JSON.stringify({ c: inner.c, p: inner.p }), me, 1); } catch (e) { return { error: 'Bad request.' }; } }
  if (t.indexOf('__poll__') === 0) { k = 'poll'; try { const q = JSON.parse(t.slice(8)); t = '\u{1F4CA} ' + String(q.q || 'Poll') + '\n' + (Array.isArray(q.o) ? q.o.slice(0, 4).map((o) => '\u2022 ' + String(o)).join('\n') : ''); } catch (e) { t = '\u{1F4CA} Poll'; } }
  else if (t.indexOf('__media__') === 0) { k = 'media'; let cap = ''; try { cap = String(JSON.parse(t.slice(9)).t || ''); } catch (e) {} t = '\u{1F4F7} ' + (cap || 'Media'); }
  const v = !!((await premInfo(ch.owner).catch(() => ({}))) || {}).active;
  return { body: '__fwd__' + JSON.stringify({ c: 'c:' + ch.id, n: ch.name, p: Number(pp[0].id), k, v: v ? 1 : 0, pr: ch.is_private ? 1 : 0, t: t.trim().slice(0, 600) }) };
}
/* announcement (title + description written by the owner or an admin) and the preview of the pinned post */
function chanAnn(ch) { return ch && ch.ann_title ? { title: ch.ann_title, body: ch.ann_body || '', at: Number(ch.ann_at) || 0 } : null; }
async function chanPinInfo(ch) {
  const id = ch ? Number(ch.pinned_post) || 0 : 0; if (!id) return null;
  const [r] = await db().query('SELECT body FROM channel_posts WHERE id = ? AND channel_id = ?', [id, ch.id]).catch(() => [[]]);
  if (!r[0]) return null;
  let t = String(r[0].body || '');
  if (t.indexOf('__poll__') === 0) { try { t = '\u{1F4CA} ' + String(JSON.parse(t.slice(8)).q || 'Poll'); } catch (e) { t = '\u{1F4CA} Poll'; } }
  else if (t.indexOf('__media__') === 0) { let cap = ''; try { cap = String(JSON.parse(t.slice(9)).t || ''); } catch (e) {} t = '\u{1F4F7} ' + (cap || 'Media'); }
  return { id, text: t.replace(/\s+/g, ' ').trim().slice(0, 140) };
}
/* admins can publish, edit, delete and pin posts; only the owner manages admins, privacy and deletes the channel */
async function chanIsAdmin(id, phone) {
  const [r] = await db().query('SELECT 1 FROM channel_admins WHERE channel_id = ? AND phone = ?', [id, phone]).catch(() => [[]]);
  return r.length > 0;
}
/* tell subscribers a post changed (edit, delete, pin) so their screen refreshes within a second or two */
async function chanPing(cid, me) {
  try { if (!rt.on()) return; const [sb] = await db().query('SELECT phone FROM channel_subs WHERE channel_id = ? AND phone <> ? LIMIT 2000', [cid, me]); await rt.signal(sb.map((x) => x.phone), 'msg', { from: 'c:' + cid }); } catch (e) { console.error(e); }
}
/* ---- Patch 8: roles and permissions ----
   Two roles: the owner (every permission, cannot be changed or removed) and admins (each with their own permission bitmask chosen by the owner).
   Everything below is checked on the server for every request; the app only hides buttons. */
const CP = { post: 1, edit: 2, delete: 4, pin: 8, announce: 16, subs: 32, reacts: 64, invites: 128, fwd: 256, schedule: 512, settings: 1024, admins: 2048, moderate: 4096 };
const CP_ALL = Object.keys(CP).reduce((a, k) => a | CP[k], 0);
const CP_DEFAULT = CP.post | CP.edit | CP.delete | CP.pin | CP.announce | CP.subs | CP.schedule;
 /* what a newly added admin gets unless the owner picks */
const CHAN_SCHED_PREMIUM = false;
 /* set to true to make scheduled channel posts a Premium feature like scheduled chat messages */
const cpList = (mask) => Object.keys(CP).filter((k) => (mask & CP[k]) === CP[k]);
const cpFlags = (mask) => { const o = {}; Object.keys(CP).forEach((k) => { o[k] = (mask & CP[k]) === CP[k]; }); return o; };
function cpParse(arr) { if (!Array.isArray(arr)) return null; let m = 0; for (const k of arr) { if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(CP, k)) return null; m |= CP[k]; } return m; }
const safeEq = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const chanRef = (cid, ph) => crypto.createHash('sha256').update(cid + ':' + ph).digest('hex').slice(0, 20);
async function chanAuth(ch, me) {
  if (!ch) return { role: '', perms: 0 };
  if (ch.owner === me) return { role: 'owner', perms: CP_ALL };
  const [r] = await db().query('SELECT perms FROM channel_admins WHERE channel_id = ? AND phone = ?', [ch.id, me]).catch(() => [[]]);
  if (r[0]) return { role: 'admin', perms: Number(r[0].perms) & CP_ALL };
  return { role: '', perms: 0 };
}
const chanStaff = async (ch, me) => (await chanAuth(ch, me)).role !== '';
const chanCanPost = async (ch, me) => ((await chanAuth(ch, me)).perms & CP.post) !== 0;
/* what this person may hand to another admin: the owner anything; an admin only what they hold themselves, and never "admins" */
const chanGrantable = (a) => (a.role === 'owner' ? CP_ALL : (a.perms & ~CP.admins & CP_ALL));
/* edit / delete need that permission; changing somebody else's post also needs "moderate". Posts from before authors were recorded (author NULL) count as anyone's. */
function chanCanModifyPost(a, me, author, perm) {
  if (a.role === 'owner') return true;
  if ((a.perms & perm) !== perm) return false;
  return !author || author === me || (a.perms & CP.moderate) !== 0;
}
const chanBanned = async (cid, phone) => { const [r] = await db().query('SELECT 1 FROM channel_bans WHERE channel_id = ? AND phone = ?', [cid, phone]).catch(() => [[]]); return r.length > 0; };
function chanReactSet(ch) { try { const a = ch && ch.react_set ? JSON.parse(ch.react_set) : null; return Array.isArray(a) && a.length ? a : null; } catch (e) { return null; } }
/* ids of the uploaded files a post points at (single media or album), so they can be removed from storage when the post goes away */
function mediaIdsOf(body) {
  const t = String(body || ''), out = [];
  try {
    if (t.indexOf('__media__') === 0) { const j = JSON.parse(t.slice(9)); if (j && j.c && Number(j.id)) out.push(Number(j.id)); }
    else if (t.indexOf('__album__') === 0) { const j = JSON.parse(t.slice(9)); (j && Array.isArray(j.i) ? j.i : []).forEach((x) => { if (x && Number(x.id)) out.push(Number(x.id)); }); }
  } catch (e) {}
  return out;
}
/* removes the stored files (Cloudinary + the cloud_media rows) so a deleted or replaced attachment is gone from the server too */
async function destroyCloudMedia(ids) {
  ids = (ids || []).filter((n) => Number.isInteger(n) && n > 0);
  if (!ids.length) return;
  try {
    const [rows] = await db().query('SELECT id, public_id FROM cloud_media WHERE id IN (?)', [ids]);
    if (cloudOn()) for (const r of rows) { try { await cloud().uploader.destroy(r.public_id, { resource_type: 'raw', type: 'authenticated', invalidate: true }); } catch (e) { console.error('cloud destroy', e && e.message); } }
    await db().query('DELETE FROM cloud_media WHERE id IN (?)', [ids]);
  } catch (e) { console.error(e); }
}
/* a post body that may be scheduled: plain text or a poll. Media, albums and forwards are verified at send time, so they cannot be queued. */
function chanSchedBody(raw) {
  const t = String(raw || '').trim();
  if (!t || t.length > 2000 || t.indexOf('e2e1:') === 0) return '';
  if (/^__[a-z]+__/.test(t)) {
    if (t.indexOf('__poll__') !== 0) return '';
    try { const q = JSON.parse(t.slice(8)); if (!q || !String(q.q || '').trim() || !Array.isArray(q.o) || q.o.length < 2 || q.o.length > 4) return ''; } catch (e) { return ''; }
  }
  return t;
}
/* one place that writes a post, so a live post and a scheduled post go through the same steps */
async function chanPublish(ch, me, body, silent) {
  const [pr] = await db().query('INSERT INTO channel_posts (channel_id, body, author) VALUES (?, ?, ?)', [ch.id, body, me]);
  { /* Patch 3: a linked discussion group gets a reference to the new post (no push: subscribers already get the channel's own notification) */
    try { const lg = await discLinked(ch); if (lg) { const rr = await discEnsureRoot(ch, lg.id, Number(pr.insertId), body); if (rr && rr.created) await discSignalGroup(lg.id, ''); } } catch (e) { console.error(e); }
  }
  if (rt.on()) { const [sb] = await db().query('SELECT phone FROM channel_subs WHERE channel_id = ? AND phone <> ? LIMIT 2000', [ch.id, me]); await rt.signal(sb.map((x) => x.phone), 'msg', { from: 'c:' + ch.id }); }
  if (!silent) await notifyChannel(ch, body, me); /* a silent post still appears live in the app, it just sends no push */
  return Number(pr.insertId);
}
async function runChanScheduled() {
  const [rows] = await db().query('SELECT id, channel_id, author, body, silent FROM channel_sched WHERE done = 0 AND send_at <= NOW() ORDER BY send_at LIMIT 30');
  for (const m of rows) {
    const [c] = await db().query('UPDATE channel_sched SET done = 1 WHERE id = ? AND done = 0', [m.id]);
    if (!c.affectedRows) continue; /* another run took it */
    let err = '';
    try {
      const ch = await chanRow(m.channel_id);
      if (!ch) err = 'This channel no longer exists.';
      else {
        const a = await chanAuth(ch, m.author); /* permissions are checked again at publish time, so a removed admin's queue never goes out */
        if (!((a.perms & CP.post) && (a.perms & CP.schedule))) err = 'No longer allowed to post here.';
        else await chanPublish(ch, m.author, m.body, !!m.silent);
      }
    } catch (e) { err = 'Could not publish.'; }
    if (err) await db().query('UPDATE channel_sched SET done = 2, err = ? WHERE id = ?', [err.slice(0, 120), m.id]).catch(() => {});
  }
  db().query('DELETE FROM channel_sched WHERE done > 0 AND send_at < DATE_SUB(NOW(), INTERVAL 7 DAY)').catch(() => {});
}
/* ---- Patch 3: linked discussion groups ---- */
const CHPOST = '__chpost__';
/* a short, safe description of a post for its reference card in the group (never the whole media body) */
function chanPostBrief(body) {
  let t = String(body || ''), k = 'text', th = null;
  /* th: which picture or video the composer preview may show as a thumbnail (a file id only, never a link) */
  const mkTh = (x, kind) => { const id = Number(x && x.id); return Number.isInteger(id) && id > 0 ? { id, c: x.c ? 1 : 0, k: kind, m: typeof x.m === 'string' ? x.m.slice(0, 100) : '' } : null; };
  try {
    if (t.indexOf('__fwd__') === 0) { k = 'fwd'; t = String(JSON.parse(t.slice(7)).t || 'Forwarded post'); }
    else if (t.indexOf('__poll__') === 0) { k = 'poll'; t = String(JSON.parse(t.slice(8)).q || 'Poll'); }
    else if (t.indexOf('__media__') === 0) { const j = JSON.parse(t.slice(9)); k = j.k === 'image' ? 'image' : j.k === 'video' ? 'video' : 'file'; t = String(j.t || ''); if (k !== 'file') th = mkTh(j, k); }
    else if (t.indexOf('__album__') === 0) { k = 'image'; const aj = JSON.parse(t.slice(9)); t = String(aj.t || ''); th = mkTh(Array.isArray(aj.i) ? aj.i[0] : null, 'image'); }
    else if (/^__[a-z]+__/.test(t)) t = '';
  } catch (e) { t = ''; }
  return { k, t: t.replace(/\s+/g, ' ').trim().slice(0, 300), th };
}
/* the public link of a channel is /channel/<13 letters, upper and lower case>; older channels get theirs the first time it is needed */
function newSlug() { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = crypto.randomBytes(13); let o = ''; for (let i = 0; i < 13; i++) o += A[b[i] % 52]; return o; }
async function chanSlugOf(ch) {
  if (ch.slug) return ch.slug;
  for (let i = 0; i < 6; i++) {
    const sl = newSlug();
    try {
      const [u] = await db().query('UPDATE channels SET slug = ? WHERE id = ? AND slug IS NULL', [sl, ch.id]);
      if (u && u.affectedRows) { ch.slug = sl; return sl; }
      const [r] = await db().query('SELECT slug FROM channels WHERE id = ?', [ch.id]); if (r[0] && r[0].slug) { ch.slug = r[0].slug; return ch.slug; }
    } catch (e) { /* the unique key refused a duplicate: try another */ }
  }
  return '';
}
/* the group this channel is linked to (null when there is none; a link to a deleted group is cleaned up here) */
async function discLinked(ch) {
  const g = ch ? Number(ch.linked_group) || 0 : 0; if (!g) return null;
  const [r] = await db().query('SELECT id, name, photo_url, creator, username FROM chat_groups WHERE id = ?', [g]).catch(() => [[]]);
  if (!r[0]) { await db().query('UPDATE channels SET linked_group = NULL WHERE id = ? AND linked_group = ?', [ch.id, g]).catch(() => {}); return null; }
  return r[0];
}
async function groupIsAdmin(g, me) {
  const [r] = await db().query('SELECT g.creator, m.role FROM chat_groups g JOIN group_members m ON m.group_id = g.id AND m.phone = ? WHERE g.id = ?', [me, g]).catch(() => [[]]);
  return !!r[0] && (r[0].creator === me || r[0].role === 'admin');
}
/* the reference to a channel post inside the linked group; written once per post (unique key), so a retry or a race never makes a second one */
async function discEnsureRoot(ch, g, pid, body) {
  const [ex] = await db().query('SELECT id FROM group_messages WHERE group_id = ? AND root_post = ?', [g, pid]);
  if (ex[0]) return { id: Number(ex[0].id), created: false };
  if (body == null) { const [pp] = await db().query('SELECT body FROM channel_posts WHERE id = ? AND channel_id = ?', [pid, ch.id]); if (!pp[0]) return null; body = pp[0].body; }
  const br = chanPostBrief(body);
  const ref = CHPOST + JSON.stringify({ c: 'c:' + ch.id, n: ch.name, p: Number(pid), k: br.k, t: br.t });
  const [ins] = await db().query('INSERT IGNORE INTO group_messages (group_id, sender, body, tp, root_post) VALUES (?, ?, ?, ?, ?)', [g, 'c:' + ch.id, ref, pid, pid]);
  const created = !!(ins && ins.affectedRows);
  const [r2] = await db().query('SELECT id FROM group_messages WHERE group_id = ? AND root_post = ?', [g, pid]);
  return r2[0] ? { id: Number(r2[0].id), created } : null;
}
async function discSignalGroup(g, me) {
  try { if (!rt.on()) return; const [gm] = await db().query('SELECT phone FROM group_members WHERE group_id = ? AND phone <> ? LIMIT 2000', [g, me || '']); await rt.signal(gm.map((x) => x.phone), 'msg', { from: 'g:' + g }); } catch (e) { console.error(e); }
}
/* number of comments per post (every reply at every depth; the reference row itself is not a comment) */
async function discCounts(g, postIds) {
  const out = {}; if (!g || !postIds.length) return out;
  postIds.forEach((p) => { out[p] = 0; });
  const [r] = await db().query('SELECT tp, COUNT(*) AS n FROM group_messages WHERE group_id = ? AND tp IN (?) AND root_post IS NULL GROUP BY tp', [g, postIds]).catch(() => [[]]);
  r.forEach((x) => { out[Number(x.tp)] = Number(x.n); });
  return out;
}
async function discReacts(msgIds, me) {
  const out = {}; if (!msgIds.length) return out;
  msgIds.forEach((i) => { out[i] = { c: {}, m: '' }; });
  const [cnt] = await db().query('SELECT msg_id, emoji, COUNT(*) AS n FROM group_msg_reacts WHERE msg_id IN (?) GROUP BY msg_id, emoji', [msgIds]).catch(() => [[]]);
  const [mine] = await db().query('SELECT msg_id, emoji FROM group_msg_reacts WHERE msg_id IN (?) AND phone = ?', [msgIds, me]).catch(() => [[]]);
  cnt.forEach((x) => { if (out[x.msg_id]) out[x.msg_id].c[x.emoji] = Number(x.n); });
  mine.forEach((x) => { if (out[x.msg_id]) out[x.msg_id].m = x.emoji; });
  return out;
}
/* a deleted post takes its whole discussion with it: the reference, every comment, their reactions and any uploaded file */
async function discDropThread(pid) {
  try {
    const [rows] = await db().query('SELECT id, body FROM group_messages WHERE tp = ?', [pid]);
    if (!rows.length) return;
    const ids = rows.map((x) => Number(x.id));
    await db().query('DELETE FROM group_msg_reacts WHERE msg_id IN (?)', [ids]).catch(() => {});
    await db().query('DELETE FROM group_messages WHERE tp = ?', [pid]);
    let mids = []; rows.forEach((r) => { mids = mids.concat(mediaIdsOf(r.body)); });
    await destroyCloudMedia(mids);
  } catch (e) { console.error(e); }
}
/* push for a comment: the person answered, the post's author and earlier commenters of this thread (only group members, never the sender, never someone who blocked the sender) */
async function discNotify(g, gname, me, pid, parentSender, text, postAuthor) {
  try {
    const set = new Set();
    if (parentSender && !/^c:/.test(parentSender)) set.add(parentSender);
    if (postAuthor) set.add(postAuthor);
    const [pr] = await db().query("SELECT DISTINCT sender FROM group_messages WHERE group_id = ? AND tp = ? AND sender NOT LIKE 'c:%' LIMIT 60", [g, pid]);
    pr.forEach((x) => set.add(x.sender));
    set.delete(me);
    let want = Array.from(set); if (!want.length) return;
    const [mm] = await db().query('SELECT phone FROM group_members WHERE group_id = ? AND phone IN (?)', [g, want]); want = mm.map((x) => x.phone);
    const [bl] = await db().query('SELECT blocker FROM blocks WHERE blocked = ? AND blocker IN (?)', [me, want.length ? want : ['']]).catch(() => [[]]);
    const nope = new Set(bl.map((x) => x.blocker)); want = want.filter((p) => !nope.has(p)); if (!want.length) return;
    const u = await findUser(me), who = (u && u.name) || me;
    const direct = new Set(parentSender ? [parentSender] : []);
    const title = gname + ' \u00B7 Discussion';
    const mk = (p) => (direct.has(p) ? who + ' replied to you: ' : who + ' commented: ') + preview(text);
    if (pushOn) {
      const [subs] = await db().query('SELECT id, sub, phone FROM push_subs WHERE phone IN (?)', [want]);
      for (const p of want) { const mine = subs.filter((x) => x.phone === p); if (mine.length) await pushTo(mine, JSON.stringify({ title, body: mk(p), tag: 'd:' + g + ':' + pid, from: 'g:' + g })); }
    }
    if (fcmOn()) {
      await fcmTable();
      const [rows] = await db().query('SELECT id, token, chan, phone FROM fcm_tokens WHERE phone IN (?)', [want]);
      for (const p of want) { const mine = rows.filter((x) => x.phone === p); if (mine.length) await fcmPush(mine, { type: 'msg', title, body: mk(p), sender: 'g:' + g }); }
    }
  } catch (e) { console.error(e); }
}
async function chanSubbed(id, phone) {
  const [r] = await db().query('SELECT 1 FROM channel_subs WHERE channel_id = ? AND phone = ?', [id, phone]);
  return r.length > 0;
}
/* owner and subscribers can always read; anyone can read a public channel; a private one needs a subscription */
async function chanCanRead(id, phone) {
  const ch = await chanRow(id); if (!ch) return false;
  if (ch.owner === phone || !ch.is_private) return true;
  return (await chanSubbed(id, phone)) || (await chanIsAdmin(id, phone));
}
/* the main invite link of a private channel; resetting it (epoch + 1) kills every copy of the old link. Epoch 0 keeps links made before this patch working. */
const chanKey = (id, epoch) => crypto.createHash('sha256').update('chan-invite:' + id + SECRET + (Number(epoch) > 0 ? ':' + Number(epoch) : '')).digest('hex').slice(0, 16);
/* a join key is the main link or one of the managed links (expiry, use limit, revoked). Checking it does not use it up. */
async function chanJoinKey(ch, k) {
  k = String(k || ''); if (!k) return null;
  if (safeEq(k, chanKey(ch.id, ch.invite_epoch))) return { primary: true };
  if (!/^[A-Za-z0-9_-]{8,24}$/.test(k)) return null;
  const [r] = await db().query('SELECT id, expires_at, max_uses, uses, revoked FROM channel_invites WHERE channel_id = ? AND token = ?', [ch.id, k]).catch(() => [[]]);
  const i = r[0]; if (!i || i.revoked) return null;
  if (i.expires_at && Number(i.expires_at) <= Date.now()) return null;
  if (i.max_uses && Number(i.uses) >= Number(i.max_uses)) return null;
  return { invite: Number(i.id) };
}
async function chanRecount(id) {
  await db().query('UPDATE channels SET subscribers = (SELECT COUNT(*) FROM channel_subs WHERE channel_id = ?) WHERE id = ?', [id, id]);
  const [r] = await db().query('SELECT subscribers FROM channels WHERE id = ?', [id]);
  return r[0] ? Number(r[0].subscribers) : 0;
}
async function chanReacts(postIds, me) {
  const out = {};
  if (!postIds.length) return out;
  const [cnt] = await db().query('SELECT post_id, emoji, COUNT(*) AS n FROM channel_reacts WHERE post_id IN (?) GROUP BY post_id, emoji', [postIds]);
  const [mine] = await db().query('SELECT post_id, emoji FROM channel_reacts WHERE post_id IN (?) AND phone = ?', [postIds, me]);
  postIds.forEach((p) => { out[p] = { c: {}, m: '' }; });
  cnt.forEach((x) => { out[x.post_id].c[x.emoji] = Number(x.n); });
  mine.forEach((x) => { out[x.post_id].m = x.emoji; });
  return out;
}
/* polls: a poll is a normal post whose body is __poll__ + JSON {q, o:[options]}. One vote per person; votes can be changed. */
async function chanPolls(postIds, me) {
  const out = {};
  if (!postIds.length) return out;
  const [cnt] = await db().query('SELECT post_id, opt, COUNT(*) AS n FROM channel_votes WHERE post_id IN (?) GROUP BY post_id, opt', [postIds]).catch(() => [[]]);
  const [mine] = await db().query('SELECT post_id, opt FROM channel_votes WHERE post_id IN (?) AND phone = ?', [postIds, me]).catch(() => [[]]);
  cnt.forEach((x) => { const o = out[x.post_id] || (out[x.post_id] = { c: [0, 0, 0, 0], m: -1 }); o.c[x.opt] = Number(x.n); });
  mine.forEach((x) => { const o = out[x.post_id] || (out[x.post_id] = { c: [0, 0, 0, 0], m: -1 }); o.m = x.opt; });
  return out;
}
/* views: how many different people have seen each post. Posts handed to someone other than the owner count as seen by them. */
async function chanViews(postIds, me, owner, markIds) {
  const out = {};
  if (!postIds.length) return out;
  if (me !== owner && markIds && markIds.length) {
    await db().query('INSERT IGNORE INTO channel_views (post_id, phone) VALUES ?', [markIds.map((id) => [id, me])]).catch(() => {});
  }
  const [vc] = await db().query('SELECT post_id, COUNT(*) AS n FROM channel_views WHERE post_id IN (?) GROUP BY post_id', [postIds]).catch(() => [[]]);
  postIds.forEach((p) => { out[p] = 0; });
  vc.forEach((x) => { out[x.post_id] = Number(x.n); });
  return out;
}
/* reaction details: who reacted. Each reactor decides who may see that (privacy.reacts = everyone | contacts | nobody).
   The counts are always real; people who chose to stay hidden are only counted in `hidden`. Owners and admins get no exception. */
async function chanWho(pid, me, emoji) {
  const [rows] = await db().query('SELECT r.phone, r.emoji, p.privacy FROM channel_reacts r LEFT JOIN profiles p ON p.phone = r.phone WHERE r.post_id = ?' + (emoji ? ' AND r.emoji = ?' : '') + ' ORDER BY r.emoji LIMIT 500', emoji ? [pid, emoji] : [pid]);
  const theirContacts = new Set();
  const needSaved = rows.filter((x) => x.phone !== me && parsePv(x.privacy).reacts === 'contacts').map((x) => x.phone);
  if (needSaved.length) { const [sv] = await db().query('SELECT owner FROM saved_contacts WHERE phone = ? AND owner IN (?)', [me, needSaved]).catch(() => [[]]); sv.forEach((x) => theirContacts.add(x.owner)); }
  const vis = []; let hidden = 0;
  for (const x of rows) {
    const rule = parsePv(x.privacy).reacts || 'everyone';
    if (x.phone === me || rule === 'everyone' || (rule === 'contacts' && theirContacts.has(x.phone))) vis.push(x); else hidden++;
  }
  const nm = await displayNames(vis.map((x) => x.phone)).catch(() => ({}));
  const hid = {};
  if (vis.length) { const [pp] = await db().query('SELECT phone, privacy FROM profiles WHERE phone IN (?)', [vis.map((x) => x.phone)]).catch(() => [[]]); pp.forEach((x) => { if (parsePv(x.privacy).hidePhone) hid[x.phone] = true; }); }
  return { hidden, total: rows.length, who: vis.map((x) => ({ me: x.phone === me, emoji: x.emoji, name: nm[x.phone] || (hid[x.phone] && x.phone !== me ? 'Zanply user' : x.phone), phone: hid[x.phone] && x.phone !== me ? '' : x.phone })) };
}
function ipPrivate(ip) {
  if (netM.isIPv4(ip)) {
    const p = ip.split('.').map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 || p[0] >= 224 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) || (p[0] === 192 && p[1] === 0 && p[2] === 0) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127);
  }
  if (netM.isIPv6(ip)) { const l = ip.toLowerCase(); if (l === '::1' || l === '::') return true; if (l.indexOf('::ffff:') === 0) return ipPrivate(l.slice(7)); return /^f[cd]/.test(l) || /^fe[89ab]/.test(l); }
  return true;
}
async function lpFetch(u0) {
  let u = u0;
  for (let hop = 0; hop < 4; hop++) {
    let url; try { url = new URL(u); } catch (e) { return null; }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null;
    if (url.port && url.port !== '80' && url.port !== '443') return null;
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (!host || /^localhost$|\.local$|\.internal$/i.test(host)) return null;
    let addrs; try { addrs = netM.isIP(host) ? [{ address: host }] : await dnsP.lookup(host, { all: true }); } catch (e) { return null; }
    if (!addrs.length || addrs.some((a) => ipPrivate(a.address))) return null;
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 5000);
    try {
      const r = await fetch(url.href, { redirect: 'manual', signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; ZanplyLinkPreview/1.0)', accept: 'text/html,application/xhtml+xml', 'accept-language': 'en' } });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), url.href).href; continue; }
      if (!r.ok || !/html/i.test(r.headers.get('content-type') || '')) return null;
      const rd = r.body.getReader(), chunks = []; let got = 0;
      while (got < 400000) { const { done, value } = await rd.read(); if (done) break; chunks.push(Buffer.from(value)); got += value.length; }
      try { rd.cancel(); } catch (e) {}
      return { html: Buffer.concat(chunks).toString('utf8'), url: url.href };
    } catch (e) { return null; } finally { clearTimeout(tm); }
  }
  return null;
}
function lpMeta(html, base) {
  const head = html.slice(0, 250000), meta = {};
  const dec = (x) => String(x || '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => { const l = e.toLowerCase(); if (l === 'amp') return '&'; if (l === 'lt') return '<'; if (l === 'gt') return '>'; if (l === 'quot') return '"'; if (l === 'apos') return "'"; try { return String.fromCodePoint(l[1] === 'x' ? parseInt(l.slice(2), 16) : parseInt(l.slice(1), 10)); } catch (er) { return ''; } }).replace(/\s+/g, ' ').trim();
  (head.match(/<meta\b[^>]*>/gi) || []).forEach((t) => {
    const k = (t.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1], v = (t.match(/content\s*=\s*"([^"]*)"/i) || t.match(/content\s*=\s*'([^']*)'/i) || [])[1];
    if (k && v != null && meta[k.toLowerCase()] === undefined) meta[k.toLowerCase()] = v;
  });
  const ttl = (head.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1];
  let img = meta['og:image:secure_url'] || meta['og:image'] || meta['twitter:image'] || '';
  if (img) { try { const iu = new URL(dec(img), base); img = iu.protocol === 'https:' ? iu.href : ''; } catch (e) { img = ''; } }
  let host = ''; try { host = new URL(base).hostname.replace(/^www\./, ''); } catch (e) {}
  return { t: dec(meta['og:title'] || meta['twitter:title'] || ttl).slice(0, 140), d: dec(meta['og:description'] || meta['twitter:description'] || meta.description).slice(0, 220), i: String(img).slice(0, 500), s: dec(meta['og:site_name']).slice(0, 60) || host };
}
let lpReady = null;
 const lpHits = new Map();
function lpTable() {
  if (!lpReady) lpReady = db().query('CREATE TABLE IF NOT EXISTS link_previews (h CHAR(40) PRIMARY KEY, data TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)').catch((e) => { lpReady = null; throw e; });
  return lpReady;
}
function preview(text) {
  if (String(text).indexOf('e2e1:') === 0) return 'New message';
  if (String(text).indexOf('__call__') === 0) return 'Incoming call';
  if (String(text).indexOf('__media__') === 0) return 'Sent an attachment';
  if (String(text).indexOf('__album__') === 0) return 'Sent photos';
  if (String(text).indexOf('__loc__') === 0) return 'Shared a location';
  if (String(text).indexOf('__poll__') === 0) return 'New poll';
  if (String(text).indexOf('__fwd__') === 0) return 'Forwarded post';
  if (String(text).indexOf('__game__') === 0) return 'Game move';
  return String(text).slice(0, 140);
}
/* push to every subscriber who has NOT muted this channel (a timed mute counts until it ends), so a muted channel stays silent when the app is closed.
   People who switched post previews off get a generic line instead of the post text. */
async function notifyChannel(ch, text, poster) {
  try {
    const full = preview(text), tag = 'c:' + ch.id, now = Date.now(), who = poster || ch.owner;
    const mutedSql = 'SELECT phone FROM channel_mutes WHERE channel_id = ? AND (until_at IS NULL OR until_at > ?)';
    const [np] = await db().query('SELECT phone FROM channel_prefs WHERE channel_id = ? AND no_preview = 1', [ch.id]).catch(() => [[]]);
    const hide = new Set(np.map((x) => x.phone));
    if (pushOn) {
      const [subs] = await db().query(
        'SELECT s.id, s.sub, s.phone FROM push_subs s JOIN channel_subs m ON m.phone = s.phone WHERE m.channel_id = ? AND s.phone <> ? AND s.phone NOT IN (' + mutedSql + ') LIMIT 5000', [ch.id, who, ch.id, now]);
      const a1 = subs.filter((x) => !hide.has(x.phone)), a2 = subs.filter((x) => hide.has(x.phone));
      if (a1.length) await pushTo(a1, JSON.stringify({ title: ch.name, body: full, tag, from: tag }));
      if (a2.length) await pushTo(a2, JSON.stringify({ title: ch.name, body: 'New post', tag, from: tag }));
    }
    if (fcmOn()) {
      await fcmTable();
      const [rows] = await db().query(
        'SELECT t.id, t.token, t.chan, t.phone FROM fcm_tokens t JOIN channel_subs m ON m.phone = t.phone WHERE m.channel_id = ? AND t.phone <> ? AND t.phone NOT IN (' + mutedSql + ') LIMIT 5000', [ch.id, who, ch.id, now]);
      const f1 = rows.filter((x) => !hide.has(x.phone)), f2 = rows.filter((x) => hide.has(x.phone));
      if (f1.length) await fcmPush(f1, { type: 'msg', title: ch.name, body: full, sender: tag });
      if (f2.length) await fcmPush(f2, { type: 'msg', title: ch.name, body: 'New post', sender: tag });
    }
  } catch (e) { console.error(e); }
}

module.exports = { sha, MAX_GROUP, MAX_GROUP_PREM, MEDIA_MAX, isGroup, gid, isChanId, cidOf, CHAN_EMOJI, chanRow, isOneEmoji, fwdVerify, chanAnn, chanPinInfo, chanIsAdmin, chanPing, CP, CP_ALL, CP_DEFAULT, CHAN_SCHED_PREMIUM, cpList, cpFlags, cpParse, safeEq, chanRef, chanAuth, chanStaff, chanCanPost, chanGrantable, chanCanModifyPost, chanBanned, chanReactSet, mediaIdsOf, destroyCloudMedia, chanSchedBody, chanPublish, runChanScheduled, CHPOST, chanPostBrief, newSlug, chanSlugOf, discLinked, groupIsAdmin, discEnsureRoot, discSignalGroup, discCounts, discReacts, discDropThread, discNotify, chanSubbed, chanCanRead, chanKey, chanJoinKey, chanRecount, chanReacts, chanPolls, chanViews, chanWho, ipPrivate, lpFetch, lpMeta, lpReady, lpHits, lpTable, preview, notifyChannel };
