// TEMPORARY diagnostic helper. DELETE this file (and wa-register.js) when WhatsApp is working.
// Vercel env vars: WA_TOKEN, WA_PHONE_ID (1411345922072635), WA_WABA_ID (1042489854812166), WA_SETUP_KEY
// Check:            /api/wa-check?key=YOUR_KEY
// Create template:  /api/wa-check?key=YOUR_KEY&action=create
const G = 'https://graph.facebook.com/v21.0/';
module.exports = async (req, res) => {
  const q = req.query || {};
  if (!process.env.WA_SETUP_KEY || q.key !== process.env.WA_SETUP_KEY) return res.status(403).send('Forbidden');
  const tok = process.env.WA_TOKEN, ph = process.env.WA_PHONE_ID, waba = process.env.WA_WABA_ID;
  const miss = ['WA_TOKEN', 'WA_PHONE_ID', 'WA_WABA_ID'].filter((k) => !process.env[k]);
  if (miss.length) return res.status(500).json({ missing_env_vars: miss });
  const call = async (path, opt) => {
    try { const r = await fetch(G + path, Object.assign({ headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' } }, opt || {})); return { status: r.status, body: await r.json().catch(() => ({})) }; }
    catch (e) { return { error: String(e) }; }
  };
  if (q.action === 'create') {
    const body = { name: 'zanply_login_code', language: 'en_US', category: 'AUTHENTICATION', components: [
      { type: 'BODY', add_security_recommendation: true },
      { type: 'FOOTER', code_expiration_minutes: 10 },
      { type: 'BUTTONS', buttons: [{ type: 'OTP', otp_type: 'COPY_CODE', text: 'Copy code' }] } ] };
    return res.status(200).json(await call(waba + '/message_templates', { method: 'POST', body: JSON.stringify(body) }));
  }
  res.status(200).json({
    token_owner: await call('me?fields=id,name'),
    phone_number: await call(ph + '?fields=display_phone_number,verified_name,status,quality_rating'),
    waba_phone_numbers: await call(waba + '/phone_numbers?fields=id,display_phone_number,status'),
    templates: await call(waba + '/message_templates?limit=5&fields=name,status,category')
  });
};
