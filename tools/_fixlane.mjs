// 一次性：把走廊格子刷成"单层平面"（清掉外壳残留的台阶/檐口地面，避免踩上去被卡住）
import {readFileSync, writeFileSync} from 'node:fs';
const p = 'tools/teaching-pass.mjs';
let s = readFileSync(p, 'utf8');

const old = `    for (let iz = r.k0; iz <= r.k1; iz++) for (let ix = r.i0; ix <= r.i1; ix++) {
      const k = iz * nx + ix;
      const arr = cells[k] || (cells[k] = []);
      if (!arr.some((v) => Math.abs(v - lane.y) < 0.12)) { arr.push(lane.y); arr.sort((a, b) => a - b); floors++; }
    }`;
const neu = `    for (let iz = r.k0; iz <= r.k1; iz++) for (let ix = r.i0; ix <= r.i1; ix++) {
      const k = iz * nx + ix;
      // 走廊里只保留"本层地面 + 上层楼板"，把外壳残留的檐口/台阶地面清掉
      const arr = (cells[k] || []).filter((v) => Math.abs(v - lane.y) < 0.35 || v > lane.y + 1.8);
      if (!arr.some((v) => Math.abs(v - lane.y) < 0.12)) { arr.push(lane.y); floors++; }
      arr.sort((a, b) => a - b);
      cells[k] = arr;
    }`;
if (!s.includes(old)) throw new Error('lane block not found');
s = s.replace(old, neu);
s = s.replace('carved += carve(r, lane.y + 0.10, lane.y + 2.10);', 'carved += carve(r, lane.y + 0.05, lane.y + 2.50);');
writeFileSync(p, s);
console.log('teaching-pass 走廊刷平已应用');