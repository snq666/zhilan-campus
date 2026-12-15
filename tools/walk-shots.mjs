// 出三张图：进入第一视角的初始画面、往前走 1s、再走 2s；以及上帝视角。
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const child = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1440,900', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--remote-debugging-port=9380', '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-shots',
  'file:///D:/zhilan-campus/repo/index.html'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page = null;
for (let i = 0; i < 40 && !page; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:9380/json/list')).json(); page = l.find((t) => t.type === 'page' && t.url.startsWith('file')); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let id = 0;
const send = (m, p = {}) => new Promise((res) => { const mid = ++id; const on = (e) => { const x = JSON.parse(e.data); if (x.id === mid) { ws.removeEventListener('message', on); res(x.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({id: mid, method: m, params: p})); });
const ev = async (s) => (await send('Runtime.evaluate', {expression: s, returnByValue: true, awaitPromise: true})).result.value;
const shot = async (name) => { const r = await send('Page.captureScreenshot', {format: 'png'}); writeFileSync('D:\\zhilan-campus\\repo\\build\\' + name, Buffer.from(r.data, 'base64')); console.log('shot', name); };
await sleep(9000);

const key = async (type, code, k) => send('Input.dispatchKeyEvent', {type, code, key: k || code});
await key('keyDown', 'KeyV', 'v'); await key('keyUp', 'KeyV', 'v'); await sleep(400);
await ev('window.__zl.applyCam()');
await shot('walk-1-start.png');

const step = (dir, n) => ev(`(()=>{const z=window.__zl;z.held.add('${dir}');for(let i=0;i<${n};i++)z.stepWalk(1/60);z.held.delete('${dir}');z.applyCam();return JSON.stringify(z.player)})()`);
console.log('走 1s', await step('KeyW', 60)); await sleep(300); await shot('walk-2-forward.png');
console.log('再走 2s', await step('KeyW', 120)); await sleep(300); await shot('walk-3-forward.png');

// 转身 150° 再走，检查侧面/背面
await ev('window.__zl.yaw += 2.6; window.__zl.applyCam()'); await sleep(200); await shot('walk-4-turn.png');
console.log('转身后走 2s', await step('KeyW', 120)); await sleep(300); await shot('walk-5-turnwalk.png');

// 上帝视角
await key('keyDown', 'KeyV', 'v'); await key('keyUp', 'KeyV', 'v'); await sleep(400);
await ev('window.__zl.stepGod(1)'); // 先确认没有异常
await ev('(()=>{const z=window.__zl;z.held.add("KeyE");for(let i=0;i<120;i++)z.stepGod(1/60);z.held.delete("KeyE");z.applyCam()})()');
await sleep(300); await shot('walk-6-god.png');
console.log('数据集', await ev('JSON.stringify({...document.body.dataset})'));
ws.close(); child.kill();