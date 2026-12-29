// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const { fcmOn, fcmWhy, sendFcm } = require('./_fcm');
const rt = require('./_realtime');
const { db, pushOn } = require('./_database');
const { findUser, parseExtra } = require('./_profiles');
const { fcmPush, fcmTable, isPremium, parsePv, pushTo } = require('./_push_and_premium');
const { preview } = require('./_channel_helpers');

// ---- Zanply Business auto replies ----
// Greeting: sent only the FIRST time a person ever messages the business (no earlier messages between the two).
// Away: sent when the business owner is offline / the app is closed, once for each time they go offline (not on every message).
const DEFAULT_GREET = 'Hello! Thanks for contacting us.';
const DEFAULT_AWAY = 'Thanks for your message! We are away right now and will reply as soon as we are back.';
async function bizAutoReply(from, owner, msgId) {
  try {
    if (!from || !owner || from === owner) return;
    const [pr] = await db().query('SELECT extra, last_active, (is_online = 1 AND last_active > NOW() - INTERVAL 60 SECOND) AS live FROM profiles WHERE phone = ?', [owner]);
    if (!pr[0]) return;
    const x = parseExtra(pr[0].extra);
    if (x.acct !== 'business' || !x.biz || (!x.biz.greet && !x.biz.away)) return;
    const B = x.biz, out = [];
    if (B.greet) {
      const [cn] = await db().query('SELECT COUNT(*) AS c FROM messages WHERE ((sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)) AND id < ?', [from, owner, owner, from, msgId]);
      if (!Number(cn[0].c)) out.push(B.greetText || DEFAULT_GREET);
    }
    if (B.away && Number(pr[0].live) !== 1) {
      const [lm] = await db().query('SELECT MAX(created_at) AS t FROM messages WHERE sender = ? AND receiver = ? AND id < ?', [owner, from, msgId]);
      const since = pr[0].last_active ? new Date(pr[0].last_active).getTime() : 0, last = lm[0] && lm[0].t ? new Date(lm[0].t).getTime() : 0;
      if (!last || last < since) out.push(B.awayText || DEFAULT_AWAY);
    }
    for (const t of out) {
      await db().query('INSERT INTO messages (sender, receiver, body) VALUES (?, ?, ?)', [owner, from, t]);
      await rt.signal([from], 'msg', { from: owner });
      try { await notify(owner, from, t); } catch (e) {}
    }
  } catch (e) { /* auto replies must never break sending */ }
}
async function blockState(a, b) {
  const [r] = await db().query(
    'SELECT blocker FROM blocks WHERE (blocker = ? AND blocked = ?) OR (blocker = ? AND blocked = ?)', [a, b, b, a]);
  return { iBlocked: r.some((x) => x.blocker === a), blockedMe: r.some((x) => x.blocker === b) };
}
async function isMember(g, phone) {
  const [r] = await db().query('SELECT 1 FROM group_members WHERE group_id = ? AND phone = ?', [g, phone]);
  return r.length > 0;
}
/* ---- group roles and settings ---- */
const GP_DEFAULT = { edit: 'admins', send: 'all', add: 'admins', approval: false, adminPerms: {} };
function parsePerms(t) { let o = {}; try { o = JSON.parse(t || '{}') || {}; } catch (e) {} return Object.assign({}, GP_DEFAULT, o, { adminPerms: (o && typeof o.adminPerms === 'object' && o.adminPerms) || {} }); }
/* who am I in this group? null = not a member */
async function groupCtx(g, me) {
  const [r] = await db().query('SELECT g.creator, g.perms, m.role FROM chat_groups g JOIN group_members m ON m.group_id = g.id AND m.phone = ? WHERE g.id = ?', [me, g]);
  if (!r.length) return null;
  const perms = parsePerms(r[0].perms), isOwner = r[0].creator === me, isAdmin = isOwner || r[0].role === 'admin', ap = perms.adminPerms[me] || {};
  return { creator: r[0].creator, perms, isOwner, isAdmin, can: (k) => isOwner || (isAdmin && ap[k] !== false) };
}
async function groupCanSend(g, me) { const c = await groupCtx(g, me); return !!c && (c.perms.send !== 'admins' || c.isAdmin); }
const cleanUrl = (u) => { u = String(u || '').trim(); return /^https:\/\/[^\s]{1,380}$/.test(u) ? u : ''; };
const cleanGroupUser = (u) => String(u || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25);
const cleanDesc = (d) => Array.from(String(d || '').trim()).slice(0, 1200).join('');
async function groupUserTaken(un, exceptId) {
  const [t] = await db().query('SELECT 1 FROM chat_groups WHERE LOWER(username) = ? AND id <> ? LIMIT 1', [un.toLowerCase(), exceptId || 0]);
  return t.length > 0;
}
async function photoOk(privRaw, owner, viewer) {
  if (owner === viewer) return true;
  const pv = parsePv(privRaw);
  if (pv.photo === 'nobody') return false;
  if (pv.photo === 'contacts') { const [sv] = await db().query('SELECT 1 FROM saved_contacts WHERE owner = ? AND phone = ? LIMIT 1', [owner, viewer]); return sv.length > 0; }
  return true;
}
async function senderPhoto(from, to) {
  try {
    const [r] = await db().query("SELECT photo_url, privacy FROM profiles WHERE phone = ? AND photo_url <> ''", [from]);
    if (!r.length || !/^https:\/\//.test(r[0].photo_url)) return '';
    const pv = parsePv(r[0].privacy);
    if (pv.photo === 'nobody') return '';
    if (pv.photo === 'contacts') {
      const [sv] = await db().query('SELECT 1 FROM saved_contacts WHERE owner = ? AND phone = ? LIMIT 1', [from, to]);
      if (!sv.length) return '';
    }
    return r[0].photo_url;
  } catch (e) { return ''; }
}
async function notifyGroup(from, g, groupName, text) {
  try {
    const u = await findUser(from);
    const who = (u && u.name) || from, body = who + ': ' + preview(text);
    if (pushOn) {
      const [subs] = await db().query(
        'SELECT s.id, s.sub FROM push_subs s JOIN group_members m ON m.phone = s.phone WHERE m.group_id = ? AND s.phone <> ?', [g, from]);
      await pushTo(subs, JSON.stringify({ title: groupName, body, tag: 'g:' + g, from: 'g:' + g }));
    }
    if (fcmOn()) {
      await fcmTable();
      const [rows] = await db().query('SELECT t.id, t.token, t.chan FROM fcm_tokens t JOIN group_members m ON m.phone = t.phone WHERE m.group_id = ? AND t.phone <> ?', [g, from]);
      await fcmPush(rows, { type: 'msg', title: groupName, body, sender: 'g:' + g });
    }
  } catch (e) { console.error(e); }
}
/* one-to-one chat mutes, so a muted chat stays silent when the app is closed */
let dmMuteReady = null;
const dmMuteTable = () => dmMuteReady || (dmMuteReady = db().query('CREATE TABLE IF NOT EXISTS dm_mutes (owner VARCHAR(40) NOT NULL, peer VARCHAR(40) NOT NULL, until_at BIGINT NOT NULL, PRIMARY KEY (owner, peer))').catch((e) => { dmMuteReady = null; throw e; }));
async function dmMuted(owner, peer) {
  try { await dmMuteTable(); const [r] = await db().query('SELECT 1 FROM dm_mutes WHERE owner = ? AND peer = ? AND until_at > ?', [owner, peer, Date.now()]); return r.length > 0; } catch (e) { console.error(e); return false; }
}
async function notify(from, to, text) {
  try {
    if (String(text).indexOf('__call__') !== 0 && await dmMuted(to, from)) return; /* calls still ring */
    const u = await findUser(from);
    const name = (u && u.name) || from, isCall = String(text).indexOf('__call__') === 0;
    if (pushOn) {
      const [subs] = await db().query('SELECT id, sub FROM push_subs WHERE phone = ?', [to]);
      await pushTo(subs, JSON.stringify({ title: name, body: preview(text), tag: from, from }));
    }
    if (fcmOn()) {
      await fcmTable();
      const [rows] = await db().query('SELECT id, token, chan FROM fcm_tokens WHERE phone = ?', [to]);
      if (isCall) {
        let video = '0'; try { video = JSON.parse(String(text).slice(8)).v ? '1' : '0'; } catch (e) {}
        await fcmPush(rows, { type: 'call', title: name, body: 'Incoming call', sender: from, name, video, call: String(text) }, { ttl: '45s' });
      } else {
        // 'cipher' is still scrambled text (the server cannot read it). The Android app opens it on the phone to show the real message.
        const cipher = String(text).indexOf('e2e1:') === 0 && String(text).length <= 2500 ? String(text) : '';
        await fcmPush(rows, { type: 'msg', title: name, body: preview(text), sender: from, photo: await senderPhoto(from, to), cipher, me: to });
      }
    }
  } catch (e) { console.error(e); }
}
const lsRule = (pv) => (pv.lastseen === 'nobody' ? 'nobody' : pv.lastseen === 'contacts' || pv.lastseen === 'except' ? 'contacts' : 'everyone');
const onRule = (pv) => (pv.online === 'same' ? 'same' : pv.online === 'contacts' ? 'contacts' : 'everyone');
/* how does `viewer` stand with `owner`? */
async function relation(owner, viewer) {
  const [s] = await db().query('SELECT 1 FROM saved_contacts WHERE owner = ? AND phone = ? LIMIT 1', [owner, viewer]);
  const [c] = await db().query('SELECT 1 FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?) LIMIT 1', [owner, viewer, viewer, owner]);
  return { saved: s.length > 0, chat: c.length > 0 || s.length > 0 };
}
function rulePass(rule, rel) { return rule === 'everyone' ? rel.chat : rule === 'contacts' ? rel.saved : false; }
/* what may `viewer` see about `owner`? */
/* Premium stealth: a Premium person can hide Online and Last Seen from everyone else (they still see others). */
async function stealthOf(phone, extraRaw) {
  try {
    const s = parseExtra(extraRaw).pset || {};
    if (!(s.hide_online || s.hide_seen)) return {};
    if (!(await isPremium(phone))) return {};
    return { online: !!s.hide_online, seen: !!s.hide_seen || !!s.hide_online };
  } catch (e) { return {}; }
}
async function ticksHidden(phone) {
  try { const [r] = await db().query('SELECT extra FROM profiles WHERE phone = ?', [phone]); if (!r[0]) return false; const st = parseExtra(r[0].extra).pset || {}; return !!st.hide_ticks && (await isPremium(phone)); } catch (e) { return false; }
}
async function presenceAccess(owner, ownerPrivacyRaw, viewer) {
  const pv = parsePv(ownerPrivacyRaw), rel = await relation(owner, viewer), lr = lsRule(pv), or = onRule(pv);
  const canLast = rulePass(lr, rel);
  const canOnline = or === 'everyone' ? true : or === 'contacts' ? rel.saved : canLast;
  return { canLast, canOnline };
}
/* which of these people may I watch live (online / last seen)? Same privacy rules as presence_bulk. */
async function watchAllowed(me, list) {
  if (!list.length) return [];
  const [rows] = await db().query('SELECT phone, privacy FROM profiles WHERE phone IN (?)', [list]);
  const pr = {}; rows.forEach((r) => { pr[r.phone] = r.privacy; });
  const out = [];
  await Promise.all(list.map(async (p) => {
    const bs = await blockState(me, p); if (bs.iBlocked || bs.blockedMe) return;
    const acc = await presenceAccess(p, pr[p], me);
    if (acc.canOnline) out.push(p);
  }));
  return out;
}

module.exports = { DEFAULT_GREET, DEFAULT_AWAY, bizAutoReply, blockState, isMember, GP_DEFAULT, parsePerms, groupCtx, groupCanSend, cleanUrl, cleanGroupUser, cleanDesc, groupUserTaken, photoOk, senderPhoto, notifyGroup, dmMuteReady, dmMuteTable, dmMuted, notify, lsRule, onRule, relation, rulePass, stealthOf, ticksHidden, presenceAccess, watchAllowed };
