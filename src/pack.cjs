// Portable adaptation of provenance/pack.cjs from the published V13 build.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),build=require('esbuild');
const source=__dirname,root=path.dirname(source);
const text=name=>fs.readFileSync(path.join(source,name),'utf8');
const js=build.buildSync({absWorkingDir:source,
 define:{__roofcam__:JSON.stringify(JSON.parse(text('roof_fit.json')).viewer),__gatecam__:JSON.stringify(JSON.parse(text('gate_fit.json')).viewer)},
 nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean),entryPoints:['viewer.js'],bundle:true,format:'iife',write:false,minify:true,legalComments:'inline',target:'es2020'
}).outputFiles[0].text;
const assets={},pics={};
for(const a of ['FourStairs','RearStairs','Campus','Trees','Teaching','Block','North','Gate','Annex','Tablet','Route','Circuit','DiningOpen','StudyOpen','ShopOpen','Gallery','Dining'])
 assets[a]=z.gzipSync(fs.readFileSync(path.join(root,'models',a+'.glb')),{level:7}).toString('base64');
const previewRows=JSON.parse(text('preview-map.json'));
const picOrder=['FourStairs','RearStairs','Campus','Pond','Poet','Yard','North','Court','Block','Bridges','West','Office','Library','Chengyun','Gym','Gate','GateIso','Fold','Soffit','Emblem','Title','Annex','Tablet','Water','Pavilion','Dorm','Track','Main','Plan','Route','StudyOpen','Dining','DiningOpen','Gallery','ShopOpen','Bridge','Stairs','Corridor','Circuit','Stand','NorthCourt','Auxiliary'];
for(const key of picOrder){const a=previewRows.find(r=>r.key===key);if(!a)throw Error('Missing preview: '+key);pics[key]=fs.readFileSync(path.join(source,a.output)).toString('base64');}
for(const a of previewRows)if(!(a.key in pics))pics[a.key]=fs.readFileSync(path.join(source,a.output)).toString('base64');
const route=JSON.parse(text('routes.json'));
const walk=text('walk.json').trim();
if(route.errors.length)throw Error('Route check failed');
const lic=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'..','LICENSE'),'utf8');
let html=text('template.html')
 .replace('__crest__',()=>pics.Emblem).replace('__assets__',()=>JSON.stringify(assets))
 .replace('__routes__',()=>JSON.stringify(route)).replace('__walk__',()=>walk).replace('__cover__',()=>pics.Block)
 .replace('__pics__',()=>JSON.stringify(pics)).replace('__js__',()=>js)
 .replace('</head>',()=>'<!--'+lic+'--></head>');
html=html.replace(/\r\n/g,'\n').split('\n').map(line=>line.replace(/[ \t]+$/,'')).join('\n');
const out=process.env.ZHILAN_HTML_OUTPUT||path.join(root,'index.html');
fs.writeFileSync(out,html);console.log(path.basename(out),Buffer.byteLength(html),'bytes');
