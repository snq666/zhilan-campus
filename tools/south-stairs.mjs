// 南楼楼梯：直跑楼梯（一跑到顶），替代原来的装饰斜坡盒。
//   node tools/south-stairs.mjs           # 删旧楼梯 + 逐层生成（写 src/Campus.sculta，备份到 build/）
//   node tools/south-stairs.mjs --revert  # 只删掉生成的楼梯（旧楼梯请 git checkout 恢复）
//
// 为什么是直跑：折返梯在梯井里两跑并列，原来的扶手/梁会从新踏步中间穿过（实测截图里就是乱的），
// 而梯井进深 4.7m 正好放 18 级 × 0.26m 踏面 = 4.68m，一跑到底既干净又好走。
// sculta 是 Z-up：move(x,y,z) 的 y 是平面第二轴、z 是高度；层高 3.24m。
import {readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync} from 'node:fs';

const SRC = (process.argv.find((a) => a.startsWith('--src=')) || '--src=src/Campus.sculta').slice(6);
const OLD_GROUP = '本部/南楼/双跑楼梯';
const NEW_GROUP = '本部/南楼/楼梯（直跑）';
const apply = !process.argv.includes('--revert');
const lines = readFileSync(SRC, 'utf8').split(/\r?\n/);
const isOld = (l) => l.includes(`group("${OLD_GROUP}")`);
const isNew = (l) => l.includes('本部/南楼/楼梯') || l.includes('本部/南楼/双跑楼梯2');
const kept = lines.filter((l) => (apply ? !isOld(l) && !isNew(l) : !isNew(l)));
const removed = lines.length - kept.length;

if (!existsSync('build')) mkdirSync('build');
if (!apply) {
  writeFileSync(SRC, kept.join('\n'));
  console.log(`已移除生成的楼梯 ${removed} 行`);
  process.exit(0);
}

const X0 = -22.05, X1 = -18.45;             // 梯井净宽 3.6m
const ZTOP = 49.30, ZBOT = 44.62;           // three 坐标里梯段的南北两端（= 3.24/18 级 × 0.26 踏面）
const RISE = 0.18, TREAD = 0.26, N = 18;
const FLOOR = 0.132, STOREY = 3.24;
const CX = (X0 + X1) / 2, W = X1 - X0;
const matStep = 'mat("mc9c2b2",color=(0.7882353,0.7607843,0.6823529),roughness=.72)';
const matTrim = 'mat("mb7b3a6",color=(0.7176471,0.7019608,0.6509804),roughness=.74)';
const g = `group("${NEW_GROUP}")`;
const L = [];
const f = (v) => (+v).toFixed(3);
const box = (name, w, d, h, x, y, z, mat) =>
  L.push(`${name} = box(${f(w)},${f(d)},${f(h)}) | ${mat} | move(${f(x)},${f(y)},${f(z)}) | ${g}`);

// sculta 的 y = -three.z，所以梯段从 y=-ZTOP 走到 y=-ZBOT
for (let s = 0; s < 6; s++) {
  const base = FLOOR + s * STOREY;
  for (let i = 0; i < N; i++) {
    const zc = ZBOT + TREAD * (i + 0.5);       // three z
    const top = base + RISE * (i + 1);
    // 踏面（含 2cm 前缘），厚 0.30，垂下来把上一级的空隙盖住
    box(`s${s}t${i}`, W, TREAD + 0.02, 0.30, CX, -zc, top - 0.15, matStep);
    // 踢面
    box(`s${s}r${i}`, W, 0.03, RISE + 0.03, CX, -(ZBOT + TREAD * i), top - RISE / 2, matTrim);
  }
  // 两侧梯梁，把踏板在视觉上串成整体
  for (const [tag, x] of [['w', X0 + 0.12], ['e', X1 - 0.12]]) {
    box(`s${s}beam${tag}`, 0.2, 0.42, 0.5, x, -(ZBOT + TREAD * N / 2), base + 0.9, matTrim);
    box(`s${s}beam2${tag}`, 0.2, 0.42, 0.5, x, -(ZBOT + TREAD * N / 2), base + 2.5, matTrim);
  }
}

// 梯井四周的墙（原来删掉装饰件后这里是个通到屋顶的缺口）
const H = STOREY * 6 + 0.6;
box('ssWallW', 0.18, 5.2, H, X0 - 0.09, -(ZBOT + ZTOP) / 2, H / 2, matTrim);
box('ssWallE', 0.18, 5.2, H, X1 + 0.09, -(ZBOT + ZTOP) / 2, H / 2, matTrim);
box('ssWallS', X1 - X0 + 0.36, 0.18, H, CX, -ZTOP - 0.09, H / 2, matTrim);

const out = kept.concat(L).join('\n');
copyFileSync(SRC, `build/Campus.sculta.bak-${Date.now()}`);
writeFileSync(SRC, out);
console.log(`删旧楼梯 ${removed} 行，生成 ${L.length} 件（6 层直跑），group ${NEW_GROUP}；${lines.length} → ${out.split('\n').length} 行`);