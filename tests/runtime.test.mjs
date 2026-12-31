import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir, platform } from 'node:os';
import { join } from 'node:path';
import { localServer } from '../server/local.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));

function findBrowser() {
  const hinted = process.env.EDGE_PATH || process.env.CHROME_PATH || process.env.BROWSER_PATH;
  if (hinted) {
    if (/[\\/]/.test(hinted) && !existsSync(hinted)) {
      throw new Error(`Configured browser does not exist: ${hinted} (from EDGE_PATH/CHROME_PATH/BROWSER_PATH)`);
    }
    return hinted;
  }
  const candidates = [];
  if (platform() === 'win32') {
    const roots = [process.env['PROGRAMFILES(X86)'], process.env.PROGRAMFILES, process.env.LOCALAPPDATA].filter(Boolean);
    for (const root of roots) {
      candidates.push(join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'));
      candidates.push(join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'));
    }
  } else if (platform() === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    candidates.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge');
    candidates.push('/Applications/Chromium.app/Contents/MacOS/Chromium');
  } else {
    candidates.push('google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge');
  }
  for (const c of candidates) {
    if (/[\\/]/.test(c)) {
      if (existsSync(c)) return c;
    } else {
      return c;
    }
  }
  throw new Error('No Chromium browser found. Set EDGE_PATH (or CHROME_PATH / BROWSER_PATH) to a Chrome/Edge executable.');
}

function connect(port, getSpawnError, getStderr) {
  return (async () => {
    for (let i = 0; i < 100; i++) {
      const spawnError = getSpawnError();
      if (spawnError) throw new Error(`Browser failed to start: ${spawnError.message}`);
      try {
        const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
        const p = list.find(x => x.type === 'page');
        if (p) return p.webSocketDebuggerUrl;
      } catch {}
      await sleep(200);
    }
    throw new Error(`No browser target on port ${port}. stderr: ${getStderr() || '(empty)'}`);
  })();
}

test('mobile low mode: ready, quality, flight state, perf API, loading controls', async t => {
  const browser = findBrowser();
  const server = localServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => server.close());
  const webPort = server.address().port;
  const dbg = 9500 + Math.floor(Math.random() * 400);
  const ud = mkdtempSync(join(tmpdir(), 'edge_rt_'));
  const child = spawn(browser, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--remote-debugging-port=' + dbg, '--user-data-dir=' + ud, '--window-size=390,844', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '', spawnError = null;
  child.stderr?.on('data', d => { stderr = (stderr + d.toString()).slice(-4000); });
  child.once('error', e => { spawnError = e; });
  t.after(() => { try { child.kill(); } catch {} try { rmSync(ud, { recursive: true, force: true }); } catch {} });
  const ws = new WebSocket(await connect(dbg, () => spawnError, () => stderr));
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 1; const pend = new Map(); const errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push('console.error: ' + (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' '));
    }
  };
  const send = (method, params = {}) => new Promise(res => { const i = id++; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
  try {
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
      qs: typeof QS === 'object' ? { maxW: QS.maxW, px: QS.px, aa: QS.aa } : null,
      ctxAntialias: renderer.getContext().getContextAttributes().antialias,
      perfEnabled: perfMonitor.enabled,
      perfWrapped: perfMonitor.wrapped,
      perfGpuActive: perfMonitor.gpuActive,
      perfWrapCount: perfMonitor.wrapCount,
      perfGpuInitCount: perfMonitor.gpuInitCount,
      autoReset: renderer.info.autoReset,
      hudHidden: document.getElementById('perfHud').hidden,
      toggleExists: !!document.getElementById('perfToggle'),
      diag: typeof window.__zlDiag === 'object',
      diagEvents: (window.__zlDiag ? window.__zlDiag.events.map(e => e.name) : []),
      diagSnap: window.__zlDiag ? window.__zlDiag.snapshot() : null,
      diagExportOk: (() => { try { const o = JSON.parse(window.__zlDiag.export()); return !!(o && Array.isArray(o.events) && o.device && o.snapshot); } catch (e) { return false; } })(),
      diagExportUrl: (() => { try { return JSON.parse(window.__zlDiag.export()).url; } catch (e) { return ''; } })(),
      diagStorage: (() => { try { return JSON.parse(window.__zlDiag.export()).storage; } catch (e) { return null; } })(),
      photoUsePost: typeof photo48 === 'object' && photo48.usePost ? photo48.usePost() : null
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
    assert.equal(st.qs.aa, false);
    assert.equal(st.ctxAntialias, false);
    assert.equal(st.perfEnabled, false);
    assert.equal(st.perfWrapped, false);
    assert.equal(st.perfGpuActive, false);
    assert.equal(st.perfWrapCount, 0);
    assert.equal(st.perfGpuInitCount, 0);
    assert.equal(st.autoReset, true);
    assert.equal(st.hudHidden, true);
    assert.equal(st.toggleExists, true);
    assert.equal(st.diag, true);
    assert.ok(st.diagEvents.includes('build-done'), JSON.stringify(st.diagEvents));
    assert.ok(st.diagEvents.includes('enter'));
    assert.ok(st.diagSnap && st.diagSnap.geometries > 0 && st.diagSnap.textures > 0);
    assert.equal(st.diagExportOk, true);
    assert.ok(st.diagExportUrl && !/[?#]/.test(st.diagExportUrl), 'diag export URL must drop query/hash: ' + st.diagExportUrl);
    assert.equal(st.diagStorage.localOnly, true);
    assert.equal(st.diagStorage.upload, false);
    assert.equal(st.photoUsePost, false);
    const diagShow = await ev(`(() => { window.__zlDiag.show(); const shown = !!(document.getElementById('zlDiagPanel') && !document.getElementById('zlDiagPanel').hidden); window.__zlDiag.hide(); const hidden = document.getElementById('zlDiagPanel').hidden; return {shown, hidden}; })()`);
    assert.equal(diagShow.shown, true);
    assert.equal(diagShow.hidden, true);

    const iosZoomCheck = await ev(`(() => {
      const view = document.getElementById('view');
      const meta = document.querySelector('meta[name="viewport"]').content;
      const fire = (type) => { const e = new Event(type, {bubbles: true, cancelable: true}); view.dispatchEvent(e); return e.defaultPrevented; };
      const gestureBlocked = fire('gesturestart') && fire('gesturechange') && fire('gestureend');
      const dbl = new MouseEvent('dblclick', {bubbles: true, cancelable: true});
      view.dispatchEvent(dbl);
      const input = document.createElement('input'); input.style.position = 'fixed'; input.style.left = '-1000px'; document.body.append(input);
      const gestureIn = new Event('gesturestart', {bubbles: true, cancelable: true}); input.dispatchEvent(gestureIn);
      const inputGestureAllowed = !gestureIn.defaultPrevented;
      input.remove();
      return {
        meta, gestureBlocked, dblclickBlocked: dbl.defaultPrevented, inputGestureAllowed,
        bodyTouch: getComputedStyle(document.body).touchAction, viewTouch: getComputedStyle(view).touchAction,
        bodyOverscroll: getComputedStyle(document.body).overscrollBehavior
      };
    })()`);
    assert.match(iosZoomCheck.meta, /user-scalable=no/);
    assert.match(iosZoomCheck.meta, /maximum-scale=1/);
    assert.equal(iosZoomCheck.gestureBlocked, true);
    assert.equal(iosZoomCheck.dblclickBlocked, true);
    assert.equal(iosZoomCheck.inputGestureAllowed, true);
    assert.equal(iosZoomCheck.bodyTouch, 'none');
    assert.equal(iosZoomCheck.viewTouch, 'none');

    const diagSelectionCheck = await ev(`(() => {
      window.__zlDiag.show();
      const panel = document.getElementById('zlDiagPanel');
      const pre = panel.querySelector('pre');
      const btn = panel.querySelector('button');
      const pcs = getComputedStyle(panel), bcs = getComputedStyle(pre);
      const cm = new Event('contextmenu', {bubbles: true, cancelable: true}); pre.dispatchEvent(cm);
      const ss = new Event('selectstart', {bubbles: true, cancelable: true}); pre.dispatchEvent(ss);
      const input = document.createElement('input'), ta = document.createElement('textarea');
      document.body.append(input, ta);
      const ics = getComputedStyle(input), tcs = getComputedStyle(ta);
      const icm = new Event('contextmenu', {bubbles: true, cancelable: true}); input.dispatchEvent(icm);
      const out = {
        panelSelect: pcs.userSelect, panelWebkitSelect: pcs.getPropertyValue('-webkit-user-select'), preSelect: bcs.userSelect,
        preWebkitSelect: bcs.getPropertyValue('-webkit-user-select'), btnSelect: getComputedStyle(btn).userSelect,
        menuBlocked: cm.defaultPrevented, selectStartBlocked: ss.defaultPrevented,
        inputSelect: ics.userSelect, textareaSelect: tcs.userSelect, inputContextAllowed: !icm.defaultPrevented,
        copyExportButtons: !!panel.querySelector('button') && typeof window.__zlDiag.export === 'function'
      };
      input.remove(); ta.remove(); window.__zlDiag.hide();
      return out;
    })()`);
    assert.equal(diagSelectionCheck.panelSelect, 'none');
    assert.equal(diagSelectionCheck.panelWebkitSelect, 'none');
    assert.equal(diagSelectionCheck.preSelect, 'none');
    assert.equal(diagSelectionCheck.preWebkitSelect, 'none');
    assert.equal(diagSelectionCheck.btnSelect, 'none');
    assert.equal(diagSelectionCheck.menuBlocked, true);
    assert.equal(diagSelectionCheck.selectStartBlocked, true);
    assert.equal(diagSelectionCheck.inputSelect, 'text');
    assert.equal(diagSelectionCheck.textareaSelect, 'text');
    assert.equal(diagSelectionCheck.inputContextAllowed, true);
    assert.equal(diagSelectionCheck.copyExportButtons, true);

    const diagClearCheck = await ev(`(() => {
      window.__zlDiag.show();
      const panel = document.getElementById('zlDiagPanel');
      const pre = panel.querySelector('pre');
      const clearBtn = Array.from(panel.querySelectorAll('button')).find(b => /清除/.test(b.textContent));
      const localNotice = /本机|本地/.test(pre.textContent) && /不上传/.test(pre.textContent);
      window.__zlDiag.mark('clear-test', '1');
      const before = window.__zlDiag.events.length;
      if (clearBtn) clearBtn.click();
      const after = window.__zlDiag.events.length;
      let stored = null;
      try { stored = localStorage.getItem('ZL.diag.v1'); } catch (e) {}
      const prev = window.__zlDiag.prev;
      window.__zlDiag.hide();
      return { hasClear: !!clearBtn, localNotice, before, after, stored, prev };
    })()`);
    assert.equal(diagClearCheck.hasClear, true, 'diagnostics panel should expose a clear-data button');
    assert.equal(diagClearCheck.localNotice, true, 'diagnostics panel should state local-only/no-upload scope');
    assert.ok(diagClearCheck.before >= 1);
    assert.equal(diagClearCheck.after, 0, 'clear button should empty diagnostics events');
    assert.equal(diagClearCheck.stored, null, 'clear button should remove saved diagnostics from localStorage');
    assert.equal(diagClearCheck.prev, null);

    const flight = await ev(`(() => {
      yardView();
      switchFly97();
      if (!flyOrigin97) return { on: false };
      const a = { x, z, y };
      keys.add('KeyW'); stepBody(0.05); keys.delete('KeyW');
      keys.add('Space'); stepBody(0.05); keys.delete('Space');
      const b = { x, z, y, yaw, pitch };
      const flyingClass = document.body.classList.contains('flying97');
      const aria = document.getElementById('fly97').getAttribute('aria-pressed') === 'true';
      switchFly97();
      const legal = ground
        ? (groundOK(x,z,true) && !trackHit(x,z,-1) && !benchAt(x,z) && Number.isFinite(y))
        : (() => { const f=clamp(Math.round(y/H),0,5), t=support(x,z,y); return Number.isFinite(t) && Math.abs(t-y)<.34 && !hallBlocked(x,z,f) && !wcHit(x,z,f) && !swingHit(x,z,f) && !trackHit(x,z,f) && !blocked68(plans[f],x,z,.164,false); })();
      return { on: true, moved: Math.hypot(b.x-a.x, b.z-a.z) > 0, rose: b.y > a.y + 0.01, flyingClass, aria,
        exited: flyOrigin97 === null && Math.hypot(x-b.x, z-b.z) < 0.05 && Math.hypot(x-a.x, z-a.z) > 0.001,
        yawKept: Math.abs(yaw-b.yaw) < 1e-9, pitchKept: Math.abs(pitch-b.pitch) < 1e-9, legal,
        cleaned: dy === 0 && v === 0 && jumpsUsed === 0 && flight === null && !document.body.classList.contains('flying97') && Number.isFinite(y) && ground === true
      };
    })()`);
    assert.equal(flight.on, true);
    assert.equal(flight.moved, true);
    assert.equal(flight.rose, true);
    assert.equal(flight.flyingClass, true);
    assert.equal(flight.aria, true);
    assert.equal(flight.exited, true);
    assert.equal(flight.yawKept, true);
    assert.equal(flight.pitchKept, true);
    assert.equal(flight.cleaned, true);
    assert.equal(flight.legal, true);

    const pointerCheck = await ev(`(() => {
      const joy = document.getElementById('joystick'), knob = document.getElementById('knob');
      document.documentElement.classList.add('phone98');
      const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const pe = (type, id, x, y, extra = {}) => new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, buttons: 1, ...extra });
      stop();
      joy.dispatchEvent(pe('pointerdown', 41, cx, cy));
      const active = stick98 && stick98.id === 41;
      window.dispatchEvent(pe('pointermove', 41, r.left + r.width * 1.8, r.top + r.height * 1.8));
      const moved = Math.hypot(ax, az) > 0.1;
      joy.dispatchEvent(pe('lostpointercapture', 41, cx, cy, { buttons: 1 }));
      window.dispatchEvent(pe('pointermove', 41, r.left + r.width * 0.1, r.top + r.height * 0.1));
      const stillActive = stick98 && stick98.id === 41;
      window.dispatchEvent(pe('pointerup', 41, cx, cy, { buttons: 0 }));
      const clearedUp = !stick98 && ax === 0 && az === 0;
      joy.dispatchEvent(pe('pointerdown', 42, cx, cy));
      joy.dispatchEvent(pe('pointerdown', 43, cx, cy));
      const oneStick = stick98 && stick98.id === 42;
      window.dispatchEvent(pe('pointerup', 43, cx, cy, { buttons: 0 }));
      const stillOne = stick98 && stick98.id === 42;
      window.dispatchEvent(pe('pointercancel', 42, cx, cy, { buttons: 0 }));
      const clearedCancel = !stick98 && ax === 0 && az === 0;
      const rise = document.getElementById('rise97');
      rise.dispatchEvent(pe('pointerdown', 51, cx, cy));
      const holdOn = keys.has('rise97') && holding97.rise97 === 51;
      rise.dispatchEvent(pe('lostpointercapture', 51, cx, cy, { buttons: 1 }));
      const holdStill = keys.has('rise97');
      window.dispatchEvent(pe('pointerup', 51, cx, cy, { buttons: 0 }));
      const holdOff = !keys.has('rise97') && holding97.rise97 === null;
      const cm = new Event('contextmenu', { bubbles: true, cancelable: true });
      joy.dispatchEvent(cm);
      const input = document.createElement('input'); document.body.append(input);
      const icm = new Event('contextmenu', { bubbles: true, cancelable: true });
      input.dispatchEvent(icm); input.remove();
      const out = { active, moved, stillActive, clearedUp, oneStick, stillOne, clearedCancel, holdOn, holdStill, holdOff, joyMenuBlocked: cm.defaultPrevented, inputMenuAllowed: !icm.defaultPrevented, cssTouch: getComputedStyle(joy).touchAction, cssSelect: getComputedStyle(joy).userSelect };
      document.documentElement.classList.remove('phone98');
      return out;
    })()`);
    assert.equal(pointerCheck.active, true);
    assert.equal(pointerCheck.moved, true);
    assert.equal(pointerCheck.stillActive, true);
    assert.equal(pointerCheck.clearedUp, true);
    assert.equal(pointerCheck.oneStick, true);
    assert.equal(pointerCheck.stillOne, true);
    assert.equal(pointerCheck.clearedCancel, true);
    assert.equal(pointerCheck.holdOn, true);
    assert.equal(pointerCheck.holdStill, true);
    assert.equal(pointerCheck.holdOff, true);
    assert.equal(pointerCheck.joyMenuBlocked, true);
    assert.equal(pointerCheck.inputMenuAllowed, true);
    assert.equal(pointerCheck.cssTouch, 'none');
    assert.equal(pointerCheck.cssSelect, 'none');

    const failLandingCheck = await ev(`(() => {
      yardView();
      switchFly97();
      const start={x,z,y,yaw,pitch};
      keys.add('KeyW'); for(let i=0;i<1000;i++) stepBody(0.05); keys.delete('KeyW');
      const far={x,y,z,yaw,pitch};
      const movedFar=Math.hypot(far.x-start.x,far.z-start.z)>20;
      const flyBefore=!!flyOrigin97;
      const ariaBefore=document.getElementById('fly97').getAttribute('aria-pressed');
      const clsBefore=document.body.classList.contains('flying97');
      switchFly97();
      const kept=!!flyOrigin97 && x===far.x && y===far.y && z===far.z && yaw===far.yaw && pitch===far.pitch
        && document.body.classList.contains('flying97') && document.getElementById('fly97').getAttribute('aria-pressed')==='true';
      const msg=document.getElementById('notice').textContent;
      keys.add('KeyS');
      let guard=0;
      while(Math.hypot(x-start.x,z-start.z)>1 && guard<1200){ stepBody(0.05); guard++; }
      keys.delete('KeyS');
      const back={x,z,y};
      const nearStart=Math.hypot(back.x-start.x,back.z-start.z)<=1;
      switchFly97();
      const exited=flyOrigin97===null && !document.body.classList.contains('flying97')
        && document.getElementById('fly97').getAttribute('aria-pressed')!=='true'
        && Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)
        && Math.hypot(x-back.x,z-back.z)<=6.5 && ground===true && groundOK(x,z,true);
      yardView();
      return {movedFar,flyBefore,ariaBefore,clsBefore,kept,msg,nearStart,exited,flyAfter:!!flyOrigin97};
    })()`);
    assert.equal(failLandingCheck.movedFar, true, 'flight movement should reach a far location');
    assert.equal(failLandingCheck.kept, true, 'failed landing must keep flight state, view and coordinates');
    assert.ok(/安全落点/.test(failLandingCheck.msg), failLandingCheck.msg);
    assert.equal(failLandingCheck.nearStart, true, 'real flight movement should return near the takeoff area');
    assert.equal(failLandingCheck.exited, true, 'after moving via actual flight controls to a safe area, exit must work');
    assert.equal(failLandingCheck.flyAfter, false);

    const landingCheck = await ev(`(() => {
      const out=[];
      for(const f of [1,3,5]){
        spawn(f);
        switchFly97();
        const on=!!flyOrigin97;
        keys.add('KeyW'); keys.add('Space');
        for(let i=0;i<3;i++) stepBody(0.05);
        keys.delete('KeyW'); keys.delete('Space');
        const end={x,z,y};
        switchFly97();
        const legal = ground
          ? (groundOK(x,z,true) && !trackHit(x,z,-1) && !benchAt(x,z) && Number.isFinite(y))
          : (() => { const fl=clamp(Math.round(y/H),0,5), t=support(x,z,y); return Number.isFinite(t) && Math.abs(t-y)<.34 && !hallBlocked(x,z,fl) && !wcHit(x,z,fl) && !swingHit(x,z,fl) && !trackHit(x,z,fl) && !blocked68(plans[fl],x,z,.164,false); })();
        out.push({f,on,legal,ok:flyOrigin97===null&&!flight&&dy===0&&v===0&&jumpsUsed===0&&Number.isFinite(y)&&Math.hypot(x-end.x,z-end.z)<=LANDING_MAX_DIST+0.01,ground});
      }
      yardView();
      return out;
    })()`);
    assert.equal(landingCheck.length, 3);
    for (const r of landingCheck) {
      assert.equal(r.on, true, 'flight should start at floor ' + r.f);
      assert.equal(r.legal, true, 'landing must be supported and collision-free at floor ' + r.f + ': ' + JSON.stringify(r));
      assert.equal(r.ok, true, 'flight exit should land safely at floor ' + r.f + ': ' + JSON.stringify(r));
    }

    const perfCheck = await ev(`(() => {
      const samples = Array.from({length: 100}, (_, i) => ({interval: 10 + (i % 10), renderInterval: 20, rendered: true, stepMs: 1, renderMs: 2, drawCalls: 5, triangles: 100, stepCalls: 2, renderCalls: 1}));
      const s = perfMonitor.calcStats(samples);
      return {autoReset: renderer.info.autoReset, avgFps: s.avgFps, rafFps: s.rafFps, renderFrames: s.renderFrames, renderCalls: s.renderCalls, p50: s.p50FrameMs, p95: s.p95FrameMs, low1: s.onePercentLowFps, stepCalls: s.stepCalls, calcFn: typeof perfMonitor.calcStats === 'function'};
    })()`);
    assert.equal(perfCheck.autoReset, true);
    assert.equal(perfCheck.calcFn, true);
    assert.ok(perfCheck.avgFps > 0 && perfCheck.avgFps < 100);
    assert.equal(perfCheck.rafFps, perfCheck.avgFps);
    assert.equal(perfCheck.renderFrames, 100);
    assert.equal(perfCheck.renderCalls, 100);
    assert.ok(perfCheck.p50 <= perfCheck.p95);
    assert.ok(Number.isFinite(perfCheck.low1));
    assert.equal(perfCheck.stepCalls, 200);

    const monitorCheck = await ev(`(() => {
      const p=perfMonitor, t=document.getElementById('perfToggle'), hud=document.getElementById('perfHud');
      const before={enabled:p.enabled,wrapped:p.wrapped,autoReset:renderer.info.autoReset,gpuActive:p.gpuActive,wrapCount:p.wrapCount,gpuInitCount:p.gpuInitCount,report:p.getReport()};
      p.startBenchmark();
      const benchOff=p.getReport();
      t.click();
      const on={enabled:p.enabled,wrapped:p.wrapped,autoReset:renderer.info.autoReset,hidden:hud.hidden,gpuActive:p.gpuActive,wrapCount:p.wrapCount,gpuInitCount:p.gpuInitCount};
      p.setEnabled(true);
      const repeat={wrapped:p.wrapped,wrapCount:p.wrapCount,gpuInitCount:p.gpuInitCount};
      p.setEnabled(false);
      const off={enabled:p.enabled,wrapped:p.wrapped,autoReset:renderer.info.autoReset,gpuActive:p.gpuActive,pending:p.pendingQueries};
      p.setEnabled(true);
      const on2={enabled:p.enabled,wrapped:p.wrapped,autoReset:renderer.info.autoReset,wrapCount:p.wrapCount,gpuInitCount:p.gpuInitCount};
      p.setEnabled(false);
      return {before,benchOff,on,repeat,off,on2};
    })()`);
    assert.equal(monitorCheck.before.enabled, false);
    assert.equal(monitorCheck.before.wrapped, false);
    assert.equal(monitorCheck.before.gpuActive, false);
    assert.equal(monitorCheck.before.autoReset, true);
    assert.equal(monitorCheck.before.wrapCount, 0);
    assert.equal(monitorCheck.before.gpuInitCount, 0);
    assert.equal(monitorCheck.benchOff, null);
    assert.equal(monitorCheck.on.enabled, true);
    assert.equal(monitorCheck.on.wrapped, true);
    assert.equal(monitorCheck.on.hidden, false);
    assert.equal(monitorCheck.on.autoReset, false);
    assert.equal(monitorCheck.on.wrapCount, 1);
    assert.equal(monitorCheck.on.gpuInitCount, 1);
    assert.equal(monitorCheck.repeat.wrapped, true);
    assert.equal(monitorCheck.repeat.wrapCount, 1);
    assert.equal(monitorCheck.repeat.gpuInitCount, 1);
    assert.equal(monitorCheck.off.enabled, false);
    assert.equal(monitorCheck.off.wrapped, false);
    assert.equal(monitorCheck.off.autoReset, true);
    assert.equal(monitorCheck.off.gpuActive, false);
    assert.equal(monitorCheck.off.pending, 0);
    assert.equal(monitorCheck.on2.enabled, true);
    assert.equal(monitorCheck.on2.wrapped, true);
    assert.equal(monitorCheck.on2.wrapCount, 2);
    assert.equal(monitorCheck.on2.gpuInitCount, 2);
    assert.equal(monitorCheck.on2.autoReset, false);

    const gpuCheck = await ev(`(() => {
      const p=perfMonitor;
      p.setEnabled(true);
      const now=performance.now();
      const a=p.gpuStarted;
      p.beginFrame(now); p.endFrame(now);
      const b=p.gpuStarted;
      p.beginFrame(now+10); renderer.render(scene,camera); renderer.render(scene,camera); p.endFrame(now+10);
      const c=p.gpuStarted;
      const pending=p.pendingQueries;
      p.setEnabled(false);
      const pendingAfter=p.pendingQueries;
      return {a,b,c,pending,pendingAfter,after:{enabled:p.enabled,autoReset:renderer.info.autoReset,wrapped:p.wrapped,gpuActive:p.gpuActive}};
    })()`);
    assert.equal(gpuCheck.b, gpuCheck.a, 'synthetic idle frame must not start GPU query');
    assert.ok(gpuCheck.c === gpuCheck.a || gpuCheck.c === gpuCheck.a + 1, 'a frame with renderer.render starts at most one query');
    assert.ok(gpuCheck.pending >= 1, 'an active render frame starts a pending GPU query');
    assert.equal(gpuCheck.pendingAfter, 0, 'disable releases pending GPU queries');
    assert.equal(gpuCheck.after.enabled, false);
    assert.equal(gpuCheck.after.autoReset, true);
    assert.equal(gpuCheck.after.wrapped, false);
    assert.equal(gpuCheck.after.gpuActive, false);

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
      const q=__zlDynQ;
      const before=renderer.getPixelRatio();
      q.reset(); q.setScale(1);
      q.tick(1000,true); q.tick(1400,false); q.tick(5000,true);
      const afterIdle=q.sampleCount;
      q.tick(5016,true);
      const afterRender=q.sampleCount;
      q.setScale(0.01);
      const min=q.scale, minDpr=renderer.getPixelRatio();
      window.dispatchEvent(new Event('blur'));
      const afterBlur=q.sampleCount;
      const result={pref:document.documentElement.dataset.qualityPref,active:q.active,before,minScale:q.minScale,min,minDpr,afterIdle,afterRender,afterBlur,after:renderer.getPixelRatio()};
      q.setScale(1); q.reset();
      return result;
    })()`);
    assert.equal(dynCheck.pref, 'auto');
    assert.equal(dynCheck.active, true);
    assert.ok(dynCheck.before > 0 && dynCheck.after > 0);
    assert.equal(dynCheck.minScale, 0.75);
    assert.equal(dynCheck.min, 0.75);
    assert.ok(dynCheck.minDpr >= 0.75);
    assert.equal(dynCheck.afterIdle, 0);
    assert.equal(dynCheck.afterRender, 1);
    assert.equal(dynCheck.afterBlur, 0);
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
  } catch (err) {
    if (errors.length) err.message += '\nBrowser errors:\n' + errors.join('\n');
    if (stderr) err.message += '\nBrowser stderr:\n' + stderr;
    throw err;
  } finally {
    ws.close();
  }
});
