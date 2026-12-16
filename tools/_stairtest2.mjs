// 一次性：验证「南侧走廊 → 中央三跑楼梯 → 二层」能不能走通
import {spawn} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const op = JSON.parse(readFileSync('src/teaching-openings.json', 'utf8'));
const st = op.stairs.find((s) => Math.abs(s.y0 - 0.202) < 0.01);
console.log('楼梯参数', JSON.stringify(st));
const cx = (st.x0 + st.x1) / 2;

const PORT = 9421;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1400,860',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile4', 'about:blank'], {stdio: 'ignore'});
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
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({id: i, method, params})); });
await send('Page.enable');
await send('Page.navigate', {url: 'file:///D:/zhilan-campus/repo/zhilan.html'});
await sleep(42000);
const run = async (e) => (await send('Runtime.evaluate', {expression: e, returnByValue: true})).result.value;

// 站在南侧走廊、楼梯正下方，朝 +z（房间外侧）走上坡
console.log('spawn', await run(`(()=>{const z=window.__zl;z.player.x=${cx};z.player.z=46.0;z.player.y=0.202;z.yaw=${Math.PI};z.pitch=0;z.applyCam();return 'ok'})()`));
for (let k = 0; k < 10; k++) {
  console.log('t+' + (k + 1), await run(`(()=>{const z=window.__zl;z.held.add('KeyW');for(let i=0;i<40;i++)z.stepWalk(1/60);z.held.delete('KeyW');return [z.player.x,z.player.y,z.player.z].map(v=>v.toFixed(2)).join(',')})()`));
}
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/stair-test.png', Buffer.from(shot.data, 'base64'));
proc.kill(); process.exit(0);