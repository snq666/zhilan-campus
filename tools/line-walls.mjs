// 沿一条直线打印每一步是否有墙（0.5m 分辨率），用来定位主楼内院的边界与门洞。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, T) => { const b = gunzipSync(Buffer.from(b64, 'base64')); const o = new T(b.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const ci = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i; };
const wall = (x, z, feet) => { const i = ci(x, z); if (i < 0) return true; const lo = feet + .32, hi = feet + 1.55; for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true; return false; };
const [axis, fixed, a, b] = process.argv.slice(2);
const from = +a, to = +b, F = +fixed;
let line = '';
const marks = [];
for (let t = from; t <= to; t += 0.5) {
  const x = axis === 'x' ? t : F, z = axis === 'x' ? F : t;
  line += wall(x, z, 0.13) ? '#' : '.';
  if (t % 10 === 0) marks.push(`${t}:${line.length - 1}`);
}
console.log(`${axis}=${F}  ${from}→${to}`);
console.log(line);
console.log(marks.join(' '));