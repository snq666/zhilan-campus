// 打印某点的地面层与墙区间（读 src/walk.json）
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, Arr) => { const buf = Buffer.from(b64, 'base64'); const out = gunzipSync(buf); const a = new Arr(out.length / Arr.BYTES_PER_ELEMENT); new Uint8Array(a.buffer).set(out); return a; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const nx = g.nx, nz = g.nz, RES = g.res, x0 = g.x0, z0 = g.z0;

function cell(x, z) {
  const ix = Math.floor((x - x0) / RES), iz = Math.floor((z - z0) / RES);
  if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) return null;
  const k = iz * nx + ix;
  const floors = [];
  for (let i = off[k]; i < off[k + 1]; i++) floors.push(h[i] / 100);
  const walls = [];
  for (let i = woff[k]; i < woff[k + 1]; i++) walls.push([w[i * 2] / 100, w[i * 2 + 1] / 100]);
  return {ix, iz, floors, walls};
}

for (const arg of process.argv.slice(2)) {
  const [x, z] = arg.split(',').map(Number);
  const c = cell(x, z);
  console.log(`(${x}, ${z})`, c ? `地面 ${JSON.stringify(c.floors)} 墙 ${JSON.stringify(c.walls)}` : 'out of grid');
}