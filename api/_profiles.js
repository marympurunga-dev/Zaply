// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const { db } = require('./_database');

const phoneOk = (p) => typeof p === 'string' && /^\+\d{7,15}$/.test(p);
// Business accounts are shown to other people by their business name; personal accounts by their personal name.
async function displayNames(phones) {
  const out = {};
  if (!phones || !phones.length) return out;
  const [u] = await db().query('SELECT phone, name FROM users WHERE phone IN (?)', [phones]);
  u.forEach((x) => { out[x.phone] = x.name; });
  try {
    const [p] = await db().query('SELECT phone, extra FROM profiles WHERE phone IN (?) AND extra IS NOT NULL', [phones]);
    p.forEach((x) => { const e = parseExtra(x.extra); if (e.acct === 'business' && e.biz && e.biz.name) out[x.phone] = e.biz.name; });
  } catch (e) {}
  return out;
}
async function findUser(phone) {
  const [r] = await db().query('SELECT phone, name FROM users WHERE phone = ?', [phone]);
  if (!r[0]) return null;
  const n = await displayNames([phone]).catch(() => ({}));
  return { phone: r[0].phone, name: n[phone] || r[0].name };
}
const EMPTY_PROFILE = { name: '', username: '', email: '', address: '', bio: '', birthday: '', pet: '', links: '', photo_url: '', acct: 'personal', biz: null };
// the "extra" column holds the account type and the business profile as JSON
const NAME_STYLES = ['bold', 'italic', 'serif', 'script', 'mono', 'grad'];
function parseExtra(raw) {
  let o = {}; try { o = JSON.parse(raw || '{}') || {}; } catch (e) { o = {}; }
  return { acct: o.acct === 'business' ? 'business' : 'personal', biz: o.biz && typeof o.biz === 'object' ? o.biz : null,
    social: o.social && typeof o.social === 'object' ? o.social : {}, pstyle: NAME_STYLES.indexOf(o.pstyle) > -1 ? o.pstyle : '', pcolor: /^#[0-9a-f]{6}$/i.test(String(o.pcolor || '')) ? String(o.pcolor) : '', pset: o.pset && typeof o.pset === 'object' ? o.pset : {} };
}
const cleanRow = (r) => Object.assign({ username: r.username || '', email: r.email || '', address: r.address || '', bio: r.bio || '', birthday: r.birthday || '', pet: r.pet || '', links: r.links || '', photo_url: r.photo_url || '' }, parseExtra(r.extra));
// trims, and cuts to a number of characters (emoji count as one)
const clip = (v, n) => Array.from(String(v == null ? '' : v).trim()).slice(0, n).join('');
// a link must look like a web address; "chris.com" becomes "https://chris.com"
function cleanLink(v, max) {
  let t = clip(v, max || 200).replace(/\s+/g, '');
  if (!t) return '';
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) t = 'https://' + t;
  if (!/^https?:\/\/[^\s\/?#.]+\.[^\s]{2,}$/i.test(t) && !/^https?:\/\/localhost/i.test(t)) return null;
  return t;
}
// "CHRIS" / "chRIS" -> "Chris"; letters (any language) and single spaces only, up to 40 letters
function cleanName(v) {
  const t = String(v == null ? '' : v).replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();
  return Array.from(t).slice(0, 40).join('').split(' ').map((w) => { const a = Array.from(w.toLowerCase()); return a.length ? a[0].toUpperCase() + a.slice(1).join('') : ''; }).join(' ');
}
// personal social media links (key -> https link), same rules as the business ones
function cleanSocial(b) {
  if (b === undefined) return { social: undefined };
  const soc = b && typeof b === 'object' ? b : {}, out = {};
  for (const k of Object.keys(soc).slice(0, 40)) {
    if (!/^[a-z0-9_]{2,20}$/.test(k) || !String(soc[k] || '').trim()) continue;
    const l = cleanLink(soc[k]); if (l === null) return { error: 'One of the social media links doesn\u2019t look right.' }; out[k] = l;
  }
  return { social: out };
}
function cleanBiz(b) {
  if (b === null) return { biz: null };
  if (!b || typeof b !== 'object') return { biz: undefined };
  const out = { name: clip(b.name, 60), username: clip(b.username, 31).replace(/^@/, '').toLowerCase(), email: clip(b.email, 120), address: clip(b.address, 160),
    link: '', cat: clip(b.cat, 60), catOther: clip(b.catOther, 60), links: [], social: {},
    // "what does the business do" (204 letters) and opening days / hours shown to other people
    bio: clip(b.bio, 204),
    days: (Array.isArray(b.days) ? b.days : []).filter((d, i, a) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(d) && a.indexOf(d) === i),
    from: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.from || '')) ? String(b.from) : '',
    to: /^([01]\d|2[0-3]):[0-5]\d$/.test(String(b.to || '')) ? String(b.to) : '',
    open24: !!b.open24,
    // Zanply Business auto replies (sent by the server, so they also work when the app is closed)
    greet: !!b.greet, greetText: clip(b.greetText, 300), away: !!b.away, awayText: clip(b.awayText, 300) };
  if (out.username && !/^[a-z0-9.]{3,30}$/.test(out.username)) return { error: 'Business username must be 3 to 30 letters, numbers or dots.' };
  if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) return { error: 'That business email doesn’t look right.' };
  if (b.link) { const l = cleanLink(b.link); if (l === null) return { error: 'That business link doesn’t look right.' }; out.link = l; }
  for (const raw of (Array.isArray(b.links) ? b.links : []).slice(0, 5)) {
    if (!String(raw || '').trim()) continue;
    const l = cleanLink(raw); if (l === null) return { error: 'One of the business links doesn’t look right.' }; out.links.push(l);
  }
  const soc = b.social && typeof b.social === 'object' ? b.social : {};
  for (const k of Object.keys(soc).slice(0, 40)) {
    if (!/^[a-z0-9_]{2,20}$/.test(k) || !String(soc[k] || '').trim()) continue;
    const l = cleanLink(soc[k]); if (l === null) return { error: 'One of the social media links doesn’t look right.' }; out.social[k] = l;
  }
  return { biz: out };
}
function cleanProfile(b) {
  const username = clip(b.username, 31).replace(/^@/, '').toLowerCase();
  if (username && !/^[a-z0-9.]{3,30}$/.test(username)) return { error: 'Username must be 3 to 30 letters, numbers or dots.' };
  const email = clip(b.email, 120);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'That email address doesn’t look right.' };
  const birthday = clip(b.birthday, 10);
  if (birthday) {
    const d = new Date(birthday + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || isNaN(d) || d.toISOString().slice(0, 10) !== birthday || d > new Date() || d.getUTCFullYear() < 1900)
      return { error: 'That birthday isn’t a valid date.' };
  }
  let name;
  if (b.name !== undefined) { name = cleanName(b.name); if (!name) return { error: 'Enter your name using letters only.' }; }
  // up to 3 links, one per line
  const linkList = [];
  for (const raw of String(b.links || '').split(/\n/).slice(0, 3)) {
    if (!raw.trim()) continue;
    const l = cleanLink(raw); if (l === null) return { error: 'One of the links doesn’t look right.' }; linkList.push(l);
  }
  const biz = cleanBiz(b.biz); if (biz.error) return { error: biz.error };
  const social = cleanSocial(b.social); if (social.error) return { error: social.error };
  const acct = b.acct === undefined ? undefined : (b.acct === 'business' ? 'business' : 'personal');
  return { name, username, email, address: clip(b.address, 120), bio: clip(b.bio, 114), birthday, pet: clip(b.pet, 40), links: linkList.join('\n'), acct, biz: biz.biz, social: social.social };
}

module.exports = { phoneOk, displayNames, findUser, EMPTY_PROFILE, NAME_STYLES, parseExtra, cleanRow, clip, cleanLink, cleanName, cleanSocial, cleanBiz, cleanProfile };
