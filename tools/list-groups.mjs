// 统计含"门/洞/梯/走廊"的 group 路径，帮定位主楼入口与楼梯间。
import {readFileSync} from 'node:fs';
const lines = readFileSync('src/Campus.sculta', 'utf8').split(/\r?\n/);
const m = new Map();
for (const l of lines) {
  const g = (l.match(/group\("([^"]+)"\)/) || [])[1];
  if (!g || !/门|洞|梯|走廊|廊|入口/.test(g)) continue;
  m.set(g, (m.get(g) || 0) + 1);
}
[...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([k, v]) => console.log(v, k));