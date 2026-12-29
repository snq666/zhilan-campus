const fs=require("fs"),cp=require("child_process");
process.chdir('assets');const out=['# Sculta architectural components and original courtyard sculpture / Z up','units("m")'];
let no=0;
const R=x=>+x.toFixed(4);
function part(k,s,color=[.92,.93,.92]){out.push(k+'_'+(++no)+' = '+s+' | mat("'+k+'",color=('+color+'))')}
let pts=[[0,0],[1,0]];
for(let j=1;j<=16;j++){let a=j*Math.PI/32;pts.push([R(1-Math.sin(a)),R(1-Math.cos(a))])}
part("spandrel","extrude2d(["+pts.map(v=>'('+v+')').join(',')+"],-0.5,0.5) | rot(90,0,0)");
function robe(name,levels,col){
let rings=levels.map(([z,x,y,w,d,tilt=0])=>'('+z+',['+Array.from({length:20},(_,j)=>{let a=j*Math.PI/10,F=1+tilt*Math.cos(5*a);return '('+R(x+F*w*Math.cos(a))+','+R(y+F*d*Math.sin(a))+')'}).join(',')+'])');
part(name,'loft(['+rings.join(',')+']) | smooth(angle=42)',col)}
const white=[.94,.95,.95],silver=[.79,.84,.86],grey=[.68,.74,.78];
part('plinth','box(1.83,1.62,1.12,z0=0) | bevel(vertical,0.06,segs=2)',silver);
part('foot','box(2.04,1.84,0.16,z0=0) | bevel(vertical,0.05)',grey);
part('cornice','box(1.96,1.74,0.12,z0=1.1) | bevel(vertical,0.05)',white);
robe('gown',[[1.21,0,.05,.81,.64,.08],[1.45,0,.06,.79,.59,.07],[1.92,.06,.08,.68,.49,.1],[2.6,.02,.05,.54,.4,.09],[3.38,-.04,0,.47,.33,.06],[3.9,-.07,0,.43,.32],[4.55,-.1,.02,.62,.35],[4.75,-.1,.03,.51,.31],[4.9,-.1,.03,.19,.23]],white);
for(let s of [-1,1]){
 robe('sleeve',[[2.55,.44*s-.16,-.38,.22,.18],[2.83,.5*s-.14,-.47,.32,.25],[3.47,.54*s-.1,-.39,.34,.33],[3.85,.5*s-.11,-.42,.3,.29],[4.36,.56*s-.1,-.13,.22,.33],[4.63,.44*s-.1,.01,.18,.24]],white);
 part('trim','tube([('+(-.1+.24*s)+',-0.23,4.82),('+(-.1+.28*s)+',-0.31,4.56),('+(-.1-.15*s)+',-0.36,4.08)],r=0.048)',silver)
}
part('sash','cyl(0.47,0.14) | scale(1,0.75,1) | move(-0.04,0,3.69)',grey)
part('hands','sphere(0.22) | scale(2.4,1.28,0.88) | move(-0.12,-0.55,3.95) | smooth()',white)
part('neck','cyl(0.171,0.34,at=(-0.11,0,4.91))',silver)
part('face','sphere(0.30) | scale(0.87,1,1.31) | move(-0.13,-0.06,5.23) | smooth()',white)
part('nose','cone(0.069,0.02,0.16,at=(-0.09,-0.352,5.23))',white)
part('hair','sphere(0.32) | scale(0.97,1.12,1.2) | move(-0.14,0.071,5.38) | smooth()',silver)
part('crown','cyl(0.21,0.34) | rot(0,-12,0) | move(-0.17,0.1,5.78)',silver)
part('band','torus(0.28,0.036) | move(-0.14,0.042,5.54) | smooth()',white)
robe('beard',[[4.51,-.05,-.42,.025,.023],[4.83,-.11,-.37,.084,.072],[5.05,-.12,-.295,.16,.086]],silver)
fs.writeFileSync('forms.sculta',out.join('\n'));
let p=cp.spawnSync(process.env.SCULTA || 'sculta',['eval','--scene','--strict','--out','forms.glb','--json','forms.sculta'],{encoding:'utf8'});console.log('exit',p.status,p.stderr,p.stdout.slice(0,240));fs.writeFileSync('sculta-report.json',p.stdout);if(p.status)process.exit(1)
let b=fs.readFileSync('forms.glb'),n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,n+20));console.log(doc.nodes.length,doc.nodes.filter(x=>x.name.includes('spandrel')))
