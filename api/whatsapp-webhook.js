// Vercel serverless function: WhatsApp Cloud API webhook
// URL: https://zaply-gamma.vercel.app/api/whatsapp-webhook
// Env vars (Vercel): WA_VERIFY_TOKEN (any secret text you choose), WA_APP_SECRET (Meta app secret, optional but recommended)
const crypto = require('crypto');

module.exports.config = { api: { bodyParser: false } };

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  // 1) Meta verifies the URL once with a GET
  if (req.method === 'GET') {
    const q = req.query || {};
    if (q['hub.mode'] === 'subscribe' && process.env.WA_VERIFY_TOKEN && q['hub.verify_token'] === process.env.WA_VERIFY_TOKEN) {
      return res.status(200).send(String(q['hub.challenge'] || ''));
    }
    return res.status(403).send('Forbidden');
  }
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');

  // 2) Incoming messages and delivery statuses arrive as POST
  const raw = await readRaw(req);
  const secret = process.env.WA_APP_SECRET;
  if (secret) {
    const sig = String(req.headers['x-hub-signature-256'] || '');
    const want = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
    const ok = sig.length === want.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want));
    if (!ok) return res.status(401).send('Bad signature');
  }
  let body = {};
  try { body = JSON.parse(raw.toString('utf8')); } catch (e) { return res.status(400).send('Bad JSON'); }

  try {
    for (const entry of body.entry || []) {
      for (const ch of entry.changes || []) {
        const v = ch.value || {};
        for (const m of v.messages || []) console.log('WA message', m.from, m.type, m.text && m.text.body);
        for (const s of v.statuses || []) console.log('WA status', s.id, s.status);
      }
    }
  } catch (e) { console.error(e); }

  // Always answer 200 quickly so Meta does not retry
  return res.status(200).send('OK');
};
