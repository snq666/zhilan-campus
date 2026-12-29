import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { localServer, allowedHost, parseServerArgs, lanIPv4s, nodeVersionOk, MIN_NODE_MAJOR } from '../server/local.mjs';

function rawRequest(port, path, host) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method: 'GET', headers: host ? { Host: host } : {} }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8'), headers: res.headers }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('allowedHost and parseServerArgs', () => {
  assert.equal(allowedHost('localhost:3000'), true);
  assert.equal(allowedHost('127.0.0.1:3000'), true);
  assert.equal(allowedHost('[::1]:3000'), true);
  assert.equal(allowedHost('192.168.1.23:3000'), true);
  assert.equal(allowedHost('10.0.0.2:80'), true);
  assert.equal(allowedHost('evil.example:3000'), false);
  assert.equal(allowedHost('127.0.0.1.evil.example:3000'), false);
  assert.equal(allowedHost('127.0.0.1'), false);
  assert.equal(allowedHost('192.168.999.1:3000'), false);

  assert.deepEqual(parseServerArgs([], {}), { host: '127.0.0.1', port: 3000 });
  assert.deepEqual(parseServerArgs(['--host', '127.0.0.1', '--port', '8080'], {}), { host: '127.0.0.1', port: 8080 });
  assert.deepEqual(parseServerArgs(['--host=0.0.0.0', '--port=0'], {}), { host: '0.0.0.0', port: 0 });
  assert.deepEqual(parseServerArgs([], { HOST: '127.0.0.1', PORT: '4321' }), { host: '127.0.0.1', port: 4321 });
  assert.throws(() => parseServerArgs(['--port', 'abc'], {}));
  assert.throws(() => parseServerArgs(['--port', '70000'], {}));
  assert.ok(Array.isArray(lanIPv4s()));
});

test('local server localhost, LAN host, static, 404, traversal, API', async t => {
  const server = localServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const port = server.address().port;
  const origin = 'http://127.0.0.1:' + port;
  const index = readFileSync('index.html');

  const home = await fetch(origin + '/');
  assert.equal(home.status, 200);
  assert.equal(home.headers.get('content-type'), 'text/html;charset=utf-8');
  assert.equal((await home.arrayBuffer()).byteLength, index.length);
  assert.equal((await fetch(origin + '/index.html')).status, 200);
  assert.equal((await fetch(origin + '/server/api.mjs')).status, 404);
  assert.equal((await fetch(origin + '/api/notes')).status, 200);
  assert.equal((await fetch(origin + '/api/photos')).status, 200);
  for (const path of ['/../package.json', '/%2e%2e/package.json', '/server/local.mjs', '/api/unknown']) {
    const r = await rawRequest(port, path);
    assert.equal(r.status, 404, path);
  }

  // Same server reachable with the LAN IP that Host header represents.
  const lanHost = '192.168.1.23:' + port;
  const lanHome = await rawRequest(port, '/', lanHost);
  assert.equal(lanHome.status, 200);
  assert.ok(lanHome.body.includes('芷兰教学楼'));

  // Host allowlist rejects a DNS-rebinding style host.
  const badHost = await rawRequest(port, '/', 'evil.example:' + port);
  assert.equal(badHost.status, 403);

  // API CSRF origin check uses the request Host (LAN origin works, cross-origin fails).
  const key = crypto.randomUUID();
  const lanOrigin = 'http://' + lanHost;
  // Use 127.0.0.1 as the socket target with an overridden Host header: the same request a LAN client sends.
  const apiPost = (data, baseHeaders) => new Promise((resolve, reject) => {
    const payload = JSON.stringify({ key, ...data });
    const req = http.request({ host: '127.0.0.1', port, path: '/api/notes', method: 'POST', headers: { Host: lanHost, ...baseHeaders, 'content-length': Buffer.byteLength(payload) } }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
  const created = await apiPost({ body: '局域网测试' }, { origin: lanOrigin, 'content-type': 'application/json', 'x-note-device': crypto.randomUUID() });
  assert.equal(created.status, 201);
  const denied = await apiPost({ body: '跨站' }, { origin: 'http://evil.example', 'content-type': 'application/json' });
  assert.equal(denied.status, 403);
});

test('Node.js >= 24 runtime requirement', () => {
  assert.equal(MIN_NODE_MAJOR, 24);
  assert.equal(nodeVersionOk('v24.0.0'), true);
  assert.equal(nodeVersionOk('v24.19.0'), true);
  assert.equal(nodeVersionOk('v23.11.0'), false);
  assert.equal(nodeVersionOk('v20.18.0'), false);
});
