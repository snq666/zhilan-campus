// 在 node 里用 walk.json 复现行走，扫出"能从外面走进楼里"的开口位置（不依赖浏览器）。
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const g = JSON.parse(readFileSync('src/walk.json', 'utf8'));
const dec = (b64, T) => { const b = gunzipSync(Buffer.from(b64, 'base64')); const o = new T(b.byteLength / T.BYTES_PER_ELEMENT); new Uint8Array(o.buffer).set(new Uint8Array(b.buffer, b.byteOffset, b.byteLength)); return o; };
const h = dec(g.h, Int16Array), off = dec(g.off, Uint32Array), w = dec(g.w, Int16Array), woff = dec(g.woff, Uint32Array);
const {res, x0, z0, nx, nz} = g;
const R = 0.36, STEP = 0.46;
const ci = (x, z) => { const i = Math.floor((x - x0) / res), k = Math.floor((z - z0) / res); return i < 0 || k < 0 || i >= nx || k >= nz ? -1 : k * nx + i; };
function wallAt(x, z, feet) {
  const i = ci(x, z); if (i < 0) return true;
  const lo = feet + 0.32, hi = feet + 1.55;
  for (let s = woff[i]; s < woff[i + 1]; s++) if (w[s * 2] < hi && w[s * 2 + 1] > lo) return true;
  return false;
}
function floors(x, z) { const i = ci(x, z); if (i < 0) return []; const a = []; for (let k = off[i]; k < off[i + 1]; k++) a.push(h[k] / 100); return a; }
function solid(x, z, feet) {
  if (wallAt(x, z, feet)) return true;
  // 四个方向的人体半径也检查，避免半个身子穿墙
  return wallAt(x + R, z, feet) || wallAt(x - R, z, feet) || wallAt(x, z + R, feet) || wallAt(x, z - R, feet);
}
function ground(x, z, feet) {
  const f = floors(x, z).filter((y) => y <= feet + STEP).sort((a, b) => b - a);
  return f.length ? f[0] : null;
}
// 从 (x,z) 沿 (dx,dz) 走 maxStep 个 0.12m 小步，返回终点与穿入深度
function walk(x, z, dx, dz, maxDist = 12) {
  let feet = ground(x, z, 0.5) ?? 0.02;
  const n = Math.round(maxDist / 0.12);
  for (let i = 0; i < n; i++) {
    const nx2 = x + dx * 0.12, nz2 = z + dz * 0.12;
    if (solid(nx2, nz2, feet)) break;
    const gy = ground(nx2, nz2, feet);
    if (gy === null) break;
    x = nx2; z = nz2; feet = gy;
  }
  return {x, z, y: feet};
}

const mode = process.argv[2] || 'perimeter';
if (mode === 'perimeter') {
  // 内院四边内侧各 3m 处起步，朝楼里走
  const hits = [];
  const probe = (label, x, z, dx, dz) => {
    const e = walk(x, z, dx, dz, 12);
    const d = Math.hypot(e.x - x, e.z - z);
    if (d > 5) hits.push(`${label} (${x.toFixed(1)},${z.toFixed(1)}) → (${e.x.toFixed(1)},${e.z.toFixed(1)}) y=${e.y.toFixed(2)} 走了 ${d.toFixed(1)}m`);
  };
  for (let x = -26; x <= 26; x += 2) { probe('北向进', x, 30, 0, 1); probe('南向进', x, 44, 0, -1); }
  for (let z = 6; z <= 54; z += 2) { probe('西向进', -18, z, -1, 0); probe('东向进', 18, z, 1, 0); }
  console.log(hits.length ? hits.join('\n') : '没有任何方向能走进 5m 以上');
} else {
  const [x, z, deg, dist] = process.argv.slice(3).map(Number);
  const th = (deg * Math.PI) / 180;
  console.log(walk(x, z, Math.sin(th), Math.cos(th), dist || 12));
}