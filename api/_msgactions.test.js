// Who may edit, delete for everyone and react in a one-to-one chat (fake database, no MySQL needed).
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const Module = require('module');

const A = '+254700000001', B = '+254700000002', C = '+254700000003';
let msgs, reacts, blocks;
const inPair = (m, p) => (m.sender === p[0] && m.receiver === p[1]) || (m.sender === p[2] && m.receiver === p[3]);
const fakePool = {
  async query(sql, p = []) {
    sql = sql.replace(/\s+/g, ' ').trim();
    const age = (m) => Date.now() - m.created;
    if (/^SELECT sender, deleted_at/.test(sql)) return [msgs.filter((m) => m.id === p[0] && inPair(m, p.slice(1))).map((m) => ({ sender: m.sender, deleted_at: m.deleted_at, can_edit: age(m) < 15 * 6e4 ? 1 : 0, can_unsend: age(m) < 48 * 36e5 ? 1 : 0 }))];
    if (/^UPDATE messages SET body = \?, edited_at/.test(sql)) { const m = msgs.find((x) => x.id === p[1]); m.body = p[0]; m.edited_at = new Date(); return [{}]; }
    if (/^UPDATE messages SET body = '__deleted__'/.test(sql)) { const m = msgs.find((x) => x.id === p[0]); m.body = '__deleted__'; m.deleted_at = new Date(); return [{}]; }
    if (/^SELECT id, body, edited_at, deleted_at FROM messages/.test(sql)) return [msgs.filter((m) => p[0].includes(m.id) && inPair(m, p.slice(1)) && (m.edited_at || m.deleted_at))];
    if (/^SELECT r\.msg_id/.test(sql)) return [reacts.filter((r) => p[0].includes(r.msg_id) && msgs.some((m) => m.id === r.msg_id && inPair(m, p.slice(1))))];
    if (/^REPLACE INTO msg_reacts/.test(sql)) { reacts = reacts.filter((r) => !(r.msg_id === p[0] && r.phone === p[1])); reacts.push({ msg_id: p[0], phone: p[1], emoji: p[2] }); return [{}]; }
    if (/^DELETE FROM msg_reacts/.test(sql)) { reacts = reacts.filter((r) => !(r.msg_id === p[0] && (p[1] === undefined || r.phone === p[1]))); return [{}]; }
    if (/^SELECT blocker FROM blocks/.test(sql)) return [blocks.filter((b) => (b.blocker === p[0] && b.blocked === p[1]) || (b.blocker === p[2] && b.blocked === p[3]))];
    if (/^SELECT phone, name FROM users WHERE phone = \?$/.test(sql)) return [[{ phone: p[0], name: 'x' }]];
    if (/^INSERT INTO messages \(sender, receiver, body, client_id\)/.test(sql)) { msgs.push({ id: msgs.length + 1, sender: p[0], receiver: p[1], body: p[2], client_id: p[3], created: Date.now(), created_at: new Date() }); return [{ insertId: msgs.length }]; }
    if (/^SELECT id, body, created_at, delivered_at, read_at FROM messages WHERE sender/.test(sql)) return [msgs.filter((m) => m.sender === p[0] && m.receiver === p[1] && m.client_id === p[2])];
    if (/^UPDATE messages SET delivered_at/.test(sql)) { const hit = msgs.filter((m) => m.receiver === p[0] && m.sender === p[1] && (/read_at = NOW/.test(sql) ? !m.read_at : !m.delivered_at)); hit.forEach((m) => { m.delivered_at = m.delivered_at || new Date(); if (/read_at = NOW/.test(sql)) m.read_at = new Date(); }); return [{ affectedRows: hit.length }]; }
    if (/^SELECT created_at, delivered_at, read_at/.test(sql)) return [msgs.filter((m) => m.id === p[0] && m.sender === p[1] && m.receiver === p[2])];
    return [[]];
  },
};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'mysql2/promise') return { createPool: () => fakePool };
  if (req === 'web-push') return { setVapidDetails() {}, sendNotification: async () => {} };
  if (req === 'cloudinary') return { v2: { config() {} } };
  if (req === 'ably') return {};
  return origLoad.call(this, req, ...rest);
};
const handler = require('./chat.js');

async function call(who, body) {
  const t = Buffer.from(JSON.stringify({ p: who, e: Date.now() + 1e6 })).toString('base64url');
  const out = { status: 200, json: null };
  const res = { setHeader() {}, status(c) { out.status = c; return this; }, json(j) { out.json = j; return this; }, end() { return this; } };
  await handler({ method: 'POST', headers: {}, body: Object.assign({ token: t + '.' + crypto.createHmac('sha256', 'change-me').update(t).digest('base64url') }, body) }, res);
  return out;
}
const reset = () => { reacts = []; blocks = []; msgs = [{ id: 1, sender: A, receiver: B, body: 'hi', created: Date.now() }, { id: 2, sender: A, receiver: B, body: 'old', created: Date.now() - 72 * 36e5 }]; };

test('only the sender edits, and only for 15 minutes', async () => {
  reset();
  assert.strictEqual((await call(B, { action: 'msg_edit', with: A, id: 1, body: 'x' })).status, 403);
  assert.strictEqual((await call(C, { action: 'msg_edit', with: A, id: 1, body: 'x' })).status, 404);
  assert.strictEqual((await call(A, { action: 'msg_edit', with: B, id: 2, body: 'x' })).status, 403);
  assert.strictEqual((await call(A, { action: 'msg_edit', with: B, id: 1, body: '__fwd__{}' })).status, 400);
  assert.strictEqual((await call(A, { action: 'msg_edit', with: B, id: 1, body: 'hello' })).status, 200);
  const h = await call(B, { action: 'history', with: A, after: 2, have: [1, 2] });
  assert.deepStrictEqual(h.json.changes[1], { rx: {}, e: 1, body: 'hello' });
});

test('reactions: both people, shown from each side, removable, not for outsiders', async () => {
  reset();
  assert.strictEqual((await call(B, { action: 'msg_react', with: A, id: 1, emoji: '👍' })).status, 200);
  assert.strictEqual((await call(C, { action: 'msg_react', with: A, id: 1, emoji: '👍' })).status, 404);
  assert.strictEqual((await call(B, { action: 'msg_react', with: A, id: 1, emoji: 'abc' })).status, 400);
  assert.deepStrictEqual((await call(A, { action: 'history', with: B, have: [1] })).json.changes[1].rx, { them: '👍' });
  await call(B, { action: 'msg_react', with: A, id: 1, emoji: '' });
  assert.deepStrictEqual((await call(A, { action: 'history', with: B, have: [1] })).json.changes, {});
});

test('delete for everyone: sender only, within 48 hours, and it stays deleted', async () => {
  reset();
  assert.strictEqual((await call(B, { action: 'msg_unsend', with: A, id: 1 })).status, 403);
  assert.strictEqual((await call(A, { action: 'msg_unsend', with: B, id: 2 })).status, 403);
  assert.strictEqual((await call(A, { action: 'msg_unsend', with: B, id: 1 })).status, 200);
  assert.strictEqual(msgs[0].body, '__deleted__');
  assert.strictEqual((await call(A, { action: 'msg_edit', with: B, id: 1, body: 'back' })).status, 410);
});

test('a blocked person cannot react', async () => {
  reset(); blocks = [{ blocker: A, blocked: B }];
  assert.strictEqual((await call(B, { action: 'msg_react', with: A, id: 1, emoji: '👍' })).status, 403);
});

test('a retried message is stored once', async () => {
  reset();
  const send = () => call(A, { action: 'send', to: B, body: 'once', cid: '1700000000000_abc' });
  const a = await send(), b = await send();
  assert.strictEqual(a.status, 200); assert.strictEqual(a.json.message.id, b.json.message.id);
  assert.strictEqual(msgs.filter((m) => m.body === 'once').length, 1);
});

test('fetching while the chat is not on screen means delivered, not read; info is for the sender only', async () => {
  reset(); msgs[0].created_at = new Date(Date.now() - 5000);
  await call(B, { action: 'history', with: A, seen: false });
  let i = (await call(A, { action: 'msg_info', with: B, id: 1 })).json;
  assert.strictEqual(i.delivered, true); assert.strictEqual(i.read, false); assert.strictEqual(i.readAt, null);
  await call(B, { action: 'history', with: A, seen: true });
  i = (await call(A, { action: 'msg_info', with: B, id: 1 })).json;
  assert.strictEqual(i.read, true); assert.ok(i.readAt);
  assert.strictEqual((await call(B, { action: 'msg_info', with: A, id: 1 })).status, 404);
});
