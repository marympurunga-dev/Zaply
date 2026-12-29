// Part of /api/chat (the _ keeps Vercel from treating this as its own endpoint)
const mysql = require('mysql2/promise');
const webpush = require('web-push');

// Photos, videos, voice notes and files live in Cloudinary (set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in Vercel).
// Run: npm i cloudinary
let cld;
function cloud() {
  if (!cld) {
    cld = require('cloudinary').v2;
    cld.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true });
  }
  return cld;
}
const cloudOn = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
const pushOn = !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
if (pushOn) webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@zaply.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
const SECRET = process.env.AUTH_SECRET || 'change-me';
/* Messages and channel posts have no practical length limit. This is only a safety ceiling (the host's request size limit is lower than the database's). */
const MAX_BODY = 4000000;
let pool;
function db() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 4000),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
      connectionLimit: 1, maxIdle: 1, idleTimeout: 60000, enableKeepAlive: true,
    });
  }
  return pool;
}

module.exports = { cld, cloud, cloudOn, pushOn, SECRET, MAX_BODY, pool, db };
