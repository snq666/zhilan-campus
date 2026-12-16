// 一次性：验证环形走廊四个转角是否连通（东连廊 → 南走廊）
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const PORT = 9425;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1400,860',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile6', 'about:blank'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const t = list.find((x) => x.type === 'page');
    if (t) { ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
      ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
      break; }
  } catch {}
  await sleep(400);
}
const send = (m, p = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({id: i, method: m, params: p})); });
await send('Page.enable');
await send('Page.navigate', {url: 'file:///D:/zhilan-campus/repo/zhilan.html'});
await sleep(42000);
const run = async (e) => (await send('Runtime.evaluate', {expression: e, returnByValue: true})).result.value;
const step = async (yaw, frames) => run(`(()=>{const z=window.__zl;z.yaw=${yaw};z.held.add('KeyW');for(let i=0;i<${frames};i++)z.stepWalk(1/60);z.held.delete('KeyW');return [z.player.x,z.player.y,z.player.z].map(v=>v.toFixed(2)).join(',')})()`);

console.log('起点(东连廊北端)', await run(`(()=>{const z=window.__zl;z.player.x=29;z.player.z=5.5;z.player.y=3.43;z.yaw=Math.PI;z.pitch=0;z.applyCam();return 'ok'})()`));
for (let k = 0; k < 5; k++) console.log('  +z ' + (k + 1) + 's', await step(Math.PI, 120));
for (let k = 0; k < 4; k++) console.log('  -x ' + (k + 1) + 's', await step(Math.PI / 2, 120));
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/ring-test.png', Buffer.from(shot.data, 'base64'));
proc.kill(); process.exit(0);