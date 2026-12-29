// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const crypto = require('crypto');
const { SECRET } = require('./_database');

function readToken(t) {
  if (!t || typeof t !== 'string' || t.indexOf('.') < 0) return null;
  const [body, sig] = t.split('.');
  const good = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.e > Date.now() ? d.p : null; }
  catch (e) { return null; }
}
function mintToken(p) {
  const body = Buffer.from(JSON.stringify({ p, e: Date.now() + 1000 * 60 * 60 * 24 * 365 })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
}
// Africa's Talking SMS (set AT_USERNAME and AT_API_KEY in Vercel; AT_SENDER is optional)
async function sendSms(to, message) {
  if (!process.env.AT_API_KEY || !process.env.AT_USERNAME) throw new Error('SMS is not set up on the server yet.');
  const form = new URLSearchParams({ username: process.env.AT_USERNAME, to, message });
  if (process.env.AT_SENDER) form.set('from', process.env.AT_SENDER);
  const base = process.env.AT_USERNAME === 'sandbox' ? 'https://api.sandbox.africastalking.com' : 'https://api.africastalking.com';
  const r = await fetch(base + '/version1/messaging', { method: 'POST', headers: { apiKey: process.env.AT_API_KEY, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: form });
  const raw = await r.text(); let j = null; try { j = JSON.parse(raw); } catch (e) {}
  if (!r.ok) {
    console.error('Africa\'s Talking HTTP', r.status, raw.slice(0, 300));
    throw new Error(r.status === 401 ? 'SMS login failed. Check AT_USERNAME and AT_API_KEY on the server.' : 'Could not send the SMS. Try again.');
  }
  // Africa's Talking answers HTTP 201 even when a message is rejected, so the per-number status must be checked
  const rec = (j && j.SMSMessageData && j.SMSMessageData.Recipients) || [];
  const bad = rec.find((x) => ![100, 101, 102].includes(Number(x.statusCode)));
  if (bad || !rec.length) {
    console.error('Africa\'s Talking rejected the SMS:', raw.slice(0, 400));
    const why = String((bad && bad.status) || (j && j.SMSMessageData && j.SMSMessageData.Message) || '');
    const map = { InvalidSenderId: 'The SMS sender name (AT_SENDER) is not approved on Africa\'s Talking.', InsufficientBalance: 'The SMS account has no balance left.', InvalidPhoneNumber: 'That phone number is not valid.', UnsupportedNumberType: 'SMS cannot be sent to that kind of number.', UserInBlacklist: 'That number has opted out of SMS.', CouldNotRoute: 'SMS cannot be delivered to that network.', RiskHold: 'The SMS was held for review by Africa\'s Talking.' };
    throw new Error(map[why] || 'The SMS could not be delivered' + (why ? ' (' + why + ')' : '') + '.');
  }
}

module.exports = { readToken, mintToken, sendSms };
