// 一次性：从走廊朝教室门走过去，打印坐标，找出卡在哪
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const PORT = 9419;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edge, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1400,860',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile3', 'about:blank'], {stdio: 'ignore'});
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

const run = async (expr) => (await send('Runtime.evaluate', {expression: expr, returnByValue: true})).result.value;

// 站到北栋二层走廊、门正前方（x=-21.74, z=5.2），朝 -z
console.log('spawn', await run(`(()=>{const z=window.__zl;z.player.x=-21.74;z.player.z=5.2;z.player.y=3.37;z.yaw=0;z.pitch=0;z.applyCam();return 'ok'})()`));
for (let k = 0; k < 8; k++) {
  const p = await run(`(()=>{const z=window.__zl;z.held.add('KeyW');for(let i=0;i<40;i++)z.stepWalk(1/60);z.held.delete('KeyW');return [z.player.x,z.player.y,z.player.z].map(v=>v.toFixed(2)).join(',')})()`);
  console.log('t+' + (k + 1), p);
}
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/door-test.png', Buffer.from(shot.data, 'base64'));
proc.kill(); process.exit(0);