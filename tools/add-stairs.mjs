// 在内院（void）西南侧加一部直跑楼梯：0.13m → 3.37m，终止在内院北侧楼板边缘 z=44。
// 逐级踏步 = 20 级 × 0.162 升 / 0.32 跑；sculta 的 box(w,d,h) 是 x/y/z 尺寸，move 是中心点。
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const GROUP = '本部/01 主楼/内院楼梯';
const X = -13.1;         // 楼梯中线
const W = 1.8;           // 宽
const Z0 = -37.6;        // 第一级前沿（sculta y，向南为负；three 的 z 正好是它的相反数）
const DIR = -1;          // 向 -y 方向爬升，终点 three z = +44
const TREAD = 0.32;
const RISE = 0.162;
const Y0 = 0.13;
const N = 20;

if (process.argv.includes('--revert')) {
  const src = readFileSync('src/Campus.sculta', 'utf8');
  const kept = src.split(/\r?\n/).filter((l) => !l.includes(`group("${GROUP}")`));
  writeFileSync('src/Campus.sculta', kept.join('\n'));
  console.log('已移除楼梯');
  process.exit(0);
}

const lines = [];
let k = 9000;
const mat = 'mat("m9c9c96",color=(0.717647,0.717647,0.705882),roughness=.62)';
const matDark = 'mat("m7c7a66",color=(0.486275,0.478431,0.400000),roughness=.7)';

for (let i = 0; i < N; i++) {
  const cy = Z0 + TREAD * i + TREAD / 2;
  const cz = Y0 + RISE * i + RISE / 2;
  lines.push(`p${k++} = box(${W},${TREAD},${RISE}) | ${mat} | move(${X},${cy.toFixed(3)},${cz.toFixed(3)}) | group("${GROUP}")`);
}
// 两侧栏杆：立柱 + 斜扶手（斜扶手用 rot 倾角，绕 X 轴）
const railZ0 = Y0 + 0.95, railZ1 = Y0 + RISE * N + 0.95;
for (const side of [-1, 1]) {
  const px = X + side * (W / 2 - 0.05);
  for (let i = 0; i <= 4; i++) {
    const y = Z0 + (TREAD * N) * (i / 4);
    const z = Y0 + RISE * N * (i / 4);
    lines.push(`p${k++} = cyl(0.035,0.95,segs=8) | ${matDark} | move(${px.toFixed(3)},${y.toFixed(3)},${(z + 0.475).toFixed(3)}) | group("${GROUP}")`);
  }
  const len = Math.hypot(TREAD * N, RISE * N);
  const ang = (Math.atan2(RISE * N, TREAD * N) * 180) / Math.PI;
  const my = Z0 + (TREAD * N) / 2, mz = (railZ0 + railZ1) / 2;
  lines.push(`p${k++} = box(0.05,${len.toFixed(3)},0.05) | ${matDark} | rot(${(-ang).toFixed(2)},0,0) | move(${px.toFixed(3)},${my.toFixed(3)},${mz.toFixed(3)}) | group("${GROUP}")`);
}
// 顶部小平台（补一条 4cm 高的过渡板，避免与楼板接缝处出现缝）
lines.push(`p${k++} = box(${W},0.5,0.05) | ${mat} | move(${X},${(Z0 + TREAD * N + 0.25).toFixed(3)},${(Y0 + RISE * N - 0.025).toFixed(3)}) | group("${GROUP}")`);

const bak = 'build/Campus.sculta.bak';
if (!existsSync(bak)) writeFileSync(bak, readFileSync('src/Campus.sculta'));
const src = readFileSync('src/Campus.sculta', 'utf8').split(/\r?\n/).filter((l) => !l.includes(`group("${GROUP}")`));
src.push(...lines);
writeFileSync('src/Campus.sculta', src.join('\n'));
console.log(`楼梯已写入：${lines.length} 件，${X} , z ${Z0}→${(Z0 + TREAD * N).toFixed(2)}，标高 ${Y0}→${(Y0 + RISE * N).toFixed(2)}`);