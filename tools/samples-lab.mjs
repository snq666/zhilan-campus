// 候选道具试验台：直干树 / 现代路灯 的几个方案，各自导成 GLB 供 sample.html 渲染。
// 用法：node tools/samples-lab.mjs [名字...]   名字：conifer camphor lamp1 lamp2 lamp3
import {loadSculta} from 'sculta-3d';
import {writeFileSync, mkdirSync} from 'node:fs';

const engine = await loadSculta();
mkdirSync('build/samples', {recursive: true});

// 稳定的伪随机（同一输入永远同一个数），避免每次重建抖动
const jit = (i, k = 0) => {
  const x = Math.sin((i + 1) * 12.9898 + k * 4.11) * 43758.5453;
  return x - Math.floor(x);
};
const f = (v) => (Math.round(v * 1000) / 1000).toFixed(3);

const BARK = 'm6b6046';
const BARK_RGB = '(0.42,0.376,0.275)';
const BARK_DARK = 'm57493a';
const BARK_DARK_RGB = '(0.34,0.286,0.227)';

// ---------- 1. 直干针叶树（雪松/水杉型） ----------
function conifer() {
  const H = 13.5, L = [];
  const trunkR = 0.26;
  L.push(`t0 = cyl(${f(trunkR)},${f(H * 0.42)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.75) | move(0,0,${f(H * 0.21)})`);
  L.push(`t1 = cyl(${f(trunkR * 0.55)},${f(H * 0.62)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.75) | move(0,0,${f(H * 0.42 + H * 0.31)})`);
  // 冠：8 层不规则圆台，越往上越窄，层之间错开
  const layers = 8;
  for (let i = 0; i < layers; i++) {
    const k = i / (layers - 1);
    const z = H * (0.26 + k * 0.68);
    const r = H * 0.155 * (1 - 0.86 * k) + 0.22;
    const h = H * (0.13 - 0.05 * k);
    const tilt = (jit(i, 1) - 0.5) * 5;
    L.push(`c${i} = cone(${f(r)},${f(r * 0.18)},${f(h)},segs=11) | mat("m${i % 2 ? '3f5f38' : '48703d'}",color=${i % 2 ? '(0.235,0.373,0.212)' : '(0.28,0.44,0.24)'},roughness=.8) | rot(${f(tilt)},${f(tilt * 0.6)},0) | move(${f((jit(i, 2) - 0.5) * 0.22)},${f((jit(i, 3) - 0.5) * 0.22)},${f(z)})`);
  }
  L.push(`c9 = cone(${f(H * 0.026)},0.02,${f(H * 0.1)},segs=9) | mat("m3f5f38",color=(0.235,0.373,0.212),roughness=.8) | move(0,0,${f(H * 0.97)})`);
  return L;
}

// ---------- 2. 直干阔叶树（香樟型，树干明显、树冠分层） ----------
function camphor() {
  const H = 12.2, CROWN = 5.4, L = [];
  const trunkTop = H * 0.38;
  L.push(`b0 = cyl(0.34,0.22,segs=10) | mat("${BARK_DARK}",color=${BARK_DARK_RGB},roughness=.8) | move(0,0,0.11)`);
  L.push(`b1 = cyl(0.2,${f(trunkTop)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.78) | move(0,0,${f(trunkTop / 2)})`);
  // 4 根主枝，向上 40°，向外张开
  for (let i = 0; i < 4; i++) {
    const az = 90 * i + 25 * jit(i, 7);
    const len = H * 0.2;
    L.push(`br${i} = cyl(0.075,${f(len)},segs=7) | mat("${BARK}",color=${BARK_RGB},roughness=.78) | rot(0,${f(38 + jit(i, 8) * 10)},0) | rot(0,0,${f(az)}) | move(0,0,${f(trunkTop * 0.92)})`);
  }
  // 树冠：5 层球团，层内按数量绕轴排布
  const tiers = [
    [9, 0.52, 0.30, 0.62],
    [8, 0.63, 0.27, 0.72],
    [7, 0.73, 0.23, 0.66],
    [5, 0.83, 0.17, 0.52],
    [3, 0.92, 0.12, 0.36]
  ];
  let id = 0;
  for (let t = 0; t < tiers.length; t++) {
    const [n, hz, rs, ws] = tiers[t];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + t * 0.7 + jit(id, 4) * 0.5;
      const rr = CROWN * rs * (0.55 + 0.45 * jit(id, 5));
      const r = CROWN * ws * 0.34 * (0.75 + 0.5 * jit(id, 6));
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      const z = H * hz + (jit(id, 9) - 0.5) * 0.5;
      const hue = id % 3;
      const rgb = ['(0.286,0.451,0.259)', '(0.247,0.404,0.231)', '(0.318,0.478,0.286)'][hue];
      const mid = ['m4c7545', 'm3f673b', 'm517a49'][hue];
      L.push(`c${id} = sphere(${f(r)},segs=9) | scale(1,1,0.78) | mat("${mid}",color=${rgb},roughness=.8) | move(${f(x)},${f(y)},${f(z)})`);
      id++;
    }
  }
  return L;
}

// ---------- 3. 现代路灯（单挑臂 / 双挑臂 / 庭院灯） ----------
function lamp(kind) {
  const MET = 'm8d9399', MET_RGB = '(0.553,0.576,0.6)';
  const L = [];
  const H = kind === 'lamp3' ? 3.6 : 8.0;
  L.push(`base = box(0.46,0.46,0.16) | mat("${MET}",color=${MET_RGB},roughness=.42) | move(0,0,0.08)`);
  L.push(`pole = cyl(${H > 6 ? 0.085 : 0.07},${f(H)},segs=12) | mat("${MET}",color=${MET_RGB},roughness=.4) | move(0,0,${f(H / 2 + 0.14)})`);
  const head = (sx, z) => {
    L.push(`arm${sx > 0 ? 'p' : 'n'} = cyl(0.05,1.05,segs=8) | rot(0,${f(sx * 62)},0) | mat("${MET}",color=${MET_RGB},roughness=.4) | move(${f(sx * 0.46)},0,${f(z - 0.03)})`);
    L.push(`head${sx > 0 ? 'p' : 'n'} = box(0.86,0.30,0.13) | rot(0,${f(sx * -6)},0) | mat("m4a5156",color=(0.29,0.318,0.337),roughness=.45) | move(${f(sx * 0.95)},0,${f(z + 0.1)})`);
    L.push(`glow${sx > 0 ? 'p' : 'n'} = box(0.74,0.22,0.045) | mat("mfff0c8",color=(1,0.941,0.784),roughness=.5,emissive=(1,0.925,0.72)) | move(${f(sx * 0.95)},0,${f(z + 0.02)})`);
  };
  if (kind === 'lamp1') head(1, H);
  if (kind === 'lamp2') { head(1, H); head(-1, H); }
  if (kind === 'lamp3') {
    L.push(`cap = cyl(0.30,0.30,segs=12) | mat("m4a5156",color=(0.29,0.318,0.337),roughness=.45) | move(0,0,${f(H + 0.2)})`);
    L.push(`glow = sphere(0.26,segs=12) | scale(1,1,0.85) | mat("mfff0c8",color=(1,0.941,0.784),roughness=.5,emissive=(1,0.925,0.72)) | move(0,0,${f(H + 0.16)})`);
  }
  return L;
}

// ---------- 1b. 直干针叶树（更密、更窄，层间重叠） ----------
function conifer2() {
  const H = 13.0, L = [];
  L.push(`t0 = cyl(0.24,${f(H * 0.5)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.75) | move(0,0,${f(H * 0.25)})`);
  L.push(`t1 = cyl(0.14,${f(H * 0.45)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.75) | move(0,0,${f(H * 0.5 + H * 0.225)})`);
  const layers = 16;
  for (let i = 0; i < layers; i++) {
    const k = i / (layers - 1);
    const z = H * (0.20 + k * 0.74);
    const r = H * (0.115 * (1 - k) * (1 - k) + 0.012) + 0.25;
    const h = H * (0.115 - 0.03 * k);
    const tilt = (jit(i, 11) - 0.5) * 7;
    const shade = i % 3;
    const rgb = ['(0.196,0.325,0.188)', '(0.235,0.373,0.212)', '(0.271,0.412,0.243)'][shade];
    const mid = ['m325330', 'm3f5f38', 'm45693e'][shade];
    L.push(`c${i} = cone(${f(r)},${f(r * 0.3)},${f(h)},segs=12) | mat("${mid}",color=${rgb},roughness=.82) | rot(${f(tilt)},${f(tilt * 0.7)},0) | move(${f((jit(i, 2) - 0.5) * 0.3)},${f((jit(i, 3) - 0.5) * 0.3)},${f(z)})`);
  }
  L.push(`tip = cone(0.14,0.02,${f(H * 0.09)},segs=9) | mat("m325330",color=(0.196,0.325,0.188),roughness=.82) | move(0,0,${f(H * 0.985)})`);
  return L;
}

// ---------- 2b. 直干阔叶树（小团簇云，枝叶不成块） ----------
function camphor2() {
  const H = 12.0, CROWN = 5.6, L = [];
  const trunkTop = H * 0.42;
  L.push(`b0 = cyl(0.36,0.24,segs=10) | mat("${BARK_DARK}",color=${BARK_DARK_RGB},roughness=.82) | move(0,0,0.12)`);
  L.push(`b1 = cyl(0.21,${f(trunkTop)},segs=10) | mat("${BARK}",color=${BARK_RGB},roughness=.78) | move(0,0,${f(trunkTop / 2)})`);
  for (let i = 0; i < 5; i++) {
    const az = 72 * i + 18 * jit(i, 7);
    const len = H * 0.22;
    L.push(`br${i} = cyl(0.085,${f(len)},segs=7) | mat("${BARK}",color=${BARK_RGB},roughness=.78) | rot(0,${f(34 + jit(i, 8) * 12)},0) | rot(0,0,${f(az)}) | move(0,0,${f(trunkTop * 0.88)})`);
  }
  const N = 68;
  const cz = H * 0.68, rx = CROWN * 0.5, rz = H * 0.3;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    const th = Math.acos(1 - 2 * u);
    const ph = i * 2.39996 + 0.4;
    const sh = 0.82 + 0.34 * jit(i, 21);
    const x = rx * Math.sin(th) * Math.cos(ph) * sh;
    const y = rx * Math.sin(th) * Math.sin(ph) * sh;
    const z = cz + rz * Math.cos(th) * sh;
    const r = (0.52 + 0.62 * jit(i, 22)) * (0.8 + 0.35 * Math.sin(th));
    const shade = i % 4;
    const rgb = ['(0.286,0.451,0.259)', '(0.239,0.396,0.223)', '(0.318,0.478,0.286)', '(0.204,0.353,0.196)'][shade];
    const mid = ['m4c7545', 'm3d6539', 'm517a49', 'm345a32'][shade];
    L.push(`c${i} = sphere(${f(r)},segs=8) | scale(1,1,0.86) | mat("${mid}",color=${rgb},roughness=.84) | move(${f(x)},${f(y)},${f(z)})`);
  }
  return L;
}

// ---------- 3b. 现代路灯（弯臂 + 悬吊灯头） ----------
function lamp4() {
  const MET = 'm8d9399', MET_RGB = '(0.553,0.576,0.6)', L = [];
  const H = 7.6;
  L.push(`base = box(0.5,0.5,0.14) | mat("${MET}",color=${MET_RGB},roughness=.42) | move(0,0,0.07)`);
  L.push(`plinth = cyl(0.13,0.32,segs=12) | mat("${MET}",color=${MET_RGB},roughness=.42) | move(0,0,0.34)`);
  L.push(`pole = cyl(0.082,${f(H)},segs=12) | mat("${MET}",color=${MET_RGB},roughness=.4) | move(0,0,${f(H / 2 + 0.14)})`);
  // 弯臂：三段圆柱，角度递减，形成平缓拱形
  const seg = [[0.02, 0.50, 52, 0.0], [0.30, 0.50, 26, 0.14], [0.60, 0.44, 6, 0.22]];
  seg.forEach(([dx, len, deg, dz], i) => {
    L.push(`a${i} = cyl(0.062,${f(len)},segs=8) | rot(0,${f(deg)},0) | mat("${MET}",color=${MET_RGB},roughness=.4) | move(${f(dx)},0,${f(H + 0.1 + dz)})`);
  });
  const tipX = 0.98;
  L.push(`head = box(0.72,0.26,0.10) | mat("m464e52",color=(0.275,0.306,0.322),roughness=.45) | move(${f(tipX)},0,${f(H + 0.44)})`);
  L.push(`cap = box(0.64,0.20,0.05) | mat("m3c4448",color=(0.235,0.267,0.282),roughness=.5) | move(${f(tipX)},0,${f(H + 0.51)})`);
  L.push(`glow = box(0.6,0.18,0.035) | mat("mfff0c8",color=(1,0.941,0.784),roughness=.5,emissive=(1,0.925,0.72)) | move(${f(tipX)},0,${f(H + 0.385)})`);
  return L;
}

// ---------- 3c. 现代路灯（直角挑臂 + 下垂灯头），单臂/双臂 ----------
function lampModern(arms) {
  const MET = 'm9aa1a6', MET_RGB = '(0.604,0.631,0.651)';
  const DARK = 'm4c5459', DARK_RGB = '(0.298,0.329,0.349)';
  const L = [];
  const H = 7.2;
  L.push(`base = box(0.52,0.52,0.12) | mat("${DARK}",color=${DARK_RGB},roughness=.5) | move(0,0,0.06)`);
  L.push(`plinth = cyl(0.115,0.34,segs=14) | mat("${MET}",color=${MET_RGB},roughness=.38) | move(0,0,0.29)`);
  L.push(`pole = cyl(0.072,${f(H)},segs=14) | mat("${MET}",color=${MET_RGB},roughness=.36) | move(0,0,${f(H / 2 + 0.12)})`);
  L.push(`cap = cyl(0.085,0.06,segs=12) | mat("${DARK}",color=${DARK_RGB},roughness=.5) | move(0,0,${f(H + 0.14)})`);
  for (const s of arms) {
    const tag = s > 0 ? 'p' : 'n';
    L.push(`arm_${tag} = box(0.92,0.07,0.07) | mat("${MET}",color=${MET_RGB},roughness=.36) | move(${f(s * 0.5)},0,${f(H + 0.1)})`);
    L.push(`drop_${tag} = cyl(0.042,0.24,segs=10) | mat("${MET}",color=${MET_RGB},roughness=.36) | move(${f(s * 0.94)},0,${f(H + 0.0)})`);
    L.push(`head_${tag} = box(0.62,0.26,0.11) | mat("${DARK}",color=${DARK_RGB},roughness=.42) | move(${f(s * 0.94)},0,${f(H - 0.16)})`);
    L.push(`lens_${tag} = box(0.5,0.18,0.035) | mat("mfff2d0",color=(1,0.949,0.816),roughness=.5,emissive=(1,0.93,0.74)) | move(${f(s * 0.94)},0,${f(H - 0.23)})`);
  }
  return L;
}

const BUILD = {
  conifer: () => conifer(),
  conifer2: () => conifer2(),
  camphor: () => camphor(),
  camphor2: () => camphor2(),
  lamp1: () => lamp('lamp1'),
  lamp2: () => lamp('lamp2'),
  lamp3: () => lamp('lamp3'),
  lamp4: () => lamp4(),
  lamp5: () => lampModern([1]),
  lamp6: () => lampModern([1, -1])
};

const want = process.argv.slice(2).filter((a) => BUILD[a]);
const names = want.length ? want : Object.keys(BUILD);

for (const name of names) {
  const s = engine.createSession();
  const lines = BUILD[name]();
  const t0 = Date.now();
  const r = s.eval(lines.join('\n'), {dialect: 'pipe', strict: true});
  if (!r.ok) { console.log(name, 'FAIL', r.text.split('\n').slice(0, 3).join(' | ')); continue; }
  const glb = s.exportSceneBytes('glb');
  writeFileSync(`build/samples/${name}.glb`, glb);
  const head = r.text.split('\n')[0];
  console.log(`${name.padEnd(8)} parts=${String(lines.length).padStart(3)} glb=${(glb.length / 1024).toFixed(0)}KB ${Date.now() - t0}ms | ${head}`);
}