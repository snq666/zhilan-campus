// 一次性：走廊与连廊的楼板铺满整个环（原来只铺房间跨度，走到两端会掉下去）
import {readFileSync, writeFileSync} from 'node:fs';
const p = 'tools/build-teaching.mjs';
let L = readFileSync(p, 'utf8').split(/\r?\n/);

const iCorr = L.findIndex((l) => l.includes('走廊地面`, MAT.floor'));
if (iCorr < 0) throw new Error('corridor floor line not found');
L[iCorr] = '  box(RING.eastOuter - RING.westOuter, CORRIDOR, 0.06, (RING.eastOuter + RING.westOuter) / 2, zInner + dir * CORRIDOR / 2, yBase + 0.03, `${g}/走廊地面`, MAT.floor);';

const iLink = L.findIndex((l) => l.includes('楼地面`, MAT.floor') && l.includes('xc'));
if (iLink < 0) throw new Error('link floor line not found');
L[iLink] = '  box(w, RING.southInner + CORRIDOR - (RING.northInner - CORRIDOR), 0.06, xc, (RING.northInner - CORRIDOR + RING.southInner + CORRIDOR) / 2, yBase + 0.03, `${g}/楼地面`, MAT.floor);';

writeFileSync(p, L.join('\n'));
console.log(L[iCorr]);
console.log(L[iLink]);