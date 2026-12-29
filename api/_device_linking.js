// Part of /api/chat: some of its actions. Returns NEXT when the action belongs to a later file.
const { db } = require('./_database');
const { mintToken } = require('./_login_tokens');
const NEXT = require('./_route_skip');

module.exports = async (req, res, b, me) => {
    if (b.action === 'link_approve') {
      const code = String(b.code || '').replace(/\D/g, '').slice(0, 6);
      if (code.length !== 6) return res.status(400).json({ error: 'Enter the 6-digit code shown on your computer.' });
      await db().query('CREATE TABLE IF NOT EXISTS link_sessions (sid VARCHAR(40) PRIMARY KEY, code VARCHAR(8) NOT NULL, phone VARCHAR(24) NOT NULL, token TEXT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX (code))').catch(() => {});
      const [r] = await db().query('SELECT sid, phone FROM link_sessions WHERE code = ? AND token IS NULL AND created_at > (NOW() - INTERVAL 10 MINUTE) ORDER BY created_at DESC LIMIT 1', [code]);
      if (!r[0]) return res.status(400).json({ error: 'That code is wrong or has expired. Request a new one on your computer.' });
      if (r[0].phone !== me) return res.status(403).json({ error: 'This code was requested for a different Zanply account.' });
      await db().query('UPDATE link_sessions SET token = ? WHERE sid = ?', [mintToken(me), r[0].sid]);
      return res.json({ ok: true });
    }

    return NEXT;
};
