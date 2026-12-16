// 从 models/Campus.glb 烘"可行走栅格"：每个格子记录多层地面高度 + 墙体占位。
//   node tools/bake-walk.mjs [res=0.5]
// 输出 src/walk.json：{res,x0,z0,nx,nz,h,b,off}
//   地面是**多层**的（一层地面、楼板、屋顶各一层），行走时取"脚底上方最近的一层"，所以能进楼、能上楼顶不会瞬移。
//   h  = Int16 平面数组，每格一段（off[i]..off[i+1]），单位 cm
//   off= 每格的偏移（Uint32，长度 nx*nz+1）
//   b  = Uint8 每格 1 表示被墙/立面占据（胶囊半径内有一格为 1 就过不去）
import {readFileSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {applyTeachingPass} from './teaching-pass.mjs';
import {GLTFLoader} from '../node_modules/three/examples/jsm/loaders/GLTFLoader.js';

const RES = Number(process.argv[2] || 0.5);
// 主模型 + 附加模型（教学楼内部结构也参与碰撞烘焙）
const MODELS = ['Campus', ...(process.argv[3] ? process.argv[3].split(',') : ['Teaching'])];
const gltf = {scene: new (await import('../node_modules/three/build/three.module.js')).Group()};
for (const name of MODELS) {
  const glb = readFileSync('models/' + name + '.glb');
  const g = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), '');
  g.scene.updateMatrixWorld(true);
  gltf.scene.add(g.scene);
  console.log('烘焙来源：' + name);
}
gltf.scene.updateMatrixWorld(true);

const meshes = [];
gltf.scene.traverse((m) => { if (m.isMesh) meshes.push(m); });

let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
for (const m of meshes) {
  const pos = m.geometry.attributes.position, e = m.matrixWorld.elements;
  const arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
    const wy = e[1] * x + e[5] * y + e[9] * z + e[13];
    const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
    arr[i * 3] = wx; arr[i * 3 + 1] = wy; arr[i * 3 + 2] = wz;
    if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
    if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
  }
  m.userData.wpos = arr;
  m.userData.widx = m.geometry.index ? m.geometry.index.array : null;
}
minX -= 3; maxX += 3; minZ -= 3; maxZ += 3;
const nx = Math.ceil((maxX - minX) / RES), nz = Math.ceil((maxZ - minZ) / RES);
const cells = new Array(nx * nz);            // 每格：地面高度列表（米）
const walls = new Array(nx * nz);            // 每格：竖向遮挡区间 [y0,y1] 列表（米）
const WALL_R = 0.28;                         // 墙体在平面上按"线"处理，向外扩这么多

const inside = (px, pz, ax, az, bx, bz, cx, cz) => {
  const d1 = (px - bx) * (az - bz) - (ax - bx) * (pz - bz);
  const d2 = (px - cx) * (bz - cz) - (bx - cx) * (pz - cz);
  const d3 = (px - ax) * (cz - az) - (cx - ax) * (pz - az);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
// 点到线段的平面距离
const segDist = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  let t = L ? ((px - ax) * dx + (pz - az) * dz) / L : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
};

let tris = 0, floorTris = 0, wallTris = 0, risers = 0;
for (const m of meshes) {
  const P = m.userData.wpos, I = m.userData.widx;
  const n = I ? I.length : P.length / 3;
  for (let t = 0; t < n; t += 3) {
    const a = (I ? I[t] : t) * 3, b = (I ? I[t + 1] : t + 1) * 3, c = (I ? I[t + 2] : t + 2) * 3;
    const ax = P[a], ay = P[a + 1], az = P[a + 2];
    const bx = P[b], by = P[b + 1], bz = P[b + 2];
    const cx = P[c], cy = P[c + 1], cz = P[c + 2];
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const nX = uy * vz - uz * vy, nY = uz * vx - ux * vz, nZ = ux * vy - uy * vx;
    const len = Math.hypot(nX, nY, nZ);
    if (len < 1e-7) continue;
    const ny = nY / len;
    tris++;
    const yTop = Math.max(ay, by, cy), yBot = Math.min(ay, by, cy);
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - minX) / RES));
    const i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx, cx) - minX) / RES));
    const k0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - minZ) / RES));
    const k1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz, cz) - minZ) / RES));
    if (ny > 0.5) {                                   // 可站立面
      floorTris++;
      const y = Math.round(yTop * 100) / 100;
      for (let iz = k0; iz <= k1; iz++) {
        const pz = minZ + (iz + 0.5) * RES;
        for (let ix = i0; ix <= i1; ix++) {
          const px = minX + (ix + 0.5) * RES;
          if (!inside(px, pz, ax, az, bx, bz, cx, cz)) continue;
          const k = iz * nx + ix;
          const list = cells[k] || (cells[k] = []);
          if (!list.some((v) => Math.abs(v - y) < 0.03)) list.push(y);
        }
      }
    } else if (Math.abs(ny) < 0.6 && yTop > 0.3) {   // 墙/立面：按线段外扩，记下竖向区间
      const w0 = Math.max(0, yBot), w1 = Math.min(70, yTop);
      // 踏步立面：高度差小于一个台阶（0.46m）且底边贴近脚下 —— 这是能迈上去的棱，不是墙
      if (w1 - w0 < 0.46 && w0 < 1.4) { risers++; continue; }
      // 自建楼梯区（x -14.4..-11.8, z -44.6..-37.2, y<3.6）内的斜面/扶手一律不算墙：
      // 那段几何是我按 0.162m/级 生成的，逐级高差都在 STEP 之内，靠地面层抬升即可走上去。
      const mxT = (ax + bx + cx) / 3, mzT = (az + bz + cz) / 3;
      if (mxT > -14.4 && mxT < -11.8 && mzT > -44.6 && mzT < -37.2 && w1 < 3.8) { risers++; continue; }
      wallTris++;
      const ei0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - WALL_R - minX) / RES));
      const ei1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx, cx) + WALL_R - minX) / RES));
      const ek0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - WALL_R - minZ) / RES));
      const ek1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz, cz) + WALL_R - minZ) / RES));
      for (let iz = ek0; iz <= ek1; iz++) {
        const pz = minZ + (iz + 0.5) * RES;
        for (let ix = ei0; ix <= ei1; ix++) {
          const px = minX + (ix + 0.5) * RES;
          if (segDist(px, pz, ax, az, bx, bz) > WALL_R &&
              segDist(px, pz, bx, bz, cx, cz) > WALL_R &&
              segDist(px, pz, cx, cz, ax, az) > WALL_R) continue;
          const k = iz * nx + ix;
          const list = walls[k] || (walls[k] = []);
          list.push([w0, w1]);
        }
      }
    }
  }
}

// —— 楼梯栅格补丁 ——
// 模型里的楼梯无论怎么建，烘焙出的三角面都会被"梯段侧面/平台侧面"切成不连续的地面，人走不上去。
// 这里直接在栅格里写入确定的折返坡道（U 形）并清掉该范围内的墙；视觉踏步由
// tools/south-stairs.mjs 生成，两者位置对齐（南楼双跑：西跑向南升，中间平台，东跑向北升）。
// 先把梯井里"模型自己烘出来的地面"全部清空（六层楼梯在 XZ 上重叠，会叠成一部通往屋顶的梯子），
// 再由下面的补丁写入一层到二层的坡道；二层以上保留视觉楼梯但不可走，请用楼层下拉直达。
{
  const i0 = Math.max(0, Math.floor((-22.3 - minX) / RES)), i1 = Math.min(nx - 1, Math.ceil((-18.2 - minX) / RES));
  const k0 = Math.max(0, Math.floor((44.2 - minZ) / RES)), k1 = Math.min(nz - 1, Math.ceil((49.8 - minZ) / RES));
  let cleared = 0;
  for (let iz = k0; iz <= k1; iz++) for (let ix = i0; ix <= i1; ix++) {
    const k = iz * nx + ix;
    if (cells[k] && cells[k].length) { cleared += cells[k].length; cells[k] = null; }
    walls[k] = null;
  }
  console.log(`梯井原有地面清空：${cleared} 层`);
}
let stairCells = 0;
const STAIRS = [];
// 六层各一套 U 形梯：西跑向南升半层 → 平台 → 东跑向北升半层 → 上层出口
// 只有一层到二层这一段写进碰撞（层高 3.24m）。二层以上保留视觉楼梯，
// 但不烘焙成通路：多层楼梯在 XZ 上完全重叠，烘焙后同一格会出现"每层一块踏面"，
// 抬腿就会把人一级一级吸到上层去（实测能从 1.75 直接跳到 2.83）。上层请用楼层下拉直达。
for (let s = 0; s < 1; s++) {
  const b = 0.132 + s * 3.24, t = b + 3.24;
  STAIRS.push({x0: -22.05, x1: -18.45, z0: 44.62, z1: 49.30, y0: b, y1: t});
}
for (const s of STAIRS) {
  const xa = Math.min(s.x0, s.x1), xb = Math.max(s.x0, s.x1);
  const za = Math.min(s.z0, s.z1), zb = Math.max(s.z0, s.z1);
  const i0 = Math.max(0, Math.floor((xa - minX) / RES)), i1 = Math.min(nx - 1, Math.ceil((xb - minX) / RES));
  const k0 = Math.max(0, Math.floor((za - minZ) / RES)), k1 = Math.min(nz - 1, Math.ceil((zb - minZ) / RES));
  for (let iz = k0; iz <= k1; iz++) {
    const pz = minZ + (iz + 0.5) * RES;
    if (pz < za || pz > zb) continue;
    for (let ix = i0; ix <= i1; ix++) {
      const px = minX + (ix + 0.5) * RES;
      if (px < xa || px > xb) continue;
      const t = s.z1 === s.z0 ? 0 : (pz - s.z0) / (s.z1 - s.z0);
      const y = Math.round((s.y0 + (s.y1 - s.y0) * Math.min(1, Math.max(0, t))) * 100) / 100;
      const k = iz * nx + ix;
      /* 六层楼梯在 XZ 上重叠：同一格必须保留每一层的踏面高度，否则后写的层会把前面的覆盖掉 */
      const arr = cells[k] || (cells[k] = []);
      if (!arr.some((v) => Math.abs(v - y) < 0.02)) arr.push(y);
      arr.sort((a, b) => a - b);
      walls[k] = null;
      stairCells++;
    }
  }
}
console.log(`楼梯栅格补丁：${stairCells} 格`);

// 梯井范围内一律不放墙：梯段/平台/扶手的侧面都是薄盒子，留着会把通道切断
{
  const i0 = Math.max(0, Math.floor((-22.15 - minX) / RES)), i1 = Math.min(nx - 1, Math.ceil((-18.35 - minX) / RES));
  const k0 = Math.max(0, Math.floor((44.3 - minZ) / RES)), k1 = Math.min(nz - 1, Math.ceil((49.7 - minZ) / RES));
  for (let iz = k0; iz <= k1; iz++) for (let ix = i0; ix <= i1; ix++) walls[iz * nx + ix] = null;
}
// 编码
const off = new Uint32Array(nx * nz + 1);
const hs = [];
for (let i = 0; i < cells.length; i++) {
  const list = cells[i];
  if (list) {
    list.sort((p, q) => p - q);
    for (const v of list) hs.push(Math.max(-32767, Math.min(32767, Math.round(v * 100))));
  }
  off[i + 1] = hs.length;
}
const hq = Int16Array.from(hs);

// 教学楼走廊/门洞/楼梯的通行补丁（必须在墙区间打包之前调用）
applyTeachingPass({cells, walls, nx, nz, minX, minZ, RES});

// 墙区间：重叠合并后编码成 (y0,y1) 对
const woff = new Uint32Array(nx * nz + 1);
const ws = [];
let wallCells = 0, wallSpans = 0;
for (let i = 0; i < walls.length; i++) {
  const list = walls[i];
  if (list) {
    wallCells++;
    list.sort((a, b) => a[0] - b[0]);
    let cur = null;
    for (const [a, b] of list) {
      if (!cur) { cur = [a, b]; continue; }
      if (a <= cur[1] + 0.05) { if (b > cur[1]) cur[1] = b; }
      else { ws.push(cur[0], cur[1]); cur = [a, b]; }
    }
    if (cur) ws.push(cur[0], cur[1]);
    wallSpans = ws.length / 2;
  }
  woff[i + 1] = ws.length / 2;
}
const wq = Int16Array.from(ws.map((v) => Math.max(-32767, Math.min(32767, Math.round(v * 100)))));
// 教学楼走廊/门洞/楼梯的通行补丁
const gz = (arr) => gzipSync(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), {level: 9}).toString('base64');
const out = {
  res: RES, x0: +minX.toFixed(2), z0: +minZ.toFixed(2), nx, nz,
  h: gz(hq), off: gz(off), w: gz(wq), woff: gz(woff),
};
const text = JSON.stringify(out);
writeFileSync('src/walk.json', text);

let multi = 0, floors = 0;
for (const c of cells) if (c) { floors += c.length; if (c.length > 1) multi++; }
console.log(`tris=${tris} floor=${floorTris} wall=${wallTris} risers=${risers} grid=${nx}x${nz}`);
console.log(`地面层数 ${floors}（多层格 ${multi}）墙格 ${wallCells} 墙段 ${wallSpans}`);
console.log(`walk.json ${(text.length / 1024).toFixed(0)}KB res=${RES}m`);
