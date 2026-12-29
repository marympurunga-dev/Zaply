// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const crypto = require('crypto');
const rt = require('./_realtime');
const { premTable } = require('./_push_and_premium');
const { db } = require('./_database');
const { gid, isGroup, runChanScheduled } = require('./_channel_helpers');
const { blockState, groupCanSend, isMember, notify, notifyGroup } = require('./_message_notifications');
const { findUser, phoneOk } = require('./_profiles');

/* ===== Zanply Premium server: payments, renewals, scheduled messages, AI ===== */
const PAY_USD = { monthly: 3.99, six: 19.99, annual: 29.99 };
const PAY_SPAN = { monthly: '1 MONTH', six: '6 MONTH', annual: '1 YEAR' };
/* Only currencies Paystack can really charge. These rates must match PREM_CUR in index.html. */
const PAY_RATE = { USD: 1, KES: 129, NGN: 1550, GHS: 15, ZAR: 18 };
function payAmount(plan, cur) {
  const rate = PAY_RATE[cur] || 1; let v = PAY_USD[plan] * rate;
  v = rate >= 50 ? Math.round(v / 10) * 10 : Math.round(v * 100) / 100;
  return Math.round(v * 100); // Paystack wants the smallest unit
}
let payReady = null;
function payTable() {
  if (!payReady) payReady = premTable().then(() => db().query("CREATE TABLE IF NOT EXISTS pay_refs (ref VARCHAR(64) NOT NULL PRIMARY KEY, phone VARCHAR(20) NOT NULL, plan VARCHAR(10) NOT NULL, amount BIGINT NOT NULL, cur VARCHAR(5) NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'pending', created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_p (phone))"))
    .then(() => Promise.all(["ALTER TABLE premium ADD COLUMN auth_code VARCHAR(80) NOT NULL DEFAULT ''", "ALTER TABLE premium ADD COLUMN auth_email VARCHAR(190) NOT NULL DEFAULT ''", 'ALTER TABLE premium ADD COLUMN amt BIGINT NOT NULL DEFAULT 0', "ALTER TABLE premium ADD COLUMN cur VARCHAR(5) NOT NULL DEFAULT ''", 'ALTER TABLE premium ADD COLUMN last_try DATETIME NULL'].map((q) => db().query(q).catch(() => {}))))
    .catch((e) => { payReady = null; throw e; });
  return payReady;
}
async function premGrant(phone, plan, amt, cur, auth, email) {
  const span = PAY_SPAN[plan]; if (!span) return false;
  await payTable();
  await db().query("INSERT INTO premium (phone, plan, until_at, renew, auth_code, auth_email, amt, cur) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL " + span + "), 1, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE plan = VALUES(plan), until_at = DATE_ADD(GREATEST(until_at, NOW()), INTERVAL " + span + "), renew = 1, auth_code = IF(VALUES(auth_code) <> '', VALUES(auth_code), auth_code), auth_email = IF(VALUES(auth_email) <> '', VALUES(auth_email), auth_email), amt = VALUES(amt), cur = VALUES(cur)", [phone, plan, auth || '', email || '', amt, cur]);
  return true;
}
/* Ask Paystack if a reference was really paid (correct amount + currency), then give Premium exactly once. */
async function payVerify(ref) {
  ref = String(ref || '').replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 64);
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!ref) return { ok: false, error: 'Bad request.' };
  if (!key) return { ok: false, error: 'Payments are being connected. No charge was made.' };
  await payTable();
  const [rows] = await db().query('SELECT phone, plan, amount, cur, status FROM pay_refs WHERE ref = ?', [ref]);
  if (!rows[0]) return { ok: false, error: 'We could not find this payment.' };
  if (rows[0].status === 'paid') return { ok: true, phone: rows[0].phone, already: true };
  const r = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(ref), { headers: { Authorization: 'Bearer ' + key } });
  const j = await r.json().catch(() => ({})), d = j && j.data;
  if (!j.status || !d) return { ok: false, error: 'Could not check the payment. Try again.' };
  if (d.status !== 'success') return { ok: false, pending: d.status === 'pending' || d.status === 'ongoing' || d.status === 'processing', error: 'The payment was not completed.' };
  if (Number(d.amount) < Number(rows[0].amount) || String(d.currency || '').toUpperCase() !== rows[0].cur) return { ok: false, error: 'The payment amount did not match.' };
  const [u] = await db().query("UPDATE pay_refs SET status = 'paid' WHERE ref = ? AND status = 'pending'", [ref]);
  if (!u.affectedRows) return { ok: true, phone: rows[0].phone, already: true };
  const au = d.authorization || {};
  await premGrant(rows[0].phone, rows[0].plan, Number(rows[0].amount), rows[0].cur, au.reusable ? au.authorization_code : '', (d.customer && d.customer.email) || '');
  return { ok: true, phone: rows[0].phone };
}
/* Auto-renewal: charge the saved card/authorization for people whose plan ends within a day (retries for 3 days). */
async function renewDue() {
  const key = process.env.PAYSTACK_SECRET_KEY; if (!key) return 0;
  await payTable();
  const [rows] = await db().query("SELECT phone, plan, auth_code, auth_email, amt, cur FROM premium WHERE renew = 1 AND auth_code <> '' AND amt > 0 AND until_at < DATE_ADD(NOW(), INTERVAL 1 DAY) AND until_at > DATE_SUB(NOW(), INTERVAL 3 DAY) AND (last_try IS NULL OR last_try < DATE_SUB(NOW(), INTERVAL 12 HOUR)) LIMIT 25");
  let n = 0;
  for (const p of rows) {
    await db().query('UPDATE premium SET last_try = NOW() WHERE phone = ?', [p.phone]);
    const ref = 'zpr_' + crypto.randomBytes(10).toString('hex');
    await db().query('INSERT INTO pay_refs (ref, phone, plan, amount, cur) VALUES (?, ?, ?, ?, ?)', [ref, p.phone, p.plan, p.amt, p.cur]);
    try {
      const r = await fetch('https://api.paystack.co/transaction/charge_authorization', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ authorization_code: p.auth_code, email: p.auth_email, amount: Number(p.amt), currency: p.cur, reference: ref, metadata: { phone: p.phone, plan: p.plan, renewal: true } }) });
      const j = await r.json().catch(() => ({}));
      if (j.status && j.data && j.data.status === 'success') { const v = await payVerify(ref); if (v.ok) n++; }
    } catch (e) {}
  }
  return n;
}
/* ---- scheduled messages (Premium). Direct messages are encrypted by the phone BEFORE they are scheduled, so the server never sees the text. ---- */
let schedReady = null;
function schedTable() {
  if (!schedReady) schedReady = db().query("CREATE TABLE IF NOT EXISTS sched_msgs (id BIGINT AUTO_INCREMENT PRIMARY KEY, sender VARCHAR(20) NOT NULL, receiver VARCHAR(24) NOT NULL, body TEXT NOT NULL, send_at DATETIME NOT NULL, done TINYINT NOT NULL DEFAULT 0, err VARCHAR(120) NOT NULL DEFAULT '', INDEX idx_due (done, send_at), INDEX idx_s (sender, done))").catch((e) => { schedReady = null; throw e; });
  return schedReady;
}
async function deliverMsg(me, to, body) {
  if (isGroup(to)) {
    const g = gid(to); if (!(await isMember(g, me))) return 'You are not in this group.';
    if (!(await groupCanSend(g, me))) return 'Only admins can send messages to this group.';
    await db().query('INSERT INTO group_messages (group_id, sender, body) VALUES (?, ?, ?)', [g, me, body]);
    const [gn] = await db().query('SELECT name FROM chat_groups WHERE id = ?', [g]);
    if (rt.on()) { const [gm] = await db().query('SELECT phone FROM group_members WHERE group_id = ? AND phone <> ?', [g, me]); await rt.signal(gm.map((x) => x.phone), 'msg', { from: 'g:' + g }); }
    await notifyGroup(me, g, (gn[0] && gn[0].name) || 'Group', body);
    return '';
  }
  if (!phoneOk(to)) return 'Bad request.';
  if (!(await findUser(to))) return "That number isn't on Zanply yet.";
  const bs = await blockState(me, to); if (bs.iBlocked || bs.blockedMe) return "You can't message this person.";
  await db().query('INSERT INTO messages (sender, receiver, body) VALUES (?, ?, ?)', [me, to, body]);
  await rt.signal([to], 'msg', { from: me });
  await notify(me, to, body);
  return '';
}
async function runScheduled() {
  await schedTable();
  const [rows] = await db().query('SELECT id, sender, receiver, body FROM sched_msgs WHERE done = 0 AND send_at <= NOW() ORDER BY send_at LIMIT 40');
  let n = 0;
  for (const m of rows) {
    const [c] = await db().query('UPDATE sched_msgs SET done = 1 WHERE id = ? AND done = 0', [m.id]);
    if (!c.affectedRows) continue; // another run took it
    let err = ''; try { err = await deliverMsg(m.sender, m.receiver, m.body); } catch (e) { err = 'Could not send.'; }
    if (err) await db().query('UPDATE sched_msgs SET done = 2, err = ? WHERE id = ?', [String(err).slice(0, 120), m.id]); else n++;
  }
  db().query('DELETE FROM sched_msgs WHERE done > 0 AND send_at < DATE_SUB(NOW(), INTERVAL 7 DAY)').catch(() => {});
  return n;
}
let schedLast = 0;
function schedKick() { if (Date.now() - schedLast < 20000) return; schedLast = Date.now(); runScheduled().catch(() => {}); runChanScheduled().catch(() => {}); }
/* ---- AI (Anthropic for text, Whisper for voice notes) ---- */
let aiReady = null;
function aiTable() {
  if (!aiReady) aiReady = db().query('CREATE TABLE IF NOT EXISTS ai_usage (phone VARCHAR(20) NOT NULL, day DATE NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (phone, day))').catch((e) => { aiReady = null; throw e; });
  return aiReady;
}
/* free people get a small daily number; Premium has no limit for normal use (a very high guard stops abuse) */
async function aiUse(me, prem, freeLimit) {
  await aiTable();
  const lim = prem ? 1000 : freeLimit;
  const [r] = await db().query('SELECT n FROM ai_usage WHERE phone = ? AND day = CURDATE()', [me]);
  if ((r[0] ? Number(r[0].n) : 0) >= lim) return false;
  await db().query('INSERT INTO ai_usage (phone, day, n) VALUES (?, CURDATE(), 1) ON DUPLICATE KEY UPDATE n = n + 1', [me]);
  return true;
}
let trReady = null;
async function trUse(me) {
  if (!trReady) trReady = db().query('CREATE TABLE IF NOT EXISTS tr_usage (phone VARCHAR(20) NOT NULL, day DATE NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (phone, day))').catch((e) => { trReady = null; throw e; });
  await trReady;
  const lim = Number(process.env.TRANSLATE_DAILY_LIMIT) || 100;
  const [r] = await db().query('SELECT n FROM tr_usage WHERE phone = ? AND day = CURDATE()', [me]);
  if ((r[0] ? Number(r[0].n) : 0) >= lim) return false;
  await db().query('INSERT INTO tr_usage (phone, day, n) VALUES (?, CURDATE(), 1) ON DUPLICATE KEY UPDATE n = n + 1', [me]);
  return true;
}
async function aiText(system, user, max) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('AI is not set up on the server yet.');
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-haiku-5-5', max_tokens: max || 800, system, messages: [{ role: 'user', content: user }] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !Array.isArray(j.content)) throw new Error('AI is busy. Try again in a moment.');
  return j.content.filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
}
async function aiTranscribe(b64, mime) {
  const oa = process.env.OPENAI_API_KEY, gq = process.env.GROQ_API_KEY;
  if (!oa && !gq) throw new Error('Voice-to-text is not set up on the server yet.');
  const buf = Buffer.from(String(b64 || ''), 'base64');
  if (!buf.length) throw new Error('No audio found.');
  if (buf.length > 3 * 1024 * 1024) throw new Error('This voice note is too long to transcribe.');
  mime = String(mime || 'audio/webm').slice(0, 40);
  const ext = /ogg/.test(mime) ? 'ogg' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /mpeg|mp3/.test(mime) ? 'mp3' : /wav/.test(mime) ? 'wav' : 'webm';
  const fd = new FormData(); fd.append('file', new Blob([buf], { type: mime }), 'voice.' + ext); fd.append('model', oa ? 'whisper-1' : 'whisper-large-v3-turbo');
  const r = await fetch(oa ? 'https://api.openai.com/v1/audio/transcriptions' : 'https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + (oa || gq) }, body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Could not transcribe this voice note.');
  return String(j.text || '').trim();
}

module.exports = { PAY_USD, PAY_SPAN, PAY_RATE, payAmount, payReady, payTable, premGrant, payVerify, renewDue, schedReady, schedTable, deliverMsg, runScheduled, schedLast, schedKick, aiReady, aiTable, aiUse, trReady, trUse, aiText, aiTranscribe };
