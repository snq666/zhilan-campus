// 打印某一层的"可站立"平面（该层有地面且站立高度不被墙挡），用来找走廊。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, T) => { const b = gunzipSync(Buffer.from(b64, 'base64')); const o = new T(b.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const ci = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i; };
const wall = (x, z, feet) => { const i = ci(x, z); if (i < 0) return true; const lo = feet + .32, hi = feet + 1.55; for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true; return false; };
const [level, x1, x2, z1, z2, step] = process.argv.slice(2).map(Number);
const S = step || 1;
let head = '     ';
for (let x = x1; x <= x2; x += S) head += (Math.abs(x % 10) < S ? String(Math.abs(x / 10) % 10) : ' ');
console.log(`level ${level}  x ${x1}..${x2} (每列 ${S}m)`);
console.log(head);
for (let z = z2; z >= z1; z -= S) {
  let row = String(z).padStart(4) + ' ';
  for (let x = x1; x <= x2; x += S) {
    const i = ci(x, z);
    if (i < 0) { row += ' '; continue; }
    let has = false;
    for (let k = off[i]; k < off[i + 1]; k++) if (Math.abs(h[k] / 100 - level) < 0.25) has = true;
    row += !has ? ' ' : wall(x, z, level) ? '#' : '.';
  }
  console.log(row);
}