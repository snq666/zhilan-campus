// 道具实验室：单独调试“树 / 路灯 / 长椅”几何，导出 iso/front 预览与统计，不改 Campus.sculta。
//   node tools/props-lab.mjs tree | lamp | bench | row | all
import {loadSculta} from 'sculta-3d';
import {writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';

const want = process.argv[2] || 'all';
const outDir = join(process.cwd(), 'build');
mkdirSync(outDir, {recursive: true});

const TRUNK = 'm714d39', TRUNK2 = 'm6b5340';
const LEAF = 'm4c7545', LEAF2 = 'm41543d';
const METAL = 'm3b4446', GLASS = 'mf6efd6';

// 香樟：h 树高，crown 冠幅半径；树冠分层堆团 + 根部扩基 + 四根内藏主枝
function tree(x, y, h = 8.4, crown = 2.8, lean = 0, twist = 0) {
  const g = '"props/树"';
  const L = [];
  const trunkTop = h * 0.36;
  const cx = (z) => x + lean * (z / h);
  const bark = `mat("${TRUNK}",color=(0.4431373,0.3019608,0.2235294),roughness=.66)`;
  // 根部扩基 + 通长树干（单段，避免分段的台阶）+ 入冠短梢
  L.push(`cyl(${(h * 0.019).toFixed(3)},${(h * 0.07).toFixed(2)},segs=12) | ${bark} | move(${x},${y},${(h * 0.035).toFixed(3)}) | group(${g})`);
  L.push(`cyl(${(h * 0.022).toFixed(3)},${trunkTop.toFixed(2)},segs=12) | ${bark} | move(${cx(trunkTop / 2).toFixed(3)},${y},${(trunkTop / 2).toFixed(3)}) | group(${g})`);
  L.push(`cyl(${(h * 0.013).toFixed(3)},${(h * 0.16).toFixed(2)},segs=10) | ${bark} | move(${cx(trunkTop + h * 0.07).toFixed(3)},${y},${(trunkTop + h * 0.07).toFixed(3)}) | group(${g})`);
  // 四根主枝：仰角 54°，长度 0.12h，基本藏在冠内，只破边
  for (let i = 0; i < 4; i++) {
    const az = 90 * i + 24 + twist;
    L.push(`cyl(${(h * 0.007).toFixed(3)},${(h * 0.12).toFixed(2)},segs=6) | rot(0,54,0) | rot(0,0,${az}) | mat("${TRUNK2}",color=(0.42,0.325,0.251),roughness=.7) | move(${cx(trunkTop * 0.96).toFixed(3)},${y},${(trunkTop * 0.96).toFixed(3)}) | group(${g})`);
  }
  // 阔叶树冠：五层堆团，宽度大于高度；每团带确定性抖动
  const zBase = trunkTop * 1.0;
  const span = h - zBase;
  const jit = (i, k) => {
    const v = Math.sin((i + 1) * (12.9898 + k * 4.11)) * 43758.5453;
    return v - Math.floor(v);
  };
  const tiers = [
    {n: 7, z: 0.26, r: 0.52, sx: 0.5},
    {n: 6, z: 0.4, r: 0.5, sx: 0.48},
    {n: 5, z: 0.53, r: 0.42, sx: 0.44},
    {n: 3, z: 0.65, r: 0.26, sx: 0.36},
    {n: 2, z: 0.75, r: 0.1, sx: 0.26}
  ];
  for (const [t, tier] of tiers.entries()) {
    for (let i = 0; i < tier.n; i++) {
      const a = ((360 / tier.n) * i + t * 26 + twist) * Math.PI / 180;
      const rr = tier.r * crown * (0.84 + 0.34 * jit(i, t));
      const dx = rr * Math.cos(a), dy = rr * Math.sin(a);
      const sx = tier.sx * crown * (0.9 + 0.2 * jit(i + 7, t));
      const sz = sx * 0.72;
      const z = zBase + span * tier.z + (jit(i + 3, t) - 0.5) * 0.4;
      const dark = (i + t) % 3 === 0;
      L.push(`sphere(1,segs=10) | scale(${sx.toFixed(3)},${(sx * 0.96).toFixed(3)},${sz.toFixed(3)}) | mat("${dark ? LEAF2 : LEAF}",color=${dark ? '(0.254902,0.415686,0.2392157)' : '(0.2980392,0.4588235,0.2705882)'},roughness=.78) | move(${(cx(z) + dx).toFixed(3)},${(y + dy).toFixed(3)},${z.toFixed(3)}) | group(${g})`);
    }
  }
  // 两团外扩，压低下缘、破掉圆球轮廓
  for (const [k, ang] of [0.2, 0.62].entries()) {
    const a = (ang * 360 + twist) * Math.PI / 180;
    const rr = crown * 0.62;
    const sx = crown * 0.34;
    const z = zBase + span * (0.3 + 0.06 * k);
    L.push(`sphere(1,segs=10) | scale(${sx.toFixed(3)},${(sx * 0.96).toFixed(3)},${(sx * 0.7).toFixed(3)}) | mat("${LEAF2}",color=(0.254902,0.415686,0.2392157),roughness=.78) | move(${(cx(z) + rr * Math.cos(a)).toFixed(3)},${(y + rr * Math.sin(a)).toFixed(3)},${z.toFixed(3)}) | group(${g})`);
  }
  return L;
}

// 双头庭院灯：总高约 4.2m，灯头 0.34m 宽
function lamp(x, y) {
  const g = '"props/路灯"';
  const M = `mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5)`;
  const L = [];
  L.push(`box(0.42,0.42,0.1) | ${M} | move(${x},${y},0.05) | group(${g})`);
  L.push(`cyl(0.125,0.4,segs=10) | ${M} | move(${x},${y},0.3) | group(${g})`);
  L.push(`cyl(0.065,3.2,segs=10) | ${M} | move(${x},${y},1.9) | group(${g})`);
  L.push(`cyl(0.09,0.18,segs=10) | ${M} | move(${x},${y},3.59) | group(${g})`);
  for (const sgn of [-1, 1]) {
    // 横臂 + 下方吊灯
    L.push(`box(0.62,0.06,0.06) | ${M} | move(${(x + sgn * 0.31).toFixed(3)},${y},3.66) | group(${g})`);
    L.push(`cyl(0.03,0.16,segs=8) | ${M} | move(${(x + sgn * 0.58).toFixed(3)},${y},3.58) | group(${g})`);
    // 灯罩（方罩）+ 下方发光面
    L.push(`box(0.36,0.36,0.05) | ${M} | move(${(x + sgn * 0.58).toFixed(3)},${y},3.4) | group(${g})`);
    L.push(`box(0.3,0.3,0.06) | mat("${GLASS}",color=(0.9764706,0.9372549,0.8078431),roughness=.25,emissive=(1,0.92,0.7)) | move(${(x + sgn * 0.58).toFixed(3)},${y},3.32) | group(${g})`);
  }
  return L;
}

// 长椅：1.8m 木条座面 + 铸铁腿
function bench(x, y) {
  const g = '"props/长椅"';
  const W = `mat("m8a6440",color=(0.5411765,0.3921569,0.2509804),roughness=.72)`;
  const M = `mat("${METAL}",color=(0.2313726,0.2666667,0.2745098),roughness=.5)`;
  const L = [];
  for (let i = 0; i < 4; i++) L.push(`box(1.8,0.085,0.045) | ${W} | move(${x},${y},${(0.44 + i * 0.095).toFixed(3)}) | group(${g})`);
  for (let i = 0; i < 3; i++) L.push(`box(1.8,0.045,0.085) | ${W} | move(${x},${y},${(0.78 + i * 0.13).toFixed(3)}) | group(${g})`);
  for (const sgn of [-1, 1]) {
    L.push(`box(0.06,0.5,0.4) | ${M} | move(${(x + sgn * 0.78).toFixed(3)},${y},0.22) | group(${g})`);
    L.push(`box(0.06,0.06,0.42) | ${M} | move(${(x + sgn * 0.78).toFixed(3)},${y + 0.22},0.68) | group(${g})`);
  }
  return L;
}

const code = ['units("m")'];
if (want === 'tree' || want === 'all') code.push(...tree(0, 0));
if (want === 'lamp' || want === 'all') code.push(...lamp(want === 'all' ? 6 : 0, 0));
if (want === 'bench' || want === 'all') code.push(...bench(want === 'all' ? -5 : 0, 0));
if (want === 'row') {
  for (let i = 0; i < 4; i++) code.push(...tree(i * 7.5, 0, 8.2 + (i % 2) * 0.9, 2.4 + (i % 3) * 0.2));
  code.push(...lamp(-3, -5), ...lamp(12, -5), ...bench(7.5, -5));
}

const t0 = Date.now();
const engine = await loadSculta();
const s = engine.createSession();
s.eval('units("m")', {dialect: 'pipe', strict: true});
const lines = code.slice(1);
let i = 0;
for (const line of lines) {
  i++;
  const obs = s.eval('at' + i + ' = ' + line, {dialect: 'pipe', strict: true});
  if (!obs.ok) {
    console.log(`line ${i} FAILED: ${line.slice(0, 140)}`);
    console.log(obs.text.split('\n').slice(0, 6).join('\n'));
    process.exit(1);
  }
}
const glb = s.exportSceneBytes('glb');
writeFileSync(join(outDir, 'props.glb'), glb);
writeFileSync(join(outDir, 'props-iso.png'), s.exportScenePngBytes(1100, 'iso'));
writeFileSync(join(outDir, 'props-front.png'), s.exportScenePngBytes(1100, 'front'));
writeFileSync(join(outDir, 'props-top.png'), s.exportScenePngBytes(1100, 'top'));
console.log(`parts=${lines.length} glb=${(glb.length / 1024).toFixed(0)}KB ms=${Date.now() - t0}`);

