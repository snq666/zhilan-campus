import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localServer } from '../server/local.mjs';

const EDGE = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function connect(port) {
  for (let i = 0; i < 100; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
      const p = list.find(x => x.type === 'page');
      if (p) return p.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('no browser target');
}

test('mobile low mode: ready, quality, flight state, perf API, loading controls', async t => {
  const server = localServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const webPort = server.address().port;
  const dbg = 9500 + Math.floor(Math.random() * 400);
  const ud = mkdtempSync(join(tmpdir(), 'edge_rt_'));
  const child = spawn(EDGE, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--remote-debugging-port=' + dbg, '--user-data-dir=' + ud, '--window-size=390,844', 'about:blank'], { stdio: 'ignore' });
  t.after(() => { child.kill(); try { rmSync(ud, { recursive: true, force: true }); } catch {} });
  const ws = new WebSocket(await connect(dbg));
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 1; const pend = new Map(); const errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  const send = (method, params = {}) => new Promise(res => { const i = id++; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:${webPort}/index.html?q=low` });
  let ready = false;
  for (let i = 0; i < 120; i++) {
    await sleep(250);
    ready = await ev(`typeof renderer!=='undefined' && document.getElementById('error')?.hidden===true`);
    if (ready) break;
  }
  assert.equal(ready, true, 'page should finish loading');
  const st = await ev(`({
    quality: document.documentElement.dataset.quality,
    canvas: [renderer.domElement.width, renderer.domElement.height],
    shadows: renderer.shadowMap.enabled,
    pixelRatio: renderer.getPixelRatio(),
    stages: (window.__zlBoot?.state?.stages || []).map(s => s.name),
    retry: !!document.getElementById('retryBtn'),
    compat: !!document.getElementById('compatBtn'),
    perf: typeof perfMonitor === 'object' && typeof perfMonitor.getReport === 'function',
    qs: typeof QS === 'object' ? { maxW: QS.maxW, px: QS.px } : null
  })`);
  assert.equal(st.quality, 'low');
  assert.deepEqual(st.canvas, [390, 844]);
  assert.equal(st.shadows, false);
  assert.equal(st.pixelRatio, 1);
  assert.ok(st.stages.includes('first-render'));
  assert.ok(st.stages.includes('enter'));
  assert.equal(st.retry, true);
  assert.equal(st.compat, true);
  assert.equal(st.perf, true);

  const flight = await ev(`(() => {
    switchFly97();
    if (!flyOrigin97) return { on: false };
    const a = { x, z, y };
    keys.add('KeyW'); stepBody(0.05); keys.delete('KeyW');
    keys.add('Space'); stepBody(0.05); keys.delete('Space');
    const b = { x, z, y };
    const flyingClass = document.body.classList.contains('flying97');
    const aria = document.getElementById('fly97').getAttribute('aria-pressed') === 'true';
    switchFly97();
    return { on: true, moved: Math.hypot(b.x-a.x, b.z-a.z) > 0, rose: b.y > a.y + 0.01, flyingClass, aria, exited: flyOrigin97 === null && Math.hypot(x-a.x, z-a.z) < 1e-6 && Math.abs(y-a.y) < 1e-6 };
  })()`);
  assert.equal(flight.on, true);
  assert.equal(flight.moved, true);
  assert.equal(flight.rose, true);
  assert.equal(flight.flyingClass, true);
  assert.equal(flight.aria, true);
  assert.equal(flight.exited, true);
  const perfCheck = await ev(`(() => {
    const samples = Array.from({length: 100}, (_, i) => ({interval: 10 + (i % 10), stepMs: 1, renderMs: 2, drawCalls: 5, triangles: 100, stepCalls: 2, renderCalls: 1}));
    const s = perfMonitor.calcStats(samples);
    return {autoReset: renderer.info.autoReset, avgFps: s.avgFps, p50: s.p50FrameMs, p95: s.p95FrameMs, low1: s.onePercentLowFps, stepCalls: s.stepCalls, renderCalls: s.renderCalls, calcFn: typeof perfMonitor.calcStats === 'function'};
  })()`);
  assert.equal(perfCheck.autoReset, false);
  assert.equal(perfCheck.calcFn, true);
  assert.ok(perfCheck.avgFps > 0 && perfCheck.avgFps < 100);
  assert.ok(perfCheck.p50 <= perfCheck.p95);
  assert.ok(Number.isFinite(perfCheck.low1));
  assert.equal(perfCheck.stepCalls, 200);
  assert.equal(perfCheck.renderCalls, 100);
  const uiCheck = await ev(`(() => {
    const b = window.__zlBoot;
    b.fail('timeout', '测试超时');
    const failedShown = !document.getElementById('error').hidden && !document.getElementById('retryBtn').hidden && !document.getElementById('compatBtn').hidden;
    b.recover();
    const recovered = document.getElementById('error').hidden;
    b.setEnhance('failed', '模拟增强失败');
    const badge = document.getElementById('enhanceBadge');
    const enhanceShown = !badge.hidden && badge.textContent.includes('失败');
    b.setEnhance('done');
    return {failedShown, recovered, enhanceShown};
  })()`);
  assert.equal(uiCheck.failedShown, true);
  assert.equal(uiCheck.recovered, true);
  assert.equal(uiCheck.enhanceShown, true);
  await send('Page.navigate', { url: `http://127.0.0.1:${webPort}/index.html?q=auto` });
  let ready2 = false;
  for (let i = 0; i < 120; i++) {
    await sleep(250);
    ready2 = await ev(`typeof renderer!=='undefined' && document.getElementById('error')?.hidden===true`);
    if (ready2) break;
  }
  assert.equal(ready2, true, 'auto mode page should finish loading');
  const dynCheck = await ev(`(() => {
    const before = renderer.getPixelRatio();
    const active = __zlDynQ.active;
    __zlDynQ.setScale(0.8);
    return { pref: document.documentElement.dataset.qualityPref, active, before, after: renderer.getPixelRatio(), scale: __zlDynQ.scale };
  })()`);
  assert.equal(dynCheck.pref, 'auto');
  assert.equal(dynCheck.active, true);
  assert.ok(dynCheck.before > 0 && dynCheck.after < dynCheck.before);
  assert.equal(dynCheck.scale, 0.8);
  await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36', platform: 'Linux armv8l' });
  await send('Page.navigate', { url: `http://127.0.0.1:${webPort}/index.html?q=low` });
  let ready3 = false;
  for (let i = 0; i < 120; i++) {
    await sleep(250);
    ready3 = await ev(`typeof renderer!=='undefined' && document.getElementById('error')?.hidden===true`);
    if (ready3) break;
  }
  assert.equal(ready3, true, 'mobile portrait page should finish loading');
  const rotCheck = await ev(`(() => ({ phone: phone98, rotated: rotated99, delta: viewDelta99(1, 0), canvas: [canvas.width, canvas.height], cls: document.documentElement.classList.contains('rotated99') }))()`);
  assert.equal(rotCheck.phone, true);
  assert.equal(rotCheck.rotated, true);
  assert.deepEqual(rotCheck.delta, [0, -1]);
  assert.deepEqual(rotCheck.canvas, [844, 390]);
  assert.equal(rotCheck.cls, true);
  assert.equal(errors.length, 0, errors.join('\n'));
  ws.close();
});
