// 把 walk.json 的墙体画成 ASCII 图，看清主楼平面与门洞位置。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, Type) => { const b = gunzipSync(Buffer.from(b64, 'base64')); const o = new Type(b.byteLength / Type.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const [xa, xb, za, zb, step] = process.argv.slice(2).map(Number);
const X0 = xa ?? -40, X1 = xb ?? 40, Z0 = za ?? 0, Z1 = zb ?? 70, S = step ?? 1.5;
const ci = (x) => Math.floor((x - x0) / res), ck = (z) => Math.floor((z - z0) / res);
const id = (i, k) => (i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i);
const wall = (x, z, feet) => { const i = id(ci(x), ck(z)); if (i < 0) return false; const lo = feet + .32, hi = feet + 1.55; for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true; return false; };
const ground = (x, z) => { const i = id(ci(x), ck(z)); if (i < 0) return null; let b = null; for (let k = off[i]; k < off[i + 1]; k++) { const y = h[k] / 100; if (b === null || y < b) b = y; } return b; };
let head = '      ';
for (let x = X0; x <= X1; x += S) head += (Math.abs(x % 15) < S / 2 ? '|' : ' ');
console.log(head);
for (let z = Z0; z <= Z1; z += S) {
  let row = String(z).padStart(5) + ' ';
  for (let x = X0; x <= X1; x += S) { const y = ground(x, z); row += y === null ? ' ' : wall(x, z, y) ? '#' : '.'; }
  console.log(row);
}