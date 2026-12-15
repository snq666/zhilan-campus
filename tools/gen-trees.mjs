// 用卡片树铺满校园：从 v13 原始 Campus.sculta 抽出 443 个树位，生成 models/Trees.glb
// （一个共享网格 + N 个节点，页面端按“同几何同材质”自动实例化）。
// 用法：node tools/gen-trees.mjs [--from <git-ref>] [--out models/Trees.glb]
import {execFileSync} from 'node:child_process';
import {writeFileSync, readFileSync, existsSync} from 'node:fs';
import {buildTree, writeGlb} from './cardtree.mjs';

const args = process.argv.slice(2);
const ref = args.includes('--from') ? args[args.indexOf('--from') + 1] : 'd0e3589';
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'models/Trees.glb';

const text = execFileSync('git', ['show', `${ref}:src/Campus.sculta`], {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});
const lines = text.split(/\r?\n/).filter((l) => l.includes('行道树'));

// 树干是 cyl(...)，它的 at=[(x,y,z),...] 就是树位（z 是树干中心高度，取 0 落地）
const pos = new Map();
for (const l of lines) {
  const isTrunk = /inst\(cyl\(/.test(l);
  if (!isTrunk) continue;
  const m = l.match(/at=\[([^\]]+)\]/);
  if (m) {
    for (const t of m[1].match(/\(([^()]+)\)/g) || []) {
      const [x, y] = t.slice(1, -1).split(',').map(Number);
      pos.set(`${x},${y}`, {x, y});
    }
  }
  const mv = l.match(/move\(([-\d.]+),([-\d.]+),([-\d.]+)\)\s*\|\s*group\("32 场地\/行道树"\)/);
  if (mv && !m) pos.set(`${mv[1]},${mv[2]}`, {x: +mv[1], y: +mv[2]});
}

const spots = [...pos.values()];
console.log('行道树位', spots.length, '来源', ref);

// 内院「叠石和树丛」的树（tools/garden-trees.mjs 抽出，h 为原树干高度×2 ≈ 原树高）
const garden = existsSync('build/garden-trees.json') ? JSON.parse(readFileSync('build/garden-trees.json', 'utf8')) : [];
if (garden.length) console.log('内院树位', garden.length, `高 ${Math.min(...garden.map((g) => g.h)).toFixed(1)}–${Math.max(...garden.map((g) => g.h)).toFixed(1)}m`);

const H = 11.8, CROWN = 2.9;
const geo = buildTree({H, CROWN, CARDS: Number(process.env.CARDS || 760), leafSize: Number(process.env.LEAF || 0.58)});

let seed = 11;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const nodes = spots.map((s) => ({
  // sculta 平面 (x,y) → three (x, 0, -y)
  x: +s.x.toFixed(3), y: 0, z: +(-s.y).toFixed(3),
  yaw: rnd() * Math.PI * 2,
  scale: 0.82 + 0.34 * rnd(),
  name: '行道树'
}));
for (const g of garden) nodes.push({
  x: +g.x.toFixed(3), y: 0, z: +(-g.y).toFixed(3),
  yaw: rnd() * Math.PI * 2,
  scale: Math.min(0.72, Math.max(0.4, (g.h * 2) / H)),
  name: '内院树'
});

const bytes = writeGlb(out, geo, nodes);
console.log(`Trees.glb ${(bytes / 1024 / 1024).toFixed(2)}MB | 单棵 tri=${(geo.bark.I.length + geo.leaves.I.length) / 3} | 实例 ${nodes.length} → 合计 ${((geo.bark.I.length + geo.leaves.I.length) / 3 * nodes.length / 1000).toFixed(0)}k tri`);