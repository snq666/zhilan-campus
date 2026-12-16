// 一次性：把 Teaching 接进打包资产表与运行时加载
import {readFileSync, writeFileSync} from 'node:fs';

let p = readFileSync('src/pack.cjs', 'utf8');
if (!p.includes("'Teaching'")) {
  p = p.replace("'Trees','Block'", "'Trees','Teaching','Block'");
  writeFileSync('src/pack.cjs', p);
  console.log('pack: Teaching 已加入资产表');
} else console.log('pack: 已含 Teaching');

let v = readFileSync('src/viewer.js', 'utf8');
const anchor = "if(name==='Campus'&&assets.Trees)g.add(await open('Trees'));";
if (!v.includes('assets.Teaching')) {
  if (!v.includes(anchor)) throw new Error('anchor not found');
  v = v.replace(anchor, anchor + "\n  if(name==='Campus'&&assets.Teaching)g.add(await open('Teaching'));  // 教学楼内部结构（新建）");
  writeFileSync('src/viewer.js', v);
  console.log('viewer: Teaching 已加载');
} else console.log('viewer: 已含 Teaching');