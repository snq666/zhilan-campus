// 汇总每个顶层 group 的坐标范围（sculta 坐标：x, y 平面, z 高度）
import {readFileSync} from 'node:fs';
const lines = readFileSync(process.argv[2] || 'src/Campus.sculta', 'utf8').split(/\r?\n/);
const acc = new Map();
const add = (g, x, y, z) => {
  const k = g.split('/').slice(0, +(process.argv[3] || 2)).join('/');
  let a = acc.get(k);
  if (!a) acc.set(k, a = {x1: 1e9, x2: -1e9, y1: 1e9, y2: -1e9, z1: 1e9, z2: -1e9, n: 0});
  a.x1 = Math.min(a.x1, x); a.x2 = Math.max(a.x2, x);
  a.y1 = Math.min(a.y1, y); a.y2 = Math.max(a.y2, y);
  a.z1 = Math.min(a.z1, z); a.z2 = Math.max(a.z2, z);
  a.n++;
};
for (const line of lines) {
  const g = /group\(\s*"([^"]+)"/.exec(line);
  if (!g) continue;
  const grp = g[1];
  const mv = /move\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/.exec(line);
  if (mv) add(grp, +mv[1], +mv[2], +mv[3]);
  const at = /at\s*=\s*\[([^\]]+)\]/.exec(line);
  if (at) {
    for (const m of at[1].matchAll(/\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/g)) add(grp, +m[1], +m[2], +m[3]);
  }
}
const rows = [...acc.entries()].sort((a, b) => b[1].n - a[1].n);
for (const [k, a] of rows) {
  console.log(`${k.padEnd(28)} n=${String(a.n).padStart(4)}  x ${a.x1.toFixed(1)}..${a.x2.toFixed(1)}  y ${a.y1.toFixed(1)}..${a.y2.toFixed(1)}  z ${a.z1.toFixed(2)}..${a.z2.toFixed(2)}`);
}