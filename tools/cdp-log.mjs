// 打开页面并抓控制台/异常/页面状态，用于排查"三维没出来"这类问题。
//   node tools/cdp-log.mjs [url] [waitMs] [port]
import {spawn} from 'node:child_process';

const url = process.env.CDP_URL || process.argv[2] || 'file:///D:/zhilan-campus/repo/index.html';
const wait = Number(process.argv[3] || 9000);
const port = process.argv[4] || '9345';
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = 'D:\\zhilan-campus\\repo\\build\\edgeprofile-cdp';

const child = spawn(edge, [
  '--headless=new', '--no-sandbox', '--disable-sync', '--disable-background-networking',
  '--disable-component-update', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--window-size=1440,900', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--remote-debugging-port=' + port, '--user-data-dir=' + profile, url,
], {stdio: 'ignore'});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let page = null;
for (let i = 0; i < 40 && !page; i++) {
  await sleep(250);
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    page = list.find((t) => t.type === 'page' && /^(file|http)/.test(t.url));
  } catch {}
}
if (!page) { console.log('no debug target'); child.kill(); process.exit(1); }

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
const logs = [];
let id = 0;
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Runtime.consoleAPICalled')
    logs.push(`[${m.params.type}] ` + m.params.args.map((a) => a.value ?? a.description ?? a.type).join(' '));
  if (m.method === 'Runtime.exceptionThrown')
    logs.push('[exception] ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Log.entryAdded') logs.push(`[log:${m.params.entry.level}] ${m.params.entry.text}`);
});
ws.send(JSON.stringify({id: ++id, method: 'Runtime.enable'}));
ws.send(JSON.stringify({id: ++id, method: 'Log.enable'}));
await sleep(wait);

const probe = `JSON.stringify({...document.body.dataset, waiting:document.getElementById('waiting')?.hidden, status:document.querySelector('.where, #note, #status')?.textContent, kids:document.getElementById('scene')?.childElementCount})`;
ws.send(JSON.stringify({id: ++id, method: 'Runtime.evaluate', params: {expression: probe, returnByValue: true}}));
const state = await new Promise((resolve) => {
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id === id) resolve(m.result?.result?.value);
  });
});

console.log('--- console ---');
console.log(logs.slice(-40).join('\n') || '(empty)');
console.log('--- state ---');
console.log(state);

// 需要时截图（真实时间等待后抓当前帧，避免 --virtual-time-budget 抢跑）
const shot = process.argv[5];
if (shot) {
  const sid = ++id;
  ws.send(JSON.stringify({id: sid, method: 'Page.captureScreenshot', params: {format: 'png'}}));
  const data = await new Promise((resolve) => {
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id === sid) resolve(m.result?.data);
    });
  });
  if (data) {
    const {writeFileSync} = await import('node:fs');
    writeFileSync(shot, Buffer.from(data, 'base64'));
    console.log('screenshot ->', shot);
  }
}
ws.close();
child.kill();