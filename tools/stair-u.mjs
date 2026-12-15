// 完整走一遍南楼楼梯：梯口 → 第一跑 → 平台 → 第二跑 → 二层，并在二层截图
const port = Number(process.argv[2] || 9412);
const {spawn} = await import('node:child_process');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1410,758', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-u',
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
console.log(await ev(`(()=>{
  const z=window.__zl,p=z.player;
  document.getElementById('wfloor').value='7';
  document.getElementById('wfloor').dispatchEvent(new Event('change'));
  const log=[];
  const step=(n)=>{for(let i=0;i<n;i++)z.stepWalk(1/60);log.push([p.x,p.y,p.z].map(v=>+v.toFixed(2)).join(','))};
  z.held.add('KeyW'); step(30); z.held.delete('KeyW');       // 第一跑：走到平台
  p.x=-19.3; p.z=48.8; p.y=1.75; z.yaw=0; z.applyCam();      // 站到平台上，转身朝北
  z.held.add('KeyW'); step(40); z.held.delete('KeyW');       // 第二跑：上到二层
  return JSON.stringify({log, end:[p.x,p.y,p.z].map(v=>+v.toFixed(2))});
})()`));
await sleep(400);
const shot = await send('Page.captureScreenshot', {format: 'png'});
const {writeFileSync} = await import('node:fs');
writeFileSync('build/stair-2f.png', Buffer.from(shot.result.data, 'base64'));
console.log('shot build/stair-2f.png');
ws.close(); proc.kill();