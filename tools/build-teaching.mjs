// 教学楼内部结构生成器（走廊 / 房间边界 / 门洞 / 窗带 / 楼梯口）
// 依据用户提供的平面示意图：两栋横排教学楼 + 左右两侧连廊围成环形，中央留空。
//
// 输入：src/routes.json（层高表）
// 输出：src/Teaching.sculta（只含内部结构，不含外壳、家具、材质装饰）
//
// 约定：
//   · 图纸只给拓扑，尺寸按现有外壳适配；下面所有数值都是「适配后的米制」，不是像素换算；
//   · 相邻房间各自独立开门，中间留实体墙垛（门洞距房间边界 ≥ 0.9m）；
//   · 窗带只表示窗户分布：按 2.0m 一樘均分，不是一整条长窗；
//   · 中央空白区不放地板、不放任何构件。

import {readFileSync, writeFileSync} from 'node:fs';

// ── 外壳尺寸（three 坐标：x 东西，z 南北，y 高度）────────────────────────────
const RING = {
  northOuter: -8.2, northInner: 6.6,   // 上栋（北）：房间在外侧，走廊贴中庭
  southInner: 44.4, southOuter: 57.6,  // 下栋（南）
  westOuter: -31.4, westInner: -25.6,  // 左侧连廊
  eastInner: 25.6, eastOuter: 31.4,    // 右侧连廊
  northX: [-25.6, 25.6],
  southX: [-31.0, 31.0],
};

const CORRIDOR = 3.4;      // 走廊净宽
const WALL = 0.24;         // 墙厚
const CEIL = 3.30;         // 层内净高（层高 3.55 减楼板）
const DOOR = 1.10;         // 门洞宽
const PIER = 0.90;         // 相邻门洞之间的最小墙垛
const WIN_H0 = 0.95;       // 窗台高
const WIN_H1 = 2.85;       // 窗顶高
const WIN_PITCH = 2.0;     // 每樘窗宽（含间柱）

const MAT = {
  wall: 'mtchwall',
  floor: 'mtchfloor',
  glass: 'mtchglass',
  frame: 'mtchframe',
};
const COLOR = {
  mtchwall: '0.902,0.894,0.867',
  mtchfloor: '0.78,0.77,0.75',
  mtchglass: '0.62,0.74,0.80',
  mtchframe: '0.55,0.56,0.57',
};

const routes = JSON.parse(readFileSync('src/routes.json', 'utf8'));
const FLOORS = routes.height.slice(0, 6);   // 六层教学层

const out = [];
const num = (v) => (Math.round(v * 1000) / 1000).toString();
let seq = 0;
const id = () => 'tp' + (++seq);

// 以 three 坐标 (x, z) 与高度中心 y 发一个盒体；sculta 的 y 轴要取反
function box(w, d, h, x, z, yCenter, group, mat = MAT.wall) {
  const name = id();
  out.push(`${name} = box(${num(w)},${num(d)},${num(h)}) | mat("${mat}",color=(${COLOR[mat]}),roughness=.62) | move(${num(x)},${num(-z)},${num(yCenter)}) | group("${group}")`);
}

// 沿 x 的墙（法线 ±z），openings 处留洞（c=中心，w=宽，head=门头高度）
function wallAlongX(x1, x2, z, yBase, group, openings = []) {
  const cuts = [...openings].sort((a, b) => a.c - b.c);
  let cursor = Math.min(x1, x2);
  const end = Math.max(x1, x2);
  const y = yBase + CEIL / 2;
  for (const o of cuts) {
    const a = o.c - o.w / 2, b = o.c + o.w / 2;
    if (a > cursor) box(a - cursor, WALL, CEIL, (cursor + a) / 2, z, y, group);
    if (o.head) box(o.w, WALL, CEIL - o.head, o.c, z, yBase + (CEIL + o.head) / 2, group);
    cursor = Math.max(cursor, b);
  }
  if (end > cursor) box(end - cursor, WALL, CEIL, (cursor + end) / 2, z, y, group);
}

// 沿 z 的墙（法线 ±x）
function wallAlongZ(z1, z2, x, yBase, group, openings = []) {
  const cuts = [...openings].sort((a, b) => a.c - b.c);
  let cursor = Math.min(z1, z2);
  const end = Math.max(z1, z2);
  const y = yBase + CEIL / 2;
  for (const o of cuts) {
    const a = o.c - o.w / 2, b = o.c + o.w / 2;
    if (a > cursor) box(WALL, a - cursor, CEIL, x, (cursor + a) / 2, y, group);
    if (o.head) box(WALL, o.w, CEIL - o.head, x, o.c, yBase + (CEIL + o.head) / 2, group);
    cursor = Math.max(cursor, b);
  }
  if (end > cursor) box(WALL, end - cursor, CEIL, x, (cursor + end) / 2, y, group);
}

// 窗带：沿 x 一樘樘排窗（玻璃 + 上下窗框），不表示整条长窗
function windowRowX(x1, x2, z, yBase, group, mat = MAT.glass) {
  const span = Math.abs(x2 - x1);
  const n = Math.max(1, Math.round(span / WIN_PITCH));
  const w = span / n;
  for (let i = 0; i < n; i++) {
    const cx = Math.min(x1, x2) + w * (i + 0.5);
    box(w * 0.86, 0.06, WIN_H1 - WIN_H0, cx, z, yBase + (WIN_H0 + WIN_H1) / 2, group, mat);
    box(w * 0.9, 0.10, 0.08, cx, z, yBase + WIN_H0, group, MAT.frame);
    box(w * 0.9, 0.10, 0.08, cx, z, yBase + WIN_H1, group, MAT.frame);
  }
}

function windowRowZ(z1, z2, x, yBase, group, mat = MAT.glass) {
  const span = Math.abs(z2 - z1);
  const n = Math.max(1, Math.round(span / WIN_PITCH));
  const w = span / n;
  for (let i = 0; i < n; i++) {
    const cz = Math.min(z1, z2) + w * (i + 0.5);
    box(0.06, w * 0.86, WIN_H1 - WIN_H0, x, cz, yBase + (WIN_H0 + WIN_H1) / 2, group, mat);
    box(0.10, w * 0.9, 0.08, x, cz, yBase + WIN_H0, group, MAT.frame);
    box(0.10, w * 0.9, 0.08, x, cz, yBase + WIN_H1, group, MAT.frame);
  }
}

// 带窗的墙（沿 x）：窗台墙 + 窗上墙 + 窗间柱 + 玻璃，避免「实墙盖住窗」
function windowWallX(x1, x2, z, yBase, group) {
  const a = Math.min(x1, x2), b = Math.max(x1, x2), len = b - a, mid = (a + b) / 2;
  box(len, WALL, WIN_H0, mid, z, yBase + WIN_H0 / 2, group);
  box(len, WALL, CEIL - WIN_H1, mid, z, yBase + (CEIL + WIN_H1) / 2, group);
  const n = Math.max(1, Math.round(len / WIN_PITCH)), w = len / n;
  for (let i = 0; i <= n; i++) {
    const px = a + i * w;
    box(0.14, WALL, WIN_H1 - WIN_H0, Math.min(b - 0.07, Math.max(a + 0.07, px)), z, yBase + (WIN_H0 + WIN_H1) / 2, group, MAT.frame);
  }
  for (let i = 0; i < n; i++) {
    const cx = a + w * (i + 0.5);
    box(w * 0.9, 0.06, WIN_H1 - WIN_H0, cx, z, yBase + (WIN_H0 + WIN_H1) / 2, group, MAT.glass);
  }
}

// 带窗的墙（沿 z）
function windowWallZ(z1, z2, x, yBase, group) {
  const a = Math.min(z1, z2), b = Math.max(z1, z2), len = b - a, mid = (a + b) / 2;
  box(WALL, len, WIN_H0, x, mid, yBase + WIN_H0 / 2, group);
  box(WALL, len, CEIL - WIN_H1, x, mid, yBase + (CEIL + WIN_H1) / 2, group);
  const n = Math.max(1, Math.round(len / WIN_PITCH)), w = len / n;
  for (let i = 0; i <= n; i++) {
    const pz = a + i * w;
    box(WALL, 0.14, WIN_H1 - WIN_H0, x, Math.min(b - 0.07, Math.max(a + 0.07, pz)), yBase + (WIN_H0 + WIN_H1) / 2, group, MAT.frame);
  }
  for (let i = 0; i < n; i++) {
    const cz = a + w * (i + 0.5);
    box(0.06, w * 0.9, WIN_H1 - WIN_H0, x, cz, yBase + (WIN_H0 + WIN_H1) / 2, group, MAT.glass);
  }
}

// 单跑楼梯：从 z0（房间侧）向 z1（外墙侧）逐级升高 rise
function flight(xc, width, z0, z1, yBase, rise, group) {
  const n = Math.max(12, Math.round(rise / 0.175)), tread = 0.28, dirZ = Math.sign(z1 - z0);
  for (let i = 0; i < n; i++) {
    const z = z0 + dirZ * tread * (i + 0.5);
    const y = yBase + rise * ((i + 1) / (n + 1));
    box(width, tread, 0.16, xc, z, y, group);              // 踏板
    box(width, tread * 0.18, 0.12, xc, z, y - 0.14, group); // 踢面（视觉厚度）
  }
}

// ── 房间划分 ────────────────────────────────────────────────────────────────
// 1 教室 · 2 办公室 · 3 厕所 · 4 卫生工具房 · STAIR 楼梯口（只围三面墙）
// 上栋（北）房间比下栋同类型更大：教室 5.6 / 办公 3.4（下栋 9.0 / 6.0）
const NORTH_PLAN = [
  ['1', 8.0], ['3', 5.0],
  ['STAIR', 5.0],
  ['1', 8.0], ['2', 5.0], ['1', 8.0],
  ['STAIR', 5.0],
  ['3', 5.0], ['4', 4.0],
];

const SOUTH_PLAN = [
  ['4', 3.2], ['4', 3.2],
  ['2', 4.5], ['1', 5.5],
  ['STAIR', 10.4],
  ['1', 5.5], ['1', 5.5],
  ['2', 4.5], ['4', 3.2], ['4', 3.2],
];

const TYPE_NAME = {1: '教室', 2: '办公室', 3: '厕所', 4: '卫生工具房', STAIR: '楼梯口'};

function layoutX(plan, x1, x2) {
  const total = plan.reduce((s, p) => s + p[1], 0);
  const k = (x2 - x1) / total;
  let cursor = x1;
  const rooms = [];
  for (const [type, w] of plan) {
    const width = w * k;
    rooms.push({type, x1: cursor, x2: cursor + width, cx: cursor + width / 2, w: width});
    cursor += width;
  }
  return rooms;
}

// 一排房间：外墙（带窗）、走廊墙（带门洞）、房间隔墙、楼地面
function buildBar(yBase, tag, rooms, zOuter, zInner, dir, fIdx) {
  const g = `教学楼内装/${tag}`;
  const zRoomFace = zInner + dir * CORRIDOR;   // 房间与走廊的分界
  const x1 = Math.min(...rooms.map((r) => r.x1));
  const x2 = Math.max(...rooms.map((r) => r.x2));

  for (const r of rooms) {
    if (r.type === 'STAIR') {
      wallAlongZ(zOuter, zRoomFace, r.x1, yBase, `${g}/楼梯口`);
      wallAlongZ(zOuter, zRoomFace, r.x2, yBase, `${g}/楼梯口`);
      // 下方中央一组三跑楼梯（图纸：左上两个、右上两个、下方中央三个）
      if (dir > 0) {
        const rise = (FLOORS[fIdx + 1] || yBase + 3.55) - yBase;
        const depth = Math.abs(zOuter - zRoomFace);
       [r.cx - 3.4, r.cx, r.cx + 3.4].forEach((xc, k) => {
          flight(xc, 2.6, zRoomFace, zOuter, yBase, rise, `${g}/楼梯${k + 1}`);
        });
      }
      continue;
    }
    const name = TYPE_NAME[r.type];
    // 外墙留给既有外壳，这里只做房间之间的隔墙 + 走廊侧墙（带独立门洞）
    const doorW = Math.min(DOOR, Math.max(0.9, r.w - 2 * PIER));
    wallAlongX(r.x1, r.x2, zRoomFace, yBase, `${g}/${name}/走廊墙`, [{c: r.cx, w: doorW, head: 2.20}]);
    wallAlongZ(zOuter, zRoomFace, r.x1, yBase, `${g}/${name}/隔墙`);
    box(r.x2 - r.x1, Math.abs(zRoomFace - zOuter), 0.06, r.cx, (zOuter + zRoomFace) / 2, yBase + 0.03, `${g}/楼地面`, MAT.floor);
  }

  // 走廊地面 + 朝中庭一侧的墙与窗
  box(RING.eastOuter - RING.westOuter, CORRIDOR, 0.06, (RING.eastOuter + RING.westOuter) / 2, zInner + dir * CORRIDOR / 2, yBase + 0.03, `${g}/走廊地面`, MAT.floor);
  windowWallX(x1, x2, zInner, yBase, `${g}/走廊内侧墙`);
}

// 左右连廊：两侧墙 + 窗 + 楼地面
function buildLink(yBase, tag, xOuter, xInner, z1, z2) {
  const g = `教学楼内装/${tag}`;
  const xc = (xOuter + xInner) / 2, w = Math.abs(xOuter - xInner);
  box(w, RING.southInner + CORRIDOR - (RING.northInner - CORRIDOR), 0.06, xc, (RING.northInner - CORRIDOR + RING.southInner + CORRIDOR) / 2, yBase + 0.03, `${g}/楼地面`, MAT.floor);
  windowWallZ(z1, z2, xInner, yBase, `${g}/内侧墙`);
}

// ── 生成六层 ────────────────────────────────────────────────────────────────
const northRooms = layoutX(NORTH_PLAN, RING.northX[0], RING.northX[1]);
const southRooms = layoutX(SOUTH_PLAN, RING.southX[0], RING.southX[1]);

for (let f = 0; f < FLOORS.length; f++) {
  const yBase = FLOORS[f];
  const tag = `${f + 1}F`;
  buildBar(yBase, `上栋${tag}`, northRooms, RING.northOuter, RING.northInner, -1, f);
  buildBar(yBase, `下栋${tag}`, southRooms, RING.southOuter, RING.southInner, +1, f);
  buildLink(yBase, `左连廊${tag}`, RING.westOuter, RING.westInner, RING.northInner, RING.southInner);
  buildLink(yBase, `右连廊${tag}`, RING.eastOuter, RING.eastInner, RING.northInner, RING.southInner);
}

writeFileSync('src/Teaching.sculta', 'units("m")\n' + out.join('\n') + '\n');

// ── 通行补丁数据：交给 tools/bake-walk.mjs 在碰撞栅格里开洞/铺坡道 ────────────
// 外壳自带的墙会横穿新走廊，纯靠几何无法保证连通，所以这里把该走的位置显式列出来。
const OPEN = {lanes: [], doors: [], stairs: []};
const zNorthFace = RING.northInner - CORRIDOR;   // 3.2
const zSouthFace = RING.southInner + CORRIDOR;   // 47.8
for (let f = 0; f < FLOORS.length; f++) {
  const y = FLOORS[f] + 0.07;
  OPEN.lanes.push({x1: RING.westOuter, x2: RING.eastOuter, z1: zNorthFace, z2: RING.northInner, y});
  OPEN.lanes.push({x1: RING.westOuter, x2: RING.eastOuter, z1: RING.southInner, z2: zSouthFace, y});
  OPEN.lanes.push({x1: RING.westOuter, x2: RING.westInner, z1: zNorthFace, z2: zSouthFace, y});
  OPEN.lanes.push({x1: RING.eastInner, x2: RING.eastOuter, z1: zNorthFace, z2: zSouthFace, y});
  for (const r of northRooms) if (r.type !== 'STAIR') OPEN.doors.push({x1: r.cx - 0.68, x2: r.cx + 0.68, z1: zNorthFace - 0.55, z2: zNorthFace + 0.55, y});
  for (const r of southRooms) if (r.type !== 'STAIR') OPEN.doors.push({x1: r.cx - 0.68, x2: r.cx + 0.68, z1: zSouthFace - 0.55, z2: zSouthFace + 0.55, y});
  const st = southRooms.find((r) => r.type === 'STAIR');
  if (st) {
    const y2 = (FLOORS[f + 1] ?? FLOORS[f] + 3.55) + 0.07;
    for (const xc of [st.cx - 3.4, st.cx, st.cx + 3.4]) {
      OPEN.stairs.push({x0: xc - 1.15, x1: xc + 1.15, z0: zSouthFace, z1: zSouthFace + 5.6, y0: y, y1: y2});
    }
  }
}
writeFileSync('src/teaching-openings.json', JSON.stringify(OPEN));
console.log(`通行补丁数据：走廊 ${OPEN.lanes.length} 段, 门洞 ${OPEN.doors.length} 个, 楼梯 ${OPEN.stairs.length} 跑`);

console.log(`Teaching.sculta: ${out.length} 条语句, ${FLOORS.length} 层, 北栋 ${northRooms.length} 段, 南栋 ${southRooms.length} 段`);