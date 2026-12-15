// 抓指定视角编号（0 起）的截图：node tools/view-shot.mjs <index> <out> [port]
const idx = Number(process.argv[2] ?? 9);
const out = process.argv[3] || `build/view-${idx}.png`;
const port = Number(process.argv[4] || 9415);
const {spawn} = await import('node:child_process');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1600,913', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-view',
  'http://127.0.0.1:8765/index.html?v=' + Date.now()], {stdio: 'ignore'});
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
await ev(`(()=>{for(let i=0;i<${idx};i++)dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}));return document.body.dataset.view})()`);
await sleep(2500);
console.log('view =', await ev(`document.body.dataset.view`));
const shot = await send('Page.captureScreenshot', {format: 'png'});
const {writeFileSync} = await import('node:fs');
writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
console.log('shot', out);
ws.close(); proc.kill();