// 把 Campus.sculta 里的 94 行低模行道树替换为「香樟树（CSG 并集，4 种变体）+ 双头庭院灯 + 长椅」。
//   node tools/build-street.mjs            # 直接改写 src/Campus.sculta（先备份到 build/）
//   node tools/build-street.mjs --dry      # 只统计，不写文件
// 生成规则：
//   · 树位沿用源码里原有的树干坐标（cyl 型实例），一棵树一条，不再按 part 逐件堆；
//   · 4 种变体按 (x*7+y*13) 取模分配，每个变体是一个 add() 并集，用 inst() 复制到各树位；
//   · 路灯沿「成排树位」每 4 个树距放一盏，向校园外侧偏移 1.15m，用 inst() 按部件复制；
//   · 长椅放在主楼内院四角，直接写 part（数量少）。
import {readFileSync, writeFileSync, copyFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const dry = process.argv.includes('--dry');
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const file = join(root, 'src', 'Campus.sculta');
const raw = readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const lines = raw.split(/\r?\n/);

const TRUNK = 'm714d39', TRUNK2 = 'm6b5340';
const LEAF = ['m4c7545', 'm41543d', 'm537841', 'm658344'];
const LEAF_RGB = {
  m4c7545: '(0.2980392,0.4588235,0.2705882)',
  m41543d: '(0.254902,0.415686,0.2392157)',
  m537841: '(0.3254902,0.4705882,0.254902)',
  m658344: '(0.3960784,0.5137255,0.2666667)',
  m809a4f: '(0.5019608,0.6039216,0.3098039)'
};
const BARK = '(0.4431373,0.3019608,0.2235294)';
const METAL = 'm3b4446', GLOW = 'mf6efd6';
const TREE_GROUP = '"32 场地/行道树"';
const LAMP_GROUP = '"31 场地/路灯"';
const BENCH_GROUP = '"31 场地/坐凳"';

// ---------- 1. 从旧源码里收集树位 ----------
const isTree = (l) => l.includes(TREE_GROUP);
const num = (s) => Number(s);
const oldTreeIdx = [];
const trees = [];
const seen = new Set();
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!isTree(l)) continue;
  oldTreeIdx.push(i);
  // 树干是 cyl/cone 形的实例；树冠是 sphere/cone
  if (!/\bcyl\(/.test(l)) continue;
  const at = l.match(/at=\[([\s\S]*?)\],group=/);
  if (at) {
    for (const m of at[1].matchAll(/\(([-\d.]+),([-\d.]+),([-\d.]+)\)/g)) {
      const x = num(m[1]), y = num(m[2]);
      const key = x.toFixed(2) + ',' + y.toFixed(2);
      if (seen.has(key)) continue;
      seen.add(key);
      trees.push({x, y, z: num(m[3]) - 0 / 1});
    }
    continue;
  }
  const mv = l.match(/move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  if (mv) {
    const x = num(mv[1]), y = num(mv[2]);
    const key = x.toFixed(2) + ',' + y.toFixed(2);
    if (!seen.has(key)) { seen.add(key); trees.push({x, y, z: num(mv[3])}); }
  }
}

// ---------- 1b. 收集路面矩形（人行道 / 沥青），路灯要沿路边站 ----------
const ROAD_GROUP = '31 场地/道路与铺装';
const ASPHALT = 'm64696c';
const roads = [];
for (const l of lines) {
  if (!l.includes(`group("${ROAD_GROUP}")`) || !l.includes(ASPHALT)) continue;
  const b = l.match(/box\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  const mv = l.match(/move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  if (!b || !mv) continue;
  const w = num(b[1]), d = num(b[2]), h = num(b[3]);
  if (h > 0.3 || w < 3 || d < 6) continue;          // 只要沥青带
  roads.push({x: num(mv[1]), y: num(mv[2]), w, d});
}

// ---------- 2. 树变体（CSG 并集 ⇒ 单网格，可 inst 复用） ----------
// 冠底 ≈ z0+2.6，冠顶 ≈ z0+7.6，冠幅 ≈ 5.4m
function variant(idx) {
  const g = [];
  const push = (r, dz, dx, dy, sz) => g.push(
    `sphere(${r},segs=10) | scale(1,1,${sz}) | move(${dx},${dy},${dz})`)
  const layouts = [
    // v0：宽扁
    [[1.62, 5.15, 0, 0, .78], [1.24, 4.45, 1.45, .3, .8], [1.2, 4.55, -1.4, -.45, .8],
     [1.06, 5.35, .35, -1.35, .82], [1.02, 5.45, -.55, 1.25, .82], [1.28, 6.15, .1, .2, .76],
     [1.0, 6.0, 1.05, .95, .84], [.96, 5.95, -1.15, .8, .84], [.9, 7.05, .25, -.1, .86],
     [.8, 6.9, -.65, -.7, .88], [.76, 7.1, .85, -.3, .88], [.66, 7.55, -.15, .5, .9]],
    // v1：略高、偏心
    [[1.5, 5.35, 0, 0, .82], [1.2, 4.7, 1.35, -.45, .82], [1.15, 4.8, -1.3, .6, .82],
     [1.1, 5.6, -.4, -1.3, .84], [1.05, 5.7, .7, 1.15, .84], [1.22, 6.35, -.2, .15, .8],
     [.98, 6.2, 1.1, .7, .86], [.94, 6.15, -1.05, -.9, .86], [.92, 7.25, -.3, .25, .88],
     [.82, 7.05, .6, -.85, .9], [.72, 7.35, -.9, .35, .9], [.62, 7.7, .2, -.2, .92]],
    // v2：双峰
    [[1.45, 5.0, -.5, 0, .8], [1.35, 5.6, .85, .2, .8], [1.18, 4.5, 1.3, -.6, .82],
     [1.12, 4.6, -1.35, .55, .82], [1.05, 5.4, .3, -1.3, .84], [1.0, 5.6, -.85, 1.2, .84],
     [1.15, 6.4, .55, .35, .8], [.95, 6.3, -.6, -.8, .86], [.9, 7.0, 1.15, -.5, .88],
     [.85, 7.2, -.85, .6, .88], [.72, 7.6, .1, -.5, .9], [.62, 7.85, -.2, .3, .92]],
    // v3：紧凑
    [[1.55, 5.4, 0, 0, .84], [1.18, 4.75, 1.25, .5, .84], [1.14, 4.85, -1.3, -.4, .84],
     [1.08, 5.7, .45, -1.25, .86], [1.0, 5.8, -.5, 1.2, .86], [1.2, 6.45, .15, .1, .82],
     [.96, 6.35, 1.0, -.85, .88], [.92, 6.3, -1.1, .7, .88], [.88, 7.35, .2, .2, .9],
     [.78, 7.15, -.6, -.8, .9], [.7, 7.45, .8, .55, .9], [.6, 7.8, -.1, -.15, .92]]
  ];
  const L = layouts[idx % layouts.length];
  const base = L[0];
  const rest = L.slice(1);
  const co = LEAF_RGB[LEAF[idx % LEAF.length]];
  // 主体球 + 逐个 add() 并集（每个球各自 scale/move），最终是一块网格，可被 inst 复用
  let s = `sphere(${base[0]},segs=8) | scale(1,1,${base[4]}) | move(${base[2]},${base[3]},${base[1]})`;
  for (const p of rest) {
    s += ` | add(sphere(${p[0]},segs=7) | scale(1,1,${p[4]}) | move(${p[2]},${p[3]},${p[1]}))`;
  }
  s += ` | mat("${LEAF[idx % LEAF.length]}",color=${co},roughness=.78) | group(${TREE_GROUP})`;
  return s;
}

// ---------- 3. 路灯（按部件 inst 复制） ----------
function lampParts() {
  // 返回 [形状代码, 相对偏移, 材质]
  const M = `mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5)`;
  const G = `mat("${GLOW}",color=(0.9764706,0.9372549,0.8078431),roughness=.25,emissive=(1,0.92,0.7))`;
  // 现代单挑臂路灯，总高 7.2m（与 tools/samples-lab.mjs 的 lampModern 同款）
  const A = `mat("m9aa1a6",color=(0.6039216,0.6313725,0.6509804),roughness=.42)`;
  return [
    [`box(0.52,0.52,0.12) | ${A}`, [0, 0, 0.06]],
    [`cyl(0.115,0.34,segs=14) | ${A}`, [0, 0, 0.29]],
    [`cyl(0.072,7.2,segs=14) | ${A}`, [0, 0, 3.72]],
    [`cyl(0.085,0.06,segs=14) | ${M}`, [0, 0, 7.34]],
    [`box(0.92,0.07,0.07) | ${M}`, [0.5, 0, 7.3]],
    [`cyl(0.042,0.24,segs=8) | ${M}`, [0.94, 0, 7.2]],
    [`box(0.62,0.26,0.11) | ${M}`, [0.94, 0, 7.04]],
    [`box(0.5,0.18,0.035) | ${G}`, [0.94, 0, 6.97]]
  ];
}

// 沿每条路的两个长边站灯：间距 ≈ 24m，站在沥青外 0.6m 的人行道上
function lampSpots(list) {
  const STEP = 24, OUT = 0.6, MIN_TREE = 1.8;
  const spots = [];
  for (const r of roads) {
    const vertical = r.d >= r.w;                     // 路沿 y 方向延伸
    const halfW = (vertical ? r.w : r.d) / 2;         // 到沥青边的距离
    const longHalf = (vertical ? r.d : r.w) / 2;
    const n = Math.max(2, Math.round((longHalf * 2) / STEP));
    for (let i = 0; i < n; i++) {
      const t = -longHalf + (i + 0.5) * ((longHalf * 2) / n);
      for (const side of [-1, 1]) {
        const off = side * (halfW + OUT);
        const x = vertical ? r.x + off : r.x + t;
        const y = vertical ? r.y + t : r.y + off;
        if (list.some((tr) => Math.hypot(tr.x - x, tr.y - y) < MIN_TREE)) continue;
        if (spots.some((p) => Math.hypot(p.x - x, p.y - y) < 6)) continue;
        spots.push({x, y});
      }
    }
  }
  return spots;
}

// ---------- 4. 组装 ----------
const treeVars = [0, 1, 2, 3].map(variant);
const buckets = [[], [], [], []];
for (const t of trees) {
  const h = Math.abs(Math.round(t.x * 7 + t.y * 13)) % 4;
  buckets[h].push(t);
}
const lamps = lampSpots(trees);

const parts = lampParts();
const out = [];

if (!process.argv.includes('--no-trees')) {
  treeVars.forEach((v, i) => out.push(`streettree${i} = ${v}`));
  buckets.forEach((b, i) => {
    if (!b.length) return;
    out.push(`inst(streettree${i},at=[${b.map((t) => `(${t.x},${t.y},0)`).join(',')}],group=${TREE_GROUP},name="tree${i}")`);
  });
}
if (lamps.length) {
  parts.forEach(([code, off], i) => {
    out.push(`inst(${code},at=[${lamps.map((p) => `(${(p.x + off[0]).toFixed(3)},${(p.y + off[1]).toFixed(3)},${off[2]})`).join(',')}],group=${LAMP_GROUP},name="lamp${i}")`);
  });
}
// 长椅：贴着人行道外沿站，椅面朝向步道；四种朝向各做一块网格，再 inst 复制
const WALK = 'mcbc0ad';
const walks = [];
for (const l of lines) {
  if (!l.includes(`group("${ROAD_GROUP}")`) || !l.includes(WALK)) continue;
  const b = l.match(/box\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  const mv = l.match(/move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  if (!b || !mv) continue;
  const w = num(b[1]), d = num(b[2]);
  if (num(b[3]) > 0.3 || Math.min(w, d) < 3) continue;
  walks.push({x: num(mv[1]), y: num(mv[2]), z: num(mv[3]), w, d});
}
const benches = [];
for (const r of walks) {
  const vertical = r.d >= r.w;
  const halfW = (vertical ? r.w : r.d) / 2, longHalf = (vertical ? r.d : r.w) / 2;
  if (longHalf < 6 || halfW < 2.4) continue;
  for (const t of [-longHalf * 0.45, longHalf * 0.45]) {
    for (const side of [-1, 1]) {
      const off = side * (halfW - 1.5);
      const x = vertical ? r.x + off : r.x + t;
      const y = vertical ? r.y + t : r.y + off;
      // 椅子正面（+y）朝步道
      const deg = vertical ? (side > 0 ? 90 : 270) : (side > 0 ? 180 : 0);
      if (benches.some((b) => Math.hypot(b.x - x, b.y - y) < 22)) continue;
      benches.push({x, y, deg, z: r.z + 0.03});
    }
  }
}
benches.splice(16);
const byDeg = new Map();
for (const b of benches) {
  if (!byDeg.has(b.deg)) byDeg.set(b.deg, []);
  byDeg.get(b.deg).push(b);
}
let bi = 0;
for (const [deg, list] of byDeg) {
  const seat = [];
  for (let k = 0; k < 4; k++) seat.push(`box(1.8,0.085,0.045) | mat("m8a6440",color=(0.5411765,0.3921569,0.2509804),roughness=.7) | move(0,${(-0.15 + k * 0.095).toFixed(3)},${(0.44 + k * 0.095).toFixed(3)})`);
  for (let k = 0; k < 3; k++) seat.push(`box(1.8,0.045,0.085) | mat("m8a6440",color=(0.5411765,0.3921569,0.2509804),roughness=.7) | move(0,${(-0.2 - k * 0.02).toFixed(2)},${(0.78 + k * 0.13).toFixed(3)})`);
  for (const sx of [-0.78, 0.78]) {                  // 铸铁侧架：前后立柱 + 落地脚 + 扶手
    seat.push(`box(0.05,0.055,0.42) | mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5) | move(${sx},0.22,0.21)`);
    seat.push(`box(0.05,0.055,0.42) | mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5) | move(${sx},-0.18,0.21)`);
    seat.push(`box(0.05,0.52,0.05) | mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5) | move(${sx},0.02,0.025)`);
    seat.push(`box(0.05,0.05,0.06) | mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5) | move(${sx},0.22,0.62)`);
    seat.push(`box(0.05,0.42,0.05) | mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5) | move(${sx},0.02,0.62)`);
  }
  const mesh = `${seat[0]} | ${seat.slice(1).map((x) => 'add(' + x + ')').join(' | ')}`;
  const name = `streetbench${bi}`;
  out.push(`${name} = ${mesh} | rot(0,0,${deg})`);
  out.push(`inst(${name},at=[${list.map((b) => `(${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(3)})`).join(',')}],group=${BENCH_GROUP},name="bench${bi}")`);
  bi++;
}

// 用新块替换第一处旧行道树行的位置，其余旧行删除
const first = oldTreeIdx[0];
const oldSet = new Set(oldTreeIdx);
const next = [];
for (let i = 0; i < lines.length; i++) {
  if (i === first) next.push(...out);
  if (oldSet.has(i)) continue;
  next.push(lines[i]);
}

console.log('树位', trees.length, '| 变体分布', buckets.map((b) => b.length).join('/'), '| 路灯', lamps.length, '| 坐凳', benches.length, '| 替换行', oldTreeIdx.length, '| 新增行', out.length);
if (dry) { console.log(out.slice(0, 3).map((s) => s.slice(0, 160)).join('\n')); process.exit(0); }
mkdirSync(join(root, 'build'), {recursive: true});
copyFileSync(file, join(root, 'build', 'Campus.sculta.bak'));
writeFileSync(file, next.join(eol));
console.log('已写入', file, '备份 build/Campus.sculta.bak');