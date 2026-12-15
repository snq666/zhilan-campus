// 量单帧成本：连续触发 resize（=重绘一次），数 dataset.frame 的增长与总耗时。
// 用法：node tools/perf.mjs [端口]
const port = process.argv[2] || '9334';

const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = list.find((t) => t.type === 'page' && t.url.includes('index.html'));
if (!page) throw new Error('先在这个 Edge 里打开 index.html');

const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let seq = 0;
const pending = new Map();
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params) => new Promise((res) => {
  const id = ++seq; pending.set(id, res);
  ws.send(JSON.stringify({id, method, params}));
});
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text);
  return r.result.result.value;
};

const info = await evaluate(`JSON.stringify({view:document.body.dataset.view, frame:document.body.dataset.frame, calls:document.body.dataset.calls, dpr:devicePixelRatio, buf:(document.querySelector('canvas')||{}).width+'x'+(document.querySelector('canvas')||{}).height})`);
console.log('page:', info);

const out = await evaluate(`(async () => {
  const body = document.body;
  const t0 = performance.now();
  const f0 = +body.dataset.frame || 0;
  const N = 20;
  for (let i = 0; i < N; i++) {
    window.dispatchEvent(new Event('resize'));
    await new Promise((r) => requestAnimationFrame(r));
  }
  const dt = performance.now() - t0;
  const frames = (+body.dataset.frame || 0) - f0;
  return JSON.stringify({frames, msPerFrame: +(dt / Math.max(1, frames)).toFixed(1), fpsNow: +(1000 / (dt / Math.max(1, frames))).toFixed(1), drawCalls: body.dataset.calls});
})()`);
console.log(out);
ws.close();