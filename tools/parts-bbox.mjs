// 打印 group 里每个 part 的尺寸与位置（box/cyl 从源码参数推），用于找"玻璃窗带"这类薄板。
import {readFileSync} from 'node:fs';
const group = process.argv[2] || '本部/01 主楼/底层';
const lines = readFileSync('src/Campus.sculta', 'utf8').split(/\r?\n/);
const out = [];
for (const l of lines) {
  const g = (l.match(/group\("([^"]+)"\)/) || [])[1];
  if (g !== group) continue;
  const box = l.match(/box\(([\d.]+),([\d.]+),([\d.]+)\)/);
  const mv = l.match(/move\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  const rot = l.match(/rot\(([-\d.]+),([-\d.]+),([-\d.]+)\)/);
  if (!box || !mv) continue;
  const [w, d, h] = [ +box[1], +box[2], +box[3] ];
  out.push({w, d, h, x: +mv[1], y: +mv[2], z: +mv[3], rot: rot ? [rot[1], rot[2], rot[3]].join(',') : '', line: l.slice(0, 90) });
}
out.sort((a, b) => b.w * b.h - a.w * a.h);
console.log(`${group} 共 ${out.length} 个 box；最大的 12 个：`);
for (const o of out.slice(0, 12)) console.log(`w=${o.w} d=${o.d} h=${o.h} at=(${o.x},${o.y},${o.z}) rot=${o.rot}`);
const thin = out.filter((o) => o.d < 0.4 && o.h > 2.2 && o.w > 0.8).sort((a, b) => a.z - b.z);
console.log(`\n薄板(窗/门，d<0.4,h>2.2) ${thin.length} 个，按 z 排序前 20：`);
for (const o of thin.slice(0, 20)) console.log(`w=${o.w} d=${o.d} h=${o.h} at=(${o.x.toFixed(2)},${o.y.toFixed(2)},${o.z.toFixed(2)}) rot=${o.rot}`);