// 扫描 walk.json：沿主楼内院的四条边找"没有墙"的缺口（门洞），并列出可走通的路径点。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, Type) => {
  const buf = gunzipSync(Buffer.from(b64, 'base64'));
  const out = new Type(buf.byteLength / Type.BYTES_PER_ELEMENT);
  new Uint8Array(out.buffer).set(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
  return out;
};
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const cx = (x) => Math.floor((x - x0) / res), cz = (z) => Math.floor((z - z0) / res);
const idx = (i, k) => (i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i);
function wallAt(x, z, feet) {
  const i = idx(cx(x), cz(z));
  if (i < 0) return false;
  const lo = feet + 0.32, hi = feet + 1.55;
  for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true;
  return false;
}
function groundAt(x, z) {
  const i = idx(cx(x), cz(z));
  if (i < 0) return null;
  let best = null;
  for (let k = off[i]; k < off[i + 1]; k++) { const y = h[k] / 100; if (best === null || y < best) best = y; }
  return best;
}

// 内院大致 x∈[-27,27]、z∈[5,54]；沿四条边每 0.5m 采样，找连续无墙段
const scan = (label, fixed, from, to, horiz) => {
  const gaps = [];
  let start = null;
  for (let t = from; t <= to; t += 0.5) {
    const x = horiz ? t : fixed, z = horiz ? fixed : t;
    const y = groundAt(x, z);
    const blocked = y === null || wallAt(x, z, y);
    if (!blocked) { if (start === null) start = t; }
    else if (start !== null) { if (t - 0.5 - start >= 1.2) gaps.push([start, t - 0.5]); start = null; }
  }
  if (start !== null && to - start >= 1.2) gaps.push([start, to]);
  console.log(label, gaps.length ? gaps.map(([a, b]) => `${a}~${b}`).join('  ') : '（全程有墙）');
};

// 找主楼四边的坐标：先看地面在 x=-30..30、z=0..60 的分布
console.log('地面高度样本', [[0, 30], [0, 10], [0, 50], [-26, 30], [26, 30]].map(([x, z]) => `${x},${z}=>${groundAt(x, z)}`).join(' '));
for (const zline of [6, 8, 10]) scan(`西边 x=-24..-22 (z=${zline}) `, zline, -24, -22, true);
for (const xline of [-24, -20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20, 24]) {
  scan(`沿 z 扫描 x=${xline}`, xline, 0, 60, false);
}