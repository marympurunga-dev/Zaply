// ONE-TIME helper: registers your WhatsApp number for the Cloud API. DELETE this file after it works.
// Vercel env vars needed: WA_TOKEN (access token), WA_PHONE_ID (1442758592258142), WA_SETUP_KEY (any secret text you choose)
// Open once:  https://zaply-gamma.vercel.app/api/wa-register?key=YOUR_SETUP_KEY&pin=123456
module.exports = async (req, res) => {
  const q = req.query || {};
  if (!process.env.WA_SETUP_KEY || q.key !== process.env.WA_SETUP_KEY) return res.status(403).send('Forbidden');
  if (!/^\d{6}$/.test(String(q.pin || ''))) return res.status(400).send('Add &pin=123456 (any 6 digits you choose)');
  const id = process.env.WA_PHONE_ID, tok = process.env.WA_TOKEN;
  if (!id || !tok) return res.status(500).send('Set WA_PHONE_ID and WA_TOKEN in Vercel first');
  try {
    const r = await fetch('https://graph.facebook.com/v21.0/' + id + '/register', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', pin: String(q.pin) })
    });
    res.status(200).send(await r.text());
  } catch (e) { res.status(500).send(String(e)); }
};
