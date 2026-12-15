// 沿一条外墙线扫描：打印每 1m 的墙区间，用于找"一层到二层是通的"门洞位置。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b, T) => { const x = gunzipSync(Buffer.from(b, 'base64')); const o = new T(x.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const ci = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return k * nx + i; };
const spans = (x, z) => { const i = ci(x, z); const a = []; for (let s = woff[i]; s < woff[i + 1]; s++) a.push(`[${w[s * 2] / 100},${w[s * 2 + 1] / 100}]`); return a.join(' '); };
const floors = (x, z) => { const i = ci(x, z); const a = []; for (let k = off[i]; k < off[i + 1]; k++) a.push((h[k] / 100).toFixed(2)); return a.join('/'); };
const [axis, fixed, a, b] = process.argv.slice(2);
for (let t = +a; t <= +b; t += 1) {
  const x = axis === 'x' ? t : +fixed, z = axis === 'x' ? +fixed : t;
  const open2 = !spans(x, z).includes('[3.4,') && !spans(x, z).includes('[3.15,');
  console.log(`${axis === 'x' ? 'x' : 'z'}=${t}  floors=${floors(x, z)}  walls=${spans(x, z) || '无'}`);
}