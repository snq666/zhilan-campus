// 楼层跳转验收：进第一视角 → 依次跳到 2/3/6 层 → 每层截图并打印玩家坐标与脚下高度。
//   node tools/floor-shots.mjs [port=9386]
const port = Number(process.argv[2] || 9386);
const {spawn} = await import('node:child_process');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const url = 'http://127.0.0.1:8765/index.html';
const prof = 'D:\\zhilan-campus\\repo\\build\\edgeprofile-floor';
const proc = spawn(edge, [
  '--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1440,900', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, url,
], {stdio: 'ignore', detached: false});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function targets() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const t = list.find((x) => x.type === 'page' && x.url.includes('index.html'));
      if (t) return t;
    } catch {}
    await sleep(300);
  }
  throw new Error('devtools 未就绪');
}
const t = await targets();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const waiters = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && waiters.has(m.id)) { waiters.get(m.id)(m); waiters.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiters.set(i, res); ws.send(JSON.stringify({id: i, method, params})); });
const evalJs = async (expr) => (await send('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true})).result?.result?.value;
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', {format: 'png'});
  const {writeFileSync} = await import('node:fs');
  writeFileSync(`build/${name}.png`, Buffer.from(r.result.data, 'base64'));
  console.log(`shot build/${name}.png`);
};
await send('Page.enable');
await sleep(6000);
console.log('loaded =', await evalJs('document.body.dataset.loadedCampus || "?"'));

// 进第一视角
await evalJs(`window.__zl && (document.getElementById('vmode').click(), 1)`);
await sleep(400);
for (const n of [0, 1, 2, 3, 6]) {
  await evalJs(`(()=>{const s=document.getElementById('wfloor');s.value='${n}';s.dispatchEvent(new Event('change'));return 1})()`);
  await sleep(900);
  const info = await evalJs(`(()=>{const p=window.__zl.player;return JSON.stringify({x:+p.x.toFixed(1),y:+p.y.toFixed(2),z:+p.z.toFixed(1),floor:document.body.dataset.floor,mode:document.body.dataset.camera})})()`);
  console.log(`floor ${n}:`, info);
  await shot(`floor-${n}`);
  // 站定后向前走 1.5 秒，确认这层走廊真的能走
  await evalJs(`(()=>{const z=window.__zl;for(let i=0;i<90;i++){z.held.add('KeyW');z.stepWalk(1/60)}z.held.delete('KeyW');return 1})()`);
  await sleep(300);
  const after = await evalJs(`(()=>{const p=window.__zl.player;return JSON.stringify({x:+p.x.toFixed(1),y:+p.y.toFixed(2),z:+p.z.toFixed(1)})})()`);
  console.log(`  walk ${n}:`, after);
  await shot(`floor-${n}-walk`);
}
ws.close();
proc.kill();
console.log('done');