import {loadSculta} from "sculta-3d";
const e=await loadSculta(), s=e.createSession();
const pts=[];
for(let i=0;i<12;i++){const a=i*30*Math.PI/180,r=i<6?1.35:0.95;
  pts.push(`(${(r*Math.cos(a)).toFixed(2)},${(r*Math.sin(a)).toFixed(2)},${(4.6+(i%3)*0.85+(i%2)*0.35).toFixed(2)})`);}
const code=`t0 = sphere(1.55,segs=12) | scale(1,1,.8) | move(0,0,5.1) | add(sphere(1,segs=10) | scale(1,1,.8), at=[${pts.join(",")}]) | mat("m4c7545",color=(0.2980392,0.4588235,0.2705882),roughness=.78)
t1 = cone(0.26,0.1,3.4,segs=10) | mat("m714d39",color=(0.4431373,0.3019608,0.2235294),roughness=.66) | move(0,0,1.7)`;
const t=Date.now(); const o=s.eval(code,{dialect:"pipe",strict:true});
console.log("ok",o.ok,"ms",Date.now()-t,o.ok?"":o.text.slice(0,300));
if(o.ok){const t2=Date.now(); const g=s.exportSceneBytes("glb"); console.log("glb",(g.length/1024).toFixed(0),"KB export",Date.now()-t2,"ms");
 console.log(s.eval("facts()",{dialect:"pipe"}).text.slice(0,240));}
