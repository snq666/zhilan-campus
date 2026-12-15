import {readFileSync} from 'node:fs';
const g = JSON.parse(readFileSync('src/gate_fit.json', 'utf8')).viewer;
const r = JSON.parse(readFileSync('src/roof_fit.json', 'utf8')).viewer;
const s = readFileSync('src/viewer.js', 'utf8')
  .replaceAll('__gatecam__', JSON.stringify(g))
  .replaceAll('__roofcam__', JSON.stringify(r));
const a = s.indexOf('const views='), b = s.indexOf('];', a);
const views = new Function('return ' + s.slice(a + 'const views='.length, b + 2))();
console.log('views', views.length, '| first:', views[0][0], '| last:', views.at(-1)[0]);

const mm = JSON.parse(readFileSync('src/model-map.json', 'utf8'));
console.log('model-map:', Array.isArray(mm) ? mm.length + ' 条' : Object.keys(mm).length + ' 键', JSON.stringify(Array.isArray(mm) ? mm[0] : mm[Object.keys(mm)[0]]).slice(0, 220));

const pm = JSON.parse(readFileSync('src/preview-map.json', 'utf8'));
console.log('preview-map:', pm.length, '行');
console.log('  sample:', JSON.stringify(pm[0]));
console.log('  views used:', [...new Set(pm.map((x) => x.view))].join(','), '| sizes:', [...new Set(pm.map((x) => x.size))].join(','));

const rt = JSON.parse(readFileSync('src/routes.json', 'utf8'));
console.log('routes:', JSON.stringify({engine: rt.engine, objects: rt.objects, queries: rt.queries, paths: rt.paths, walk: rt.walk, floor: rt.floor, errors: rt.errors.length, height: rt.height}));