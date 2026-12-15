// 卡片树几何：叶片薄板（闭合盒，绕向一致）+ 带端盖的树干/枝条，贴 Poly Haven 贴图（CC0）。
// 既可作为单棵 GLB 导出（预览用），也可由 tools/gen-trees.mjs 用一个共享网格 + N 个节点铺满校园。
// 用法：node tools/cardtree.mjs [H] [CROWN] [CARDS] [leafSize] [thick]
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const LEAF_PNG = 'build/samples/alpha/leaves_diff.png';
const BARK_JPG = 'build/samples/island_tree_02/textures/island_tree_02_diff_1k.jpg';

const sub = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** 构建一棵树的几何（局部坐标，Y 向上，底部在 y=0）。 */
export function buildTree({H = 11.8, CROWN = 2.9, CARDS = 420, leafSize = 0.62, THICK = 0.035} = {}) {
  const P = [], N = [], U = [], I = [];
  const PL = [], NL = [], UL = [], IL = [];

  // 四边面（自动修正绕向，保证焊接后闭合）
  const quad = (arrs, a, b, c, d, n, uv) => {
    const [pa, na, ua, ia] = arrs;
    const crv = cross(sub(a, b), sub(c, b));
    if (crv[0] * n[0] + crv[1] * n[1] + crv[2] * n[2] < 0) { [b, d] = [d, b]; }
    const base = pa.length / 3;
    const uvs = uv || [[0, 0], [1, 0], [1, 1], [0, 1]];
    [a, b, c, d].forEach((p, k) => { pa.push(p[0], p[1], p[2]); na.push(n[0], n[1], n[2]); ua.push(uvs[k][0], uvs[k][1]); });
    ia.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  // 带端盖的圆柱
  const cylinder = (arrs, from, to, r0, r1, seg) => {
    const [x0, y0, z0] = from, [x1, y1, z1] = to;
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const len = Math.hypot(dx, dy, dz);
    const ax = [dx / len, dy / len, dz / len];
    const up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = cross(ax, up); const ul = Math.hypot(...u); u = u.map((v) => v / ul);
    const w = cross(ax, u);
    const ring = (t, r, ang) => {
      const c = Math.cos(ang), s2 = Math.sin(ang);
      return [
        x0 + dx * t + (u[0] * c + w[0] * s2) * r,
        y0 + dy * t + (u[1] * c + w[1] * s2) * r,
        z0 + dz * t + (u[2] * c + w[2] * s2) * r
      ];
    };
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      const mid = (a0 + a1) / 2;
      const n = [u[0] * Math.cos(mid) + w[0] * Math.sin(mid), u[1] * Math.cos(mid) + w[1] * Math.sin(mid), u[2] * Math.cos(mid) + w[2] * Math.sin(mid)];
      quad(arrs, ring(0, r0, a0), ring(0, r0, a1), ring(1, r1, a1), ring(1, r1, a0), n,
        [[i / seg * 2, 0], [(i + 1) / seg * 2, 0], [(i + 1) / seg * 2, len * 2.4], [i / seg * 2, len * 2.4]]);
    }
    const capA = [], capB = [];
    for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; capA.push(ring(0, r0, a)); capB.push(ring(1, r1, a)); }
    for (let i = 1; i < seg - 1; i++) {
      const [pa, na, ua, ia] = arrs;
      let b = capA[0], c = capA[i + 1], d = capA[i];
      const crv = cross(sub(b, c), sub(d, c));
      const nn = [-ax[0], -ax[1], -ax[2]];
      if (crv[0] * nn[0] + crv[1] * nn[1] + crv[2] * nn[2] < 0) { c = capA[i]; d = capA[i + 1]; }
      let base = pa.length / 3;
      [b, c, d].forEach((p) => { pa.push(p[0], p[1], p[2]); na.push(nn[0], nn[1], nn[2]); ua.push(0.5, 0.5); });
      ia.push(base, base + 1, base + 2);
      b = capB[0]; c = capB[i]; d = capB[i + 1];
      const crv2 = cross(sub(b, c), sub(d, c));
      if (crv2[0] * ax[0] + crv2[1] * ax[1] + crv2[2] * ax[2] < 0) { c = capB[i + 1]; d = capB[i]; }
      base = pa.length / 3;
      [b, c, d].forEach((p) => { pa.push(p[0], p[1], p[2]); na.push(ax[0], ax[1], ax[2]); ua.push(0.5, 0.5); });
      ia.push(base, base + 1, base + 2);
    }
  };

  // 叶片薄板（闭合盒）
  const slab = (arrs, c, yaw, pitch, roll, s, th) => {
    const h = s * 0.5, hz = th * 0.5;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const xf = (lx, ly, lz) => {
      const x1 = lx * cr - ly * sr, y1 = lx * sr + ly * cr;
      const y2 = y1 * cp - lz * sp, z2 = y1 * sp + lz * cp;
      return [c[0] + x1 * cy + z2 * sy, c[1] + y2, c[2] - x1 * sy + z2 * cy];
    };
    const nx = sy * cp, ny = -sp, nz = cy * cp;
    const V = [
      xf(-h, -h, hz), xf(h, -h, hz), xf(h, h, hz), xf(-h, h, hz),
      xf(-h, -h, -hz), xf(-h, h, -hz), xf(h, h, -hz), xf(h, -h, -hz)
    ];
    quad(arrs, V[0], V[1], V[2], V[3], [nx, ny, nz], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    quad(arrs, V[5], V[4], V[7], V[6], [-nx, -ny, -nz], [[0, 1], [0, 0], [1, 0], [1, 1]]);
    const sides = [[0, 1, 4, 5, [0, -1, 0]], [1, 2, 7, 4, [1, 0, 0]], [2, 3, 6, 7, [0, 1, 0]], [3, 0, 5, 6, [-1, 0, 0]]];
    for (const [a, b, cc, d, n] of sides) quad(arrs, V[a], V[b], V[cc], V[d], n, [[0.02, 0.02], [0.06, 0.02], [0.06, 0.06], [0.02, 0.06]]);
  };

  cylinder([P, N, U, I], [0, 0, 0], [0, H * 0.44, 0], 0.26, 0.12, 10);
  const top = [0, H * 0.42, 0];
  for (const t of [
    [CROWN * 0.55, H * 0.56, CROWN * 0.35],
    [-CROWN * 0.5, H * 0.62, CROWN * 0.45],
    [CROWN * 0.15, H * 0.70, -CROWN * 0.6],
    [-CROWN * 0.2, H * 0.50, -CROWN * 0.45],
    [CROWN * 0.05, H * 0.80, CROWN * 0.1]
  ]) cylinder([P, N, U, I], top, t, 0.078, 0.03, 7);

  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const cz = H * 0.62, rz = H * 0.30, rr = CROWN;
  for (let i = 0; i < CARDS; i++) {
    const u0 = rnd(), v0 = rnd();
    const th = Math.acos(1 - 2 * u0), ph = v0 * Math.PI * 2;
    const k = 0.55 + 0.45 * Math.cbrt(rnd());
    const c = [rr * Math.sin(th) * Math.cos(ph) * k, cz + rz * Math.cos(th) * k * 1.05, rr * Math.sin(th) * Math.sin(ph) * k];
    slab([PL, NL, UL, IL], c, rnd() * Math.PI * 2, (rnd() - 0.5) * 1.9, (rnd() - 0.5) * 3.1, leafSize * (0.75 + 0.5 * rnd()), THICK);
  }

  // 远景体量：冠内 7 颗低模绿色团。缩到 0.5m/px 时叶片小于一像素会被 alpha 裁掉，
  // 靠这几团体量保证远看仍是一团树冠；近看被叶片卡片盖住。
  const CP = [], CN = [], CU = [], CI = [];
  const blob = (c, r) => {
    const seg = 9, rows = 5;
    const pt = (p, a) => [c[0] + r * Math.sin(p) * Math.cos(a), c[1] + r * Math.cos(p) * 0.86, c[2] + r * Math.sin(p) * Math.sin(a)];
    const nr = (p, a) => [Math.sin(p) * Math.cos(a), Math.cos(p), Math.sin(p) * Math.sin(a)];
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
      const p0 = (j / rows) * Math.PI, p1 = ((j + 1) / rows) * Math.PI;
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      quad([CP, CN, CU, CI], pt(p0, a0), pt(p0, a1), pt(p1, a1), pt(p1, a0), nr((p0 + p1) / 2, (a0 + a1) / 2));
    }
  };
  blob([0, cz - rz * 0.08, 0], rr * 0.34);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    blob([Math.cos(a) * rr * 0.34, cz + (i % 2 ? 0.3 : -0.28) * rz, Math.sin(a) * rr * 0.34], rr * 0.24);
  }

  const weld = (P_, N_, U_, I_) => {
    const map = new Map(), p2 = [], n2 = [], u2 = [], i2 = [], acc = [];
    for (let i = 0; i < P_.length; i += 3) {
      const key = `${P_[i].toFixed(5)},${P_[i + 1].toFixed(5)},${P_[i + 2].toFixed(5)}`;
      let id = map.get(key);
      if (id === undefined) {
        id = p2.length / 3; map.set(key, id);
        p2.push(P_[i], P_[i + 1], P_[i + 2]);
        n2.push(N_[i], N_[i + 1], N_[i + 2]);
        u2.push(U_[(i / 3) * 2], U_[(i / 3) * 2 + 1]);
        acc.push([N_[i], N_[i + 1], N_[i + 2], 1]);
      } else {
        acc[id][0] += N_[i]; acc[id][1] += N_[i + 1]; acc[id][2] += N_[i + 2]; acc[id][3]++;
      }
      i2.push(id);
    }
    for (let id = 0; id < acc.length; id++) {
      const [x, y, z, c] = acc[id];
      const l = Math.hypot(x / c, y / c, z / c) || 1;
      n2[id * 3] = x / c / l; n2[id * 3 + 1] = y / c / l; n2[id * 3 + 2] = z / c / l;
    }
    return {P: p2, N: n2, U: u2, I: i2};
  };

  return {bark: weld(P, N, U, I), leaves: weld(PL, NL, UL, IL), core: weld(CP, CN, CU, CI), images: {bark: readFileSync(BARK_JPG), leaf: readFileSync(LEAF_PNG)}};
}

/** 把几何 + 节点列表写成 GLB（节点可复用同一 mesh，用于实例化）。 */
export function writeGlb(path, geo, nodes) {
  const chunks = [];
  let off = 0;
  const addBuf = (data) => {
    const pad = (4 - (off % 4)) % 4;
    if (pad) { chunks.push(Buffer.alloc(pad)); off += pad; }
    const start = off; chunks.push(data); off += data.length;
    return {start, length: data.length};
  };
  const views = [];
  const push = (buf, target) => {
    const r = addBuf(buf);
    const v = {buffer: 0, byteOffset: r.start, byteLength: r.length};
    if (target) v.target = target;
    views.push(v); return views.length - 1;
  };
  const f32 = (a) => Buffer.from(new Float32Array(a).buffer);
  const u32 = (a) => Buffer.from(new Uint32Array(a).buffer);
  const bbox = (arr) => {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < arr.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], arr[i + k]); mx[k] = Math.max(mx[k], arr[i + k]); }
    return [mn, mx];
  };
  const B = geo.bark, L = geo.leaves, C = geo.core;
  const vTP = push(f32(B.P), 34962), vTN = push(f32(B.N), 34962), vTU = push(f32(B.U), 34962), vTI = push(u32(B.I), 34963);
  const vLP = push(f32(L.P), 34962), vLN = push(f32(L.N), 34962), vLU = push(f32(L.U), 34962), vLI = push(u32(L.I), 34963);
  const vCP = push(f32(C.P), 34962), vCN = push(f32(C.N), 34962), vCI = push(u32(C.I), 34963);
  const vBark = push(geo.images.bark), vLeaf = push(geo.images.leaf);
  const bin = Buffer.concat(chunks);
  const [tmn, tmx] = bbox(B.P), [lmn, lmx] = bbox(L.P);
  const gltf = {
    asset: {version: '2.0', generator: 'zhilan cardtree'},
    scene: 0, scenes: [{nodes: nodes.map((_, i) => i)}],
    nodes: nodes.map((n) => {
      const yaw = n.yaw || 0, s = n.scale || 1;
      return {mesh: 0, name: n.name || 'tree', translation: [n.x, n.y || 0, n.z], rotation: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], scale: [s, s, s]};
    }),
    meshes: [{name: 'cardtree', primitives: [
      {attributes: {POSITION: 0, NORMAL: 1, TEXCOORD_0: 2}, indices: 3, material: 0},
      {attributes: {POSITION: 4, NORMAL: 5, TEXCOORD_0: 6}, indices: 7, material: 1},
      {attributes: {POSITION: 8, NORMAL: 9}, indices: 10, material: 2}
    ]}],
    accessors: [
      {bufferView: vTP, componentType: 5126, count: B.P.length / 3, type: 'VEC3', min: tmn, max: tmx},
      {bufferView: vTN, componentType: 5126, count: B.N.length / 3, type: 'VEC3'},
      {bufferView: vTU, componentType: 5126, count: B.U.length / 2, type: 'VEC2'},
      {bufferView: vTI, componentType: 5125, count: B.I.length, type: 'SCALAR'},
      {bufferView: vLP, componentType: 5126, count: L.P.length / 3, type: 'VEC3', min: lmn, max: lmx},
      {bufferView: vLN, componentType: 5126, count: L.N.length / 3, type: 'VEC3'},
      {bufferView: vLU, componentType: 5126, count: L.U.length / 2, type: 'VEC2'},
      {bufferView: vLI, componentType: 5125, count: L.I.length, type: 'SCALAR'},
      {bufferView: vCP, componentType: 5126, count: C.P.length / 3, type: 'VEC3'},
      {bufferView: vCN, componentType: 5126, count: C.N.length / 3, type: 'VEC3'},
      {bufferView: vCI, componentType: 5125, count: C.I.length, type: 'SCALAR'}
    ],
    bufferViews: views, buffers: [{byteLength: bin.length}],
    images: [{bufferView: vBark, mimeType: 'image/jpeg'}, {bufferView: vLeaf, mimeType: 'image/png'}],
    samplers: [{magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071}],
    textures: [{sampler: 0, source: 0}, {sampler: 0, source: 1}],
    materials: [
      {name: 'bark', pbrMetallicRoughness: {baseColorTexture: {index: 0}, metallicFactor: 0, roughnessFactor: 0.9}},
      {name: 'leaves', doubleSided: true, alphaMode: 'MASK', alphaCutoff: 0.42, pbrMetallicRoughness: {baseColorTexture: {index: 1}, metallicFactor: 0, roughnessFactor: 0.85}},
      {name: 'crown', pbrMetallicRoughness: {baseColorFactor: [0.145, 0.204, 0.118, 1], metallicFactor: 0, roughnessFactor: 0.95}}
    ]
  };
  const json = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jpad = Buffer.alloc((4 - (json.length % 4)) % 4, 32);
  const bpad = Buffer.alloc((4 - (bin.length % 4)) % 4, 0);
  const jc = Buffer.concat([Buffer.alloc(8), json, jpad]); jc.writeUInt32LE(json.length + jpad.length, 0); jc.write('JSON', 4);
  const bc = Buffer.concat([Buffer.alloc(8), bin, bpad]); bc.writeUInt32LE(bin.length + bpad.length, 0); bc.write('BIN\0', 4);
  const head = Buffer.alloc(12); head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + jc.length + bc.length, 8);
  const glb = Buffer.concat([head, jc, bc]);
  mkdirSync(path.replace(/[\\/][^\\/]+$/, ''), {recursive: true});
  writeFileSync(path, glb);
  return glb.length;
}

// CLI：单棵预览
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [H, CROWN, CARDS, leafSize, THICK] = process.argv.slice(2).map(Number);
  const geo = buildTree({H: H || 11.8, CROWN: CROWN || 2.9, CARDS: CARDS || 420, leafSize: leafSize || 0.62, THICK: THICK || 0.035});
  const bytes = writeGlb('build/samples/cardtree.glb', geo, [{x: 0, z: 0, yaw: 0}]);
  console.log(`cardtree bark=${geo.bark.P.length / 3}v leaves=${geo.leaves.P.length / 3}v tri=${(geo.bark.I.length + geo.leaves.I.length) / 3} glb=${(bytes / 1024).toFixed(0)}KB`);
}