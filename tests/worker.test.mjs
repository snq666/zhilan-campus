import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../deploy/_worker.js';

function makeDb() {
  const calls = [];
  const makeStmt = sql => {
    const stmt = { sql, args: [] };
    stmt.bind = (...args) => { stmt.args = args; return stmt; };
    stmt.all = async () => ({ results: [] });
    stmt.first = async () => null;
    stmt.run = async () => ({ meta: { changes: 1 } });
    calls.push(stmt);
    return stmt;
  };
  return { calls, prepare: sql => makeStmt(sql) };
}
function makeEnv() {
  const db = makeDb();
  const assets = [];
  return {
    db,
    assets,
    env: {
      DB: db,
      ASSETS: { fetch: async req => { assets.push(req.url); return new Response('asset'); } },
    },
  };
}
const ctx = { waited: [], waitUntil(p) { this.waited.push(Promise.resolve(p)); } };

test('worker routes static requests through ASSETS', async () => {
  const { env, assets } = makeEnv();
  const res = await worker.fetch(new Request('https://zhilan.bond/scene.js'), env, ctx);
  assert.equal(await res.text(), 'asset');
  assert.deepEqual(assets, ['https://zhilan.bond/scene.js']);
});

test('worker notes and photos endpoints keep status/error contracts', async () => {
  const { env } = makeEnv();
  const notes = await worker.fetch(new Request('https://zhilan.bond/api/notes'), env, ctx);
  assert.equal(notes.status, 200);
  assert.deepEqual(await notes.json(), []);

  const crossOrigin = await worker.fetch(new Request('https://zhilan.bond/api/notes', {
    method: 'POST', headers: { Origin: 'https://evil.example', 'content-type': 'application/json' }, body: '{}',
  }), env, ctx);
  assert.equal(crossOrigin.status, 403);

  const badKey = await worker.fetch(new Request('https://zhilan.bond/api/notes', {
    method: 'POST', headers: { Origin: 'https://zhilan.bond', 'content-type': 'application/json', 'content-length': '2' }, body: '{}',
  }), env, ctx);
  assert.equal(badKey.status, 400);

  const missingPhoto = await worker.fetch(new Request('https://zhilan.bond/api/photos?id=0'), env, ctx);
  assert.equal(missingPhoto.status, 404);
  const photos = await worker.fetch(new Request('https://zhilan.bond/api/photos'), env, ctx);
  assert.equal(photos.status, 200);
  assert.deepEqual(await photos.json(), []);
});

test('worker document visits are counted without changing the asset response', async () => {
  const { env, db } = makeEnv();
  const res = await worker.fetch(new Request('https://zhilan.bond/', {
    headers: { 'Sec-Fetch-Dest': 'document' },
  }), env, ctx);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'asset');
  await Promise.all(ctx.waited);
  assert.ok(db.calls.some(s => /visits91/.test(s.sql)));
});
