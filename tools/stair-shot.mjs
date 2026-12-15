// 在南楼楼梯上取景截图：node tools/stair-shot.mjs [port]
const port = Number(process.argv[2] || 9410);
const {spawn} = await import('node:child_process');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1410,758', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-shot',
  'http://127.0.0.1:8765/index.html'], {stdio: 'ignore'});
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
await sleep(6500);
await ev(`document.getElementById('vmode').click()`);
await sleep(200);
// 站在第一跑中段，抬头看第二跑
await ev(`(()=>{const z=window.__zl,p=z.player;p.x=-21.0;p.y=1.0;p.z=46.4;z.yaw=Math.PI;z.pitch=-0.08;z.applyCam();return 1})()`);
await sleep(600);
let shot = await send('Page.captureScreenshot', {format: 'png'});
const {writeFileSync} = await import('node:fs');
writeFileSync('build/stair-1.png', Buffer.from(shot.result.data, 'base64'));
// 站在二层出口往回看
await ev(`(()=>{const z=window.__zl,p=z.player;p.x=-19.3;p.y=3.37;p.z=44.6;z.yaw=0;z.pitch=-0.16;z.applyCam();return 1})()`);
await sleep(600);
shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/stair-2.png', Buffer.from(shot.result.data, 'base64'));
console.log('shots: build/stair-1.png build/stair-2.png');
ws.close(); proc.kill();