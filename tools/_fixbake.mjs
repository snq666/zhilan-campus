// 一次性：调整 bake-walk 里补丁调用的位置 + 加 import
import {readFileSync, writeFileSync} from 'node:fs';
const p = 'tools/bake-walk.mjs';
let L = readFileSync(p, 'utf8').split(/\r?\n/);
const callIdx = L.findIndex((l) => l.includes('applyTeachingPass({cells'));
if (callIdx >= 0) L.splice(callIdx, 1);
const at = L.findIndex((l) => l.includes('// 墙区间：重叠合并后编码成'));
L.splice(at, 0,
  '// 教学楼走廊/门洞/楼梯的通行补丁（必须在墙区间打包之前调用）',
  'applyTeachingPass({cells, walls, nx, nz, minX, minZ, RES});', '');
if (!L.some((l) => l.includes("from './teaching-pass.mjs'"))) {
  const imp = L.findIndex((l) => l.startsWith('import {gzipSync}'));
  L.splice(imp + 1, 0, "import {applyTeachingPass} from './teaching-pass.mjs';");
}
writeFileSync(p, L.join('\n'));
console.log(L.slice(0, 12).join('\n'));