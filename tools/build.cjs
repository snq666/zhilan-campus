const NODE_MAJOR=Number(process.versions.node.split('.')[0]);
if(NODE_MAJOR<24){console.error('zhilan-campus 需要 Node.js 24 或更高版本（当前 '+process.version+'）。请升级 Node.js 后重试。');process.exit(1);}
const fs=require('node:fs'),read=p=>fs.readFileSync(p,'utf8').replace(/\r/g,'');
const order=["diag","quality","core","building","stairs","terrace","grounds","landscape","navigation","render","perf","community"];
const source=order.map(name=>{
 let code=read('src/'+name+'.js');
 if(name!=='core') code='try{window.__zlMark&&window.__zlMark("'+name+'");}catch(e){}\n'+code;
 return code;
}).join('')
 .replace('/*@@figure@@*/',()=>read('src/figure.js'))
 .replace(/@@([a-z0-9./]+)@@/gi,(_,path)=>(path.endsWith('.jpg')?'data:image/jpeg;base64,':'')+fs.readFileSync('assets/'+path).toString('base64'));
const lib=read('vendor/three.min.js');
const scripts=['/*'+read('vendor/LICENSE')+'*/','!'+lib.slice(lib.indexOf('function(t,e)'))+';',source].map(x=>'<script>'+x+'</script>').join('\n');
const html=read('src/page.html').replace('@@style@@',()=>read('src/style.css')).replace('@@scripts@@',()=>scripts);
if(/@@[a-z0-9./]+@@/i.test(html))throw Error('Unresolved asset');
new Function(source);
if(process.argv.includes('--check'))require('node:assert').ok(read('index.html')===html,'Rebuild index.html');
else fs.writeFileSync('index.html',html);
console.log('Campus build OK',Buffer.byteLength(html));
