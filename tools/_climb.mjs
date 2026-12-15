// 调试：沿 -z 方向走 12m，逐步打印脚底高度/地面层/是否被挡，用来确认楼梯能不能走上去。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b, T) => { const x = gunzipSync(Buffer.from(b, 'base64')); const o = new T(x.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(x.buffer, x.byteOffset, x.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const ci = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return k * nx + i; };
const wall = (x, z, f) => { const i = ci(x, z); if (i < 0 || i >= nx * nz) return true; const lo = f + .32, hi = f + 1.55; for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true; return false; };
const fl = (x, z) => { const i = ci(x, z); const a = []; for (let k = off[i]; k < off[i + 1]; k++) a.push(h[k] / 100); return a; };
const [X, Z, DZ] = [Number(process.argv[2] || -13.1), Number(process.argv[3] || -36), Number(process.argv[4] || -1)];
let z = Z, f = Math.max(...fl(X, Z).filter((v) => v <= 0.6));
for (let i = 0; i < 100; i++) {
  const nz2 = z + DZ * 0.12;
  const cand = fl(X, nz2).filter((v) => v <= f + 0.46);
  const ny = cand.length ? Math.max(...cand) : undefined;
  const blk = wall(X, nz2, f) || wall(X - .36, nz2, f) || wall(X + .36, nz2, f);
  if (i % 4 === 0 || blk) console.log(`i=${i} z=${nz2.toFixed(2)} feet=${f.toFixed(2)} next=${ny === undefined ? '-' : ny.toFixed(2)} floors=[${fl(X, nz2).join(',')}] blocked=${blk}`);
  if (blk || ny === undefined) break;
  z = nz2; f = ny;
}
console.log(`END z=${z.toFixed(2)} y=${f.toFixed(2)}`);