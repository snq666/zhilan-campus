// 不依赖真实帧率地验证行走逻辑：直接按 1/60s 步进 stepWalk。
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const child = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1440,900', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--remote-debugging-port=9379', '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-walk',
  'file:///D:/zhilan-campus/repo/index.html'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page = null;
for (let i = 0; i < 40 && !page; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:9379/json/list')).json(); page = l.find((t) => t.type === 'page' && t.url.startsWith('file')); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let id = 0;
const send = (m, p = {}) => new Promise((res) => { const mid = ++id; const on = (e) => { const x = JSON.parse(e.data); if (x.id === mid) { ws.removeEventListener('message', on); res(x.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({id: mid, method: m, params: p})); });
const ev = async (s) => (await send('Runtime.evaluate', {expression: s, returnByValue: true, awaitPromise: true})).result.value;
await sleep(9000);

const key = async (type, code, k) => send('Input.dispatchKeyEvent', {type, code, key: k || code});
await key('keyDown', 'KeyV', 'v'); await key('keyUp', 'KeyV', 'v'); await sleep(500);

const walkRun = async (dir, steps) => ev(`(()=>{
 const z=window.__zl;z.spawnAt(-24,37);
 const before={...z.player};
 z.held.add('${dir}');
 const trace=[];
 for(let i=0;i<${steps};i++){z.stepWalk(1/60);if(i%30===29)trace.push([+z.player.x.toFixed(2),+z.player.y.toFixed(2),+z.player.z.toFixed(2)])}
 z.held.delete('${dir}');
 z.applyCam();
 return JSON.stringify({before,trace,after:{x:+z.player.x.toFixed(2),y:+z.player.y.toFixed(2),z:+z.player.z.toFixed(2)}})
})()`);

console.log('W 3s:', await walkRun('KeyW', 180));
console.log('S 3s:', await walkRun('KeyS', 180));
console.log('A 3s:', await walkRun('KeyA', 180));
console.log('D 3s:', await walkRun('KeyD', 180));

// 从南门大路出发走一段，看能不能沿路走远
const long = await ev(`(()=>{
 const z=window.__zl;z.spawnAt(0,80);
 const b={...z.player};z.held.add('KeyW');
 const t=[];for(let i=0;i<600;i++){z.stepWalk(1/60);if(i%60===59)t.push([+z.player.x.toFixed(1),+z.player.y.toFixed(2),+z.player.z.toFixed(1)])}
 z.held.delete('KeyW');z.applyCam();
 return JSON.stringify({start:b,trace:t})
})()`);
console.log('南门直走 10s:', long);

const shot = await send('Page.captureScreenshot', {format: 'png'});
if (shot?.data) { writeFileSync('D:\\zhilan-campus\\repo\\build\\walk-test.png', Buffer.from(shot.data, 'base64')); console.log('shot ok'); }
ws.close(); child.kill();