// 用"能走上去"的踏步替换南楼那部装饰性双跑楼梯（原楼梯是实心斜坡盒，侧面被烘焙当成墙，人上不去）。
//   node tools/south-stairs.mjs           # 删旧楼梯 + 生成新楼梯（写 src/Campus.sculta，备份到 build/）
//   node tools/south-stairs.mjs --revert  # 按 group 名删掉生成的楼梯（旧楼梯需 git checkout 恢复）
//
// 几何：sculta 是 Z-up。楼梯井 x -22.08..-18.4（宽 3.68）、y -44.6..-49.2（深 4.6）、
// 一跑靠西（x=-21.1）、二跑靠东（x=-19.35），共 18 级、级高 0.18、踏面 0.36，中间平台 1.36m，
// 从 0.132 升到 3.37（正好是二层走廊面）。踏步高度差 0.18 < STEP 0.46，所以能直接走上去。
import {readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync} from 'node:fs';

const SRC = 'src/Campus.sculta';
const GROUP = '本部/南楼/双跑楼梯';
const NEW_GROUP = '本部/南楼/双跑楼梯2';
const APPLY = !process.argv.includes('--revert');
const src = readFileSync(SRC, 'utf8').split(/\r?\n/);

if (!existsSync('build')) mkdirSync('build');

const isOld = (l) => l.includes(`group("${GROUP}")`);
const isNew = (l) => l.includes(`group("${NEW_GROUP}")`);
const kept = src.filter((l) => !(APPLY ? isOld(l) || isNew(l) : isNew(l)));
const removed = src.length - kept.length;

if (!APPLY) {
  writeFileSync(SRC, kept.join('\n'));
  console.log(`已移除新楼梯 ${removed} 行（旧楼梯请用 git checkout 恢复）`);
  process.exit(0);
}

// ---- 生成新楼梯 ----
const X0 = -22.08, X1 = -18.4, Y0 = -44.6, RISE = 0.18, TREAD = 0.36, FLOOR = 0.132;
const westX = (X0 + X1) / 2 - 1.05;   // 一跑中心线
const eastX = (X0 + X1) / 2 + 1.05;   // 二跑中心线
const w = 1.55;                        // 单跑宽
const matStep = 'mat("mc9c2b2",color=(0.7882353,0.7607843,0.6823529),roughness=.7)';
const matTrim = 'mat("mb7b3a6",color=(0.7176471,0.7019608,0.6509804),roughness=.72)';
const L = [];
const g = `group("${NEW_GROUP}")`;

// 一跑：从北（y=Y0，靠走廊）向南升 9 级
for (let i = 0; i < 9; i++) {
  const y = Y0 - TREAD * (i + 0.5);
  const z = FLOOR + RISE * (i + 1) - RISE / 2;
  L.push(`ss${i}a = box(${w},${TREAD},${RISE}) | ${matStep} | move(${westX.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}) | ${g}`);
}
// 中间平台（横跨两跑）
const landY = Y0 - TREAD * 9 - 0.68;
L.push(`ssland = box(${(X1 - X0 - 0.24).toFixed(3)},1.36,0.2) | ${matTrim} | move(${((X0 + X1) / 2).toFixed(3)},${landY.toFixed(3)},${(FLOOR + RISE * 9 - 0.1).toFixed(3)}) | ${g}`);
// 二跑：从平台往回（向北）继续升 9 级
for (let i = 0; i < 9; i++) {
  const y = landY + 0.68 + TREAD * (i + 0.5);
  const z = FLOOR + RISE * (10 + i) - RISE / 2;
  L.push(`ss${i}b = box(${w},${TREAD},${RISE}) | ${matStep} | move(${eastX.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}) | ${g}`);
}
// 二层出口平台（与走廊楼板同高 3.37）
L.push(`sstop = box(${(X1 - X0 - 0.24).toFixed(3)},1.0,0.2) | ${matTrim} | move(${((X0 + X1) / 2).toFixed(3)},${(Y0 + 0.2).toFixed(3)},${(3.37 - 0.1).toFixed(3)}) | ${g}`);
// 两侧梯梁（扶手的替代物，薄板贴墙）
for (const x of [X0 + 0.08, X1 - 0.08]) {
  L.push(`ssbeam${x.toFixed(1).replace('-', 'm').replace('.', '_')} = box(0.12,4.9,0.5) | ${matTrim} | move(${x.toFixed(3)},${(Y0 - 2.45).toFixed(3)},${(3.37 / 2).toFixed(3)}) | ${g}`);
}

const out = kept.concat(L).join('\n');
copyFileSync(SRC, `build/Campus.sculta.bak-${Date.now()}`);
writeFileSync(SRC, out);
console.log(`删旧楼梯 ${removed} 行，生成 ${L.length} 件新楼梯（group ${NEW_GROUP}）；文件 ${src.length} → ${out.split('\n').length} 行`);