// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const webpush = require('web-push');
const { fcmOn, fcmWhy, sendFcm } = require('./_fcm');
const { db } = require('./_database');

async function pushTo(subs, payload) {
  await Promise.allSettled(subs.map(async (r) => {
    try { await webpush.sendNotification(JSON.parse(r.sub), payload, { TTL: 86400, urgency: 'high' }); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await db().query('DELETE FROM push_subs WHERE id = ?', [r.id]); }
  }));
}
// Zanply Premium: one bundle. A row means the person has (or had) a plan; it counts while until_at is in the future.
let premReady = null;
function premTable() {
  if (!premReady) premReady = db().query('CREATE TABLE IF NOT EXISTS premium (phone VARCHAR(20) NOT NULL PRIMARY KEY, plan VARCHAR(10) NOT NULL, until_at DATETIME NOT NULL, renew TINYINT NOT NULL DEFAULT 1, updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)').catch((e) => { premReady = null; throw e; });
  return premReady;
}
let wallReady = null;
function wallTable() {
  if (!wallReady) wallReady = db().query('CREATE TABLE IF NOT EXISTS chat_walls (owner VARCHAR(20) NOT NULL, peer VARCHAR(20) NOT NULL, css MEDIUMTEXT NOT NULL, kind VARCHAR(12) NOT NULL DEFAULT \'\', updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, PRIMARY KEY (owner, peer))').catch((e) => { wallReady = null; throw e; });
  return wallReady;
}
let stColsReady = null;
function statusCols() {
  if (!stColsReady) stColsReady = db().query("ALTER TABLE statuses ADD COLUMN music VARCHAR(300) NOT NULL DEFAULT ''").catch(() => {}).then(() => db().query("ALTER TABLE statuses ADD COLUMN music_name VARCHAR(120) NOT NULL DEFAULT ''").catch(() => {}));
  return stColsReady;
}
async function isPremium(phone) {
  try { await premTable(); const [r] = await db().query('SELECT 1 FROM premium WHERE phone = ? AND until_at > NOW()', [phone]); return r.length > 0; } catch (e) { return false; }
}
async function premInfo(phone) {
  try { await premTable(); const [r] = await db().query('SELECT plan, until_at, renew FROM premium WHERE phone = ? AND until_at > NOW()', [phone]); if (r[0]) return { active: true, plan: r[0].plan, until: new Date(r[0].until_at).toISOString(), renew: !!r[0].renew }; } catch (e) {}
  return { active: false };
}
let fcmReady = null;
function fcmTable() {
  if (!fcmReady) fcmReady = db().query('CREATE TABLE IF NOT EXISTS fcm_tokens (id BIGINT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(20) NOT NULL, hash CHAR(64) NOT NULL, token VARCHAR(512) NOT NULL, updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, UNIQUE KEY uq_h (hash), INDEX idx_p (phone))').then(() => db().query("ALTER TABLE fcm_tokens ADD COLUMN chan VARCHAR(80) NOT NULL DEFAULT ''").catch(() => {})).catch((e) => { fcmReady = null; throw e; });
  return fcmReady;
}
async function fcmPush(rows, data, opts) {
  if (!rows.length) return;
  const dead = await sendFcm(rows, data, opts);
  if (dead.length) await db().query('DELETE FROM fcm_tokens WHERE id IN (' + dead.map(() => '?').join(',') + ')', dead);
}
/* ---- last seen / online rules ----
   last seen:  everyone = anyone who has a chat with me | contacts = people I saved in my contacts | nobody = no one
   online:     everyone | contacts | same (= follows the last seen rule, so "nobody" hides online too)
   Old saved values: "except" counts as "contacts". */
function parsePv(raw) { try { return JSON.parse(raw || '{}') || {}; } catch (e) { return {}; } }

module.exports = { pushTo, premReady, premTable, wallReady, wallTable, stColsReady, statusCols, isPremium, premInfo, fcmReady, fcmTable, fcmPush, parsePv };
