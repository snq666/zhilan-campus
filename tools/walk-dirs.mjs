// 从内院中心朝 16 个方向各走 4 秒，看哪个方向能走进楼里（位移最大 / 进了走廊）。
import {spawn} from 'node:child_process';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const child = spawn(edge, ['--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1000,700', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--remote-debugging-port=9384', '--user-data-dir=D:\\zhilan-campus\\repo\\build\\edgeprofile-walkdir',
  'file:///D:/zhilan-campus/repo/index.html'], {stdio: 'ignore'});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page = null;
for (let i = 0; i < 40 && !page; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:9384/json/list')).json(); page = l.find((t) => t.type === 'page' && t.url.startsWith('file')); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let id = 0;
const send = (m, p = {}) => new Promise((res) => { const mid = ++id; const on = (e) => { const x = JSON.parse(e.data); if (x.id === mid) { ws.removeEventListener('message', on); res(x.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({id: mid, method: m, params: p})); });
const ev = async (s) => { const r = await send('Runtime.evaluate', {expression: s, returnByValue: true}); if (r.exceptionDetails) return 'ERR ' + JSON.stringify(r.exceptionDetails).slice(0, 160); return r.result.value; };
await sleep(9000);
await send('Input.dispatchKeyEvent', {type: 'keyDown', code: 'KeyV', key: 'v'});
await send('Input.dispatchKeyEvent', {type: 'keyUp', code: 'KeyV', key: 'v'});
await sleep(400);
const out = await ev(`(()=>{
 const z=window.__zl, rows=[];
 for(let a=0;a<16;a++){
  const th=a/16*Math.PI*2;
  z.player.x=0;z.player.z=37;z.player.y=(z.groundAt(0,37,1.2,1.2)??0.02)+0.02;
  z.yaw=Math.atan2(-Math.sin(th),-Math.cos(th));z.pitch=0;
  z.held.add('KeyW');for(let i=0;i<240;i++)z.stepWalk(1/60);z.held.delete('KeyW');
  rows.push({deg:Math.round(th*180/Math.PI),x:+z.player.x.toFixed(1),z:+z.player.z.toFixed(1),y:+z.player.y.toFixed(2),d:+Math.hypot(z.player.x,z.player.z-37).toFixed(1)});
 }
 return JSON.stringify(rows);
})()`);
console.log(out);
ws.close(); child.kill();