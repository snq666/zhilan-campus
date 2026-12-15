import {loadSculta} from 'sculta-3d';
import {existsSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const engine=await loadSculta(), s=engine.createSession();
// load("assets/x.glb") 在 WASM 侧没有文件系统，必须先把二进制登记进会话
if(existsSync('assets'))for(const f of readdirSync('assets'))if(/\.(glb|obj|stl)$/i.test(f))s.insertAsset('assets/'+f,readFileSync('assets/'+f));
const [file,mode,preview,size,view]=process.argv.slice(2),src=readFileSync(file+'.sculta','utf8').trim().split(/\r?\n/);
let obs;const chunks=[];
for(let i=0;i<src.length;i+=2450){
 const q=src.slice(i,i+2450).join('\n');obs=s.eval(q,{dialect:'pipe',strict:true});
 if(!obs.ok)throw Error(obs.text);
 chunks.push(obs.text.slice(obs.text.indexOf('\n')+1));
}
process.stdout.write(obs.text.split('\n')[0]+'\n'+chunks.join('\n')+'\n');
if(mode==='full')for(const {severity,code,part,message} of s.lint({includeRawBox:false}).findings)process.stdout.write('lint['+severity.toUpperCase()+'|'+code+']: '+part+': '+message+'\n');
if(file!=='Prototypes'){
 if(mode==='full'||mode==='model')writeFileSync(file+'.glb',s.exportSceneBytes('glb'));
 if(mode==='full'||mode==='fast')writeFileSync(preview+'.png',s.exportScenePngBytes(+size,view));
}
