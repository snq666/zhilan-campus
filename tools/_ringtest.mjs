// 一次性：绕环形走廊走一圈（北走廊 → 东连廊 → 南走廊 → 西连廊），看是否连通
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const PORT = 9423;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1400,860',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile5', 'about:blank'], {stdio: 'ignore'});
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

// 从北走廊西端出发：+x 走到底 → -z 进东连廊（three z 减小是往北）→ 等等，先用两点验证四段
console.log('起点', await run(`(()=>{const z=window.__zl;z.player.x=-24;z.player.z=4.9;z.player.y=3.37;z.yaw=0;z.pitch=0;z.applyCam();return 'ok'})()`));
console.log('沿北走廊 +x 8s', await step(-Math.PI / 2, 480));
console.log('转向 -z 8s', await step(Math.PI, 480));
console.log('转向 -x 8s', await step(Math.PI / 2, 480));
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/ring-test.png', Buffer.from(shot.data, 'base64'));
proc.kill(); process.exit(0);