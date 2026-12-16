// 教学楼内部通行补丁：把走廊/门洞/楼梯在烘焙栅格里打通。
// 模型里原有的墙（外壳的横廊内墙等）会横穿新走廊，只靠几何无法保证连通，
// 所以这里按 src/teaching-openings.json（由 tools/build-teaching.mjs 生成）显式开洞、铺坡道。
import {readFileSync, existsSync} from 'node:fs';

export function applyTeachingPass(g) {
  const {cells, walls, nx, nz, minX, minZ, RES} = g;
  if (!existsSync('src/teaching-openings.json')) {
    console.log('教学通行补丁：无 openings 文件，跳过');
    return;
  }
  const op = JSON.parse(readFileSync('src/teaching-openings.json', 'utf8'));
  const range = (x1, x2, z1, z2) => {
    const xa = Math.min(x1, x2), xb = Math.max(x1, x2), za = Math.min(z1, z2), zb = Math.max(z1, z2);
    return {
      i0: Math.max(0, Math.floor((xa - minX) / RES)), i1: Math.min(nx - 1, Math.ceil((xb - minX) / RES)),
      k0: Math.max(0, Math.floor((za - minZ) / RES)), k1: Math.min(nz - 1, Math.ceil((zb - minZ) / RES)),
      xa, xb, za, zb,
    };
  };

  // 在 y0..y1 高度带上抹掉墙（保留带外的上下段）
  const carve = (r, y0, y1) => {
    let n = 0;
    for (let iz = r.k0; iz <= r.k1; iz++) {
      const pz = minZ + (iz + 0.5) * RES;
      if (pz < r.za || pz > r.zb) continue;
      for (let ix = r.i0; ix <= r.i1; ix++) {
        const px = minX + (ix + 0.5) * RES;
        if (px < r.xa || px > r.xb) continue;
        const k = iz * nx + ix;
        const list = walls[k];
        if (!list) continue;
        const keep = [];
        for (const [a, b] of list) {
          if (b <= y0 + 0.01 || a >= y1 - 0.01) { keep.push([a, b]); continue; }
          if (a < y0 - 0.01) keep.push([a, y0]);
          if (b > y1 + 0.01) keep.push([y1, b]);
        }
        if (keep.length) walls[k] = keep; else walls[k] = null;
        n++;
      }
    }
    return n;
  };

  let carved = 0, floors = 0;
  for (const lane of op.lanes || []) {
    const r = range(lane.x1, lane.x2, lane.z1, lane.z2);
    carved += carve(r, lane.y + 0.05, lane.y + 2.50);
    for (let iz = r.k0; iz <= r.k1; iz++) for (let ix = r.i0; ix <= r.i1; ix++) {
      const k = iz * nx + ix;
      // 走廊里只保留"本层地面 + 上层楼板"，把外壳残留的檐口/台阶地面清掉
      const arr = (cells[k] || []).filter((v) => Math.abs(v - lane.y) < 0.35 || v > lane.y + 1.8);
      if (!arr.some((v) => Math.abs(v - lane.y) < 0.12)) { arr.push(lane.y); floors++; }
      arr.sort((a, b) => a - b);
      cells[k] = arr;
    }
  }
  for (const d of op.doors || []) {
    const r = range(d.x1, d.x2, d.z1, d.z2);
    carved += carve(r, d.y + 0.02, d.y + 2.15);
    for (let iz = r.k0; iz <= r.k1; iz++) for (let ix = r.i0; ix <= r.i1; ix++) {
      const k = iz * nx + ix;
      const arr = cells[k] || (cells[k] = []);
      if (!arr.some((v) => Math.abs(v - d.y) < 0.12)) { arr.push(d.y); arr.sort((a, b) => a - b); floors++; }
    }
  }

  let ramps = 0;
  for (const s of op.stairs || []) {
    const r = range(s.x0, s.x1, s.z0, s.z1);
    for (let iz = r.k0; iz <= r.k1; iz++) {
      const pz = minZ + (iz + 0.5) * RES;
      if (pz < r.za || pz > r.zb) continue;
      const t = (pz - r.za) / Math.max(0.01, r.zb - r.za);
      const y = Math.round((s.y0 + (s.y1 - s.y0) * t) * 100) / 100;
      for (let ix = r.i0; ix <= r.i1; ix++) {
        const k = iz * nx + ix;
        const arr = cells[k] || (cells[k] = []);
        if (!arr.some((v) => Math.abs(v - y) < 0.03)) arr.push(y);
        arr.sort((a, b) => a - b);
        walls[k] = null;
        ramps++;
      }
    }
  }
  console.log(`教学通行补丁：走廊/门洞开洞 ${carved} 格，补地面 ${floors} 层，楼梯坡道 ${ramps} 格`);
}