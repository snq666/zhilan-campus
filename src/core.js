'use strict';
try{window.__zlMark&&window.__zlMark('core');}catch(e){}
if(window.__zlNoWebGL)throw new Error('WebGL unsupported');
const T=THREE,$=i=>document.getElementById(i), PI=Math.PI,clamp=(a,l,h)=>Math.min(h,Math.max(l,a)),V=(...a)=>new T.Vector3(...a);
const schema={wcClear:['卫生间对门净距',6.10,1.80,6.60,.05],
 officeWidth:['B 栋办公室宽度',4.8,3.6,6,.1],hall:['教学楼走廊净宽',3.05,2.1,4.1,.05],bridge:['两侧连廊净宽',4.05,3.1,5,.05],A:['A 栋教室长度',9.4,8.8,10.2,.1],B:['B 栋教室长度',12.8,12.7,12.9,.05],classWidth:['B 栋教室宽度',10.5,10.3,11.5,.1],seats:['B 栋每排单座数',8,5,8,1],rear:['B 栋后排至柜门净距',3,2.4,3.1,.05],depth:['A 栋教室横宽',11.2,10.9,15.6,.1],aOffice:['A 栋办公室宽度',4.8,4.2,5.4,.1],height:['层高',3.8,3.4,4.3,.05],gap:['庭院纵深（调连廊长度）',38.7125,31,46,.0125],sill:['连廊窗台高',1.04,.9,1.25,.01],widen:['B 栋前厅加宽量',1.35,0,2.4,.05],lobby:['B 栋楼梯前厅加深',2.15,.5,2.6,.05],apron:['A 栋侧梯出口宽',2.35,1.85,2.85,.05],rise:['休息坪抬高（三阶总高）',.45,.36,.54,.03]
};
const defaults=Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,v[1]]));
let cfg={...defaults};const storeKey='ZL.standard.1-7.v66';
try{let obj=JSON.parse(localStorage.getItem(storeKey));if(!obj){obj=JSON.parse(localStorage.getItem('ZL.standard.1-7.v65')||localStorage.getItem('ZL.standard.1-7.v32'));if(obj&&(obj.gap===32||obj.gap===33.5))obj.gap=defaults.gap}for(let k in cfg)if(Number.isFinite(obj?.[k]))cfg[k]=clamp(obj[k],schema[k][2],schema[k][3])}catch{}
const QUALITY=['auto','low','medium','high'],TIERS=['low','medium','high'];
function pickQuality(){
 const q=(new URLSearchParams(location.search).get('q')||'').toLowerCase();
 if(QUALITY.includes(q))return q;
 try{const s=localStorage.getItem('ZL.quality');if(QUALITY.includes(s))return s}catch{}
 return 'auto';
}
function resolveQuality(pref){
 if(pref!=='auto')return pref;
 const coarse=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
 if(!coarse)return 'high';
 const mem=navigator.deviceMemory||0,cores=navigator.hardwareConcurrency||0;
 return mem>=8&&cores>=8?'medium':'low';
}
let qualityPref=pickQuality(),quality=resolveQuality(qualityPref),Q_LOW=quality==='low',Q_MED=quality==='medium',Q_HIGH=quality==='high';
function qualitySettings(){return Q_LOW?{px:1,maxW:1280,aa:false,shadow:1024,res:256,atlas:128,samples:0,ao:4,sky:4,room:8,bloom:4,warm:2,b204:false}
 :Q_MED?{px:1.5,maxW:1920,aa:false,shadow:2048,res:512,atlas:256,samples:0,ao:8,sky:8,room:10,bloom:10,warm:3,b204:true}
 :{px:2,maxW:2880,aa:false,shadow:4096,res:2048,atlas:1024,samples:4,ao:16,sky:16,room:12,bloom:20,warm:5,b204:true}}
let QS=qualitySettings();
document.documentElement.setAttribute('data-quality',quality);
document.documentElement.setAttribute('data-quality-pref',qualityPref);
const MIN_RENDER_PX=.75;
let dynPxScale=1;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.055,345),renderer=new T.WebGLRenderer({antialias:QS.aa,powerPreference:'high-performance'});
const canvas=renderer.domElement;canvas.id='view';canvas.tabIndex=0;canvas.setAttribute('inputmode','none');document.body.prepend(canvas);
try{window.__zlDiag&&window.__zlDiag.bind(renderer)}catch(e){}
const POST_CAPABLE=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')&&renderer.getContext().getParameter(renderer.getContext().MAX_FRAGMENT_UNIFORM_VECTORS)>=512;
try{window.__zlMark&&window.__zlMark('renderer');}catch(e){}
// Keep the control scheme stable across rotation and window resizing.
const phone98=!!navigator.userAgentData?.mobile || /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent)
 || (navigator.maxTouchPoints>0 && matchMedia('(pointer:coarse) and (hover:none)').matches
     && !/Windows NT|CrOS/i.test(navigator.userAgent));
document.documentElement.classList.toggle('phone98',phone98);
let rotated99=false;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();try{window.__zlMark&&window.__zlMark('context-lost');}catch(x){}try{
 const b=window.__zlBoot&&window.__zlBoot.state&&window.__zlBoot.state.ready;
 if(b){
  try{clearTimeout(window.__zlContextTimer);window.__zlContextTimer=setTimeout(()=>{try{if(renderer.getContext().isContextLost()){window.__zlBoot.fail('context','WebGL 上下文丢失且未能自动恢复，请重试或使用基础兼容模式。',{recoverable:true,showCompat:true});}}catch(y){}},6000);}catch(y){}
  try{const badge=document.getElementById('enhanceBadge');if(badge){badge.hidden=false;badge.textContent='图形上下文丢失，正在恢复画面…';badge.dataset.contextLost='1';}}catch(y){}
 }else{
  window.__zlBoot&&window.__zlBoot.fail('context','WebGL 上下文丢失（设备显存或驱动异常），正在等待恢复…',{recoverable:true,showCompat:false});
 }
}catch(x){}});
canvas.addEventListener('webglcontextrestored',()=>{try{window.__zlMark&&window.__zlMark('context-restored');}catch(x){}try{clearTimeout(window.__zlContextTimer);const badge=document.getElementById('enhanceBadge');if(badge&&badge.dataset.contextLost){badge.hidden=true;delete badge.dataset.contextLost;}}catch(y){}dirty=true;try{renderer.shadowMap.needsUpdate=true;}catch(x){}try{if(typeof photo48!=='undefined'&&photo48&&photo48.usePost&&photo48.usePost()){photo48.start();}}catch(x){}try{window.__zlBoot&&window.__zlBoot.recover();}catch(x){}});
function resize(){
 rotated99=phone98&&innerWidth<innerHeight;
 const w=rotated99?innerHeight:innerWidth,h=rotated99?innerWidth:innerHeight;
 const root=document.documentElement;
 root.classList.toggle('rotated99',rotated99);
 if(rotated99){
  root.style.setProperty('--land-w',w+'px');
  root.style.setProperty('--land-h',h+'px');
 }
 camera.aspect=w/h;camera.fov=w>=h?73:86;camera.updateProjectionMatrix();
 const ratio=Math.max(MIN_RENDER_PX,Math.min(QS.px*dynPxScale,devicePixelRatio||1,QS.maxW/w));
 if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
  renderer.setDrawingBufferSize(w,h,ratio);
 dirty=true
}
// Inverse of the clockwise rotation, for both look and movement.
function viewDelta99(dx,dy){return rotated99?[dy,-dx]:[dx,dy]}
let dirty=true;let perfMonitor=null;resize();addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){dirty=true;try{renderer.shadowMap.needsUpdate=true}catch(e){}}try{window.__zlDiag&&window.__zlDiag.mark('visibility',document.hidden?'hidden':'visible')}catch(e){}});try{addEventListener('pageshow',()=>{dirty=true})}catch(e){}
renderer.shadowMap.enabled=!Q_LOW;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
scene.matrixAutoUpdate=false;scene.background=new T.Color(0xbcdff6);scene.fog=new T.FogExp2(0xd9e7ef,.00385);
scene.add(new T.HemisphereLight(0xdeedff,0xffefd8,1.69));
const sun=new T.DirectionalLight(0xffefd5,2.39);sun.position.set(-60,102,28);sun.castShadow=true;
sun.shadow.mapSize.set(QS.shadow,QS.shadow);sun.shadow.radius=1.65;sun.shadow.bias=-.000075;sun.shadow.normalBias=.023;Object.assign(sun.shadow.camera,{left:-80,right:80,top:79,bottom:-79,near:1,far:194});sun.shadow.camera.updateProjectionMatrix();scene.add(sun);
const fill=new T.DirectionalLight(0xfff7ee,.21);fill.position.set(3,6,-4);scene.add(fill);
// Conservative dynamic quality: only in auto mode, adjusts render pixel ratio
// (never geometry/scene layout) with 2.5s windows, cooldown, and hysteresis.
const dynQ=(()=>{
 const isAuto=()=>qualityPref==='auto';
 let scale=1,lastChange=0,windowStart=0,lastT=0,intervals=[];
 function setScale(v){v=clamp(Math.round(v*100)/100,MIN_RENDER_PX,1);if(v===scale)return;scale=v;dynPxScale=scale;resize();lastChange=performance.now();try{window.__zlMark&&window.__zlMark('dyn-quality');}catch(e){}}
 function reset(){intervals=[];windowStart=0;lastT=0}
 function tick(now,rendered){
  if(!isAuto()||document.hidden){reset();return;}
  // Only count consecutive frames that actually rendered; an idle RAF or a
  // pause (blur/background) resets the baseline and requires re-warm-up.
  if(!rendered){reset();return;}
  if(!lastT){lastT=now;windowStart=now;return;}
  const dt=now-lastT;
  if(!(dt>0)||dt>=500){reset();lastT=now;windowStart=now;return;}
  lastT=now;
  if(dt>4)intervals.push(dt);
  if(now-windowStart>=2500&&intervals.length>=30){
   const avg=intervals.reduce((a,b)=>a+b,0)/intervals.length;
   if(now-lastChange>=7000){
    if(avg>23&&scale>MIN_RENDER_PX)setScale(scale-.1);
    else if(avg<17.5&&scale<1&&now-lastChange>=10000)setScale(scale+.05);
   }
   intervals=[];windowStart=now;
  }
 }
 addEventListener('blur',reset);addEventListener('pageshow',reset);document.addEventListener('visibilitychange',reset);
 return {restart(){reset();scale=dynPxScale=1;lastChange=performance.now()},get active(){return isAuto()},get scale(){return scale},get minScale(){return MIN_RENDER_PX},get dpr(){return renderer.getPixelRatio()},get sampleCount(){return intervals.length},tick,reset,setScale};
})();
window.__zlDynQ=dynQ;
// Keep the world and camera alive. Only replace quality-dependent GPU resources.
let shadowUpgrade=0;
function applyShadowSize(){
 sun.shadow.map?.dispose();sun.shadow.map=null;
 sun.shadow.mapSize.set(QS.shadow,QS.shadow);
 renderer.shadowMap.needsUpdate=true;
 dirty=true;
}
function switchQuality(pref){
 const next=resolveQuality(pref),changed=next!==quality;
 qualityPref=pref;
 dynQ.restart();
 if(changed){
  photo48.dispose();
  quality=next;Q_LOW=next==='low';Q_MED=next==='medium';Q_HIGH=next==='high';
  QS=qualitySettings();
  renderer.shadowMap.enabled=!Q_LOW;
  clearTimeout(shadowUpgrade);
  // Reuse the existing shadow until the first new frame has been presented.
  if(sun.shadow.map && sun.shadow.mapSize.x<QS.shadow)
   shadowUpgrade=setTimeout(applyShadowSize,350);
  else applyShadowSize();
  photo48=createPhoto48();
  photo48.prepareBase();
  // When details are still loading, their completion callback starts the bake.
  if(detailPos>=detailTasks.length)photo48.startEnhance();
 }
 document.documentElement.dataset.quality=quality;
 document.documentElement.dataset.qualityPref=pref;
 resize();
}
{
 const qb=$('qualityBtn'),menu=$('qualityOptions'),names={auto:'自动',low:'省电',medium:'均衡',high:'高清'};
 let pending=qualityPref,frame=0;
 function update(){
  qb.textContent='画质：'+names[pending];
  for(const b of menu.children)b.setAttribute('aria-pressed',String(b.dataset.tier===pending));
 }
 function open(on){
  menu.hidden=!on;qb.setAttribute('aria-expanded',String(on));
 }
 for(const tier of QUALITY){
  const b=document.createElement('button');
  b.textContent=names[tier];b.dataset.tier=tier;
  b.onclick=()=>{
   open(false);qb.focus({preventScroll:true});
   if(tier===pending)return;
   pending=tier;update();
   try{localStorage.setItem('ZL.quality',tier)}catch{}
   try{const url=new URL(location.href);url.searchParams.delete('q');history.replaceState(history.state,'',url)}catch{}
   // Let the menu close before resizing buffers. Coalesce rapid selections.
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
    if(pending!==qualityPref)switchQuality(pending);
   })});
  };
  menu.append(b);
 }
 update();
 qb.onclick=()=>open(menu.hidden);
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!$('qualityPicker').contains(e.target))open(false)},true);
 document.addEventListener('keydown',e=>{
  if(menu.hidden||e.key!=='Escape')return;
  open(false);qb.focus();e.stopPropagation();
 },true);
}
let rng=3412;function rand(){return (rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296}
const boxGeo=new T.BoxGeometry(),planeGeo=new T.PlaneGeometry(),cylGeo=new T.CylinderGeometry(.5,.5,1,12),ballGeo=new T.SphereGeometry(.5,10,7),rockGeo=new T.DodecahedronGeometry(.5),treeGeo=new T.IcosahedronGeometry(.5,1);
let world,groups,cache=new Map(),corners;
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');draw(g,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(Q_LOW?2:Q_MED?4:6,renderer.capabilities.getMaxAnisotropy());return t}
function noise(g,w,h,s){let a=g.getImageData(0,0,w,h),p=a.data;for(let i=0;i<p.length;i+=4){let r=(rand()-.5)*s;for(let j=0;j<3;j++)p[i+j]+=r}g.putImageData(a,0,0)}
function rep(type,size,col,rows,cols){
 let map=tex(512,512,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 let a=i*w/cols,b=j*h/rows;g.fillStyle='rgba(40,53,65,'+(rand()*.055)+')';g.fillRect(a,b,w/cols,h/rows);g.lineWidth=type==='wall'?.78:1.6;g.strokeStyle=type==='wall'?'#c8d3df':'#acbbc0';g.strokeRect(a,b,w/cols,h/rows)}
 if(type==='floor'){for(let i=0;i<15000;i++){g.fillStyle=rand()>.5?'#1e272c38':'#ffffffad';g.fillRect(rand()*512,rand()*512,rand()*2.5,1.5)}}noise(g,w,h,12)});
 map.wrapS=map.wrapT=T.RepeatWrapping;
 let m=new T.MeshLambertMaterial({map,color:col});
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec3 vp=(instanceMatrix * vec4(position,1.)).xyz;
 vec3 vn=abs(normalize(mat3(instanceMatrix)*normal));
 vMapUv=(vn.y>.6?vp.xz:(vn.x>.6?vp.zy:vp.xy)) / ${size.toFixed(3)};`)};
 m.customProgramCacheKey=()=>type+size;return coat75(m,type==='floor'?'terrazzo':'paving')
}
// Three bands of deterministic noise plus mineral flecks in a single mipmapped lookup.
// Math is independent of the classroom and garden seeds.
const matter75=(()=>{
 const N=512,bytes=new Uint8Array(N*N*4),R=seed56(81254);
 for(let k=0;k<3;k++){
  const n=[7,49,234][k],p=Float32Array.from({length:n*n},()=>R());
  for(let y=0;y<N;y++){
   let v=y*n/N,j=Math.floor(v),j1=(j+1)%n;v-=j;v*=v*(3-2*v);
   for(let x=0;x<N;x++){
    let u=x*n/N,i=Math.floor(u),i1=(i+1)%n;u-=i;u*=u*(3-2*u);
    const a=p[j*n+i]*(1-u)+p[j*n+i1]*u,b=p[j1*n+i]*(1-u)+p[j1*n+i1]*u;
    bytes[(y*N+x)*4+k]=Math.round(255*(a*(1-v)+b*v))
   }
  }
 }
 for(let i=3;i<bytes.length;i+=4)bytes[i]=R()*256;
 const t=new T.DataTexture(bytes,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t
})();
const lines75=new T.Vector4(),width75=new T.Vector4();
function coat75(mat,kind){
 const prev=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'|surface75'+kind;
 mat.onBeforeCompile=function(s,renderer){
  prev.call(this,s,renderer);
  s.uniforms.matter75={value:matter75};s.uniforms.lines75={value:lines75};s.uniforms.width75={value:width75};
  s.vertexShader='varying vec3 pt75;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 p75=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    p75=instanceMatrix*p75;
   #endif
   pt75=(modelMatrix*p75).xyz;
  `);
  s.fragmentShader='varying vec3 pt75; uniform sampler2D matter75; uniform vec4 lines75,width75;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 soil75=pt75.xz;
   vec4 broad75=texture2D(matter75,soil75*.046)-.5;
   vec4 fine75=texture2D(matter75,mat2(.83,.56,-.56,.83)*soil75*.537)-.5;
   float mineral75=fine75.b+.47*fine75.a;
   float time75=broad75.r+.68*broad75.g+.41*fine75.r;
  `+({
   lawn:`
    vec4 grit75=texture2D(matter75,soil75*vec2(1.78,1.22)+broad75.g*.012);
    float fibre75=(grit75.g-.5)*.34+(grit75.a-.5)*.41;
    float hay75=smoothstep(.08,.83,time75+.49*fine75.g+.35*mineral75);
    diffuseColor.rgb=mix(vec3(.152,.201,.103),vec3(.314,.307,.141),hay75);
    diffuseColor.rgb*=.94+fibre75+.38*broad75.g+.26*broad75.b+.48*fine75.g+.67*mineral75;
    diffuseColor.rgb=max(diffuseColor.rgb,vec3(.036,.043,.021));
   `,
   lime:`
    vec4 chalk75=texture2D(matter75,vec2(pt75.x+.73*pt75.z,pt75.y*.44)*.88);
    float base75=1.-smoothstep(.16,.52,pt75.y+width75.w+.09*(chalk75.r-.5));
    diffuseColor.rgb*=.996+.29*(chalk75.g-.5)+.32*(chalk75.b-.5)-.28*base75;
   `,
   soil:`
    float dry75=smoothstep(.44,.77,fine75.g+mineral75);
    diffuseColor.rgb=diffuseColor.rgb*(.87+fine75.g+mineral75+.58*broad75.b)+dry75*vec3(.14,.081,.03);
   `,
   asphalt:`
    float curb75=abs(abs(pt75.x)-width75.z);
    float tyre75=exp(-4.3*pow(abs(curb75-.96),2.));
    diffuseColor.rgb*=vec3(.58,.605,.638)*(.94+.18*time75+.11*broad75.b+.19*fine75.g+.46*mineral75-.15*tyre75);
    diffuseColor.rgb+=vec3(.063,.059,.052)*exp(-curb75*3.2);
   `,
   paving:`
    float warm75=.17*time75+.12*broad75.b+.11*fine75.g;
    diffuseColor.rgb*=vec3(.91,.92,.92)*(.975+warm75+.27*mineral75);
    diffuseColor.rgb+=vec3(.022,.015,.006)*broad75.g;
   `,
   terrazzo:`
    vec4 cut75=texture2D(matter75,soil75*1.31);
    float chips75=smoothstep(.63,.81,cut75.b)*(.42+cut75.g*.45);
    diffuseColor.rgb*=.949+.062*time75+.062*fine75.g+.105*mineral75-.36*chips75+.13*smoothstep(.64,.84,cut75.g);
   `
  })[kind]);
  if(kind==='terrazzo')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   // Reflect the actual rail line into the polished hallway floor. Use convolved openings,
   // not history samples, so reflections do not trail when turning at a landing.
   vec3 n75=inverseTransformDirection(normal,viewMatrix);
   if(n75.y>.93 && pt75.y>-.09){
    vec3 look75=normalize(pt75-cameraPosition);
    vec2 a75=abs(vec2(pt75.z-lines75.x,pt75.z-lines75.y));
    vec2 b75=abs(vec2(abs(pt75.x)-lines75.z,abs(pt75.x)-lines75.w));
    bool wing75=(pt75.z>width75.x && pt75.z<width75.y && min(b75.x,b75.y)<2.4);
    float dir75=wing75?look75.x:look75.z;
    float plane75=wing75?sign(pt75.x)*(dir75*pt75.x>0.?lines75.w:lines75.z):(a75.x<a75.y?lines75.x:lines75.y);
    float gap75=plane75-(wing75?pt75.x:pt75.z);
    float ray75=abs(gap75)/max(.015,abs(dir75));
    float hit75=-look75.y*ray75;
    float run75=(wing75?pt75.z:pt75.x)+ray75*(wing75?look75.z:look75.x);
    float blur75=.095+.09*ray75;
    float edge75=abs(fract((run75+.1*broad75.r)/3.78+.5)-.5)*3.78;
    float frame75=mix(.36,1.,smoothstep(.02,.22+blur75,edge75));
    float opening75=smoothstep(.86-blur75,1.22+blur75,hit75)*(1.-smoothstep(3.17-blur75,3.32+blur75,hit75));
    float mask75=step(.001,gap75*dir75)*(1.-smoothstep(3.24,3.64,abs(gap75)))*(1.-smoothstep(6.,11.,ray75));
    float gloss75=.84+.18*fine75.r+.16*broad75.b+.15*mineral75;
    float fres75=.14+.29*pow(1.-abs(look75.y),3.);
    outgoingLight+=vec3(.78,.895,1.)*frame75*opening75*mask75*fres75*gloss75;
   }
   #include <opaque_fragment>`);
 }
 return mat
}
// Glass has a weak head-on reflection, stronger at grazing angles. Texture alpha keeps the moving frame opaque.
function glaze75(m,sash=false){
 m.customProgramCacheKey=()=>sash?'opening75':'clear75';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 dir75,nor75;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec3 axis75=normal;
   #ifdef USE_INSTANCING
    axis75=mat3(instanceMatrix)*axis75;
   #endif
   nor75=normalize(mat3(modelMatrix)*axis75);
   dir75=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
  `);
  s.fragmentShader='varying vec3 dir75,nor75;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 sight75=normalize(dir75),surf75=normalize(nor75);
   vec3 env75=reflect(sight75,surf75);
   float f75=pow(1.-clamp(abs(dot(sight75,surf75)),0.,1.),4.);
   float high75=smoothstep(.035,.53,env75.y);
   vec3 tint75=mix(vec3(.091,.153,.169),vec3(.66,.83,1.),high75);
   tint75+=vec3(.28,.26,.21)*pow(max(0.,dot(env75,normalize(vec3(-60.,102.,28.)))),16.);
   float keep75=smoothstep(.42,.84,diffuseColor.a);
   diffuseColor.rgb=mix(tint75,diffuseColor.rgb,keep75);
   diffuseColor.a=mix(.092+.23*f75+.047*high75,diffuseColor.a,keep75);
  `)
 };
 return m
}


// World-space, baked once on build. Use real crown centres and the scene's sun vector.
// Store the transmittance mask in one channel on WebGL 2, not in the static colour maps.
const dapple75=(()=>{
 if(Q_LOW||!POST_CAPABLE){const t=new T.DataTexture(new Uint8Array(4),1,1,T.RedFormat);t.needsUpdate=true;return {start(){},stem(){},crown(){},finish(){},out:t}}
 const N=2048,span=180,S=N/span,gl2=renderer.capabilities.isWebGL2;
 const make=(n,read=false)=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d',{willReadFrequently:read})};
 const ink=make(N,gl2),out=gl2?new T.DataTexture(new Uint8Array(N*N),N,N,T.RedFormat):new T.CanvasTexture(ink.canvas);
 out.premultiplyAlpha=!gl2;out.generateMipmaps=true;out.flipY=false;out.minFilter=T.LinearMipmapLinearFilter;out.magFilter=T.LinearFilter;
 out.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const R=seed56(93173);
 const clumps=Array.from({length:4},()=>{
  const g=make(144,true);g.fillStyle='#fff';
  for(let j=0;j<43;j++){
   const a=j*2.4,d=Math.sqrt(R())*53,x=72+d*Math.sin(a),z=72+d*Math.cos(a);
   g.globalAlpha=.43+.43*R();
   for(let k=0;k<36;k++){
    const b=R()*6.283,r=R()*13;
    g.beginPath();g.ellipse(x+r*Math.sin(b),z+r*Math.cos(b),2.4+R()*2.1,1.1+R()*1.6,b,0,Math.PI*2);g.fill()
   }
  }
  return g.canvas
 });
 let i=0,ax,az;
 return {
  start(){
   ax=-sun.position.x/sun.position.y;az=-sun.position.z/sun.position.y;
   ink.resetTransform();ink.clearRect(0,0,N,N);ink.setTransform(S,0,0,S,N/2,N/2);i=0
  },
  stem(x,z,h,r){
   ink.save();ink.translate(x,z);
   const contact=ink.createRadialGradient(0,0,0,0,0,4.3*r);
   contact.addColorStop(0,'white');contact.addColorStop(.28,'#ffffffac');contact.addColorStop(1,'#ffffff00');
   ink.fillStyle=contact;ink.fillRect(-5*r,-5*r,10*r,10*r);
   ink.strokeStyle='#ffffffc4';ink.lineWidth=r*1.55;ink.beginPath();ink.moveTo(0,0);ink.lineTo(ax*h*.6,az*h*.6);ink.stroke();
   ink.restore()
  },
  crown(x,z,h,w,opacity=.68){
   ink.save();ink.translate(x+ax*h,z+az*h);ink.rotate(x*.53-z*.3);
   ink.globalAlpha=opacity;ink.drawImage(clumps[(i++)%4],-.64*w,-.58*w,1.28*w,1.16*w);ink.restore()
  },
  finish(){
   if(gl2){
    const rgba=ink.getImageData(0,0,N,N).data,a=out.image.data;
    for(let j=0;j<a.length;j++)a[j]=rgba[j*4+3]
   }
   out.needsUpdate=true
  },out
 }
})();
const soilBed75=coat75(new T.MeshLambertMaterial({color:0x604935}),'soil');
const lime75=coat75(new T.MeshLambertMaterial({color:0xe1decc}),'lime');
const root75=new T.CylinderGeometry(.165,.266,.35,13);
function flare75(x,y,z){
 put(root75,lime75,x,y+.36,z,1,1,1);
 for(let i=0;i<6;i++){
  const a=x*.33+z+i*1.047,r=.32+.105*Math.cos(z+a*3.2);
  branch75(i%2?0x7f6f56:0x746148,V(x+.15*Math.sin(a),y+.26,z+.15*Math.cos(a)),V(x+r*Math.sin(a),y+.18,z+r*Math.cos(a)),.055)
 }
}

let tile=mosaic(0xf1f0e9),blue=mosaic(0x87a6d2),porch58=mosaic(0x749bbc),floorMat=rep('floor',3.2,0xe1e0d6,4,4),yardMat=rep('brick',2,0xac786b,14,8);
function flat(col){if(typeof col==='object')return col;if(!cache.has(col)){const mm=new T.MeshLambertMaterial({color:col});mm.userData.flatCol=col;cache.set(col,mm)}return cache.get(col)}
const glass=glaze75(new T.MeshBasicMaterial({color:0xa6dbf7,transparent:true,opacity:.048,depthWrite:false,side:T.DoubleSide}));
const lamp=new T.MeshBasicMaterial({color:0xfffef4}),white=0xf5f7f6,dark=0x405566,light=0xaebfca,teal=0x205b79,trim=0x496f98;
const tmp=new T.Object3D();
let deskProps68=null;
const flatMat=new T.MeshLambertMaterial({color:0xffffff});
function put(geo,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 if((geo===ballGeo||geo===treeGeo||geo===rockGeo)&&hues.includes(m)){
  if(Math.abs(x)<107&&Math.abs(z)<111)put(h>1.7?tall77:sprig50,foliage50,x,y,z,w,h,d,ry,rx,rz);
  geo=crownCore75;m=inner75;
 }
 m=flat(m);const isFlat=m.userData&&m.userData.flatCol!=null;let key=geo.id+':'+(isFlat?'flat':m.id);
 if(!groups.has(key))groups.set(key,{geo,m,list:[]});
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix();const tr=tmp.matrix.clone();if(isFlat)tr.flatCol=m.userData.flatCol;if(deskProps68)tr.desk68=deskProps68;groups.get(key).list.push(tr)
}
function box(m,x,y,z,w,h,d){if(typeof m==="number"&&h>1.34&&Math.max(w,d)>1.09&&Math.min(w,d)<.38&&m>=0xd0d0d0&&((m>>8)&255)>190&&(m&255)>178)m=tile;put(boxGeo,m,x,y,z,w,h,d)}
function rect(m,x0,x1,z0,z1,y,h){box(m,(x0+x1)/2,y+h/2,(z0+z1)/2,Math.abs(x1-x0),h,Math.abs(z1-z0))}
function tube(m,x,y,z,X,Y,Z,r){let a=V(X-x,Y-y,Z-z),len=a.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),a.normalize()),e=new T.Euler().setFromQuaternion(q,'YXZ');put(cylGeo,m,(x+X)/2,(y+Y)/2,(z+Z)/2,r*2,len,r*2,e.y,e.x,e.z)}
function pane(mat,x,y,z,w,h,ang=0){put(planeGeo,mat,x,y,z,w,h,1,ang)}
function material(key,w,h,draw,lit=true){if(!cache.has(key)){let map=tex(w,h,draw);cache.set(key,lit?new T.MeshLambertMaterial({map}):new T.MeshBasicMaterial({map}))}return cache.get(key)}
// Deterministic ageing; this generator never advances the classroom or landscaping RNG.
const leaves56=[],lights56=[],steel56=0x52575a;
function seed56(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function paint56(id,solid=false){
 const k=id%22;
 return resource55('enamel'+k+'/'+solid,()=>{
  const map=tex(384,832,(g,w,h)=>{
   const R=seed56(921111+k*70987);
   const paint=['#888a8b','#83878a','#828887','#777c80','#909191','#808487','#777e85'][k%7];
   g.fillStyle=paint;g.fillRect(0,0,w,h);
   // Satin grey enamel: retain slight roller grain and soft fading, not flaking.
   const fade=g.createLinearGradient(0,0,0,h);
   ['#10161d2b','#ffffff09','#faf4e406','#3b32290c','#211e1b26'].forEach((c,i)=>fade.addColorStop([0,.08,.54,.9,1][i],c));
   g.fillStyle=fade;g.fillRect(0,0,w,h);
   for(let i=0;i<320;i++){
    g.fillStyle=i%2?'#211d1c04':'#ffffff04';g.fillRect(R()*w,R()*h,1+R()*4,R()*165)
   }
   function patina(x,y,r,c){
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,c);a.addColorStop(1,'#554f4700');
    g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)
   }
   for(let i=0;i<18;i++)patina(w*R(),h*R(),33+R()*74,i%2?'#24242308':'#ffffff06');
   if(!solid){
    // Local UV is shared by the four rails, so touch marks follow the lock on both sides.
    patina(346,446,55,'#443b3228');patina(315,427,42,'#faf3e813');
    patina(328,390,70,'#3c342d10');
    if(k%3!==0){
     for(let i=0;i<4;i++){
      g.strokeStyle=['#23252659','#26292b40','#e4e8e645','#d2d5d325'][i];
      g.lineWidth=1.2;g.strokeRect(32+i,485+i,w-64-i*2,265-i*2)
     }
    }
    // A few faint shoe rubs on some panels, always above the kick strip.
    if(k%3!==1){
     const x=75+R()*172,y=688+R()*56;
     for(let j=0;j<3;j++){
      const u=x+R()*15,v=y+R()*7;
      g.strokeStyle='#342f291a';g.lineWidth=.6+R();g.beginPath();
      g.moveTo(u,v);g.lineTo(u+8+R()*14,v-2-R()*3);g.stroke()
     }
    }
   }
   const img=g.getImageData(0,0,w,h),p=img.data;
   for(let i=0;i<p.length;i+=4){const n=(R()-.5)*7;p[i]+=n;p[i+1]+=n;p[i+2]+=n}g.putImageData(img,0,0)
  });
  const m=new T.MeshLambertMaterial({map});
  if(!solid){
   m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 doorLocal=(instanceMatrix*vec4(position,1.)).xyz;
    vMapUv=vec2(doorLocal.x,(doorLocal.y-.009)/2.18);`)};
   m.customProgramCacheKey=()=>'door56'
  }
  return m
 })
}
function pane56(i){
 const k=i%16;
 return resource55('clear-glass'+k,()=>{
  const map=tex(384,512,(g,w,h)=>{
   const R=seed56(31111+5199*k);
   const a=g.createLinearGradient(0,0,60,h);
   a.addColorStop(0,'#21344397');a.addColorStop(.6,'#41546261');a.addColorStop(1,'#96a39846');
   g.fillStyle=a;g.fillRect(0,0,w,h);
   const x=R()*w*.52;
   const reflection=g.createLinearGradient(x,0,x+w*.64,h*.16);
   reflection.addColorStop(0,'#ecf6ff00');reflection.addColorStop(.33,'#ecf6ff05');
   reflection.addColorStop(.36,'#ecf6ff17');reflection.addColorStop(1,'#ecf6ff00');
   g.fillStyle=reflection;g.fillRect(0,0,w,h);
   for(let j=0;j<12;j++){g.strokeStyle='#191d2118';g.lineWidth=1;g.strokeRect(j,j,w-j*2,h-j*2)}
  });
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 })
}
// Two independently hinged glazed lights. Positive n is towards the corridor.
function lightsOver56(X,Y,Z,ang,W=1.10,D=.156,H=.77,closed=false){
 const id=lights56.length,R=seed56(id*17231+5501),S=Math.sin(ang),C=Math.cos(ang),lo=2.25;
 const angles=[];
 const part=(m,u,h,n,w,v,d,a=0)=>put(boxGeo,m,X+C*u+S*n,Y+h,Z-S*u+C*n,w,v,d,ang+a);
 part(steel56,0,2.222,-D/2,W+.066,.086,D+.078);
 part(steel56,0,lo+H-.032,-D/2,W+.066,.066,D+.078);
 for(let s of [-1,1]){
  part(steel56,s*(W/2-.016),lo+H*.5,-D/2,.062,H,D+.078);
  const span=W/2-.055,a=closed||R()<.34?0:-s*(.11+R()*1.14),hinge=s*(W/2-.05);
  angles.push(a);
  const at=u=>[hinge-s*u*Math.cos(a),-D+.02+s*u*Math.sin(a)];
  const p=(m,u,h,w,v,d)=>{const [x,n]=at(u);part(m,x,lo+h,n,w,v,d,a)};
  const metal=id%4===0?0x575959:0x444849;
  for(let j of [.018,span-.018])p(metal,j,H/2,.036,H-.09,.046);
  for(let h of [.042,H-.082])p(metal,span/2,h,span,.038,.046);
  if(H>.52)p(metal,span/2,H*.52,span,.025,.034);
  p(0xb4ada0,span-.042,H*.24,.023,.083,.062);
  const [u,n]=at(span/2);
  pane(pane56((id*7+5*s+48)%16),X+C*u+S*n,Y+lo+H/2-.018,Z-S*u+C*n,span-.059,H-.145,ang+a)
 }
 lights56.push({X,Y,Z,W,H,angles})
}
// One pivot with four solid rails surrounding an actual opening. No opaque box behind the glass.
function door56(kind){
 const id=leaves56.length,R=seed56(8293+id*14563),style=id%22;
 const paint=paint56(style),frost=kind==='store'||kind==='fixedLab',hall=kind==='sideLecture',glassKey=(id*7+Math.floor(id/4))%16;
 const W=hall?.44:[.38,.46,.404,.49][id%4],H=hall?.735:[.71,.8,.67,.75,.83][id%5];
 const L=.5-W/2,B=1.565-H*.5,split=hall||id%3!==0;
 const trim= [0x454849,0x4b5054,0x47494c,0x51504e][id%4],nickel=hall||id%4?0xb3b1a9:0xb29a71;
 const leaf=storeBatch(()=>{
  // Continuous paint grain, in door-local coordinates on every stile.
  for(let s of [-1,1]){
   box(paint,.5+s*(.5-L*.5),1.099,0,L,2.18,.054);
   box(trim,.5+s*(W/2+.013),1.565,0,.037,H+.06,.072);
   box(trim,.5,1.565+s*(H/2+.013),0,W+.04,.035,.072);
   box(0x929592,.5+s*(W/2-.004),1.565,0,.009,H,.057);
   box(0x989a98,.5,1.565+s*(H/2-.004),0,W,.011,.057);
   box(0x424649,.5+s*.493,1.099,0,.017,2.18,.057)
  }
  box(paint,.5,(B+.009)/2,0,W,B-.009,.054);
  box(paint,.5,(2.189+B+H)/2,0,W,2.189-B-H,.054);
  if(split)box(trim,.5,1.565,0,.026,H,.054);
  if(frost)box(0x9da6a4,.5,1.565,0,W-.012,H-.012,.012);
  for(let j=0;j<(split?2:1);j++){
   const w=split?W/2:W;
   pane(pane56((glassKey+j*5)%16),.5+(split?j-.5:0)*w,1.565,.008,w-.012,H-.01)
  }
  const lock=1.023+.021*(R()-.5);
  for(let s of [-1,1]){
   const back=R()>.5?0x626664:0x767576;
   box(0x373935,.909,lock-.03,.032*s,.092,.237,.012);
   box(nickel,.909,lock-.03,.039*s,.072,.215,.009);
   box(0x403c34,.909,lock-.068,.044*s,.015,.032,.008);
   for(let t of [-1,1])box(back,.909,lock-.03+t*.093,.045*s,.011,.011,.006);
   box(back,.909,lock+.025,.071*s,.046,.049,.062);
   if(!hall&&id%6===0){
    put(ballGeo,nickel,.909,lock+.025,.105*s,.085,.083,.08)
   }else{
    put(boxGeo,nickel,.844,lock+.021,.106*s,.173,.031,.033,0,0,.008+R()*.026);
    box(0x606260,.770,lock+.018,.098*s,.026,.033,.035)
   }
   if(id%3===1||hall){
    const h=hall?.165:.113;
    box(back,.5,h/2+.033,s*.032,.941,h,.008);
    for(let j=0;j<5;j++)for(let t of [-1,1])box(0x363738,.062+j*.219,h/2+.033+t*(h/2-.015),s*.037,.009,.009,.004)
   }
   if(id%5===3){
    box(back,.5,.424,s*.029,.52,.27,.009);
    for(let j=0;j<7;j++)box(0x414345,.5,.32+j*.034,s*.039,.46,.016,.016)
   }
  }
  for(let h of [.235,1.053,1.978]){
   box(0x464644,.018,h,0,.044,.14,.069);
   for(let v of [-1,1])box(nickel,.003,h+v*.038,0,.023,.055,.073)
  }
 });
 leaf.userData.door56={id,kind,style,glassKey,W,H,split};leaves56.push(leaf);
 return leaf
}
// The shortened chemical lab and its display share a single back edge.
function display56(F,hit){
 const ceiling=-.228,wall=F.labDepth,margin=wall/12,w=wall-2*margin,vertical=.48,h=ceiling-F.y-2*vertical;
 const z=BN+wall/2,y=(ceiling+F.y)*.5,X=I;
 F.screen={x:X,y,z,w,h,margin,ceiling,wall,vertical};
 const panel=(m,u,v,t,W,H,D)=>box(m,X+t,y+v,z-u,D,H,W);
 panel(0x1b1c20,0,0,.074,w-.044,h-.038,.13);
 panel(0x30353a,0,0,.151,w,h,.048);
 panel(0x0d1013,0,0,.178,w-.024,h-.024,.012);
 for(let s of [-1,1]){
  panel(0x6c7276,0,s*(h/2-.009),.173,w,.008,.009);
  panel(0x555a60,s*(w/2-.009),0,.175,.008,h,.009);
  for(let j=0;j<12;j++){
   const u=(j/11-.5)*(w-.066);
   put(cylGeo,0x72767a,X+.186,y+s*(h/2-.022),z-u,.012,.008,.012,0,0,PI/2)
  }
  for(let j=0;j<18;j++)panel(0x0f1418,s*(w/2-.018),(j-8.5)*.053,.093,.012,.021,.067)
 }
 const face=resource55('screenOff63',()=>new T.MeshBasicMaterial({color:0x000000,toneMapped:false}));
 pane(face,X+.185,y,z,w-.086,h-.087,PI/2);
 const shade=resource55('ledContact',()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(1024,256,(g,W,H)=>{
  g.shadowBlur=12;g.shadowColor='#080c16df';g.fillStyle='#080c16';g.fillRect(22,22,W-44,H-44)
 })}));
 pane(shade,X+.003,y-.035,z,w+.37,h+.35,PI/2);
 hit(X,X+.187,z-w/2,z+w/2)
}
function emblem55(g,color){
 g.fillStyle=color;g.beginPath();g.moveTo(-148,25);g.bezierCurveTo(-98,-84,61,-115,68,-67);
 g.quadraticCurveTo(74,-46,44,-13);g.lineTo(148,-53);g.lineTo(125,-26);
 g.lineTo(-91,76);g.lineTo(-33,-24);g.lineTo(2,-39);g.lineTo(-23,11);
 g.bezierCurveTo(85,-116,-68,-47,-131,27);g.closePath();g.fill()
}
function way89(text){
 const m=material('way89'+text,512,160,(g,w,h)=>{
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';g.font='bold 87px "Microsoft YaHei",sans-serif';
  g.shadowColor='#122a3ecc';g.shadowBlur=8;g.shadowOffsetY=3;
  g.strokeStyle='#27333d52';g.lineWidth=3;g.strokeText(text,w/2,h/2,w*.89);g.fillText(text,w/2,h/2,w*.89)
 },false);m.transparent=true;m.depthWrite=false;return m
}
function sign(text,bg='#154d70',fg='#ffffff'){
return material(text+bg,384,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font='600 61px "Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+2,w*.88)},false)}
function loadForms(){
 const bin=Uint8Array.from(atob('@@forms.glb@@'),c=>c.charCodeAt(0)),jl=new DataView(bin.buffer).getUint32(12,true),g=JSON.parse(new TextDecoder().decode(bin.slice(20,20+jl)));
 function read(n){let a=g.accessors[n],b=g.bufferViews[a.bufferView],C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array})[a.componentType];return new C(bin.buffer,28+jl+(a.byteOffset||0)+(b.byteOffset||0),a.count*(a.type=='VEC3'?3:1))}
 for(let el of g.nodes){if(!el.name.startsWith("spandrel"))continue;let p=g.meshes[el.mesh].primitives[0],geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(read(p.attributes.POSITION).slice(),3));geo.setAttribute('normal',new T.BufferAttribute(read(p.attributes.NORMAL).slice(),3));geo.setIndex(new T.BufferAttribute(read(p.indices).slice(),1));geo.applyMatrix4(new T.Matrix4().compose(V(...(el.translation||[0,0,0])),new T.Quaternion(...(el.rotation||[0,0,0,1])),V(...(el.scale||[1,1,1]))));corners=geo}
}
loadForms();
// Partition large static batches once. Frustum tests then work separately for
// each camera (including shadows and mirrors). Never reorder blended surfaces.
function flush(){
 function emit(geo,m,list,triangles){
  if(!m.transparent&&list.length>=16&&triangles*list.length>36000){
   const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
   for(const tr of list)for(let i=0;i<3;i++){
    const v=tr.elements[i+12];if(v<lo[i])lo[i]=v;if(v>hi[i])hi[i]=v
   }
   const ext=hi.map((h,i)=>h-lo[i]),width=Math.max(...ext);
   if(width>6){
    const axis=12+ext.indexOf(width),cut=list.length>>1;
    list.sort((a,b)=>a.elements[axis]-b.elements[axis]);
    emit(geo,m,list.slice(0,cut),triangles);
    emit(geo,m,list.slice(cut),triangles);
    return
   }
  }
  const mesh=new T.InstancedMesh(geo,m,list.length);
  list.forEach((v,i)=>{mesh.setMatrixAt(i,v);if(v.flatCol!=null&&mesh.setColorAt)mesh.setColorAt(i,new T.Color(v.flatCol))});
  mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial&&geo!==planeGeo&&geo!==sprig50&&geo!==tall77;
  mesh.receiveShadow=!m.isMeshBasicMaterial;
  mesh.matrixAutoUpdate=false;
  mesh.computeBoundingSphere();
  world.add(mesh)
 }
 for(const {geo,m,list} of groups.values())emit(geo,m.userData&&m.userData.flatCol!=null?flatMat:m,list,(geo.index||geo.attributes.position).count/3);
 groups.clear()
}
const ao=new T.MeshBasicMaterial({map:tex(16,128,(g,w,h)=>{let q=g.createLinearGradient(0,h,0,0);q.addColorStop(0,'#07142200');q.addColorStop(.8,'#0714221f');q.addColorStop(1,'#07142268');g.fillStyle=q;g.fillRect(0,0,w,h)}),transparent:true,depthWrite:false});
function soft(x,y,z,w,rot,spread=.55){put(planeGeo,ao,x+Math.sin(rot)*spread*.5,y+.009,z+Math.cos(rot)*spread*.5,w,spread,1,rot,-PI/2)}
// Vitreous mosaic, controlled scale on returns, jambs, corner infills and pilasters.
function mosaic(base){
 const m=new T.MeshPhongMaterial({color:base,specular:0x30343b,shininess:31});
 m.customProgramCacheKey=()=>phone98?'mobileMosaic100':'mosaic69';
 if(phone98)m.defines={...m.defines,MOBILE_TILE:1};
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 world50;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    world50=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`);
  s.uniforms.storey75={value:width75};
  s.fragmentShader=`uniform vec4 storey75; varying vec3 world50;
   // Integral of the periodic grout mask, including partial tiles across pixel edges.
   vec2 integrated69(vec2 x){
    vec2 u=x+.033;
    return floor(u)*.066+min(fract(u),vec2(.066));
   }
   float cell50(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float cloudy50(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
    return mix(mix(cell50(i),cell50(i+vec2(1.,0.)),f.x),mix(cell50(i+vec2(0.,1.)),cell50(i+1.),f.x),f.y);}
  `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 orient=abs(inverseTransformDirection(normal,viewMatrix));
    vec2 wall=orient.y>.71?world50.xz:orient.x>.7?world50.zy:world50.xy;
    vec2 grid=wall/.096,fl=floor(grid);
    vec2 d=abs(fract(grid+.5)-.5);
    vec2 footprint=max(fwidth(grid),vec2(.0005)),aa=footprint*.5;
    #ifdef MOBILE_TILE
    // Widen only the subpixel grout footprint. Keep close tiles crisp.
    footprint*=1.+.52*smoothstep(vec2(.045),vec2(.26),footprint);
    aa=footprint*.5;
    #endif
    vec2 cover69=(integrated69(grid+aa)-integrated69(grid-aa))/footprint;
    vec2 seam=mix(clamp(cover69,0.,1.),vec2(.066),smoothstep(vec2(.34),vec2(.93),footprint));
    #ifdef MOBILE_TILE
    seam=mix(seam,vec2(.066),smoothstep(vec2(.16),vec2(.59),footprint));
    #endif
    float edge=seam.x+seam.y-seam.x*seam.y;
    float span69=max(footprint.x,footprint.y);
    float grit=mix(cell50(floor(wall*560.)),.5,smoothstep(.24,.99,span69*53.76));
    float var=mix(cell50(fl),.5,smoothstep(.23,.95,span69));
    float rain=cloudy50(wall*vec2(5.3,.37))*.39+cloudy50(wall*.63)*.49+cloudy50(wall*vec2(35.,1.))*.12;
    float height50=mod(world50.y+.03,storey75.w);
    float dry=(1.-smoothstep(.035,.42,height50))*(1.-step(.71,orient.y));
    float drip=(1.-smoothstep(.01,.65,abs(height50-1.04)))*step(height50,1.05);
    float streak=cloudy50(wall*vec2(25.,1.2))*.46+cloudy50(wall*vec2(7.,.37))*.54;
    #ifdef MOBILE_TILE
    float fade100=smoothstep(.13,.61,span69);
    streak=mix(streak,.5,fade100);
    rain=mix(rain,.5,.42*fade100);
    #endif
    diffuseColor.rgb*=1.-(.065+.17*streak*streak)*drip;
    diffuseColor.rgb*= (.86+.188*var+.076*(grit-.5))*(.83+.288*rain-.10*dry)*(1.-.52*edge);
    diffuseColor.rgb+=vec3(.031,.011,-.016)*(var-.5);
    float wash75=smoothstep(.46,.92,streak)*(.067+.11*dry+.11*drip);
    diffuseColor.rgb*=vec3(1.)-vec3(.81,.98,1.05)*wash75;
    float soft75=1.-smoothstep(.13,.81,span69);
    vec2 tilt75=(vec2(cell50(fl+31.),cell50(fl-42.))-.5)*soft75;
    normal=normalize(normal+mat3(viewMatrix)*(orient.x>.7?vec3(0.,tilt75.yx):orient.y>.7?vec3(tilt75.x,0.,tilt75.y):vec3(tilt75,0.))*.029);
    vec2 rim=sign(fract(grid)-.5)*(1.-smoothstep(vec2(.032),vec2(.078),d))*(1.-seam)*(1.-smoothstep(vec2(.009),vec2(.058),aa));
    vec3 tangent=orient.y>.71?vec3(rim.x,0.,rim.y):orient.x>.7?vec3(0.,rim.y,rim.x):vec3(rim,0.);
    normal=normalize(normal+mat3(viewMatrix)*tangent*.28);
  `);
 };
 return m
}
const dado50=mosaic(0xc9d8db);
// Order coplanar finishes in depth-buffer units, independent of material batching.
// Do not change wall geometry, door clearances or the shadow pass.
for(const [m,units] of [[floorMat,5],[tile,2],[blue,-2],[porch58,-2],[dado50,-2],
 [flat(trim),-5],[flat(0xdad9d2),4],[flat(0xaebfca),3]]){
 m.polygonOffset=true;m.polygonOffsetFactor=0;m.polygonOffsetUnits=units;
}
const slate50=new T.MeshPhongMaterial({color:0x949fa0,specular:0x888b8d,shininess:55});
const smoked50=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,
 vertexShader:`varying vec3 w,n;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix*instanceMatrix)*normal);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 w,n;
 void main(){
  vec3 v=normalize(w-cameraPosition),r=reflect(v,n);
  float b=smoothstep(.12,.55,r.y+.015*sin(w.x*4.+w.y));
  vec3 col=mix(vec3(.042,.074,.113),vec3(.57,.707,.868),b);
  vec2 m=vec2(r.x+r.z,r.y)*11.;
  float mullion=smoothstep(.928,.952,fract(m.x))*step(.45,fract(m.y));
  ${phone98?'mullion=mix(mullion,.042,smoothstep(.04,.4,max(fwidth(m.x),fwidth(m.y))));':''}
  float glassFade=fract(sin(dot(floor(vec2(w.x+w.z,w.y)*vec2(.84,.263)),vec2(81.47,12.775)))*1875.);
  col+=.045*mullion+vec3(.014,.025,.035)*glassFade;
  col+=vec3(1.,.77,.47)*pow(max(0.,dot(r,normalize(vec3(-60.,102.,28.)))),34.);
  col+=vec3(.58,.315,.115)*smoothstep(.35,.86,-r.x)*smoothstep(-.11,.37,r.y);
  float streak51=pow(max(0.,dot(r,normalize(vec3(-.92,.32,.22)))),32.);
  col+=vec3(1.62,1.12,.61)*streak51;
  // Soft sky band and a faint reflection of the opposite parapet.
  vec2 g=vec2(atan(r.x,r.z)*10.6,r.y*9.+w.y*.21);
  float aperture=smoothstep(.07,.11,min(fract(g.x),fract(g.y)))*(1.-smoothstep(.65,.72,fract(g.y)));
  col+=vec3(.05,.074,.105)*(1.-aperture)*(1.-smoothstep(2.,6.,g.y));
  gl_FragColor=vec4(col,.255+.38*pow(1.-abs(dot(v,n)),3.)+.14*b);
  #include <colorspace_fragment>
 }`});
function facade50(r){
 const {a,b,c,back:z,dir,y,width:w}=r,d=-dir,rot=d>0?0:PI,hi=H-.47;
 function at(m,x,t,off,W,h,D){box(m,x,y+t,z+d*off,W,h,D)}
 function pipe(x,t,l,X,T,L,r=.014,m=slate50){tube(m,x,y+t,z+d*l,X,y+T,z+d*L,r)}
 const shell=0xd2d0c3,frame=0xb5c0c0;
 const bays=r.isA?2:3;
 for(let i=0;i<bays;i++){
  const left=a+w*i/bays,right=left+w/bays,X=(left+right)/2,W=right-left-.34;
  at(tile,left+.04,hi*.5,.038,.315,hi,.164);
  at(tile,right-.04,hi*.5,.038,.315,hi,.164);
  at(tile,X,hi+.23,.04,W+.07,.49,.14);
  if(i)at(tile,left,hi+.23,.036,.34,.49,.164);
  at(blue,X,.59,.066,W,.768,.086);
  at(slate50,X,1.025,.12,W+.08,.059,.2);
  for(let t of [1.096,1.197,1.298])pipe(left+.15,t,.165,right-.15,t,.165,.017);
  for(let k of [-1,0,1]){
   let xx=X+k*(W/2-.11);pipe(xx,1,.165,xx,1.31,.165,.019);
  }
  for(let k of [-1,1]){
   at(frame,X+k*(W/2-.06),(hi+1)/2,.046,.052,hi-1,.096);
   const q=X+k*(W/2);
   if(i===0&&k<0||i===bays-1&&k>0){
    put(corners,tile,q,y+hi,z+d*.071,.605,.605,.196,0,0,(k<0?3:2)*PI/2);
    put(corners,tile,q,y+.20,z+d*.069,.60,.60,.195,0,0,(k<0?0:1)*PI/2);
   }
  }
  pane(smoked50,X,y+(hi+1)/2,z+d*.014,W,hi-1,rot);
 }
 at(tile,c,.103,.06,w,.204,.142);
 at(tile,c,hi+.23,.012,w,.49,.148);
 for(let x of [a+.31,b-.31]){
  pipe(x,-.18,.198,x,H-.18,.198,.056,0xdad9ca);
  if(y===0)pipe(x,-.18,.198,x,-.295,.009,.056,0xdad9ca);
  for(const t of [.3,H-.53]){pipe(x,t-.018,.198,x,t+.018,.198,.065);at(slate50,x,t,.161,.038,.066,.154)}
 }
 for(const s of [-1,1]){
  let x=c+s*(w/2-1.59),t=.588;
  at(shell,x,t,.35,1.05,.694,.464);
  at(0xb1ada2,x,t-.309,.36,1.062,.046,.482);
  pane(fan50,x,y+t,z+d*.587,1.018,.666,rot);
  for(const k of [-1,1]){
   let u=x+k*.35;
   at(0x494c4b,u,.208,.34,.05,.056,.56);
   pipe(u,.211,.53,u,-.024,.136,.024,0x414849);
   at(0x525658,u,.104,.129,.052,.327,.055)
  }
  for(let i=0;i<9;i++)at(0x73777a,x+s*.528,t+.182-i*.047,.336,.009,.017,.296);
  for(let i=0;i<7;i++){
   const path=f=>[x+s*(.51+.77*f),.527-.16*Math.sin(f*PI)+.18*f,.332-.161*f];
   pipe(...path(i/7),...path((i+1)/7),.019,0x363e43)
  }
 }
}
const fan50=material('condenser50',512,336,(g,w,h)=>{
 g.fillStyle='#d9d7c9';g.fillRect(0,0,w,h);g.translate(165,170);
 g.fillStyle='#2a2e31';g.beginPath();g.arc(0,0,143,0,PI*2);g.fill();
 for(let j=0;j<3;j++){g.rotate(PI*2/3);g.fillStyle='#636666';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-138,-105,78,-182,79,-94);g.lineTo(0,0);g.fill()}
 g.lineWidth=3;g.strokeStyle='#afafa6';for(let r=11;r<145;r+=6){g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
 for(let i=0;i<12;i++){g.rotate(PI/6);g.fillStyle='#888a81';g.fillRect(-2,0,4,142)}
 g.fillStyle='#9ca1a2';g.fillRect(171,-157,2,310);g.fillRect(187,61,116,68);g.fillStyle='#4d727f';g.fillRect(210,-132,94,25);noise(g,w,h,23)
});
function crown50(){
 const Y=5*H,Z=BS-2.95;
 box(tile,0,Y+.47,BS-.09,2*I,.96,.31);
 box(blue,0,Y+.19,BS+.081,2*I,.155,.035);
 box(white,0,Y+.959,BS-.09,2*I,.09,.44);
 for(let s of [-1,1]){
  box(tile,s*I,4*H+.55,(BS+AZ)/2,.224,1.1,AZ-BS);
  box(blue,s*(I-.123),4*H+.72,(BS+AZ)/2,.035,.14,AZ-BS)
 }
 const tin=new T.MeshPhongMaterial({color:0xbbbdb7,shininess:22,specular:0x55534e});
 put(cylGeo,tile,0,Y+.79,Z,5.56,1.69,5.56);
 for(let j=0;j<3;j++)put(cylGeo,slate50,0,Y+1.32+j*.125,Z,5.61,.065,5.61);
 put(new T.SphereGeometry(1,64,26,0,PI*2,0,PI*.5),tin,0,Y+1.62,Z,2.66,2.52,2.66);
 for(let j=0;j<26;j++){
  const a=PI*2*j/26,point=t=>[2.667*Math.cos(a)*Math.sin(t),Y+1.62+2.534*Math.cos(t),Z+2.667*Math.sin(a)*Math.sin(t)];
  for(let k=0;k<14;k++)tube(slate50,...point(k*PI/28),...point((k+1)*PI/28),.019)
 }
 for(let j=-15;j<=15;j++)put(boxGeo,0xd2cfc2,0,Y+1.62+2.61*Math.cos(j*.098),Z+2.76*Math.sin(j*.098),1.02,.138,.285,0,j*.098);
 // Set-out of the projecting central landing of the south gallery.
 for(let i=1;i<6;i++){
   const h=H*i;
   for(let side of [-1,1]){
    put(boxGeo,tile,side*1.93,h+.52,AF+.396,.98,1.04,.144,side*.84);
    put(boxGeo,tile,side*1.93,h+H-.238,AF+.396,.98,.469,.144,side*.84);
    tube(slate50,side*2.265,h+1.159,AF+.04,side*1.6,h+1.159,AF+.76,.029)
   }
   box(tile,0,h+.52,AF+.76,3.28,1.04,.17);
   box(tile,0,h+H-.238,AF+.76,3.28,.469,.17);
   box(tile,0,h+.067,AF+.376,3.44,.13,.77);
   tube(slate50,-1.6,h+1.159,AF+.76,1.6,h+1.159,AF+.76,.029);
   for(let t of [-1,1])tube(slate50,t,h+1.04,AF+.76,t,h+1.159,AF+.76,.023)
 }
 box(tile,0,6*H+.056,AF+.396,4.47,.14,.87);
 for(let s of [-1,1]){
  for(const q of [.42,.819]){const u=s*q*AB;
   tube(slate50,u,0,AF+.208,u,H*6,AF+.208,.048);
   for(let i=0;i<6;i++)box(slate50,u,H*(i+.4),AF+.185,.11,.05,.143)
  }
 }
}
// Crown surface is made of irregular, branching shoots, shared across all hedges and trees.
const leafAtlas75=tex(512,512,(g,w,h)=>{
 const R=seed56(73211);
 function shoot(x,y,a,l,n){
  const ex=x+l*Math.cos(a),ey=y+l*Math.sin(a);
  g.strokeStyle='#93886a';g.lineWidth=n>0?4:1.6;
  g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
  for(let i=1;i<=6;i++){
   const u=i/6,sg=i%2?1:-1,X=x+(ex-x)*u,Y=y+(ey-y)*u,theta=a+sg*(1.1-.72*u+R()*.25);
   if(n){shoot(X,Y,theta,l*(.5-u*.26),0);continue}
   const L=37+R()*33,B=L*(.28+.19*R()),v=.52+.47*R();
   g.save();g.translate(X,Y);g.rotate(theta);
   const grad=g.createLinearGradient(0,-B*.6,0,B*.6);
   const tone=f=>'rgb('+[227,252,193].map(c=>Math.round(c*v*f)).join(',')+')';
   grad.addColorStop(0,tone(.88));grad.addColorStop(.48,tone(1.12));grad.addColorStop(.53,tone(.74));grad.addColorStop(1,tone(1.03));
   g.fillStyle=grad;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(L*.18,-B*.65,L*.64,-B*.7,L,.08*B);g.bezierCurveTo(L*.59,B*.66,L*.13,B*.58,0,0);g.fill();g.restore()
  }
 }
 for(let i=0;i<5;i++)shoot(255,428,-2.41+i*.42,177+(2-Math.abs(i-2))*47+26*R(),1);
});
leafAtlas75.anisotropy=2;
function canopy50(tall=false){
 const v=[],norm=[],rgb=[],uv=[],idx=[],g=new T.BufferGeometry(),R=seed56(6237);
 const lobes=Array.from({length:tall?23:16},(_,i)=>{
  const a=i*2.39996,h=.94-i*(tall?.085:.125),w=Math.sqrt(1-h*h);
  return V(w*Math.cos(a),h,w*Math.sin(a)).multiplyScalar(.325+R()*.097)
 });
 const lobesN=tall?(Q_LOW?96:Q_MED?192:384):(Q_LOW?56:Q_MED?112:224);
 for(let j=0;j<lobesN;j++){
  const q=lobes[j%lobes.length],tip=V(R()-.5,R()-.5,R()-.5).normalize().multiplyScalar(.06+.133*R()).add(q);
  const n=tip.clone().normalize(),k=V(R()-.5,R()-.5,R()-.5).normalize(),b=n.clone().lerp(k,.45).normalize();
  const tangent=k.clone().cross(b).normalize(),light=(.56+.72*R())*(1.01+.39*n.y);
  const s=tall?.066+R()*.047:.084+R()*.052,start=v.length/3;
  const N=n.clone().addScaledVector(k,.26).normalize();
  for(let [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
   const p=tip.clone().addScaledVector(tangent,(2*x-1)*s).addScaledVector(b,(2*y-1)*s*1.14);
   let c=light*(y?1.18:.62);
   v.push(p.x,p.y,p.z);norm.push(N.x,N.y,N.z);rgb.push(c*(.86+R()*.23),c,c*.82);uv.push(x,y)
  }
  idx.push(start,start+1,start+2,start,start+2,start+3)
 }
 for(const [name,buf,size] of [['position',v,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(buf,size));
 g.setIndex(idx);return g
}
const sprig50=canopy50(),tall77=canopy50(true);
function leaves75(color){
 const m=new T.MeshLambertMaterial({color,map:leafAtlas75,side:T.DoubleSide,vertexColors:true,alphaTest:.38});
 m.customProgramCacheKey=()=>'branch75';
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
  vec3 o75=instanceMatrix[3].xyz;float id75=fract(dot(o75,vec3(.3751,.1751,.672)));
  vColor.rgb*=mix(vec3(.77,.84,1.03),vec3(1.11,1.01,.9),id75);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;')
 };
 return m
}
const foliage50=leaves75(0xa2b18a);
const crownCore75=(()=>{
 let g=new T.IcosahedronGeometry(.5,1),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.65+.108*Math.sin(10*x+9*z)*Math.cos(8*y-3*x)+.074*Math.sin(17*y-6*z);
  p.setXYZ(i,x*f,y*f,z*f)
 }
 g.computeVertexNormals();return g
})();
const inner75=new T.MeshLambertMaterial({color:0x515b42});
inner75.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 inside75;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n inside75=position;');
 s.uniforms.matter75={value:matter75};
 s.fragmentShader='uniform sampler2D matter75; varying vec3 inside75;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 
 vec4 fleck75=texture2D(matter75,inside75.xy*1.61+inside75.z*vec2(.803,1.22));
 float d75=fleck75.g*.64+fleck75.b*.36;
 diffuseColor.rgb*=(.96+.79*inside75.y)*(.27+1.49*d75+.32*fleck75.r);
 diffuseColor.rgb+=vec3(.063,.084,.024)*smoothstep(.52,.8,d75);
 if(d75<.22)discard;`)
};
const fork75=new T.CylinderGeometry(.18,.52,1,12);
const trunks77=[false,true].map(base=>{
 const g=new T.CylinderGeometry(base?.52:.29,base?.55:.5,1,32,12),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z),y=p.getY(i)+.5;
  const d=1+.027*Math.cos(9*a+y*(base?.35:1.5))+.016*Math.sin(13*a-y)+.09*(1-y)**6*(1+Math.sin(5*a));
  p.setXYZ(i,x*d,y-.5,z*d)
 }
 g.computeVertexNormals();return g
});
function trunk77(m,p,q,d,base=false){
 const axis=q.clone().sub(p),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()),'YXZ');
 const c=p.clone().lerp(q,.5);put(trunks77[+base],m,c.x,c.y,c.z,d,axis.length(),d,e.y,e.x,e.z)
}


function branch75(m,p,q,r){
 const axis=q.clone().sub(p),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()),'YXZ');
 const c=p.clone().lerp(q,.5);put(fork75,m,c.x,c.y,c.z,2*r,axis.length()*1.02,2*r,e.y,e.x,e.z)
}


function crag50(){
 const g=new T.IcosahedronGeometry(.5,4),p=g.attributes.position,c=[];
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),e=Math.sin(14*x+y*2)*Math.sin(13*z+4*y)*.17+Math.cos(34*x+13*z+8*y)*.055;
  p.setXYZ(j,x*(1+e),y*(1+e*.45),z*(1+e));const l=.55+e+(.5+.5*Math.sin(x*1087+y*451+z*871))*.39;c.push(l,l,l)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
const cliff50=crag50(),mineral50=new T.MeshLambertMaterial({color:0x887c66,vertexColors:true});


function windowTex(style){
return material('window'+style,640,320,(g,w,h)=>{
 let a=g.createLinearGradient(0,0,0,320);a.addColorStop(0,style===0?'#95b9cb':'#90a59f');a.addColorStop(.35,'#3d6877');a.addColorStop(1,'#233e4a');g.fillStyle=a;g.fillRect(0,0,w,h);
 for(let i=0;i<8;i++){g.fillStyle='rgba(224,239,218,'+(.025+rand()*.16)+')';g.fillRect(i*80,0,80,320)}
 for(let i=0;i<4;i++){g.fillStyle='#c6e0de27';g.beginPath();let x=i*200;g.moveTo(x,0);g.lineTo(x+65,0);g.lineTo(x-63,320);g.lineTo(x-115,320);g.fill()}
 for(let i=0;i<2;i++){let c=i?'#ebf0ec':'#263c42';g.fillStyle=c;let t=i?8:12;for(let j=0;j<=6;j++)g.fillRect(j*w/6-t/2,0,t,h);for(let v of [0,72,316])g.fillRect(0,v,w,t)}
 noise(g,w,h,7)})}
const doorMat=material('door',256,512,(g,w,h)=>{g.fillStyle='#627f8d';g.fillRect(0,0,w,h);g.fillStyle='#d1ddd9';g.fillRect(6,5,244,503);g.fillStyle='#638992';g.fillRect(32,42,192,139);g.fillStyle='#365059';g.fillRect(39,49,178,124);g.fillStyle='#638392';g.fillRect(39,49,178,38);g.strokeStyle='#a1b6b4';g.lineWidth=3;g.strokeRect(27,216,202,252);g.fillStyle='#a6bab9';g.fillRect(5,481,246,22);noise(g,w,h,8)});
const ac=material('ac',192,120,(g,w,h)=>{g.fillStyle='#d9ddd9';g.fillRect(0,0,w,h);g.fillStyle='#59727e';g.beginPath();g.arc(62,62,49,0,PI*2);g.fill();g.lineWidth=2;g.strokeStyle='#becbc9';for(let r=5;r<50;r+=4){g.beginPath();g.arc(62,62,r,0,PI*2);g.stroke()}g.fillStyle='#5485a7';g.fillRect(122,12,53,9)});
// Shared metre-based plan. Left and right are as viewed on the hand sketch.
let H,W,L,I,O,J,U,D,BD,BN,BS,AS,AN,AZ,AE,AF,AL,AB,BT,AT,S,R,N,run,reach,YG,layout,steps,rooms,panels,plans,story,BB,deckWidth,sideEntry,windows3d;
let openings=[],foundations=[],flight=null,ground=false;
// Sensor doors: one instanced mesh for every sliding leaf in the school.
let tracks=[],trackMesh,swings=[];
function greySlider(d){
 const w=d.width-.009,h=d.height-.016;
 const mesh=storeBatch(()=>{
  box(0x74767a,0,h/2,0,w,h,.043);
  for(let s of [-1,1]){
   box(paint56(Math.abs(Math.round(d.x*83+d.z*31+d.y*7))%6,true),0,h/2,s*.022,w-.039,h-.042,.006);
   box(0x787a7b,0,.087,s*.026,w-.046,.127,.005);
   // Recessed grip and louvres, flush enough to enter the pocket.
   box(0x656769,w/2-.085,1.025,s*.027,.058,.247,.005);
   box(0xcacbcb,w/2-.097,1.025,s*.031,.012,.213,.006);
   for(let j=0;j<6;j++){
    box(0x616367,0,.27+j*.033,s*.026,w*.61,.014,.004);
    box(0xbabbbb,0,.28+j*.033,s*.03,w*.61,.01,.006)
   }
  }
 });
 mesh.position.set(d.x,d.y+.016,d.z);world.add(mesh);return mesh
}
function track(kind,x,z,y,f,width,side=0,height=2.20){
 const d={kind,x,z,y,f,width,side,height,open:0,target:0};
 tracks.push(d);return d
}
function positionTrack(d){
 const q=d.open*d.open*(3-2*d.open),w=d.width/(d.side?1:2);
 if(d.grey){d.grey.position.x=d.x-q*(w+.038);return}
 for(let i=0;i<(d.side?1:2);i++){
  const s=d.side||(i?1:-1);
  tmp.position.set(d.x+s*((d.side?0:w/2)+q*(w+.038)),d.y+d.height/2+.008,d.z);
  tmp.scale.set(w-.009,d.height-.016,.046);tmp.rotation.set(0,0,0);
  tmp.updateMatrix();trackMesh.setMatrixAt(d.index+i,tmp.matrix)
 }
 trackMesh.instanceMatrix.needsUpdate=true
}
function mountTracks(){
 let count=0;for(let d of tracks){if(d.kind==='inner'){d.grey=greySlider(d);continue}d.index=count;count+=d.side?1:2}
 trackMesh=new T.InstancedMesh(boxGeo,flat(doorMat),count);
 trackMesh.frustumCulled=false;trackMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 world.add(trackMesh);for(let d of tracks)positionTrack(d)
}
function trackHit(X,Z,f){
 for(let d of tracks){
  if(d.f!==f||d.open===1||Math.abs(Z-d.z)>=.16)continue;
  if(d.grey){
   if(X<d.x+d.width*.5&&Math.abs(X-d.grey.position.x)<d.width*.5+.095)return true
  }else if(Math.abs(X-d.x)<d.width*.5+.095)return true
 }
 return false
}
// A manual close stays in force until the player leaves the sensor.
function sense(d,near,far){
 if(far){d.manual=false;d.target=0}
 else if(near&&!d.manual)d.target=1
}
function proximity(dt){
 const f=flight?-8:ground?-1:level();
 for(let d of tracks){
  const a=Math.abs(x-d.x)-d.width/2,b=f===d.f?Math.abs(z-d.z):99;
  if(d.grey)sense(d,a<.14&&b<1.50,a>.30||b>1.93);
  else sense(d,a<.54&&b<1.95,a>1.01||b>2.32);
  if(d.open!==d.target){
   d.open+=clamp(d.target-d.open,-dt*5,dt*5);positionTrack(d);dirty=true
  }
 }

 for(const d of swings){
  const side=d.kind==='sideLecture',u=Math.abs((side?z:x)-d.dx),t=f===d.fl?Math.abs((side?x:z)-d.front):99;
  sense(d,u<d.nearU&&t<d.nearT,u>d.farU||t>d.farT);
  if(d.open!==d.target){
   d.open+=clamp(d.target-d.open,-dt*6,dt*6);
   const q=d.open*d.open*(3-2*d.open);
   if(d.kind==='court')d.group.position.x=d.hinge=d.slide91-d.ext*1.04*q;
   d.group.rotation.y=(side?PI/2:0)+(d.ext===1?d.dir*d.angle*q:Math.PI-d.dir*d.angle*q);
   dirty=true
  }
 }
 for(const r of stores){
  const u=Math.abs(z-r.doorZ),t=f===r.f?r.s*x-AB:99;
  sense(r,u<.91&&t> -1.55&&t<1.52,u>1.38||t< -2.1||t>2.66)
 }
 const here=inWC();
 for(const r of toilets)for(const d of r.doors){
  const t=r.z-z,a=Math.abs(t-d.t),p=(x-r.x-d.u)*d.s;
  const same=r===here&&((t<r.split)===d.tools);
  // Only the aligned cubicle should open. Never swing shut on a person.
  const inside=p>-.18&&a<d.pitch*.5+.045;
  sense(d,same&&((a<Math.min(.52,d.pitch*.48)&&p> -1.26)||inside),
    !same||(!inside&&(p< -1.65||a>d.pitch*.57)))
 }
}
// These secondary A-wing entrances formerly had only a painted door.
// Model a shallow wash lobby without assuming an unrecorded stall layout.
const extraLobbies=[];
function washLobby(a,b,front,y,depth){
 const x=(a+b)/2,w=b-a,hi=H-.20,back=front-depth,t=3.05;
 const B=(m,u,h,v,W,L,D)=>box(m,x+u,y+h,front-v,W,L,D);
 const p=plans[story];
 extraLobbies.push({x,front,f:story});
 p.indoor.push([a+.095,b-.095,front-t+.095,front-.10],[x-.965,x+.505,front-.22,front+.04]);
 rect(tile,a,b,back,front-t,y-.18,H);
 rect(wcFloor,a,b,front-t,front,y-.18,.18);
 rect(0xf0f2ef,a,b,front-t,front,y+hi,.20);
 for(let s of [-1,1]){
  B(wcTile,s*(w/2-.047),hi/2,t/2,.094,hi,t);
  const u=s===1?.50:-.96,outer=s*w/2;
  B(tile,(outer+u)/2,hi/2,.065,Math.abs(outer-u),hi,.13);
  B(dark,u,1.18,.065,.062,2.36,.153)
 }
 B(tile,-.23,(hi+2.36)/2,.065,1.46,hi-2.36,.13);
 B(dark,-.23,2.35,.065,1.54,.085,.15);
 B(lamp,0,hi-.021,1.5,.36,.035,1.15);
 B(wcTile,0,hi/2,t-.06,w-.19,hi,.12);
 B(alloy,0,1.75,t-.14,2,1.13,.045);
 B(0xe6e8e0,0,.76,t-.43,2.1,.115,.61);
 for(let u of [-.54,.54]){
  put(basinGeo,bowlMat,x+u,y+.95,front-t+.46,1,1,1);
  B(alloy,u,.40,t-.46,.08,.80,.08);B(alloy,u,.962,t-.215,.047,.31,.05);B(alloy,u,1.11,t-.305,.047,.04,.22)
 }
 // Open portal, no sensor or leaf.
}
