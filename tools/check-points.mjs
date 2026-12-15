// 在若干关键点打印地面层与墙体情况，确认主楼内部是否有可行走楼板。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, T) => { const b = gunzipSync(Buffer.from(b64, 'base64')); const o = new T(b.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const id = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i; };
const pts = process.argv.slice(2).length ? process.argv.slice(2).map((s) => s.split(',').map(Number)) : [[0, 37], [0, 20], [0, 15], [0, 52], [-24, 20], [24, 20], [-24, 45], [24, 45], [0, 5], [0, 60], [12, 30], [-12, 30]];
for (const [x, z] of pts) {
  const i = id(x, z);
  if (i < 0) { console.log(`${x},${z} 出界`); continue; }
  const fl = [];
  for (let k = off[i]; k < off[i + 1]; k++) fl.push(h[k] / 100);
  const ws = [];
  for (let s = woff[i]; s < woff[i + 1]; s++) ws.push(`[${(w[s * 2] / 100).toFixed(1)},${(w[s * 2 + 1] / 100).toFixed(1)}]`);
  console.log(`${x},${z} 地面=${fl.join('/') || '无'} 墙=${ws.join(' ') || '无'}`);
}