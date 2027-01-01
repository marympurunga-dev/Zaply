// POST /api/intro - facts for the new-conversation card. Read only.
const { db } = require('./_database');
const { readToken } = require('./_login_tokens');
const { ensureTable } = require('./_database_tables');
const { phoneOk, parseExtra } = require('./_profiles');
const { blockState, photoOk } = require('./_message_notifications');
const { premInfo } = require('./_push_and_premium');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const b = req.body || {};
    const me = readToken(b.token);
    if (!me) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    const who = String(b.with || '');
    if (!phoneOk(who) || who === me) return res.json({ show: false });
    await ensureTable();
    // The card is for the person being contacted: they sent me a message and I have never sent them one.
    // Whoever starts the conversation never sees it.
    const [sent] = await db().query('SELECT 1 FROM messages WHERE sender = ? AND receiver = ? LIMIT 1', [me, who]);
    if (sent.length) return res.json({ show: false });
    const [got] = await db().query('SELECT 1 FROM messages WHERE sender = ? AND receiver = ? LIMIT 1', [who, me]);
    if (!got.length) return res.json({ show: false });
    const bs = await blockState(me, who);
    if (bs.iBlocked || bs.blockedMe) return res.json({ show: false });
    const [u] = await db().query('SELECT name, UNIX_TIMESTAMP(created_at) AS joined FROM users WHERE phone = ?', [who]);
    if (!u[0]) return res.json({ show: false });
    const [p] = await db().query('SELECT username, photo_url, privacy, extra FROM profiles WHERE phone = ?', [who]);
    const r = p[0] || {};
    let hidePhone = false;
    try { hidePhone = !!JSON.parse(r.privacy || '{}').hidePhone; } catch (e) {}
    const photo = r.photo_url && (await photoOk(r.privacy, who, me)) ? r.photo_url : '';
    const [c] = await db().query('SELECT 1 FROM saved_contacts WHERE owner = ? AND phone = ? LIMIT 1', [me, who]).catch(() => [[]]);
    const [their, mine] = await Promise.all([premInfo(who), premInfo(me)]);
    return res.json({
      show: true,
      name: u[0].name || '',
      username: r.username || '',
      phone: hidePhone ? '' : who,
      photo,
      business: parseExtra(r.extra).acct === 'business',
      joined: Number(u[0].joined) * 1000,
      contact: c.length > 0,
      verified: !!their.active,
      premium: !!mine.active
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
