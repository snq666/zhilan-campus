// 把内院「叠石和树丛」里的低模树（trunk cyl(0.093,..) + 一批 sphere 绿团）摘出来，
// 换成卡片树：先把树位写成 build/garden-trees.json，加 --apply 时从 Campus.sculta 删掉旧树语句。
// 用法：node tools/garden-trees.mjs [--apply] [--src=d0e3589]
import {execSync} from 'node:child_process';
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';

const apply = process.argv.includes('--apply');
const srcArg = process.argv.find((a) => a.startsWith('--src='));
const rev = srcArg ? srcArg.slice(6) : null;
const FILE = 'src/Campus.sculta';
const text = rev ? execSync(`git show ${rev}:${FILE}`, {encoding: 'utf8', maxBuffer: 1 << 28}) : readFileSync(FILE, 'utf8');
const lines = text.split(/\r?\n/);

const GARDEN = '叠石和树丛';
const PIT = '树池与绿篱';
const tr = [];      // 树干行号
const clumps = [];  // 绿团行号（整行删除）
const pitTrees = []; // 树池里 z>2.5 的树冠实例
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (l.includes(PIT) && l.startsWith('inst(sphere')) {
    const at = (l.match(/at=\[([^\]]*)\]/) || [])[1] || '';
    const pts = (at.match(/\(([^()]+)\)/g) || []).map((t) => t.slice(1, -1).split(',').map(Number));
    if (pts.length && pts.every((p) => p[2] > 2.5)) { pitTrees.push(i); }
    continue;
  }
  if (l.includes(PIT) && /^p\d+ = sphere\(1,segs=9\)/.test(l)) {
    const mv = /move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/.exec(l);
    if (mv && +mv[3] > 2.5) pitTrees.push(i);
    continue;
  }
  if (!l.includes(GARDEN)) continue;
  if (/^p\d+ = cyl\(0\.093,/.test(l)) { tr.push(i); continue; }
  if (l.startsWith('inst(sphere')) { clumps.push(i); continue; }
  if (/^p\d+ = sphere\(1,segs=9\)/.test(l) && !l.includes('bisect(')) { clumps.push(i); continue; }
}

const num = (s) => Number(s);
const trees = tr.map((i) => {
  const l = lines[i];
  const h = num(/cyl\(0\.093,([\d.]+)/.exec(l)[1]);
  const m = /move\((-?[\d.]+),(-?[\d.]+),(-?[\d.]+)\)/.exec(l);
  return {x: num(m[1]), y: num(m[2]), z: num(m[3]), h};
});
console.log(`内院树干 ${tr.length} 棵，绿团行 ${clumps.length} 行，树池树冠行 ${pitTrees.length} 行`);
console.log(trees.map((t) => `(${t.x.toFixed(1)},${t.y.toFixed(1)}) h=${(t.h * 2).toFixed(1)}`).join(' '));

// 树池树冠：把每个 at 位置当成一棵树（高 9m，冠心 z≈3.5–5）
for (const i of pitTrees) {
  const l = lines[i];
  const at = (l.match(/at=\[([^\]]*)\]/) || [])[1];
  const pts = at ? (at.match(/\(([^()]+)\)/g) || []).map((t) => t.slice(1, -1).split(',').map(Number)) : [];
  if (pts.length) for (const p of pts) trees.push({x: p[0], y: p[1], z: p[2], h: 4.6, pit: 1});
  else { const mv = /move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/.exec(l); if (mv) trees.push({x: +mv[1], y: +mv[2], z: +mv[3], h: 4.6, pit: 1}); }
}
console.log(`合计树位 ${trees.length}（含树池树冠）`);

if (!existsSync('build')) mkdirSync('build');
writeFileSync('build/garden-trees.json', JSON.stringify(trees, null, 1));
console.log('写 build/garden-trees.json');

if (apply) {
  const drop = new Set([...tr, ...clumps, ...pitTrees]);
  const out = lines.filter((_, i) => !drop.has(i));
  writeFileSync(FILE, out.join('\n'));
  console.log(`已删除 ${drop.size} 行，Campus.sculta ${lines.length} → ${out.length} 行`);
}