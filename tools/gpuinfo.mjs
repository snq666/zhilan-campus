// 读浏览器真实的 WebGL 渲染器（判断是硬件 GPU 还是 SwiftShader 软件回退）
// 用法：node tools/gpuinfo.mjs [端口]
const port = process.argv[2] || '9333';

const expr = `(() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) return {error: 'no webgl'};
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return {
    vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR),
    renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    version: gl.getParameter(gl.VERSION),
    dpr: devicePixelRatio,
    size: innerWidth + 'x' + innerHeight
  };
})()`;

const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = list.find((t) => t.type === 'page');
if (!page) throw new Error('no page target');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
const result = await new Promise((resolve, reject) => {
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id === 1) resolve(m.result);
  });
  ws.addEventListener('error', reject);
  ws.send(JSON.stringify({id: 1, method: 'Runtime.evaluate', params: {expression: expr, returnByValue: true, awaitPromise: true}}));
});
console.log(JSON.stringify(result.result.value ?? result, null, 2));
ws.close();