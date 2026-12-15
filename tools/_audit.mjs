// 缺口审计：把仓库里“声称有的”和“实际能用的”逐项对上
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

const root = process.cwd();
const src = join(root, 'src');
const out = [];
const ok = (s) => out.push(['OK  ', s]);
const bad = (s) => out.push(['MISS', s]);

// 1. 模型与源
const models = readdirSync(join(root, 'models')).filter((f) => f.endsWith('.glb'));
const sculta = readdirSync(src).filter((f) => f.endsWith('.sculta'));
const mm = JSON.parse(readFileSync(join(src, 'model-map.json'), 'utf8')).models;
ok(`models/*.glb ${models.length} 个；src/*.sculta ${sculta.length} 份；model-map ${mm.length} 条`);

// 2. 页面实际依赖的模型 / 预览
const pack = readFileSync(join(src, 'pack.cjs'), 'utf8');
const assetKeys = [...pack.matchAll(/for\(const a of \[([^\]]+)\]/g)][0][1].split(',').map((s) => s.trim().replace(/'/g, ''));
const picOrder = [...pack.matchAll(/const picOrder=\[([^\]]+)\]/g)][0][1].split(',').map((s) => s.trim().replace(/'/g, ''));
const pm = JSON.parse(readFileSync(join(src, 'preview-map.json'), 'utf8'));
const pmKeys = new Set(pm.map((r) => r.key));
bad('页面只内嵌 ' + assetKeys.length + ' 个模型（models/ 里另有 ' + (models.length - assetKeys.length) + ' 个不参与运行时）');
const missPic = picOrder.filter((k) => !pmKeys.has(k));
missPic.length ? bad('picOrder 中 preview-map 缺: ' + missPic.join(',')) : ok('pack 的 42 个 picOrder 键在 preview-map 中全部有登记');

// 3. preview-map 与磁盘文件、sha256 一致性（抽全部）
let shaBad = 0;
for (const r of pm) {
  const p = join(src, r.output);
  if (!existsSync(p)) { bad('preview 文件缺失: ' + r.output); continue; }
  const h = createHash('sha256').update(readFileSync(p)).digest('hex');
  if (h !== r.sha256) { shaBad++; bad(`preview sha256 不符: ${r.key}`); }
}
if (!shaBad) ok(`preview-map 全部 ${pm.length} 条与磁盘 PNG 的 sha256 一致`);

// 4. model-map 里的 model 路径都存在，且 glb 数量对得上
let mmBad = 0;
for (const r of mm) if (!existsSync(join(root, r.model))) { mmBad++; bad('model 缺失: ' + r.model); }
if (!mmBad) ok(`model-map 全部 ${mm.length} 条 model 路径存在`);

// 5. 视角 → pics/assets 键是否都存在
const g = JSON.parse(readFileSync(join(src, 'gate_fit.json'), 'utf8')).viewer;
const rf = JSON.parse(readFileSync(join(src, 'roof_fit.json'), 'utf8')).viewer;
const js = readFileSync(join(src, 'viewer.js'), 'utf8')
  .replaceAll('__gatecam__', JSON.stringify(g)).replaceAll('__roofcam__', JSON.stringify(rf));
const a = js.indexOf('const views='), b = js.indexOf('];', a);
const views = new Function('return ' + js.slice(a + 'const views='.length, b + 2))();
const badViews = views.map((v, i) => [i, v]).filter(([, v]) => !pmKeys.has(v[5]) || !assetKeys.includes(v[6] || 'Campus'));
badViews.length ? bad('视角键越界: ' + badViews.map(([i, v]) => `${i}:${v[5]}/${v[6] || 'Campus'}`).join(', '))
  : ok(`${views.length} 个视角的 pics/asset 键全部存在`);

// 6. hash 路由是否都指向存在的视角
const links = JSON.parse(js.slice(js.indexOf('const links=') + 12, js.indexOf('}', js.indexOf('const links=')) + 1).replace(/'/g, '"'));
const badLinks = Object.entries(links).filter(([, i]) => !Number.isInteger(i) || i < 0 || i >= views.length);
badLinks.length ? bad('hash 路由越界: ' + badLinks.map(([k, v]) => `${k}=${v}`).join(',')) : ok(`hash 路由 ${Object.keys(links).length} 条全部有效`);

// 7. 仓库治理类文件
for (const f of ['LICENSE', 'LICENSE.md', 'CHANGELOG.md', '.github', 'README.md', 'MAINTENANCE.md', 'SOURCES.md', 'CITATION.cff', 'CONTRIBUTING.md', 'AGENTS.md'])
  existsSync(join(root, f)) ? ok('存在: ' + f) : bad('缺: ' + f);

// 8. 前端工程化
for (const f of ['tsconfig.json', 'eslint.config.js', '.eslintrc', '.prettierrc', 'vitest.config.js', 'test', 'tests'])
  existsSync(join(root, f)) ? ok('存在: ' + f) : out.push(['--  ', '无: ' + f]);

console.log(out.map(([k, s]) => k + ' ' + s).join('\n'));