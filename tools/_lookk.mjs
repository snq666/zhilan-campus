// 一次性：把玩家放到教学楼二层走廊，截图确认内部结构进页面了
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const PORT = 9417;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const args = ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1400,860',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile2', 'about:blank'];
const proc = spawn(edge, args, {stdio: 'ignore'});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0;
const pending = new Map();
async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const t = list.find((x) => x.type === 'page');
      if (t) {
        ws = new WebSocket(t.webSocketDebuggerUrl);
        await new Promise((r) => (ws.onopen = r));
        ws.onmessage = (e) => {
          const m = JSON.parse(e.data);
          if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
        };
        return;
      }
    } catch {}
    await sleep(400);
  }
  throw new Error('cdp not ready');
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({id: i, method, params})); });

await connect();
await send('Page.enable');
await send('Page.navigate', {url: 'file:///D:/zhilan-campus/repo/zhilan.html'});
await sleep(45000);
const state = await send('Runtime.evaluate', {expression: 'JSON.stringify(document.body.dataset)', returnByValue: true});
console.log('state', state.result.value);
// 站到北栋二层走廊：three (x=-22, z=5)，朝 +x
await send('Runtime.evaluate', {expression: `(()=>{const z=window.__zl;z.spawnAt(-22,5);z.player.y=3.37;z.pitch=0;z.yaw=-Math.PI/2;z.applyCam();return [z.player.x,z.player.y,z.player.z].join(',')})()`, returnByValue: true});
await sleep(2500);
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('build/inpage-corridor.png', Buffer.from(shot.data, 'base64'));
console.log('saved build/inpage-corridor.png');
proc.kill();
process.exit(0);