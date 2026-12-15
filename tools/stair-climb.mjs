// 验证"能不能真的走上南楼楼梯"：把玩家放到楼梯口，按住 W 用固定步进走 400 帧，打印高度变化。
//   node tools/stair-climb.mjs [port=9398] [x=-21.1] [z=44.4] [yawDeg=0]
const port = Number(process.argv[2] || 9398);
const SX = Number(process.argv[3] ?? -21.1), SZ = Number(process.argv[4] ?? 44.4);
const YAW = Number(process.argv[5] ?? 0) * Math.PI / 180;
const {spawn} = await import('node:child_process');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const prof = 'D:\\zhilan-campus\\repo\\build\\edgeprofile-climb';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1200,760', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'http://127.0.0.1:8765/index.html'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t = null;
for (let i = 0; i < 60 && !t; i++) {
  try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === 'page' && x.url.includes('index.html')); } catch {}
  if (!t) await sleep(300);
}
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const w = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; w.set(i, res); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expr) => (await send('Runtime.evaluate', {expression: expr, returnByValue: true, awaitPromise: true})).result?.result?.value;
await send('Page.enable');
await sleep(6000);
await ev(`document.getElementById('vmode').click()`);
await sleep(300);
await ev(`(()=>{const z=window.__zl;z.yaw=${YAW};z.spawnAt(${SX},${SZ});return 1})()`);
await sleep(200);
console.log('start', await ev(`(()=>{const p=window.__zl.player;return p.x.toFixed(2)+','+p.y.toFixed(2)+','+p.z.toFixed(2)})()`));
for (let round = 0; round < 8; round++) {
  const r = await ev(`(()=>{const z=window.__zl;z.held.add('KeyW');for(let i=0;i<40;i++)z.stepWalk(1/60);z.held.delete('KeyW');const p=z.player;return p.x.toFixed(2)+','+p.y.toFixed(2)+','+p.z.toFixed(2)})()`);
  console.log(`  +40 帧 -> ${r}`);
}
const shot = await send('Page.captureScreenshot', {format: 'png'});
const {writeFileSync} = await import('node:fs');
writeFileSync('build/stair-climb.png', Buffer.from(shot.result.data, 'base64'));
console.log('shot build/stair-climb.png');
ws.close(); proc.kill();