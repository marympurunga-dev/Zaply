// POST /api/chat  — Patch 3 (linked discussion groups): channel_link_groups, channel_link_set, channel_link_remove, disc_thread, disc_send, disc_react
// POST /api/chat  — Patch 8 (channel administration): channel_admins, channel_admin_add, channel_admin_set, channel_admin_remove, channel_invites, channel_invite_create,
//                           channel_invite_revoke, channel_invite_reset, channel_bans, channel_member_ban, channel_member_unban, channel_react_clear,
//                           channel_sched_add, channel_sched_list, channel_sched_cancel (roles + permissions are enforced on the server for every channel action)
// POST /api/chat  — actions: list, start, history, send, media_sign, media_get, block, unblock, blockstate, report, setkey, getkey,
//                           group_create, group_info, group_leave, group_update, group_add, group_remove, group_admin, group_permissions,
//                           group_requests, group_approve, group_join (groups are chats with the id "g:<number>"),
//                           profile_get, profile_set (username, email, address, bio, birthday, pet),
//                           status_list, status_post, status_sign, status_view, status_like, status_delete (24-hour status updates),
//                           presence_ping, presence_get, presence_bulk (online / last seen), ably_auth (real-time token)
// /api/chat: the single entry point. The work is in the other _ files next to it.
const crypto = require('crypto');
const { payVerify, renewDue, runScheduled } = require('./_payments_scheduling_ai');
const { SECRET, db } = require('./_database');
const { phoneOk } = require('./_profiles');
const { mintToken, readToken } = require('./_login_tokens');
const { ensureTable } = require('./_database_tables');
const NEXT = require('./_route_skip');
const ROUTES = [
  require('./_device_linking'),
  require('./_messages'),
  require('./_profile_and_settings'),
  require('./_channels'),
  require('./_groups'),
  require('./_status_media_push'),
];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET' && /cron/.test(String(req.url || ''))) {
    const want = 'Bearer ' + (process.env.CRON_SECRET || ''), got = String(req.headers.authorization || '');
    if (!process.env.CRON_SECRET || got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) return res.status(401).json({ error: 'No.' });
    try { const sent = await runScheduled(), renewed = await renewDue().catch(() => 0); return res.json({ ok: true, sent, renewed }); } catch (e) { return res.status(500).json({ error: 'Failed.' }); }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const b = req.body || {};
    /* Paystack webhook: never trusted by itself. We only take the reference and ask Paystack if it really was paid. */
    if (req.headers['x-paystack-signature']) {
      try { const ref = b && b.data && b.data.reference; if (b.event === 'charge.success' && ref) await payVerify(ref); } catch (e) {}
      return res.status(200).json({ ok: true });
    }
    /* Link a desktop / web browser: the browser asks for a code (with the email or phone of the account), the phone enters or scans it */
    if (b.action === 'link_request' || b.action === 'link_status') {
      await db().query('CREATE TABLE IF NOT EXISTS link_sessions (sid VARCHAR(40) PRIMARY KEY, code VARCHAR(8) NOT NULL, phone VARCHAR(24) NOT NULL, token TEXT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX (code))').catch(() => {});
      if (b.action === 'link_request') {
        const raw = String(b.ident || '').trim().toLowerCase(), ph = raw.replace(/[\s()-]/g, '');
        const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw), isPh = /^\+\d{7,15}$/.test(ph);
        if (!isMail && !isPh) return res.status(400).json({ error: 'Enter the email or phone number linked to your account.' });
        const [acc] = isMail ? await db().query('SELECT phone FROM profiles WHERE LOWER(email) = ? ORDER BY last_active DESC LIMIT 1', [raw]) : await db().query('SELECT phone FROM users WHERE phone = ? LIMIT 1', [ph]);
        if (!acc[0]) return res.status(404).json({ error: 'No Zanply account is linked to that ' + (isMail ? 'email address' : 'phone number') + '.' });
        const owner = acc[0].phone;
        const [cnt] = await db().query('SELECT COUNT(*) AS n FROM link_sessions WHERE phone = ? AND created_at > (NOW() - INTERVAL 1 HOUR)', [owner]);
        if (cnt[0].n >= 8) return res.status(429).json({ error: 'Too many link requests. Try again in an hour.' });
        let code = '';
        for (let i = 0; i < 6; i++) { const c = String(crypto.randomInt(0, 1000000)).padStart(6, '0'); const [dup] = await db().query('SELECT sid FROM link_sessions WHERE code = ? AND token IS NULL AND created_at > (NOW() - INTERVAL 10 MINUTE) LIMIT 1', [c]); if (!dup[0]) { code = c; break; } }
        if (!code) return res.status(503).json({ error: 'Try again in a moment.' });
        const sid = crypto.randomBytes(16).toString('hex');
        await db().query('INSERT INTO link_sessions (sid, code, phone) VALUES (?, ?, ?)', [sid, code, owner]);
        return res.json({ ok: true, sid, code, qr: 'zanply-link:' + sid + ':' + code, expires: 600 });
      }
      const sid = String(b.sid || '').replace(/[^a-f0-9]/g, '').slice(0, 40);
      const [r] = await db().query('SELECT token, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS age FROM link_sessions WHERE sid = ?', [sid]);
      if (!r[0] || r[0].age > 600) return res.json({ status: 'expired' });
      if (!r[0].token) return res.json({ status: 'pending' });
      await db().query('DELETE FROM link_sessions WHERE sid = ?', [sid]);
      return res.json({ status: 'linked', token: r[0].token });
    }
    /* Passkey login (no token yet): the phone signs a short-lived challenge with the key kept in its Keystore */
    if (b.action === 'pk_challenge' || b.action === 'pk_login') {
      const keyId = String(b.keyId || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40), phone = String(b.phone || '');
      if (!phoneOk(phone) || !keyId) return res.status(400).json({ error: 'Bad request.' });
      const mac = (r, e) => crypto.createHmac('sha256', SECRET).update('pk|' + r + '|' + e + '|' + phone + '|' + keyId).digest('base64url');
      if (b.action === 'pk_challenge') { const r = crypto.randomBytes(24).toString('base64url'), e = Date.now() + 120000; return res.json({ challenge: r + '.' + e + '.' + mac(r, e) }); }
      const fails = (global.__pkFail = global.__pkFail || {}), used = (global.__pkUsed = global.__pkUsed || {});
      if ((fails[phone] || 0) >= 10) return res.status(429).json({ error: 'Too many tries. Try again later.' });
      const bad = (msg, gone) => { fails[phone] = (fails[phone] || 0) + 1; setTimeout(() => { fails[phone] = Math.max(0, (fails[phone] || 1) - 1); }, 3600000); return res.status(403).json({ error: msg, gone: !!gone }); };
      const chal = String(b.challenge || ''), parts = chal.split('.');
      if (parts.length !== 3 || !(Number(parts[1]) > Date.now())) return bad('This login expired. Try again.');
      const want = mac(parts[0], parts[1]);
      if (want.length !== parts[2].length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(parts[2]))) return bad('This login is not valid. Try again.');
      if (used[chal]) return bad('This login was already used. Try again.');
      await db().query('CREATE TABLE IF NOT EXISTS passkeys (id BIGINT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(20) NOT NULL, key_id VARCHAR(40) NOT NULL, pub TEXT NOT NULL, label VARCHAR(60) NOT NULL DEFAULT \'\', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uq_pk (phone, key_id))');
      const [k] = await db().query('SELECT pub FROM passkeys WHERE phone = ? AND key_id = ?', [phone, keyId]);
      if (!k[0]) return bad('This passkey is no longer valid. Log in with your number.', true);
      let ok = false;
      try { ok = crypto.verify('sha256', Buffer.from(chal, 'utf8'), { key: crypto.createPublicKey({ key: Buffer.from(k[0].pub, 'base64'), format: 'der', type: 'spki' }), dsaEncoding: 'der' }, Buffer.from(String(b.sig || ''), 'base64')); } catch (e) { ok = false; }
      if (!ok) return bad('Passkey check failed.');
      const [u] = await db().query('SELECT phone FROM users WHERE phone = ?', [phone]);
      if (!u[0]) return bad('This account no longer exists.', true);
      used[chal] = 1; setTimeout(() => { delete used[chal]; }, 180000); fails[phone] = 0;
      return res.json({ ok: true, token: mintToken(phone), phone });
    }
    const me = readToken(b.token);
    if (!me) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    await ensureTable();

    for (const route of ROUTES) {
      const out = await route(req, res, b, me);
      if (out !== NEXT) return out;
    }

    return res.status(400).json({ error: 'Unknown action.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
