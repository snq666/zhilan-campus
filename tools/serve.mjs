// 本地预览服务器（无依赖）：默认把仓库根挂到 http://127.0.0.1:8765
//   node src/serve.mjs            → 端口 8765
//   node src/serve.mjs . 9000     → 指定根目录与端口
// 直接用浏览器打开 index.html（file://）也能跑，但用 http 更接近 GitHub Pages 的行为。
import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {extname, join, resolve, normalize} from 'node:path';

const root = resolve(process.argv[2] || '.');
const port = Number(process.argv[3] || 8765);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.glb': 'model/gltf-binary',
  '.sculta': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

http
  .createServer(async (req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = normalize(join(root, url));
    if (!file.startsWith(root)) return res.writeHead(403).end('forbidden');
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, {
        'content-type': TYPES[extname(file)] || 'application/octet-stream',
        'cache-control': 'no-store', // 改完刷新就能看到新构建
      });
      res.end(body);
    } catch {
      res.writeHead(404, {'content-type': 'text/plain; charset=utf-8'}).end('404 ' + url);
    }
  })
  .listen(port, '127.0.0.1', () => console.log('serving ' + root + ' → http://127.0.0.1:' + port));