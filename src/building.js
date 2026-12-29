function plan(){layoutsOutside=[];
 tracks=[];swings=[];extraLobbies.length=0;
 padWC=(cfg.wcClear-1.772)/2;wcWidth=4.6+2*padWC;
 openings=[];foundations=[];
 H=cfg.height;W=cfg.hall;L=cfg.bridge+.22;D=cfg.depth;BD=cfg.classWidth;S=cfg.sill;
 I=(cfg.B*3+cfg.officeWidth)/2;O=I+L;J=O+cfg.widen;U=W+.2;
 // Reserve enough room behind A for the returning channel.
 cfg.gap=Math.max(cfg.gap,19.8+5.45+2*U+D-BD);
 BS=2-cfg.gap/2;BN=BS-BD;BT=BN-U;
 AS=BS+cfg.gap;AN=AS-5.45-U;AZ=AN+U;AE=AS+D;AF=AE+U;AL=3.6+2*cfg.A+cfg.aOffice;AB=AL+U;AT=AB+4.4;
 extPlan();N=Math.round(H/.35);run=N*.305;reach=run+1.98;YG=-H;
 BB=BT-Math.min(cfg.lobby,D-U-.12);sideEntry=AZ+reach;deckWidth=1.14;
 plans=Array.from({length:6},()=>({paths:[],rooms:[],furniture:[],indoor:[]}));steps=[];windows3d=[];
 layout=plans[0].paths;rooms=plans[0].rooms;panels=[];
}
function path(a,b,c,d){plans[story].paths.push([Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d)])}
function slab(x0,x1,z0,z1,y,outdoor=false){
 path(x0,x1,z0,z1);rect(floorMat,x0,x1,z0,z1,y-.185,.185);
 if(outdoor)return;
 rect(0xe4e8e8,x0,x1,z0,z1,y+H-.205,.02);
 if(story===5 || (story===4 && z1<=BN+.001))rect(tile,x0,x1,z0,z1,y+H-.185,.185);
}
function rail(x0,z0,x1,z1,y,glazed=true,span=3.85,freeEnd=0){
 const side=x0===x1,len=Math.abs(side?z1-z0:x1-x0),num=Math.max(1,Math.round(len/span)),pitch=len/num,base=side?Math.min(z0,z1):Math.min(x0,x1);
 function P(t){return side?[x0,base+t]:[base+t,z0]}
 function line(t,b,w,h,d,mat){let [x,z]=P(t);box(mat,x,y+b+h/2,z,side?d:w,h,side?w:d)}
 line(len/2,0,len,.16,.19,tile);line(len/2,.16,len,S-.16,.18,tile);line(len/2,S,len,.06,.239,white);
 line(len/2,H-.4,len,.39,.23,tile);
 const openWing=y===0&&!glazed&&(z0===AZ&&z1===AZ||side&&z0===AN&&z1===AZ);
 // freeEnd is the low (-1) or high (+1) coordinate of an open corner.
 const free=j=>freeEnd===-1&&j===0||freeEnd===1&&j===num;
 if(!openWing)for(let j=0;j<=num;j++){
  if(free(j))continue;
  line(j*pitch,0,.29,H-.02,.247,tile)
 }
 if(freeEnd){
  const end=freeEnd<0?0:len;
  line(end,.16,.346,S-.16,.19,tile);
  line(end,0,.19,.16,.19,tile);
  line(end,S,.239,.06,.239,white);
  line(end,H-.4,.23,.39,.23,tile)
 }
 let hi=H-.4,lo=S+.06;
 if(side){for(let sg of [-1,1])soft(x0+sg*.09,y,base+len/2,len,sg*PI/2,.32)}
 else {for(let sg of [-1,1])soft(base+len/2,y,z0+sg*.09,len,sg<0?PI:0,.32)}
 for(let j=0;j<num;j++){
  let c=(j+.5)*pitch;
  let outX=side&&Math.abs(x0)===I?-Math.sign(x0):side&&Math.abs(x0)===O?Math.sign(x0):0;
  let outZ=!side&&z0===BT?-1:!side&&z0===AF?1:0;
  if(!openWing){
   line(c,.16,pitch-.346,S-.16,.196,outZ===1?porch58:blue);
   for(let k=0;k<2;k++){
    let [u,v]=P(c+(k?1:-1)*(pitch-.346)/2);
    put(corners,tile,u,y+.16,v,.345,.345,.211,side?-PI/2:0,0,k*PI/2)
   }
   if(outX&&glazed){
    const [u,v]=P(c);
    pane(smoked50,u+outX*.026,y+(lo+hi)*.5,v,pitch-.31,hi-lo,outX*PI/2);
    for(let k of [-1,1])line(c+k*pitch/6,lo,.051,hi-lo,.092,0x34404a);
    line(c,hi-.42,pitch-.26,.055,.092,0x34404a)
   }
  }
  {
   const [xx,zz]=P(c);
   if(!outX&&!outZ){
    if(side)outX=Math.abs(x0)===AL?-Math.sign(x0):Math.sign(x0);
    else outZ=z0===AN?-1:1
   }
   port68(xx,zz,outX,outZ,pitch/2-.19,y,S+.115,'rail')
  }
  if(glazed){
   let [x,z]=P(c);if(outX||outZ)pane(glass,x,y+hi-.208,z,pitch-.29,.416,side?-PI/2:0);else pane(glass,x,y+(lo+hi)*.5,z,pitch-.29,hi-lo,side?-PI/2:0);
   line(c,lo,pitch-.26,.044,.08,light);line(c,hi-.42,pitch-.26,.042,.07,light);
   for(let t of [-1,1])line(c+t*pitch/6,lo,.04,hi-lo,.065,light);
  }else{
   const a=free(j)?.125:0,b=free(j+1)?.125:0;
   line(c+(b-a)/2,lo+.08,pitch-.25+a+b,.045,.045,light)
  }
  if(!openWing)for(let k=0;k<4;k++){
   if(free(j+(k===1||k===2?1:0)))continue;
   let [x,z]=P(c+(k===1||k===2?1:-1)*(pitch-.29)/2);
   put(corners,tile,x,y+(k<2?lo:hi),z,.445,.445,.256,side?-PI/2:0,0,k*PI/2)
  }
 }
}
function fixture(x,z,y,a=0){put(boxGeo,light,x,y+H-.27,z,1.32,.11,.26,a);put(boxGeo,lamp,x,y+H-.33,z,1.23,.02,.195,a)}
function hallway(x0,x1,z0,z1,y){
 slab(x0,x1,z0,z1,y);let w=Math.abs(x1-x0),d=z1-z0,n=Math.max(1,Math.round(Math.max(w,d)/5.1));for(let j=0;j<n;j++)fixture(w>d?x0+(x1-x0)*(j+.5)/n:(x0+x1)/2,w>d?(z0+z1)/2:z0+d*(j+.5)/n,y,w>d?0:PI/2)
}
// A classroom uses metres: the teaching wall is at -Z, the aisle side is +X (reversed in the blue variant).
const curtainBlue62=0x96b7ed;
const clothMat62=new T.MeshBasicMaterial({color:curtainBlue62,vertexColors:true,side:T.DoubleSide});
let classes=[],sets=[],drapes=[],lowView=false;
function classroom(a,b,front,dir,y,id){
 const isA=id[0]==='A',BD=isA?D:cfg.classWidth;
 const w=b-a,c=(a+b)/2,z=front-dir*BD*.5,back=front-dir*BD,alt=id.endsWith('3');
 // k maps the entire teaching axis: stage, seats, chalkboard, storage and portals.
 const centreRoom=dir<0,k=1,winRight=k!==dir,style=isA?3:centreRoom?(alt?2:1):0;
 const r={a,b,c,z,front,dir,y,id,isA,depth:BD,width:w,back,alt,k,style,winRight,fl:story,closed:false,parts:[],serial68:classes.length};classes.push(r);
 const ceiling=H-.26,ivory=0xfffcf4,metal=0xd0d5d1;
 const plan=plans[story];
 const walk=(l,h,m,n)=>plan.indoor.push([l,h,Math.min(m,n),Math.max(m,n)]);
 walk(a+.095,b-.095,front-dir*.15,back+dir*.13);
 function at(q,t,h,w0,d,m){box(m,q,y+t+h/2,front-dir*d,w0,h,.155)}
 // Solid walls only where there really is no opening
 rect(tile,a,b,front,back,y-.195,.185);
 rect(0xf3efe6,a,b,front,back,y+ceiling,H-ceiling-.005);
 for(let x0 of [a+.045,b-.045])rect(ivory,x0-.045,x0+.045,front,back,y,ceiling);
 for(let s of [-1,1]){
  let edge=c+s*w/2,dx=edge-s*.86;
  walk(dx-.54,dx+.54,front+dir*.015,front-dir*.21);
  at(edge-s*.155,0,ceiling,.31,.078,tile);
  at(edge-s*1.56,0,ceiling,.30,.078,tile);
  at(dx,3.02,ceiling-3.02,1.10,.078,tile);
  for(let hand of [-1,1])box(steel56,dx+hand*.548,y+1.11,front-dir*.045,.088,2.22,.26);
  lightsOver56(dx,y,front,dir>0?0:PI);

  swings.push(swingLeaf(r,dx,dir,-s,front,story,'class'));
 }
 rect(0xc8c2b9,a+.09,b-.09,front,back,y-.018,.018);
 let span=w-3.42;
 at(c,0,1.18,span,.078,tile);at(c,2.65,ceiling-2.65,span,.078,tile);
 box(dado50,c,y+.55,front+dir*.018,span+.58,1.1,.043);box(trim,c,y+.085,front+dir*.04,span+.58,.17,.045);
 if(!isA&&story===1&&/^B/.test(id)){at(c,1.18,1.47,span,.078,tile)}else{
 const nb=isA?5:10;for(let j=0;j<=nb;j++)box(isA?metal:dark,c+span*(j/nb-.5),y+1.91,front-dir*.06,.041,1.48,.117);
 for(let h of [1.18,2.31,2.65])box(dark,c,y+h,front-dir*.061,span,.045,.125);
 box(white,c,y+1.16,front-dir*.055,span+.06,.068,.27);
 pane(glass,c,y+1.92,front-dir*.065,span,1.46);
 }
 at(c,0,1.01,w,BD-.078,ivory);at(c,ceiling-.21,.21,w,BD-.078,tile);
 facade50(r);
 const bars=isA?8:12;for(let j=0;j<=bars;j++)if(j!==bars/4&&j!==3*bars/4)box(metal,a+w*j/bars,y+(ceiling+.8)/2,back+dir*.08,.054,ceiling-1.2,.105);
 for(let h of [1.04,ceiling-.77,ceiling-.21])box(metal,c,y+h,back+dir*.085,w,.07,.125);
 // The two central leaves slide behind their neighbours. Clear spans coincide with the drape gap.
 for(let j=0;j<bars;j++){
  let xx=a+w*(j+.5)/bars,usable=Math.abs(Math.abs(xx-c)-w/4)<w/bars*.63;
  if(usable){
    pane(glass,xx,y+ceiling-.49,back+dir*.08,w/bars,.56);

  }else pane(glass,xx,y+(ceiling+.8)/2,back+dir*.08,w/bars,ceiling-1.2)
 }
 // Local rectangles for the desk banks, rostrum, lockers and upright air conditioners.
 const block=(u,v,du,dv)=>{let X=c-k*v,Z=z+k*u;plan.furniture.push([X-dv/2,X+dv/2,Z-du/2,Z+du/2])};
 const dim=isA?aDim():classDim();
  for(const u of dim.cols)
   {
    const last=dim.last-(isA&&u===dim.cols.at(-1)?dim.pitchZ:0);
    const count=isA?dim.rows:8;
    for(let j=0;j<count;j++){
     const v=dim.first+(dim.last-dim.first)*j/(count-1);
     if(v>last+.001)continue;
     function surface(offset,width,depth,height){
      block(u,v+offset,width,depth);plan.furniture.at(-1).top83=y+height
     }
     surface(0,isA?aFit.desk:.597,.418,.788);
     surface(.377,.395,.337,.46);
     surface(.598,.407,.071,.907)
    }
   }
 // Physical strips between the doorways (the support sampling radius exceeds a thin wall).
 for(let [p,q] of [[a,a+.33],[a+1.39,b-1.39],[b-.33,b]])
   plan.furniture.push([p,q,Math.min(front,front-dir*.16),Math.max(front,front-dir*.16)]);
 const lectern=isA?aFit.lectern:.72;
 block(0,-w/2+lectern,isA?1.51:1.48,.56);block((winRight?-1:1)*1.67,-w/2+lectern-.06,.43,.404);if(!isA)block(0,w/2-.285,BD-.65,.408);
 if(!isA)for(let s of [-1,1])block((winRight?1:-1)*(BD/2-.57),s*(w/2-(s>0?1.02:.56)),.48,.54);
 // Fabric geometry is shared; each classroom can open or close its own pair of curtains.
 for(let i of [-1,1])for(let s of [-1,1]){
  const edge=c+i*w*.25-s*(w*.25-.075);
  let mesh=new T.Mesh(drapes[s===1?0:1],clothMat62);
  const hem=isA?.96:.30;
   mesh.position.set(edge,y+hem,back+dir*.283);mesh.scale.y=ceiling-hem-.08;
  world.add(mesh);r.parts.push(mesh);
 }
 if(isA)for(let s of [-1,1]){
  const panel=new T.Mesh(drapes[s===1?0:1],clothMat62);
  panel.position.set(c-s*(span/2+.075),y+.96,front-dir*.33);panel.scale.set(.52,ceiling-1.04,1);world.add(panel)
 }
 fitDrape(r);
}
// A dimensions in metres. The same offsets drive the geometry, proxy and walk test.
const aFit={desk:.54,wall:.1555,lectern:1.55,stage:1.90,frontRow:2.75};
function aDim(){
 // Facing the teaching wall: seven longitudinal aisles between eight groups.
 const sizes=[1,2,2,2,2,2,2,1],pitch=aFit.desk+.008,side=aFit.wall-.004;
 const clear=(D-2*side-pitch*sizes.reduce((a,b)=>a+b))/7;
 const cols=[],aisles=[],groups=[];let edge=-D/2+side;
 for(const n of sizes){
   const seats=Array.from({length:n},(_,i)=>edge+(i+.5)*pitch);
   groups.push(seats);cols.push(...seats);edge+=n*pitch;
   if(groups.length<sizes.length)aisles.push(edge+clear/2);
   edge+=clear;
 }
 // 0.115 m wall finish + 0.38 m chair offset + 0.242 m back frame + its rounded lip.
 const rows=7,first=-cfg.A/2+aFit.frontRow,last=cfg.A/2-.77,pitchZ=(last-first)/(rows-1);
  // Outer edges touch the finished window and corridor walls in all seven rows.
  return {groups,cols,aisles,clear,centre:aisles[3],rows,first,last,pitchZ};

}
function classDim(){
 let count=Math.round(cfg.seats),pitch=(BD-2.06)/(count-1);
 const cols=Array.from({length:count},(_,i)=>(i-(count-1)/2)*pitch);
 const aisles=cols.slice(1).map(u=>u-pitch/2);
 return {pitch,cols,aisles,centre:aisles[Math.floor(aisles.length/2)],first:-cfg.B/2+2.09,last:cfg.B/2-.535-cfg.rear-.659};
}
// Four independent fabric drops. Seed once per room rather than during rendering;
// neither the furniture RNG nor the camera changes a classroom's arrangement.
function drapeProfile59(r){
 const seed=(r.id.charCodeAt(0)*7919+Number(r.id.slice(1))*92821)>>>0,R=seed56(seed);
 const open=()=>.115+.116*R(),mid=()=>.31+.27*R(),drawn=()=>.69+.265*R();
 const pair=(t)=>t===0?[open(),open()]:t===1?[open(),mid()]:t===2?[mid(),drawn()]:
  t===3?[drawn(),open()]:t===4?[drawn(),drawn()]:[mid(),mid()];
 const code=(Number(r.id.slice(-1))+r.fl*3+(r.isA?2:0))%7;
 const [a,b]=[[0,3],[2,0],[1,1],[3,0],[0,4],[4,1],[5,2]][code];
 const pulls=[...pair(a),...pair(b)];
 // Keep a few clear sightlines at the lower-floor teaching ends.
 if(!r.isA&&r.winRight&&r.fl<2){pulls[2]=open();pulls[3]=r.fl===0?open():mid()}
 return pulls;
}
function fitDrape(r){
 if(!r.pulls)r.pulls=drapeProfile59(r);
 const half=r.width*.25-.075;
 for(let j=0;j<4;j++)r.parts[j].scale.x=half*(r.closed?1.005:r.pulls[j]);
 r.coverage=r.closed?1:r.pulls.reduce((n,v)=>n+v,0)*.25;
}
// Window traversal follows the actual leading edges, not just the C-key state.
function clearDrape59(p,X){
 if(!p.r)return true;
 const r=p.r;if(r.closed)return false;
 const j=p.x<r.c?0:2,lo=r.parts[j+1],hi=r.parts[j];
 return X>lo.position.x+lo.scale.x*1.035+.12&&X<hi.position.x-hi.scale.x*1.035-.12
}
function cloth(){
 if(drapes.length)return;
 for(let s of [1,-1]){
  let g=new T.PlaneGeometry(1,1,Q_LOW?48:Q_MED?96:148,Q_LOW?6:Q_MED?10:16),p=g.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
   let u=p.getX(i)+.5,v=p.getY(i)+.5,f=u*PI*19+.54*Math.sin(v*4+u*9)+.20*Math.sin(u*13-v*2),q=.67+.23*Math.sin(f)+.09*Math.sin(f*2+.3);
   p.setXYZ(i,s*u*(1+.035*(1-v)),v+.006*Math.sin(f),.048*Math.cos(f)+.014*Math.sin(f*.49+v));
   q*=.80+.20*Math.sin(v*PI)+.06*Math.cos(f*.36+v*.45);colors.push(q,q,q);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();drapes.push(g);
 }
}
function inClass(){if(flight||ground)return;return classes.find(r=>r.fl===level()&&x>r.a&&x<r.b&&(r.front-z)*r.dir>0&&(r.front-z)*r.dir<r.depth)}
function curtain(){let r=inClass();if(!r)return;r.closed=!r.closed;fitDrape(r);dirty=true}
function classView(n,u,v,ang,pitch){
 const r=classes.find(r=>r.id===n);return [r.c-r.k*v,r.z+r.k*u,r.y,ang+r.k*PI/2,pitch]
}
// Efficient instancing: solid-colour pieces use one vertex colour batch per geometry.
// The room lighting includes window-side bounce, underside falloff and soft edge shading.
function schoolMat(base){
 let m=new T.MeshBasicMaterial({map:base?.map||null});
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 shade;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 n=normalize(mat3(instanceMatrix)*normal);
  vec3 pos=(instanceMatrix*vec4(position,1.)).xyz;
  float a=0.815+0.225*n.y-0.105*n.x+0.055*n.z;
  float bounce=0.79+0.21*smoothstep(0.,1.4,pos.y);
  float d=smoothstep(-3.5,3.5,-pos.x);
  float stain75=fract(dot(instanceMatrix[3].xz,vec2(7.196,3.461)));
   shade=vec3(1.,.979,.946)*(a*bounce+.044)+vec3(.1,.135,.165)*d;
   shade*=.947+.095*stain75;`);
  sh.fragmentShader='varying vec3 shade;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=shade;');
 };
 return m;
}
function polish35(){
 const mat=schoolMat(),base=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>'poly35';
 mat.onBeforeCompile=sh=>{
  base(sh);
  sh.vertexShader='varying vec3 polyN,polyV;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   polyV=-mvPosition.xyz;
   polyN=normalize(normalMatrix*n);`);
  sh.fragmentShader='varying vec3 polyN,polyV;\n'+sh.fragmentShader.replace('diffuseColor.rgb*=shade;',`
   vec3 normal35=normalize(polyN),view35=normalize(polyV);
   float fres=pow(1.-clamp(dot(normal35,view35),0.,1.),3.);
   vec3 reflected=reflect(-view35,normal35);
   float band=pow(max(0.,1.-abs(reflected.x-.37)*1.2),9.);
   float sky=smoothstep(-.45,.44,reflected.y);
   float spec=pow(max(0.,dot(normal35,normalize(view35+normalize(vec3(-.6,.85,.32))))),32.);
   diffuseColor.rgb*=shade*(.68+.36*sky);
   diffuseColor.rgb+=vec3(.93,.965,1.)*(.10*fres+.14*spec+.102*band*(.21+sky));`);
 };return mat
}
const molded35=polish35();
const roomColor=schoolMat(),roomMaps=new Map();
function compileSet(){
 let group=new T.Group(),batches=new Map();
 for(let {geo,m,list} of groups.values()){
  let mat=m;
  if(m.isMeshLambertMaterial){
   if(m.map){if(!roomMaps.has(m))roomMaps.set(m,schoolMat(m));mat=roomMaps.get(m)}else mat=geo.userData.polished?molded35:roomColor;
  }
  let key=geo.id+'_'+mat.id;
  if(!batches.has(key))batches.set(key,{geo,mat,data:[]});
  for(let p of list)batches.get(key).data.push([p,p.flatCol!=null?new T.Color(p.flatCol):m.color]);
 }
 for(let {geo,mat,data} of batches.values()){
  let mesh=new T.InstancedMesh(geo,mat,data.length);
  data.forEach(([p,c],i)=>{if(p.desk68)(mesh.userData.props68??=[]).push([i,p]);mesh.setMatrixAt(i,p);if(mat===roomColor||mat===molded35)mesh.setColorAt(i,c)});
  group.add(mesh)
 }
 groups.clear();return group;
}
// Identical luminaire coordinates in the walkable rooms and their distant batches.
const panel59=new T.MeshBasicMaterial({color:new T.Color().setRGB(4.45,4.42,4.26),toneMapped:false});
function classroomLights59(isA,alt,BD,Z,C){
 const chrome=0xb6bbbc;
 // In local coordinates the board spans X; both B variants run along Z.
 const columns=isA?[-2,-1,0,1,2]:[-1,0,1];
 const spacingX=BD*(isA?.195:alt?.267:5/17),spacingZ=2*Z*(isA?6.4:5)/21;
 const w=isA?1.15:alt?.32:.50,d=isA?.32:alt?1.28:.78,h=C-(alt?.43:-.017);
 for(const i of columns)for(const j of [-1,0,1]){
  const u=i*spacingX,v=j*spacingZ;
  box(chrome,u,h,v,w,.057,d);
  box(panel59,u,h-.036,v,w-.028,.019,d-.026);
  if(alt)for(let s of [-1,1])
   box(chrome,u+(isA?s*.41:0),h+.215,v+(isA?0:s*.46),.012,.43,.012)
 }
 const band=1.14+Math.min(1.52,C-1.78)+.31;
 for(const s of [-1,1]){
  const y=alt?band-.40:C-.21;
  for(const j of [-1,1])box(chrome,s*1.02+j*.62,(C+y)/2,-Z+.564,.012,C-y,.012);
  box(0xfdfcf4,s*1.02,y,-Z+.564,1.75,.061,.12);
  box(panel59,s*1.02,y-.036,-Z+.564,1.68,.017,.108)
 }
}
// Room identity is independent of the four reusable furniture batches.
const off68=new T.MeshBasicMaterial({color:0x030405,toneMapped:false});
const courses68=[
 ['数学 · 二次函数','y = a(x − h)² + k','顶点 (h, k)','对称轴  x = h','a > 0  开口向上','y = (x − @)² − 1','求顶点与零点'],
 ['语文 · 记叙文','一、线索与顺序','顺叙  倒叙  插叙','二、人物描写','动作  神态  语言','细读第 @ 段','圈画细节，概括性格'],
 ['英语 · 比较级','tall → taller','large → larger','happy → happier','good → better','Unit @  •  Writing','Compare two cities.'],
 ['物理 · 欧姆定律','电流  I   单位 A','电压  U  单位 V','电阻  R  单位 Ω','I = U / R','U = @ V，R = 5 Ω','求电流 I'],
 ['生物 · 植物细胞','细胞壁  →  支持','细胞膜  →  物质进出','细胞核  →  遗传信息','叶绿体  光合作用','观察记录  @','绘图并标注结构'],
 ['地理 · 地球运动','自转：自西向东','周期约为一天','公转：一年','昼夜交替与季节','观察图 @','判断晨线和昏线'],
 ['数学 · 直角三角形','∠C = 90°','a² + b² = c²','sin A = a / c','cos A = b / c','a = @，b = 4','求斜边 c'],
 ['物理 · 匀速运动','速度  v = s / t','路程  s = v t','单位换算','1 m/s = 3.6 km/h','v = @ m/s','画出 s – t 图像'],
 ['语文 · 古诗鉴赏','意象：月、雁、柳','景与情的关系','借景抒情','虚实相生','例题 @  ·  炼字','意境 → 情感'],
 ['英语 · 完成时','have / has + done','since + 起点','for + 时间段','She has lived here','for @ years.','How long … ?'],
 ['数学 · 圆','半径 r  直径 d','d = 2r','周长 C = 2πr','面积 S = πr²','r = @ cm','比较周长和面积'],
 ['历史 · 阅读史料','时间与地点','人物与事件','材料之间的联系','观点 ≠ 史实','阅读材料 @','提取信息，说明理由']
];
const themes68=['读书一角|每周一本好书','星空探索|仰望星空  脚踏实地','校园春色|一草一木  皆是风景','运动时光|一起奔跑  一起成长','青春寄语|知不足而奋进','科学小报|在观察中发现问题','诗词天地|诗中有画  画中有诗','自习公约|安静  专注  守时','班级风采|今天的进步  明天的起点','绿色校园|节约用纸  随手关灯','英语角|A little progress every day'];
// Render one line at a time, with varying pen pressure, a drifting baseline and broken chalk edges.
function hand86(g,s,x,y,size,max,color,R,center=false){
 g.save();
 g.font=size+'px "STXingkai","华文行楷","Ink Free","Kaiti SC","KaiTi",cursive';
 const chars=[...s],m=chars.map(c=>g.measureText(c).width*(.93+R()*.1)),total=m.reduce((a,b)=>a+b,0);
 g.translate(x,y);g.scale(Math.min(1,max/total),1);g.rotate((R()-.5)*.046);
 g.fillStyle=g.strokeStyle=color;g.textAlign='center';g.lineJoin='round';
 let a=center?-total*.5:0,drift=0;
 for(let i=0;i<chars.length;i++){
  drift=drift*.73+(R()-.5)*.105;
  g.save();g.translate(a+m[i]*.5,size*(drift+(R()-.5)*.063));g.rotate((R()-.5)*.151);
  g.transform(.93+R()*.15,0,-.04-R()*.14,.92+R()*.16,0,0);
  g.globalAlpha=.76+R()*.23;g.fillText(chars[i],0,0);
  g.lineWidth=size*(.012+R()*.019);g.globalAlpha=.46+R()*.36;g.strokeText(chars[i],.36,-.22);
  g.restore();a+=m[i]
 }
 g.restore()
}
function dust86(g,w,h,R){
 const img=g.getImageData(0,0,w,h),d=img.data;
 for(let i=0;i<d.length;i+=4){
  if(d[i]+d[i+1]+d[i+2]<298)continue;
  const a=R()<.076?.31+R()*.42:.82+R()*.24;
  for(let k=0;k<3;k++)d[i+k]*=a;
 }
 g.putImageData(img,0,0)
}
function lesson68(r,rear=false){
 const n=r.serial68,ix=(n*7)%12,k=1+Math.floor(n/12),theme=(n*5+r.fl)%themes68.length;
 // Mobile / compact tiers share a small bounded set of blackboard textures instead
 // of creating and retaining one 1536x480 CanvasTexture per classroom/rear pair.
 // This was the largest iOS memory spike when details were built or floors changed.
 const compact=Q_LOW||phone98||Q_MED;
 if(compact){
  const slots=Q_LOW||phone98?4:8;
  const slot=(Q_LOW||phone98?((n*5+r.fl)%slots):theme)%slots;
  const key=(rear?'theme68:c'+slot:'chalk68:c'+slot);
  if(cache.has(key))return cache.get(key);
  const w=Q_LOW||phone98?768:1024,h=Q_LOW||phone98?240:320;
  const keep=rng;rng=(rear?theme:n)*2531+77;
  const m=material(key,w,h,(g,w,h)=>{
   g.drawImage(chalk(rear?true:false,false).map.image,0,0,w,h);
   g.scale(w/1536,h/480);const R=seed56(n*293+39);
   if(rear){
    const [head,sub]=themes68[theme].split('|');
    g.strokeStyle=['#a1d6cf','#e0c588','#d1ada2'][theme%3];g.lineWidth=3;g.strokeRect(22,21,1492,438);
    hand86(g,head,768,222,108,910,'#fff3c3',R,true);
    hand86(g,sub,768,321,47,934,'#e4f9f6',R,true);
   }else{
    const notes=courses68[ix];
    for(let i=0;i<3;i++)hand86(g,String(notes[i]).replace('@',k+''),28,88+i*80,40,700,i===0?'#ffdc96':'#eff4e7e8',R);
   }
  },false);
  rng=keep;m.name=rear?'rear68':'front68';return m;
 }
 const key=rear?'theme68:'+theme:'chalk68:'+r.id;
 if(cache.has(key))return cache.get(key);
 const keep=rng;rng=(rear?theme:n)*2531+77;
 const m=material(key,1536,480,(g,w,h)=>{g.drawImage(chalk(true,false).map.image,0,0,w,h);if(!subjects79(r))return;
  g.scale(w/1536,h/480);const R=seed56(n*293+39);
  if(rear){
   const [head,sub]=themes68[theme].split('|');
   g.strokeStyle=['#a1d6cf','#e0c588','#d1ada2'][theme%3];g.lineWidth=3;g.strokeRect(22,21,1492,438);
   hand86(g,head,768,222,108,910,'#fff3c3',R,true);
   hand86(g,sub,768,321,47,934,'#e4f9f6',R,true);

   for(let cx of [226,1310])for(let j=0;j<7;j++){
    g.save();g.translate(cx,238);g.rotate(2*PI*j/7);g.beginPath();g.ellipse(0,68,29+theme%4*3,75,.19,0,2*PI);g.stroke();g.restore()
   }
   dust86(g,w,h,R);return
  }
  g.fillStyle=['#0b151e88','#171d2d88','#0e2726aa'][n%3];g.fillRect(0,0,1536,480);
  const notes=courses68[subjects79(r).includes(courses68[ix][0][0])?ix:n%3],tint=['#ffdc96','#aee5ff','#ffb9af'][k%3];
  const ink=(s,x,y,sz,c='#eff4e7e8')=>{
   hand86(g,s.replace('@',k+''),x+R()*8,y+R()*10-5,sz*1.12,343,c,R)
  };
  function line(pts,color='#d0e4e4cf'){
   g.beginPath();g.strokeStyle=color;g.lineWidth=2.5+R();g.lineCap='round';
   let [u,v]=pts[0];g.moveTo(u,v);
   for(const [x,y] of pts.slice(1)){
    const n=Math.ceil(Math.hypot(x-u,y-v)/12);
    for(let j=1;j<=n;j++)g.lineTo(u+(x-u)*j/n+R()*2-1,v+(y-v)*j/n+R()*2-1+2*Math.sin(j*PI/n));
    u=x;v=y
   }g.stroke()
  }



  notes.slice(0,5).forEach((s,i)=>ink(s,26+R()*27+(i%2)*16,75+i*77,i?36:41,i?'#fffff1df':tint));
  line([[34,97],[208,94],[363,98]],tint);
  ink('练习  '+k,1163,64,34,tint);
  ink(notes[5],1163,134,35);ink(notes[6],1163,196,34);
  const X=1205+R()*22;
  if(ix===0||ix===7){
   line([[X,240],[X,421],[1485,421]]);line(Array.from({length:31},(_,i)=>[X+8*i,413-(ix===0?.72*(i-15)**2:5*i)]),tint)
  }else if(ix===6){line([[X,265],[X,410],[1465,410],[X,265]]);ink('C',X-24,437,23);ink('A',1465,433,23);ink('B',X-14,252,23)}
  else if([10,4,5].includes(ix)){
   g.beginPath();g.arc(1336,334,91,0,2*PI);g.strokeStyle=tint;g.stroke();
   if(ix===10){line([[1336,334],[1427,334]]);ink('r',1372,326,28)}
   else if(ix===5){line([[1295,226],[1377,442]]);line([[1247,365],[1425,303]])}
   else {g.strokeRect(1228,224,218,218);g.beginPath();g.arc(1301,314,23,0,2*PI);g.stroke()}
  }else{ink('课后',1195,325,33,tint);ink('整理笔记  P.'+(13+n),1195,391,31)}
  dust86(g,w,h,R);for(let i=0;i<4500;i++){g.fillStyle='#14252845';g.fillRect(R()*1536,R()*480,1+R()*4,1.3)}
 },false);
 rng=keep;m.name=rear?'rear68':'front68';return m
}
function bind68(g,r){
 if(!r||g.userData.bound===r)return;
 g.userData.bound=r;const texts=list79(r);
 const piles=new Map();
 function layout(src){
   const {stack,idx}=src;
   if(!piles.has(stack)){
    const rng=seed56(Math.imul(idx+109,0x9e3779b1)^Math.imul(r.serial68+21,0x6a09e667));
    const books=[...stack.books],count=1+Math.floor(6*rng()),offset=new Map();
    for(let j=5;j>0;j--){let k=Math.floor(rng()*(j+1));[books[j],books[k]]=[books[k],books[j]]}
    let h=stack.bottom;for(const item of books.slice(0,count)){offset.set(item,h-item.bottom);h+=item.height}
    piles.set(stack,{offset,lift:h-stack.original})
   }
   return piles.get(stack)
 }
 for(const mesh of g.children){
  const name=mesh.material.name;
  if(mesh.userData.props68){
   const tr=new T.Matrix4();
   for(const [i,src] of mesh.userData.props68){
    const {idx,u,v}=src.desk68,seed=seed56((idx+13)*92761+(r.serial68+2)*823427);
     const prop=src.desk68,amount=prop.stack?layout(prop).offset.get(prop.item):prop.tissue?layout({...prop,stack:prop.stackTop}).lift:0;
     if(!texts.length||amount===undefined)tr.makeScale(.00001,.00001,.00001).setPosition(u,.773,v);
    else if(src.desk68.fixed)tr.copy(src);else tr.makeTranslation(.018*(seed()-.5),amount,.024*(seed()-.5)).multiply(src);
    mesh.setMatrixAt(i,tr)
   }
   mesh.instanceMatrix.needsUpdate=true
  }
  if(name==='front68'||name==='rear68')mesh.material=lesson68(r,name==='rear68');
  if(mesh.userData.slot79!=null){mesh.visible=!!texts.length;if(texts.length)mesh.material=texts[mesh.userData.slot79]}



 }
}
function classroomLod59(r,z){
 const alt=r.isA||r.alt,C=H-.26,bh=Math.min(1.52,C-1.78),cy=1.14+bh/2;
 const board=Math.min(r.isA?6.16:5.68,r.depth-1.79),f=-z+.154;
 classroomLights59(r.isA,alt,r.depth,z,C);
 box(0x495158,0,cy,f,board+.07,bh+.08,.077);
 pane(lesson68(r),0,cy,f+.043,board,bh);
 box(0x181e24,0,cy,f+.08,board*.45,bh+.008,.08);
 pane(off68,0,cy,f+.123,board*.45-.046,bh-.065);
 box(0xb6bbbc,0,1.09,f+.077,board+.1,.046,.17);
 pane(cache.get('national'),0,1.14+bh+.31,f+.035,.684,.456);
 if(!r.isA){
  box(0xb6bbbc,0,cy+.146,z-.155,5.64,bh-.04,.063);
  pane(lesson68(r,true),0,cy+.146,z-.191,5.56,bh-.109,PI)
 }
}
function roomSetsStyleHead(style){
 const sample=classes.find(r=>r.style===style);
 furnish(sample.isA||sample.alt,sample.winRight,sample.isA,sample);let group=compileSet();
 for(const m of group.children){const i=slots79.indexOf(m.material);if(i>=0)m.userData.slot79=i}sets.push(group);world.add(group);
}
function roomSetsRoom(r){
 const style=r.style;
 let z=r.width/2,dim=r.isA?aDim():classDim(),BD=r.depth,count=r.isA?dim.rows:8;
 classroomLod59(r,z);
 if(!r.isA)box(0x5599c7,0,.598,z-.29,BD-.67,.19+1,.37);
 box(0xc5c8bc,0,r.isA?.65:.49,-z+(r.isA?aFit.lectern:.72),1.43,.98,.53);
 for(let g of dim.cols)for(let i=0;i<count;i++){
  if(r.isA&&g===dim.cols.at(-1)&&i===count-1)continue;
  let a=g,b=dim.first+(dim.last-dim.first)*i/(count-1);
  box(0xe5ad70,a,.774,b,r.isA?aFit.desk:.597,.024,.418);
  box(0xeee2c9,a,.663,b,r.isA?aFit.desk-.064:.53,.169,.336);
  box(0x85898e,a,.438,b+.388,.39,.028,.36);
  box(0x85898e,a,.568,b+.591,.404,.096,.028);
  for(let rib=0;rib<3;rib++)box(0x85898e,a,.648+rib*.0643,b+.603+rib*.01,.404,.056,.028);
  for(let s of [-1,1]){
   box(0x85898e,a+s*.127,.853,b+.63,.144,.093,.027);
   box(0x519da0,a+s*(r.isA?.247:.275),.24,b,.042,.42,.042);
   box(0x519da0,a+s*.161,.176,b+.388,.039,.31,.039)
  }
  box(0x85898e,a,.889,b+.63,.17,.028,.028)
 }
 let proxy=compileSet();proxy.position.set(r.c,r.y,r.z);proxy.rotation.y=-r.k*PI/2;r.lod=proxy;world.add(proxy);
}
function roomSetsStyle(style){
 roomSetsStyleHead(style);
 for(const r of classes)if(r.style===style)roomSetsRoom(r);
}
function roomSets(){
 for(let style=0;style<4;style++)roomSetsStyle(style);
}
function focusRooms(){
 const here=inClass();
 for(let i=0;i<4;i++){
  let best,dist=Infinity;
  for(let r of classes)if(r.style===i&&r.fl===level()){
   let d=Math.hypot(x-r.c,z-r.z);if(d<dist){best=r;dist=d}
  }
  let g=sets[i];if(!g)continue;g.visible=Q_LOW?(!!here&&best===here&&!flyOrigin97):(!flight&&!flyOrigin97&&!inOffice()&&!!best&&dist<13&&(!here||best===here));for(let r of classes)if(r.style===i&&r.lod)r.lod.visible=!(g.visible&&r===best)&&Math.abs(y-r.y)<25&&Math.hypot(x-r.c,z-r.z)<87;
  g.userData.room=best;if(g.visible){bind68(g,best);g.position.set(best.c,best.y,best.z);g.rotation.y=-best.k*PI/2}
 }
 if($('classTools').hidden===!!here)$('classTools').hidden=!here;if($('seatsView').hidden===!!here?.isA)$('seatsView').hidden=!here?.isA;
 if(here){hud96('shade',here.closed?'拉开窗帘':'合上窗帘');hud96('low',lowView?'站立视角':'课桌视角')}
}

function plaque(t,fg,bg,sz=80){
 return material('pl'+t+fg+bg,1024,144,(g,w,h)=>{
  g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font='bold '+sz+'px "Microsoft YaHei",sans-serif';g.fillStyle=fg;g.fillText(t,w/2,h/2+3,w*.94)
 },false)
}
function chalk(rear,lit){
 return material('chalk'+rear+lit,1536,480,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,rear?'#495d50':'#434849');grad.addColorStop(.6,rear?'#203832':'#1a212a');grad.addColorStop(1,rear?'#364c42':'#323d40');g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<380;i++){g.save();g.translate(rand()*w,rand()*h);g.rotate(rand()*3);g.fillStyle='rgba(209,225,212,'+(rand()*.03)+')';g.fillRect(-92,0,rand()*190,rand()*32);g.restore()}
  noise(g,w,h,14);
  const chalkSeed=rng;for(let j=0;j<75;j++){
   const x0=110+rand()*(w-240),y0=rand()*h;
   g.save();g.translate(x0,y0);g.rotate(rand()-.5);
   for(let k=0;k<22;k++){
    g.strokeStyle='rgba(226,237,229,'+(.009+rand()*.035)+')';g.lineWidth=.7+rand();
    g.beginPath();g.moveTo(-35,k*1.5);g.quadraticCurveTo(0,-28+k*1.7,52,k*1.5);g.stroke()
   }g.restore()
  }
  rng=chalkSeed;if(rear)return;
  g.font='italic 28px KaiTi,serif';g.fillStyle='#ffffffbb';
  ['物理  运动的描述','一、匀变速直线运动','  Δx = v₀ t + ½ a t²','  v = v₀ + a t','二、速度与时间图像','  a = Δv / Δt'].forEach((t,i)=>g.fillText(t,35,77+i*55));
  g.strokeStyle='#ebeeeeb5';g.lineWidth=2;g.beginPath();g.moveTo(1290,93);g.lineTo(1290,331);g.lineTo(1485,331);g.moveTo(1290,292);g.lineTo(1466,127);g.stroke();g.fillText('v',1250,104);g.fillText('t',1472,367);
 },false)
}
function notice(t){
 return material('poster'+t,384,544,(g,w,h)=>{
  g.fillStyle='#164484';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(9,62,w-18,h-72);g.textAlign='center';g.font='bold 31px Microsoft YaHei';g.fillText(t,192,43);
  for(let i=0;i<11;i++){
   g.fillStyle=i===0?'#d5e7f4':i%2?'#faf7ef':'#edf1ef';g.fillRect(19,80+i*39,w-38,37);
   for(let j=0;j<5;j++){g.fillStyle=i===0?'#506482':'#607386';g.font='18px Microsoft YaHei';g.fillText(i?['语文','数学','英语','物理','化学','自习','体育'][(i+j*2)%7]:['周一','周二','周三','周四','周五'][j],54+j*69,107+i*39)}
  }
 },false)
}
const shelf79=[["语","中册","@@covers/01.jpg@@"],["语","下册","@@covers/02.jpg@@"],["数","第二册","@@covers/03.jpg@@"],["数","第三册","@@covers/04.jpg@@"],["英","第三册","@@covers/05.jpg@@"],["英","第四册","@@covers/06.jpg@@"],["物","第一册","@@covers/07.jpg@@"],["物","第二册","@@covers/08.jpg@@"],["物","第三册","@@covers/09.jpg@@"],["化","化学反应原理","@@covers/10.jpg@@"],["化","物质结构与性质","@@covers/11.jpg@@"],["化","有机化学基础","@@covers/12.jpg@@"],["生","稳态与调节","@@covers/13.jpg@@"],["生","生物与环境","@@covers/14.jpg@@"],["生","生物技术与工程","@@covers/15.jpg@@"],["政","政治与法治","@@covers/16.jpg@@"],["政","哲学与文化","@@covers/17.jpg@@"],["政","逻辑与思维","@@covers/18.jpg@@"],["史","经济与社会生活","@@covers/19.jpg@@"],["史","文化交流与传播","@@covers/20.jpg@@"],["地","区域发展","@@covers/21.jpg@@"],["地","资源环境与国家安全","@@covers/22.jpg@@"]].map(([subject,volume,url],id)=>{
 const map=new T.TextureLoader().load(url,()=>dirty=true);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const m=new T.MeshBasicMaterial({map});m.name=subject+volume;Object.assign(m.userData,{subject,volume,id});return m
});
const slots79=shelf79.slice(0,6);
function subjects79(r){
 const plan={B201:'',B202:'',B203:'',B204:'',B205:'政史地',
 B405:'物化生',B404:'物化政',B403:'物化地',B402:'物化地',B401:'物化生',
 B505:'物化地',B504:'',B503:'物化地',B502:'政史地',B501:'政史地'};
 const extra=plan[r.id]??(!r.isA&&r.fl===1?'物化生':['物化生','物化政','政史地','物化地'][r.serial68%4]);
 return extra?'语数英'+extra:''
}
function list79(r){
 return [...subjects79(r)].map(s=>{
 const items=shelf79.filter(m=>m.userData.subject===s);
 return items[Math.min(items.length-1,Math.floor(r.fl/2))]
 })
}
function spine79(m){
 const {subject,volume}=m.userData;
 return material('spine79'+m.name,80,640,(g,w,h)=>{
 g.fillStyle=m.userData.tint||['#ad5344','#279caf','#d99837','#366b84','#757396','#4e8050','#894777','#b3582a','#508065']['语数英物化生政史地'.indexOf(subject)];
 g.fillRect(0,0,w,h);g.fillStyle='#fffdf0';g.fillRect(0,55,w,191);g.textAlign='center';
 const name=['语文','数学','英语','物理','化学','生物学','思想政治','历史','地理']['语数英物化生政史地'.indexOf(subject)];
 g.fillStyle='#222';g.font='bold 38px SimSun';[...name].forEach((c,i)=>g.fillText(c,40,95+i*43));
 g.fillStyle='#fff';g.font='29px Microsoft YaHei';[...volume].forEach((c,i)=>g.fillText(c,40,291+i*32));g.fillRect(5,607,70,4)
 },false)
}
const guides80=new Map([["语","五三B版","#623c79","@@covers/23.jpg@@"],["数","五三A版","#a7132e","@@covers/24.jpg@@"],["英","五三B版","#633675","@@covers/25.jpg@@"],["物","高考必刷题","#175293","@@covers/26.jpg@@"],["化","五三B版","#653276","@@covers/27.jpg@@"],["生","五年高考真题","#e36122","@@covers/28.jpg@@"],["政","五三训练册","#773d80","@@covers/29.jpg@@"],["史","五三B版","#653775","@@covers/30.jpg@@"],["地","百题大过关","#af8027","@@covers/31.jpg@@"]].map(([subject,volume,tint,url])=>{
 const map=new T.TextureLoader().load(url,()=>dirty=true);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const m=new T.MeshBasicMaterial({map});m.name='guide80'+subject;Object.assign(m.userData,{subject,volume,tint});return [subject,m]
}));






function furnish(alt,winRight,isA=false,r){
 const BD=isA?D:cfg.classWidth,X=BD/2,Z=(isA?cfg.A:cfg.B)/2,C=H-.26,l=winRight?1:-1;
 const iv=0xfffdf4,chrome=0xb6bbbc,iron=0x495158,green=0x477e79,cream=0xf0dfbd,graphite=0x67727d,wood=0xd89f54;
 const shadow=(x,z,w,d,h=.012)=>put(planeGeo,contact,x,h,z,w,d,1,0,-PI/2);
 const top=(m,x,y,z,w,d,rot=0)=>put(planeGeo,m,x,y,z,w,d,1,rot,-PI/2);
 const rod=(m,x,y,z,r,h)=>put(cylGeo,m,x,y,z,r*2,h,r*2);
 const floorTexture=material('terrazzo'+BD+':'+(2*Z),1024,1024,(g,w,h)=>{
  let q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#e6dbbd');q.addColorStop(.7,'#b9b3a1');q.addColorStop(1,'#c4c1b4');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.strokeStyle='#625f5829';g.lineWidth=1.1;for(let i=0;i<10;i++)for(let j=0;j<12;j++)g.strokeRect(i*w/10,j*h/12,w/10,h/12);
  for(let i=0;i<43000;i++){g.fillStyle=i%2?'#594e371f':'#ffffff55';g.fillRect(rand()*w,rand()*h,rand()*2,rand()*2)}
  for(let i=0;i<38;i++){g.strokeStyle='#452f1905';g.lineWidth=2;g.strokeRect(i,i,w-2*i,h-2*i)}
  noise(g,w,h,18)
 },false);
 top(floorTexture,0,.003,0,BD-.15,(2*Z)-.15,winRight?PI:0);
 for(let s of [-1,1]){
  box(0x888985,0,.066,s*(Z-.109),BD-.16,.13,.043);
  box(0xeeeade,0,.60,s*(Z-.108),BD-.17,.94,.026);
  box(chrome,0,1.08,s*(Z-.128),BD-.19,.022,.024);
 }
 // Diffuse window spill and contact shading on the painted walls.
 const plaster=material('plaster'+alt,768,384,(g,w,h)=>{
  let q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#e7e3db');q.addColorStop(.39,'#fffef6');q.addColorStop(.84,'#f4f3ee');q.addColorStop(1,'#d2d2ce');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<37;i++){g.strokeStyle='#51494105';g.lineWidth=2;g.strokeRect(i,i,w-2*i,h-2*i)}
  noise(g,w,h,9)
 },false);
 for(let side of [-1,1])pane(plaster,0,(C+1.08)/2,side*(Z-.097),BD-.18,C-1.08,side<0?0:PI);
 let sky=material('ceiling',512,512,(g,w,h)=>{
  let q=g.createRadialGradient(256,256,15,256,256,350);q.addColorStop(0,'#f1ede6');q.addColorStop(.78,'#dfdcd5');q.addColorStop(1,'#bcbab7');g.fillStyle=q;g.fillRect(0,0,w,h);noise(g,w,h,7)
 },false);
 put(planeGeo,sky,0,C-.004,0,BD-.18,2*Z-.18,1,0,PI/2);
 // Ceiling grid, inset panels or suspended lights and three-blade fans.
 if(!alt){
  for(let i=-8;i<=8;i++)box(0xb9b6ad,i*BD/17,C-.008,0,.006,.009,2*Z-.19);
  for(let i=-10;i<=10;i++)box(0xb9b6ad,0,C-.008,i*(2*Z)/21,BD-.19,.009,.006);
 }
 classroomLights59(isA,alt,BD,Z,C);
 if(alt)for(let v of (isA?[-Z*.38,Z*.38]:[-Z*.44,Z*.44]))for(let u of (isA?[-.30*BD,-.1*BD,.1*BD,.30*BD]:[-1.18,1.18])){
  let h=C-.56;rod(cream,u,h+.28,v,.019,.56);rod(cream,u,h,v,.146,.113);rod(iv,u,h-.061,v,.109,.024);
  for(let j=0;j<3;j++){let a=j*PI*2/3+v;put(boxGeo,cream,u+.4*Math.cos(a),h,v-.4*Math.sin(a),.58,.022,.106,a,0,.027)}
 }
 // Flag and school motto. A chalk surface, central display and wall-mounted speakers.
 const f=-Z+.154,b=Z-.155,board=Math.min(isA?6.16:5.68,BD-.2-1.59),bh=Math.min(1.52,C-1.78),cy=1.14+bh/2,band=1.14+bh+.31;
 box(iron,0,cy,f,board+.07,bh+.08,.077);
 pane(lesson68(r),0,cy,f+.043,board,bh);
 box(0x181e24,0,cy,f+.08,board*.45,bh+.008,.08);
 const panel=off68;
 pane(panel,0,cy,f+.123,board*.45-.046,bh-.065);
 box(chrome,0,1.09,f+.077,board+.10,.046,.17);
 for(let i=0;i<5;i++)box(i%2?iv:0xfacb7d,-1.26+i*.13,1.124,f+.124,.093,.018,.017);
 let flag=material('national',360,240,(g,w,h)=>{
  g.fillStyle='#d3101b';g.fillRect(0,0,w,h);g.fillStyle='#ffdd35';
  for(let [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   let p=r===3?-PI/2:Math.atan2(5-y,5-x);g.beginPath();
   for(let i=0;i<10;i++){let a=p+i*PI/5,q=r*(i%2?.382:1);g.lineTo((x+Math.cos(a)*q)*12,(y+Math.sin(a)*q)*12)}g.closePath();g.fill()
  }
 },false);
 pane(flag,0,band,f+.035,.684,.456);
 for(let s of [-1,1]){
  let motto=s<0?'滋兰育芷':'砥柱中华';
  for(let i=0;i<4;i++){
   let letter=motto[i],mat=material('glyph'+letter,160,160,(g,w,h)=>{g.textAlign='center';g.textBaseline='middle';g.font='900 137px Microsoft YaHei';g.lineWidth=9;g.strokeStyle='white';g.shadowColor='#0006';g.shadowOffsetY=5;g.strokeText(letter,80,82);g.fillStyle='#bd1025';g.fillText(letter,80,82)},false);mat.alphaTest=.15;pane(mat,s*1.285+(i-1.5)*.434,band,f+.031,.382,.382)
  }
  let sx=(isA?3.09:2.659)*s;box(0xb7b8b1,sx,band,f+.074,.212,.416,.172);
  for(let j=0;j<13;j++)box(0x8d9090,sx,band-.124+j*.022,f+.163,.168,.008,.008);
  let side=s*(isA?3.83:X-1.237);if(!isA||s<0)pane(notice(s>0?'课程安排':'班级公示栏'),side,1.93,f,.64,.965);
  if(!isA)pane(notice('值日安排'),side,2.06,b,.58,.89,PI);

 }
 if(!isA){
  const led=material('led48',640,184,(g,w,h)=>{
   g.fillStyle='#161516';g.fillRect(0,0,w,h);
   g.shadowColor='#ff110e';g.shadowBlur=12;g.fillStyle='#ff4038';
   g.font='bold 116px Consolas';g.fillText('11:37 41',60,117);
   g.fillStyle='#dfd0c9';g.font='19px Microsoft YaHei';g.fillText('星期三    温度  26°C     ●     年     月     日',70,158)
  },false);
  box(iron,-l*3.42,band,f+.034,.707,.227,.068);
  pane(led,-l*3.42,band,f+.071,.698,.212)
 }
 const st=-l*1.67;
 const podiumOffset=isA?.16:0;
 function teacher(){
 // Lectern with inset front, books, raised rim and a stool.
 if(!isA)shadow(0,-Z+.71,2.57,1.36);
 box(0xb9beb4,0,.48,-Z+.72,1.37,.92,.49);
 box(0x8e9796,0,.049,-Z+.72,1.43,.092,.526);
 box(0xe4ded0,0,.95,-Z+.72,1.51,.07,.56);
 for(let s of [-1,1])box(iv,s*.653,.50,-Z+.978,.032,.86,.021);
 deskProps68={idx:0,u:.33,v:-Z+.66,fixed:true}; box(wood,.33,1,-Z+.66,.42,.026,.305);box(iv,.33,1.021,-Z+.66,.41,.022,.29);top(slots79[0],.33,1.033,-Z+.66,.287,.402,PI/2);deskProps68=null;
 
 if(!isA)shadow(st,-Z+.66,.91,.88);
 for(let t of [-1,1])for(let j of [-1,1])tube(wood,st+t*.184,.01,-Z+.66+j*.17,st+t*.128,.599,-Z+.66+j*.143,.017);
 box(wood,st,.59,-Z+.66,.353,.043,.333);put(ballGeo,0xcab99c,st,.629,-Z+.66,.443,.078,.403);
 for(let t of [-1,1])rod(wood,st+t*.12,.776,-Z+.809,.016,.35);
 put(ballGeo,cream,st,.928,-Z+.808,.448,.156,.076);
 box(0xcfcfbc,-.48,1.016,-Z+.72,.232,.065,.131);
 box(iv,-.48,1.061,-Z+.72,.112,.029,.032);
 }
 let mark=new Map([...groups].map(([k,g])=>[k,g.list.length]));teacher();if(isA)for(let [k,g] of groups)for(let m of g.list.slice(mark.get(k)||0)){m.elements[13]+=podiumOffset;m.elements[14]+=aFit.lectern-.72;}
 if(!isA){
 // Rear board and four rows of blue steel lockers.
 box(chrome,0,cy+.146,b,5.64,bh-.04,.063);
 pane(lesson68(r,true),0,cy+.146,b-.036,5.56,bh-.109,PI);
 pane(plaque('崇  德  好  学      拼  搏  创  新','#bb1222','#f2efe8',121),0,band+.043,b-.005,4.35,.394,PI);
 let nx=24,span=BD-.67,cw=span/nx;
 box(0x838d91,0,.622,b-.16,span+.043,1.244,.373);
 for(let j=0;j<4;j++)for(let i=0;i<nx;i++){
  let u=(i-(nx-1)/2)*cw,h=.209+j*.292,v=b-.361;
  box([0x65afe2,0xb0b7a0,0xa2aebc,0x5eb0e8,0x9eaa98][(i+3*j+Math.floor(i/3)+Math.floor(i*j*.71))%5],u,h,v,cw-.012,.277,.029);
  box(iron,u-.073,h+.075,v-.019,.079,.032,.012);box(iv,u-.073,h+.075,v-.027,.061,.021,.005);
  box(0xe0e4e1,u+cw*.384,h+.009,v-.021,.028,.12,.023);box(iron,u+cw*.384,h-.076,v-.022,.022,.027,.019);
  for(let n=0;n<3;n++)box(0x72858e,u-.062,h-.077+.017*n,v-.018,.066,.006,.006);
 }

 // Window wall: twin upright air conditioners, curtain track and cage fan.
 const wx=l*(X-.57);
 for(let s of [-1,1]){
  const v=s*(Z-(s>0?1.02:.56));
  box(iv,wx,.97,v,.449,1.936,.466);
  box(0x273236,wx,1.653,v-s*.238,.382,.391,.025);
  for(let n=0;n<8;n++)box(chrome,wx,1.48+n*.047,v-s*.256,.389,.018,.037);
  box(0x3988b3,wx-.1,1.33,v-s*.238,.11,.05,.011);box(0x77ad65,wx+.1,.94,v-s*.238,.059,.114,.012);
  box(0xdeddd7,wx,.141,v-s*.236,.39,.11,.014);shadow(wx,v,.86,.86);
 }
 tube(chrome,l*(X-.28),C-.068,-Z+.11,l*(X-.28),C-.068,Z-.11,.021);
 const fh=C-.66;
 box(iv,l*(X-.228),C/2,0,.197,C,.34);
 box(iron,wx,fh+.032,0,.39,.089,.07);
 tube(iron,wx,fh,0,wx-l*.195,fh,0,.076);
 for(let j=0;j<3;j++){let a=j*PI*2/3;put(ballGeo,iron,wx-l*.15,fh+.123*Math.cos(a),.123*Math.sin(a),.03,.237,.102,0,a)}
 for(let r of [.078,.136,.203,.261])for(let j=0;j<28;j++){
  let a=j*PI/14,t=a+PI/14,u=wx-l*(.255-r*.28);
  tube(iron,u,fh+r*Math.cos(a),r*Math.sin(a),u,fh+r*Math.cos(t),r*Math.sin(t),.0036);
  if(r<.08)tube(iron,wx-l*.263,fh,0,wx-l*.18,fh+.261*Math.cos(a),.261*Math.sin(a),.0025)
 }
 tube(chrome,wx-l*.25,fh,0,wx-l*.276,fh,0,.057);
 for(let v of [-.041,.04])rod(chrome,wx,fh-.435,v,.004,.58);
 }else{
 // A: stone rostrum, wall clock, noticeboard, classroom banner and reading corners.
 const stone=material('granite',512,256,(g,w,h)=>{g.fillStyle='#d7cec0';g.fillRect(0,0,w,h);noise(g,w,h,62)},false);
 for(let [key,col,dy0,width,dep] of [['edge',0x9d5948,.012,6.76,aFit.stage+.10],['stage',stone,.16,6.51,aFit.stage]]){
  put(mould(key,width,dep,dy0,.16),col,0,dy0/2,-Z+.105+dep/2,1,1,1,0,-PI/2);
 }
 for(let side of [-1,1]){
  for(let i=1;i<4;i++)box(0xc8bfb1,0,.132+i*.23,side*(Z-.126),BD-.18,.005,.009);
  for(let i=-Math.floor((X-.13)/.438);i<=Math.floor((X-.13)/.438);i++)box(0xc8bfb1,i*.438,.606,side*(Z-.126),.006,.94,.009);
 }
 const clockFace=material('clock',256,256,(g,w,h)=>{
  g.fillStyle='#3f3027';g.fillRect(0,0,w,h);g.fillStyle='#fffae2';g.fillRect(17,17,222,222);
  g.fillStyle='#402b21';g.textAlign='center';g.font='bold 28px Georgia';
  for(let j=1;j<=12;j++)g.fillText(j,128+87*Math.sin(j*PI/6),137-87*Math.cos(j*PI/6));
  g.strokeStyle='#382b21';g.lineWidth=6;g.beginPath();g.moveTo(74,97);g.lineTo(128,128);g.lineTo(181,72);g.stroke()
 },false);
 pane(clockFace,3.83,band-.028,f+.023,.36,.36);
 pane(plaque('张   贴   栏','#528469','#fff7be',124),3.83,2.44,f+.013,.57,.106);
 box(0xf8efb3,3.83,1.93,f-.019,.57,.927,.038);
 pane(plaque('Fostering Talents and Making them Backbones of China','#23648c','#f7f3eb',81),0,band-.26,f+.015,4.02,.108);
 // Rear board chalk art
 const bw=6.45;
 for(let s of [-1,1]){
  let x=s*(X-1.53);
  pane(notice(s>0?'班级风采':'读书角'),x,1.91,b,.84,1.22,PI);
  pane(notice(s>0?'值日安排':'学习园地'),x,1.89,f,.84,1.22);
 }
 box(0x926d44,0,1.82,b,bw+.085,1.36,.068);
 const mural=lesson68(r,true);
 pane(mural,0,1.82,b-.036,bw,1.293,PI);
 pane(plaque('刻苦    主动     善思    求异','#be1b2a','#f7f4ed',127),0,band-.028,b-.005,bw,.362,PI);
 pane(plaque('Industrious & Initiative    Good at Thinking & Seeking Difference','#225b79','#f7f4ed',90),0,band-.285,b-.006,bw,.136,PI);
 for(let side of [-1,1]){
  let a=side*3.74,brown=0x975124,oak=0xbd8046;
  // Keep the two reading corners above the last chair backs.
  box(brown,a,1.616,b-.006,.89,1.06,.061);
  for(let i of [-1,1]){
   box(oak,a+i*.437,1.625,b-.155,.046,1.09,.328);
   put(boxGeo,oak,a+i*.226,2.336,b-.15,.64,.056,.385,0,0,-i*.696)
  }
  for(let j=3;j<7;j++)box(oak,a,.073+j*.342,b-.16,.91,.039,.33);
  box(oak,a,1.784,b-.153,.035,.675,.3);
  for(let j=3;j<6;j++)for(let i=0;i<(j===3?9:5);i++){
   let h=.19+.111*rand();
   box([0x416878,0xf0dfc4,0x894333,0x4d6954,0xe2b766][(i+j)%5],a-.37+i*.061,.095+j*.342+h/2,b-.176,.055,h,.194)
  }
  if(side>0){
   const banner=material('banner',256,512,(g,w,h)=>{
    g.fillStyle='#ebaf47';g.fillRect(0,0,w,h);g.fillStyle='#8e1421';g.fillRect(14,10,w-28,h-31);
    g.fillStyle='#ffce74';g.textAlign='center';g.font='bold 49px KaiTi';[...'班级凝聚力强'].forEach((k,j)=>g.fillText(k,128,86+j*66))
   },false);pane(banner,a,1.881,b-.356,.525,1.032,PI);
   for(let i=-6;i<=6;i++)rod(0xffc453,a+i*.04,1.345+.005*Math.abs(i),b-.357,.009,.096);
  }
  let print=material('couplet'+side,240,540,(g,w,h)=>{
   g.fillStyle='#73bfcd';g.fillRect(0,0,w,h);g.beginPath();g.ellipse(120,270,159,246,0,0,2*PI);g.fillStyle='#f7f6ec';g.fill();
   g.fillStyle='#1d3f49';g.font='38px KaiTi';
   (side>0?['纸上得来终觉浅','绝知此事要躬行']:['读书破万卷','下笔如有神']).forEach((line,j)=>[...line].forEach((k,i)=>g.fillText(k,133-66*j,143+i*49)))
  },false);
  box(iv,side*(X-.37),C/2,0,.108,C,.435);
  pane(print,side*(X-.431),1.975,0,.449,1.044,-side*PI/2);
 }
 box(iv,0,C-.145,1.539,BD-.18,.29,.328);
 for(let side of [-1,1]){
  let t=side*.736;
  tube(0xb23936,-X+.23,C-.119,t,-.438,C-.119,t,.044);
  box(0xc8c5ba,0,C-.133,t,.929,.254,.924);
  box(0xf3eedf,0,C-.266,t,.989,.041,.978);
  for(let i=-12;i<=12;i++)box(0x898985,i*.023,C-.29,t,.015,.01,.568);
  for(let d of [-1,1]){
   box(0x736f68,d*.404,C-.29,t,.021,.012,.669);box(0x736f68,0,C-.29,t+d*.404,.67,.012,.023)
  }
 }

 }
 // Rounded lacquered beech desktops and moulded handholds.
 function mould(key,w,h,d,r,slot=false){
  if(cache.has(key))return cache.get(key);
  let s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  if(slot){let p=new T.Path();p.absellipse(0,.011,.066,.019,0,PI*2,true);s.holes.push(p)}
  let g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:Q_LOW?3:Q_MED?3:4});g.center();
  let uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h+.5);
  cache.set(key,g);return g
 }
 // V35: moulded polypropylene shells, slotted grip, curved seat and tubular hardware.
 function part(key,build){
  key='pupil35:'+key;if(!cache.has(key))cache.set(key,build());return cache.get(key)
 }
 const enamel=0xe3ddca,aqua=0x4c8183,boot=0x525966,wire=0x55848a,collar=0x707780;
 const grain=material('maple35',1024,512,(g,w,h)=>{
  let seed=157;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#cd9c67';g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){
   g.fillStyle=['#a9571c12','#ffedac12','#98572308'][i%3];g.fillRect(i*116,0,116,h)
  }
  for(let i=0;i<2300;i++){
   const x=rnd()*w,y=rnd()*h,len=18+rnd()*460;g.strokeStyle=i%3?'#88421114':'#fff2bb30';g.lineWidth=.3+rnd()*1.5;
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+6,y+len*.26,x-8,y+len*.7,x+1,y+len);g.stroke()
  }

  for(let j=0;j<680;j++){
   const t=rnd()*h,phase=rnd()*.12;
   g.lineWidth=.34+rnd()*1.65;g.strokeStyle=j%4?'#63371613':'#fff1c82d';g.beginPath();
   for(let x=0;x<=w+16;x+=16){
    const b=(x-346)/263,bulge=16*Math.exp(-b*b)*Math.sin(.018*t);
    g.lineTo(x,t+bulge+1.7*Math.sin(x*.016+t*.06+phase)+.9*rnd())
   }g.stroke()
  }
  for(let i=0;i<75;i++){let u=rnd()*w,v=rnd()*h;g.strokeStyle=i%3?'#fff2d733':'#45271223';g.lineWidth=.4+rnd();g.beginPath();g.moveTo(u,v);g.lineTo(u+14+rnd()*57,v+rnd()*12-6);g.stroke()}
  noise(g,w,h,6)
 });
 function outline(w,h,r,b=r){
  const p=new T.Shape(),x=w/2,y=h/2;
  p.moveTo(-x+b,-y);p.lineTo(x-b,-y);p.quadraticCurveTo(x,-y,x,-y+b);p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);
  p.lineTo(-x+r,y);p.quadraticCurveTo(-x,y,-x,y-r);p.lineTo(-x,-y+b);p.quadraticCurveTo(-x,-y,-x+b,-y);return p
 }
 function press(p,d,b){
  const g=new T.ExtrudeGeometry(p,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:Q_LOW?1:Q_MED?2:3,curveSegments:Q_LOW?4:Q_MED?6:8});g.translate(0,0,-d/2);return g
 }
 const boardGeo=part('maple',()=>{
  const p=outline(.589,.41,.019),hole=new T.Path();
  hole.absellipse(0,-.167,.133,.008,0,2*PI,true);p.holes.push(hole);
  const g=press(p,.016,.0038),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.6,.5+uv.getY(i)/.42);return g
 });
 // Slice each face into narrow bands before bending it, including the rim of the handhold.
 function shell(name,w,h,r,b,seat=false,slot=false){
  return part(name,()=>{
   const p=outline(w,h,r,b);
   if(slot){const hole=new T.Path();hole.absellipse(0,-.004,.057,.022,0,PI*2,true);p.holes.push(hole)}
   const raw=press(p,.014,.0035),a=raw.attributes.position,out=[];
   function cut(poly,x,side){
    let v=[],q=poly.at(-1);
    for(const t of poly){
     let i=(q.x-x)*side>=0,j=(t.x-x)*side>=0;
     if(i!==j)v.push(q.clone().lerp(t,(x-q.x)/(t.x-q.x)));
     if(j)v.push(t);q=t
    }return v
   }
   for(let i=0;i<a.count;i+=3){
    let poly=[0,1,2].map(j=>V().fromBufferAttribute(a,i+j));
    for(let k=-7;k<=8&&poly.length;k++){
     const x=k*.026,band=cut(poly,x,-1);poly=cut(poly,x,1);
     for(let j=2;j<band.length;j++)for(const v of [band[0],band[j-1],band[j]])out.push(v.x,v.y,v.z+v.x*v.x*(seat?.38:-.78))
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.computeVertexNormals();g.userData.polished=true;raw.dispose();return g
  })
 }
 const head=shell('grip',.391,.102,.055,.006,false,true),slat=shell('rib',.391,.051,.004,.004),lumbar=shell('base',.391,.094,.006,.046);
 const pad=shell('pad',.39,.041,.006,.006,true),lip=shell('lip',.39,.054,.007,.038,true);
 const crook=part('crook',()=>new T.TubeGeometry(new T.CatmullRomCurve3([[.04,.385],[.18,.385],[.212,.396],[.225,.424],[.216,.464],[.186,.507],[.185,.57]].map(([z,y])=>V(0,y,z))),16,.015,8,false));
 const bracket=part('gusset',()=>{
  const p=new T.Shape();p.moveTo(-.157,0);p.lineTo(.157,0);p.bezierCurveTo(.074,-.006,.066,-.069,0,-.069);p.bezierCurveTo(-.066,-.069,-.074,-.006,-.157,0);
  return press(p,.009,.002)
 });
 const vent=part('vent',()=>{
  let p=outline(.336,.15,.008,.021);
  for(let i=-6;i<=6;i++)for(let j=0;j<4;j++){
   let q=new T.Path();q.absarc(i*.018,.027-j*.016,.0042,0,PI*2,true);p.holes.push(q)
  }
  return new T.ShapeGeometry(p,3)
 });
 const ring=part('basket',()=>{
  const p=outline(.49,.27,.04),pts=p.getPoints(5);pts.pop();
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(q.x,0,q.y)),true),40,.009,6,true)
 });
 function foot(X,Z,len){
  tube(aqua,X,.032,Z-len,X,.032,Z+len,.026);
  for(let s of [-1,1]){
   tube(boot,X,.031,Z+s*(len-.024),X,.031,Z+s*(len+.012),.029);
   put(ballGeo,boot,X,.031,Z+s*(len+.012),.058,.058,.035);
   box(0x353b42,X,.007,Z+s*(len-.003),.048,.013,.05)
  }
 }
 // Mechanics, wiring, surface-mounted fittings and time-to-exam sign.
 const corridor=-l;
 const cameraX=l*(X-.81);
 box(iv,cameraX,C-.16,f+.07,.163,.25,.18);
 put(ballGeo,iron,cameraX,C-.268,f+.11,.145,.139,.155);
 put(ballGeo,0x172025,cameraX-l*.026,C-.276,f+.167,.081,.078,.07);
 box(0xd8d5c8,0,band+.214,f+.004,BD-.39,.018,.025);
 for(let s of [-1,1]){
  let a=s*(isA?3.09:2.66);
  box(0xddd9cc,a+.13,band+.04,f+.015,.018,.37,.025);
  box(0xf3f1e7,a+.13,band-.14,f+.026,.09,.1,.046);
  for(const k of [-1,1])box(iron,a+.13+k*.016,band-.14,f+.051,.007,.018,.004);
 }
 if(!isA){
  const xx=corridor*3.38;
  const sign48=material('exam48',512,384,(g,w,h)=>{
   g.fillStyle='#bba47a';g.beginPath();g.roundRect(3,6,505,372,113);g.fill();
   g.fillStyle='#143573';g.beginPath();g.roundRect(13,16,485,352,104);g.fill();
   g.fillStyle='white';g.font='28px Microsoft YaHei';g.fillText('常德芷兰实验学校',141,70);
   g.font='bold 50px KaiTi';g.fillText('决战高考',65,147);g.fillText('为梦想而战',151,207);
   g.font='31px Microsoft YaHei';g.fillText('距离高考还有',32,298);g.fillText('天',426,298);
   for(let j=0;j<3;j++){g.fillStyle='#fff9ec';g.fillRect(236+j*61,245,57,78);g.font='bold 54px Georgia';g.fillStyle='#172338';g.fillText('315'[j],245+61*j,301)}
  },false);sign48.alphaTest=.45;
  pane(sign48,xx,2.24,f+.049,.87,.65);
  pane(notice('班级日志'),xx,1.63,f+.028,.797,.498);
  box(0xc6ad73,xx+corridor*.51,1.7,f+.027,.17,.108,.046);
  for(let i=-1;i<=1;i++)box(0xeee0b4,xx+corridor*.51+i*.048,1.7,f+.058,.033,.066,.015);
  for(let z0 of [f-.018,b+.018]){
   for(let j=0;j<3;j++)box(0xc9c7be,0,.34+j*.246,z0,BD-.24,.004,.008);
   for(let i=-10;i<=10;i++)box(0xd6d2c8,i*.46,.595,z0,.005,.92,.009)
  }
 }
 const packColors=[0x242c3e,0x2f4148,0x303236,0xaf8983,0x6b7780];
 const ring48=part('eye48',()=>new T.TorusGeometry(.022,.0021,6,28));
 if(!isA){
  const fanZ=l*(Z-.47);
  const fanU=corridor*(X-.998);
  const motor=C-.58;
  {
   const u=fanU,zz=fanZ;
   tube(iron,u,motor,zz,u,motor+.23,zz+l*.17,.017);
   box(iron,u,motor+.34,zz,.19,.14,.105);
   for(let n=0;n<3;n++){const a=n*2*PI/3;put(ballGeo,0x525254,u+Math.cos(a)*.103,motor+.104*Math.sin(a),zz+l*.028,.233,.123,.026,0,0,a)}
   for(let n=0;n<6;n++)put(ring48,iron,u,motor,zz-l*(.11-.014*n),2+n*1.86,2+n*1.86,1);
   for(let n=0;n<28;n++){
    const a=n*2*PI/28;tube(iron,u,motor,zz-l*.106,u+.25*Math.sin(a),motor+.25*Math.cos(a),zz-l*.038,.002)
   }
   put(ballGeo,iron,u,motor,zz-l*.095,.11,.11,.061)
  }
 }
 function tissue48(x,h,z,i){
  const skin=i%3?0xe2d6c1:0xa6cb47;
  put(easedBox(.164,.071,.102,.015),skin,x,h+.036,z,1,1,1);
  const label=material('tissueLabel48'+i%2,320,94,(g,w,h)=>{
   g.fillStyle=i%2?'#99bf35':'#d7ceb2';g.fillRect(0,0,w,h);
   g.fillStyle='#fcf7e5';g.font='italic bold 54px KaiTi';g.fillText('柔  纸',65,63);
   g.fillStyle='#487358';g.font='15px sans-serif';g.fillText('PURE    100',222,73)
  },false);
  pane(label,x,h+.036,z+.052,.139,.044);
  pane(label,x,h+.036,z-.052,.139,.044,PI);
  put(ballGeo,0x837f69,x,h+.071,z,.088,.004,.025);
  for(let k=-1;k<2;k++)put(boxGeo,iv,x+k*.014,h+.091,z,.034,.045,.003,k*.6,.23*k,-k*.41)
 }
 function pack48(u,cz,seed){
  const fabric=packColors[seed%5];
  put(easedBox(.32,.385,.146,.058),fabric,u,.668,cz+.332,1,1,1,0,.107);
  put(easedBox(.279,.16,.067,.032),fabric,u,.605,cz+.407,1,1,1,0,.106);
  box(0x171b20,u,.659,cz+.451,.229,.009,.006);
  box(chrome,u+.088,.643,cz+.456,.012,.031,.004);
  box(0x948c7f,u,.753,cz+.42,.079,.022,.008);
  for(let k of [-1,1]){
   tube(fabric,u+k*.096,.82,cz+.366,u+k*.115,.94,cz+.24,.014);
   tube(fabric,u+k*.115,.94,cz+.24,u+k*.124,.602,cz+.152,.012);
   box(iron,u+k*.121,.75,cz+.168,.038,.048,.018)
  }
 }
 function workbook48(x,y,z,ang,seed){
  const mat=material('revision48'+seed%3,512,704,(g,w,h)=>{
   g.fillStyle='#f4f1e5';g.fillRect(0,0,w,h);
   g.fillStyle='#2a3434';g.font='bold 23px SimSun';g.fillText(['动量守恒定律　综合练习','函数与导数　专题训练','高三英语　阅读理解'][seed%3],111,47);
   g.font='13px SimSun';g.fillText('班级　　　　　　　　　姓名　　　　　　　　　学号',43,78);
   for(let j=0;j<32;j++){
    const row=104+j*18;
    g.fillStyle=j%7?'#474844':'#111111';
    if(!(j%7)){g.font='bold 13px SimSun';g.fillText(['一、选择题（每小题只有一个正确答案）','二、根据题中所给条件判断下列说法','三、请按题意完成下列计算并写出过程'][j%3],36,row);continue}
    g.font='12px SimSun';
    const lines=['物体由静止开始做匀加速直线运动，求经过指定位置时的瞬时速度。','A．加速度保持不变　　B．速度均匀变化　　C．位移与时间成正比','如图所示，分析图像与坐标轴围成的面积在物理问题中的意义。','已知函数在区间上的最大值与最小值，试讨论参数的取值范围。','设直线与曲线相切于点 P，写出切线方程，并求三角形的面积。','请在答题卡指定区域内作答。解答应写出文字说明和必要的推理过程。','Choose the best answer and write it on your answer sheet.','It is important to explore new ideas and learn from practice.','Read the following passage and complete the sentences below.'];
    g.fillText(lines[seed%3*3+j%3],38,row,430);
   }
   g.strokeStyle='#444';g.fillStyle='#f4f1e5';g.fillRect(323,317,167,104);g.beginPath();g.moveTo(350,327);g.lineTo(350,402);g.lineTo(482,402);g.moveTo(350,384);g.lineTo(470,332);g.stroke();
   g.font='14px Georgia';g.fillText('v',337,335);g.fillText('t',476,417);noise(g,w,h,5)
  },false);
  const ruled=material('notes49'+seed%4,512,704,(g,w,h)=>{
   g.fillStyle=['#fffbeb','#f6f9fb','#faf6ed','#f1f6f2'][seed%4];g.fillRect(0,0,w,h);
   g.fillStyle='#95acc3';for(let j=0;j<25;j++)g.fillRect(23,64+j*25,466,1);
   g.fillStyle='#bf8083';g.fillRect(51,31,1,649);
   g.font='italic 18px KaiTi';g.fillStyle='#334b73';
   for(let j=0;j<4+seed%9;j++)g.fillText(['①  由题意可得，设时间为 t','讨论：当 x > 0 时','The more we learn, the more we see.','整理笔记    重点复习','结合上下文分析',' f(x) = ax² + bx + c','由上式代入可得'][j%7],65,86+j*25);
  },false);
  const sheet=part('leaf49'+seed%3,()=>{
   const g=new T.PlaneGeometry(.151,.224,Q_LOW?6:18,Q_LOW?2:4),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const d=p.getX(i)/.151+.5;p.setZ(i,(.005+.002*(seed%3))*Math.sin(d*PI))}
   g.computeVertexNormals();return g
  });
  for(const k of [-1,1]){
   for(let j=0;j<3;j++)put(boxGeo,j===0?0xe8e1c9:0xfffbee,x+k*.075,y+.00165*j+.00085,z+j*.0008,.149,.0016,.224,j*.007*k);
   put(sheet,k===ang?mat:ruled,x+k*.0755,y+.005,z,1,1,1,0,-PI/2)
  }
  if(seed%5===1)return;
  const a=ang*(.09+.052*(seed%5)),xx=x-ang*.078,yy=y+.015+.002*(seed%3),zz=z-.074+.005*(seed%7);
  tube([0x213959,0x992a26,0x26302f][seed%3],xx-a*.064,yy,zz,xx+a*.064,yy,zz+.128,.0048);
  tube(chrome,xx-a*.064,yy,zz,xx-a*.076,yy,zz-.012,.002)
 }

 const dim=isA?aDim():classDim(),ink=[0xb4403b,0x508c72,0x607da1,0x515880,0xcda273,0x588040];

 const salt=isA?371:alt?251:winRight?137:79;
 function roll(i,j){let n=Math.sin((i+salt)*37.194+j*73.43)*43758.5453;return n-Math.floor(n)}
 function jacket(i){return slots79[i%6]}











 function book(x,h,z,i,rot=0,f=.5){
  const t=i<6?.009+.007*f:i<13?.005+.005*f:.0035+.003*f,w=[.172,.181,.158,.189][i%4],d=w*1.37;
  const col=ink[i%6],sn=Math.sin(rot),cs=Math.cos(rot);
  put(boxGeo,col,x,h+t/2,z,w,t,d,rot);
  put(boxGeo,f>.5?0xfff9e7:0xf4f0e5,x+.002*cs,h+t/2,z-.002*sn,w-.002,t-.001,d+.0004,rot);
  put(boxGeo,0xf4eee0,x-w*.502*cs,h+t/2,z+w*.502*sn,.001,t*.82,d*.43,rot);
  top(jacket(i),x,h+t+.00015,z,w,d,rot);
  return h+t+.0002
 }
 function pile(i,bx,bz,h){
  const n=6,angle=(roll(i,2)-.5)*.28;
  const ids=Array.from({length:6},(_,j)=>(i+j+1)%6);

  const base=deskProps68,stack={bottom:h,books:[]};
  for(let j=0;j<n;j++){
   const item={bottom:h};stack.books.push(item);
   deskProps68={...base,stack,item};
   h=book(bx+.024*(roll(i,41+j)-.5),h,bz+.032*(roll(i,61+j)-.5),ids[j],angle+.22*(roll(i,81+j)-.5),roll(i,100+j));
   item.height=h-item.bottom
  }
  deskProps68=base;base.stackTop=stack;stack.original=h;
  return h
 }
 const paper=material('paper',256,306,(g,w,h)=>{
  g.fillStyle='#fffdf6';g.fillRect(0,0,w,h);g.fillStyle='#395445';g.font='bold 16px Microsoft YaHei';g.fillText('单元练习',98,27);
  for(let j=0;j<24;j++){g.fillStyle='#65737d';g.fillRect(18,43+10*j,j%4===3?145:216,1.6);g.fillStyle='#a0acb1';g.fillRect(19,46+j*10,184,1)}
 });
 for(let row=0;row<(isA?dim.rows:8);row++)for(let col=0;col<dim.cols.length;col++){
  if(isA&&row===dim.rows-1&&col===dim.cols.length-1)continue;
  let idx=row*dim.cols.length+col,sg=roll(idx,0)<.5?1:-1,u=dim.cols[col],v=dim.first+(dim.last-dim.first)*row/(isA?dim.rows-1:7),cz=v+(isA&&row===dim.rows-1?.38:row===7?.396:.375+rand()*.028);
  let seat=idx%3===0?0x9da4ad:0x81858c,seed=Math.floor(rand()*87);
  let scuff=(su,sv,sw,sd)=>shadow(u+su,v+sv,sw,sd,.7874);
  // Rescale the top, perforated drawer, legs and wire basket together, not the chair.
  const starts=isA?new Map([...groups].map(([k,g])=>[k,g.list.length])):null;
  shadow(u,v+.17,1.06,1.49);
  put(boardGeo,grain,u,.774,v,1,1,1,0,-PI/2);
  box(0x91512e,u,.775,v+.167,.285,.006,.026);
  box(0xf3c88b,u,.779,v+.17,.254,.001,.002);
  box(0xba7c44,u,.761,v,.566,.006,.388);
  // Open-front steel drawer and punched side panels.
  box(enamel,u,.582,v,.525,.018,.336);
  box(0xa59375,u,.593,v,.499,.005,.315);
  box(enamel,u,.666,v-.163,.516,.156,.012);
  box(0xc0ac8b,u,.58,v+.166,.521,.013,.008);
  for(let s of [-1,1]){
   let X=u+s*.275;
   for(let face of [-1,1])put(vent,enamel,u+s*.259,.66,v,1,1,1,face*PI/2);
   put(bracket,enamel,X,.753,v,1,1,1,s*PI/2);
   foot(X,v,.185);
   tube(aqua,X,.036,v,X,.446,v,.022);
   box(enamel,X,.575,v,.036,.26,.043);
   rod(collar,X,.45,v,.025,.041);
   for(let y of [.474,.503,.532,.701])tube(y===.503?chrome:iron,X,y,v,X+s*.021,y,v,.004);
   box(boot,X+s*.01,.725,v,.01,.016,.006);
   for(let j=0;j<4;j++)box(wire,u+s*.244,.218,v-.095+j*.063,.003,.174,.003);
   for(let j=0;j<10;j++)box(wire,u-.201+j*.045,.218,v+s*.135,.003,.174,.003);
   for(let h of [.137,.3])box(aqua,u+s*.258,h,v,.034,.016,.019)
  }
  for(let h of [.137,.3])put(ring,aqua,u,h,v,1,1,1);
  for(let j=0;j<8;j++)box(wire,u-.192+j*.055,.136,v,.005,.005,.272);
  deskProps68={idx,u,v,fixed:true};  if(!isA||idx%3===2)for(let j=0;j<3+idx%4;j++){
   let a=u-.187+j*.015,h=.263+.018*((idx+j)%4);
   box(ink[(idx+j)%6],a,.144+h/2,v,.014,h,.226);
   box(0xfff2d6,a,.144+h/2,v+.006,.012,h-.005,.22);
   box(0xf5e7cc,a,.194,v-.114,.011,.022,.003);if(j===2+idx%4)pane(jacket(idx+j),a+.0072,.144+h/2,v,.225,h,PI/2);
  }
  for(let j=0,h=.604;j<1+idx%4;j++)h=book(u+.02,h,v+.047,(j+idx)%15);deskProps68=null;
  if(isA){
   const shrink=aFit.desk/.597;
   for(const [key,g] of groups)for(let i=starts.get(key)||0;i<g.list.length;i++){
    const e=g.list[i].elements;
    e[0]*=shrink;e[4]*=shrink;e[8]*=shrink;e[12]=u+(e[12]-u)*shrink
   }
  }
  // Seven individually contoured blades, rounded waterfall edge and swept back.
  seat=[0x85898e,0x95999f,0x777d84,0x898d94][idx%4];
  shadow(u,cz,.69,.73);shadow(u,v,.65,.49,.595);
  for(let s of [-1,1]){
   const X=u+s*.161;
   foot(X,cz,.153);
   rod(aqua,X,.151,cz,.022,.247);rod(collar,X,.269,cz,.025,.037);
   rod(enamel,X,.339,cz,.017,.123);
   tube(chrome,X,.29,cz,X+s*.02,.29,cz,.004);
   put(crook,enamel,X,0,cz,1,1,1);
   box(boot,X,.411,cz,.047,.047,.313);
   box(wire,u,.167,cz+s*.133,.302,.005,.005);
   box(wire,u,.225,cz+s*.133,.302,.005,.005);
   for(let j=-3;j<=3;j++)box(wire,u+j*.046,.196,cz+s*.133,.003,.059,.003);
   box(wire,X,.167,cz,.005,.005,.267);
   put(boxGeo,boot,u+s*.142,.692,cz+.202,.018,.318,.017,0,.148)
  }
  for(let j=-3;j<=3;j++){
   const t=j*.052;
   put(j===-3?lip:pad,seat,u,.434+.62*t*t,cz+t,1,1,1,0,-PI/2+1.24*t);
   box(wire,u+j*.046,.167,cz,.004,.004,.27)
  }
  deskProps68={idx,u,v,fixed:true};  if(idx%3!==1)for(let j=0,h=.172;j<2+idx%3;j++)h=book(u,h,cz,(idx+j)%15,PI/2);deskProps68=null;
  put(lumbar,seat,u,.568,cz+.203,1.04,.96,1,0,.148);
  for(let j=0;j<3;j++)put(slat,seat,u,.648+j*.0643,cz+.215+j*.010,1.04,.96,1,0,.148);
  put(head,seat,u,.858,cz+.246,1.04,.96,1,0,.148);
  if(idx%5===0)put(boxGeo,iv,u,.892,cz+.263,.043,.021,.001,0,.148);
  deskProps68={idx,u,v};
  if(isA){
   if(idx%6===3||idx===7)box(idx===7?0xb8c8d5:0x83baca,u,.789,v,aFit.desk-.036,.005,.386);
   pile(idx,u+.09+.029*roll(idx,4),v-.05+.08*roll(idx,5),idx%6===3||idx===7?.792:.788);
   if((idx*3+row)%13===1){rod(0xabcddd,u-.19,.88,v-.104,.033,.184);rod(0xe8f6ff,u-.19,.876,v-.104,.034,.067);rod(0xb4cadd,u-.19,.983,v-.104,.019,.03);rod(0xec7166,u-.19,1.004,v-.104,.022,.015)}
   if(dim.pitchZ>.986&&row!==dim.rows-1&&((idx+row*3)%9===5||idx===13)){
    let col=idx===13?0xd6a3a0:idx===5?0x1d2530:0x303952;
    put(mould('bag',.326,.408,.122,.076),col,u,.607,cz+.305,1,1,1,0,.09);
    put(mould('zip',.284,.153,.035,.045),0x454b5a,u,.546,cz+.378,1,1,1);
    box(chrome,u,.61,cz+.40,.214,.008,.008);
    for(let s of [-1,1])tube(col,u+s*.103,.802,cz+.32,u+s*.109,.852,cz+.185,.013)
   }
   deskProps68=null;continue;
  }
  let h=.788;
  if(seed%7===2&&row!==7&&row%2===0)pack48(u,cz,seed);
  {
   let bx=u+sg*(.153+.014*roll(idx,4)),bz=v-.056+.094*roll(idx,5);
   scuff(bx-u,bz-v,.346,.409);h=pile(idx,bx,bz,h);
   if((seed%6===5&&idx%4===1)||idx===49||idx===35){const old=deskProps68;deskProps68={...old,tissue:true};tissue48(bx,h,bz,idx);deskProps68=old}
  }
  if(roll(idx,126)>.42){
   scuff(-sg*.105,.041,.54,.374);
   let q=u-sg*.129;workbook48(q,.789,v+.038+roll(idx,123)*.036,sg,seed%3?seed:seed+1);
  }
  if((seed%5===1&&idx%3!==1)||idx===23){
   let px=u-sg*.175;
   scuff(px-u,-.14,.176,.161);
   const label=[0x225247,0xbc3930,0xc5cec0,0x57646b][idx%4];
   if(idx%2===0){
    rod(0x2b323a,px,.891,v-.14,.035,.205);
    rod(0x525864,px,1.012,v-.14,.036,.033);
    rod(chrome,px,.993,v-.14,.036,.004)
   }else{
   const tall=idx%3===1;
   rod(tall?0x394851:0xa5bdc3,px,.889,v-.14,.034,.20);
   for(let k=0;k<4;k++)rod(tall?iron:0xe4ecec,px,.819+k*.012,v-.14,.035,.004);
   rod(label,px,.912,v-.14,.035,.055);
   rod(white,px,.936,v-.14,.0354,.004);
   rod(chrome,px,.989,v-.14,.032,.012);
   rod(label,px,1.007,v-.14,tall?.034:.021,.027)
   }
  }else if(seed%3===0){
   let q=u-sg*.079;
   put(easedBox(.201,.071,.084,.024),packColors[seed%5],q,.824,v-.14,1,1,1);tube(chrome,q-.076,.861,v-.14,q+.076,.861,v-.14,.003);box(iron,q+.066,.863,v-.123,.009,.005,.037)
  }
  deskProps68=null;
 }
}


// B office: u increases to your right as you enter, t runs from the hall to the outside window.
let offices=[],officeWindows=[];
// Preserve the 20 cm gap from the finished wall to the outer edge of the chair back.
// Only the desktop depth depends on the room width; the furniture is not scaled.
function deskDims(w,depth,building){
 const half=w/2-1.05,step=building==="A"?2.12:1.76,lane=depth/2+.66;
 return {half,step,lane,chair:w/2-.56,slide:.64,length:3*step}
}
function toggleChairs(){
 const r=inOffice();if(!r)return;if(sitting||officeSeat80()){message('请先离开座椅');return}
 const pull=r.tucked;
 const next=r.stations.map(p=>{
  let X=r.c+r.dir*p.side*(r.dims.chair-(pull?0:r.dims.slide));
  return [X-.27,X+.27,p.hit[2],p.hit[3]];
 });
 if(next.some(([a,b,c,d])=>x>a-.193&&x<b+.193&&z>c-.193&&z<d+.193)){
  message('请先离开椅子的位置再操作');return
 }
 r.tucked=!pull;
 r.stations.forEach((p,i)=>{p.hit.splice(0,4,...next[i]);p.seat.position.x=-p.side*(r.tucked?r.dims.slide:0)});
 dirty=true;
}
function inOffice(){if(flight)return;return offices.find(r=>r.fl===(ground?-1:level())&&x>r.a&&x<r.b&&(r.front-z)*r.dir>0&&(r.front-z)*r.dir<r.depth)}
function officeView(which,u,t,a,pitch,building="B"){
 const r=offices.find(r=>r.fl===2&&r.which===which&&r.building===building);
 return [r.c+r.dir*u,r.front-r.dir*t,r.y,(r.dir<0?PI:0)+a,pitch]
}
function westOffice(f,y){
 const a=-I,b=-sidePlan().outer,depth=Math.max(8.6,1.18*cfg.officeWidth*BD/(b-a));
 if(f>=0)plans[f].rooms.push([a,b,BT-depth,BT,2]);
 office(a,b,BT,1,y,depth,'B',f);
}
function office(a,b,front,dir,y,BD,building,fl=story){
 const c=(a+b)/2,w=b-a,back=front-dir*BD,C=H-.26,ang=dir===1?0:PI;
 const west=front===BT,which=west?'阶梯教室旁':dir<0?'中间':c<0?'左翼':'右翼',doorSide=(c<0?1:-1)*dir,
  door=(w/2-.84)*doorSide,couch=-.615*doorSide,dx=c+dir*door,mid=c+dir*couch;
 let r={fl,a,b,c,w,front,dir,y,depth:BD,building,which,door,couch,dx,mid,back,stations:[],dims:deskDims(w,BD,building),tucked:false};r.west=west;
 const sealed=west&&fl===-1;r.sealed=sealed;offices.push(r);
 const wall=0xfbf8ef,metal=0x637681;
 if(west){
  const half=Math.min(1.53,w/2-1.05);
  Object.assign(r.dims,{half,chair:half+.51});
 }
 const plan=fl<0?{indoor:first.pads,furniture:first.barriers}:plans[fl];
 if(fl<0){
  first.west=r;
  // This ground-floor room is closed, including jumps and landing checks.
  if(sealed)plan.furniture.push([a,b,back,front]);
  plan.furniture.push([a,a+.09,back,front],[b-.09,b,back,front],[a,b,back,back+.16]);
 }
 function walk(l,h,m,n){plan.indoor.push([l,h,Math.min(m,n),Math.max(m,n)])}
 function block(u,t,W,L){let X=c+dir*u,Z=front-dir*t;const hit=[X-W/2,X+W/2,Z-L/2,Z+L/2];plan.furniture.push(hit);return hit}
 function B(m,u,h,t,W,H,L){box(m,c+dir*u,y+h,front-dir*t,W,H,L)}
 walk(a+.09,b-.09,front-dir*.15,back+dir*.15);
 if(!sealed)walk(dx-.521,dx+.521,front+dir*.031,front-dir*.225);
 for(let [u,v] of [[-w/2,door-.521],[door+.521,w/2]])block((u+v)/2,.08,v-u,.16);
 block(couch,.583,1.937,.858);
 const {lane,half,step:bay,chair,length}=r.dims;
 block(0,lane,2*half,length);
 for(let j=-1;j<=1;j++)for(let side of [-1,1]){
  let t=lane+j*bay;
  const hit=block(side*chair,t,.54,.56);hit.chair80=r;
  r.stations.push({side,t,row:j,hit})
 }
 // Wall cavities, floor and exterior window.
 rect(0xdad9d2,a,b,front,back,y-.19,.19);
 rect(0xfafaf8,a,b,front,back,y+C,fl<0?-y-C-.19:H-C-.006);
 for(let s of [-1,1]){
  B(wall,s*(w/2-0.045),C/2,BD/2,.09,C,BD);
  B(0x76756d,s*(w/2-0.103),.068,BD/2,.025,.136,BD-.26);
 }
 B(wall,0,.49,BD-.077,w,.98,.154);
 B(tile,0,C-.144,BD-.077,w,.288,.154);
 B(blue,0,.542,BD+.025,w-.26,.717,.062);
 const clear78=r.open78=Math.min(3.84,w*.60),pier78=(w-clear78)/2;
 for(const side of [-1,1]){
  const u=side*(clear78+pier78)/2;
  B(tile,u,C*.5+.418,BD-.062,pier78,C-1.124,.124);
  B(wall,u,C*.5+.418,BD-.147,pier78,.001+C-1.124,.05);
  B(0xdadbd6,side*(clear78/2+.016),C*.5+.418,BD-.09,.036,C-1.124,.189);
 }
 B(white,0,.982,BD-.072,clear78+.19,.077,.36);
 const panesAcross=4;
 for(let j=0;j<=panesAcross;j++)B(metal,(j/panesAcross-.5)*clear78,(C+.69)/2,BD-.079,j===2?.063:.048,C-1.22,.093);
 for(let h of [1.02,C-.82,C-.287])B(metal,0,h,BD-.078,clear78+.04,.05,.114);
 const frosted=sealed?resource55('officeFrost94',()=>new T.MeshBasicMaterial({
  map:labGlass67().map,side:T.DoubleSide,transparent:false,depthWrite:true
 })):null;
 if(sealed)pane(frosted,c,y+(C+.71)*.5,back+dir*.075,clear78,C-1.29,ang);
 else pane(glass,c,y+C-.55,back+dir*.079,clear78-.02,.533,ang);
 pane(smoked50,c,y+(C+.71)*.5,back-dir*.014,clear78,C-1.29,dir===1?PI:0);
 for(const side of [-1,1]){
  B(metal,side*.047,1.64,BD-.164,.019,.155,.022);
  for(const h of [1.568,1.712])B(metal,side*.047,h,BD-.131,.019,.018,.061);
  put(corners,tile,c+side*(w/2-.13),y+.18,back-dir*.027,.46,.46,.084,0,0,side===1?PI/2:0);
 }

 // The front wall has just two openings: an open doorway and the sliding window above the sofa.
 const hole=1.846,base=1.146,height=1.39;
 function strip(l,h,lo,hi){if(h-l>.001)B(tile,(l+h)*.5,(lo+hi)/2,.078,h-l,hi-lo,.156)}
 let cuts=[{u:door,v:.54,lo:0,hi:3.02},{u:couch,v:hole/2,lo:base,hi:base+height}].sort((p,q)=>p.u-q.u),edge=-w/2;
 for(let p of cuts){strip(edge,p.u-p.v,0,C);if(p.lo)strip(p.u-p.v,p.u+p.v,0,p.lo);strip(p.u-p.v,p.u+p.v,p.hi,C);edge=p.u+p.v}
 strip(edge,w/2,0,C);
 for(let s of [-1,1])B(steel56,door+s*.544,1.136,.055,.081,2.272,.234);
 lightsOver56(dx,y,front,ang,1.08,.156,.77,sealed);
 if(sealed)pane(frosted,dx,y+2.626,front-dir*.15,1.02,.69,ang);
 B(dado50,couch,.536,-.019,2.052,1.071,.039);B(trim,couch,.088,-.038,2.052,.176,.045);
 if(building==="B"&&fl===1){strip(couch-hole/2,couch+hole/2,base,base+height)}else{
 B(0xf6f7f5,couch,base-.042,.073,hole+.14,.07,.296);
 for(let s of [-1,1]){
  B(metal,couch+s*(hole/2-.027),base+height*.5,.084,.06,height,.116);
  B(metal,couch,base+height*(s+1)*.5,.084,hole,.068,.129);
 }
 let panes=[];
 for(let hand of [-1,1]){
  const sash=new T.Mesh(planeGeo,leafMat(hand));
  sash.material.forceSinglePass=true;sash.scale.set(hole*.5-.04,height-.057,1);
  sash.position.set(mid+hand*(hole*.25-.04),y+base+height*.5,front-dir*.084+hand*.022);
  world.add(sash);panes.push(sash)
 }
 let win={panes,mid,z:front-dir*.084,bottom:y,hole,label:'办公室',open:0,target:0,hand:0,room:r};
 if(sealed)pane(frosted,mid,y+base+height*.5,front-dir*.12,hole-.052,height-.044,ang);
 else {officeWindows.push(win);r.win=win}
 }
 // Thin ceiling panels, an oak threshold and open door folded back on the short side.
 const entry=swingLeaf(r,dx,dir,-Math.sign(c-dx),front,fl,sealed?'fixedLab':'office');
 if(!sealed)swings.push(entry);
 B(0x948471,door,.004,.086,1.01,.008,.156);
 for(let j of [-1,0,1]){
  let t=BD*.5+j*BD*.309;
  B(0xb2b9b6,0,C-.028,t,.72,.056,1.18);
  B(lamp,0,C-.061,t,.673,.018,1.133)
 }
}
// Soft bevels on the leather cushions, office chairs and desk edges.
function easedBox(w,h,d,r){
 const key='ease:'+ [w,h,d,r].join(':');
 if(cache.has(key))return cache.get(key);
 const sg=Q_LOW?3:Q_MED?4:6;
 let geom=new T.BoxGeometry(1,1,1,sg,sg,sg),pos=geom.attributes.position,normal=geom.attributes.normal;
 const unit=(a,size)=>Math.abs(a)<.001?0:Math.sign(a)*((size/2-r)+r*(3*Math.abs(a)-.5));
 for(let i=0;i<pos.count;i++){
  let p=V(unit(pos.getX(i),w),unit(pos.getY(i),h),unit(pos.getZ(i),d));
  let c=V(clamp(p.x,-w/2+r,w/2-r),clamp(p.y,-h/2+r,h/2-r),clamp(p.z,-d/2+r,d/2-r));
  let n=p.sub(c).normalize();c.addScaledVector(n,r);pos.setXYZ(i,c.x,c.y,c.z);normal.setXYZ(i,n.x,n.y,n.z)
 }
 cache.set(key,geom);return geom
}
// Room-local light: diffuse sky at the outer window, warm overheads, soft contact with fixed furniture.
function officeLight67(r,g){
 const {w,depth,dirs,dims}=r;
 const tag=['staff67',w,depth,dims.step,H,r.couch].join('/');
 g.traverse(obj=>{
  if(!obj.isInstancedMesh)return;
  const src=obj.material;
  if(src.transparent||src.userData.luminous||!src.isMeshBasicMaterial)return;
  obj.material=resource55(tag+'/'+src.id,()=>{
   const m=new T.MeshBasicMaterial({map:src.map,side:src.side,color:src.color});
   m.customProgramCacheKey=()=>'staff-light-67';
   m.onBeforeCompile=sh=>{
    sh.uniforms.size67={value:new T.Vector4(w*.5,depth,dims.half,dims.step)};
    sh.uniforms.couch67={value:r.couch};
    sh.vertexShader='varying vec3 pt67,n67,eye67;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     pt67=(instanceMatrix*vec4(position,1.)).xyz;
     n67=normalize(mat3(instanceMatrix)*normal);
     eye67=vec3(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);`);
    sh.fragmentShader='varying vec3 pt67,n67,eye67;uniform vec4 size67;uniform float couch67;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p=pt67,n=normalize(n67),view67=normalize(eye67-p);
     float a=abs(p.x),t=-p.z,h=p.y,side=size67.x-a,dep=size67.y;
     float lane=dep*.5+.66, bay=size67.w;
     float inside=1.-smoothstep(-.06,.46,max(a-size67.z,abs(t-lane)-1.5*bay));
     float nearwall=min(side,min(dep-t,t));
     float glow=0.,spec=0.;
     for(int i=-1;i<2;i++){
      vec3 l=vec3(0.,3.43,-dep*(.5+float(i)*.309))-p;
      vec3 ln=normalize(l);
      glow+=max(dot(n,ln),0.)/(1.+dot(l,l)*.35);
      spec+=pow(max(0.,dot(reflect(-ln,n),view67)),32.)/(1.+dot(l,l)*.19);
     }
     float day=exp(-.285*max(0.,dep-t)),sky=max(0.,dot(n,normalize(vec3(-p.x*.21,.64,-1.))));
     float ao=1.-.54*inside*(1.-smoothstep(.28,.755,h));
     ao*=1.-.31*exp(-7.*max(h,.0))*(1.-smoothstep(.12,.74,nearwall));
     ao*=1.-.52*exp(-6.*max(h,0.))*(1.-smoothstep(.0,.39,max(abs(p.x-couch67)-.91,abs(t-.59)-.38)));
     float cabinet=smoothstep(1.66,1.75,h)*(1.-smoothstep(2.08,2.18,h));
     ao*=1.-.59*cabinet*(1.-smoothstep(.13,.51,side));
     ao*=1.-.23*exp(-7.*abs(h-1.71))*(1.-smoothstep(.1,.65,side));
     float edge=min(a,abs(mod(t-lane+.5*bay,bay)-.0));
     float desk=inside*(1.-smoothstep(.01,.08,abs(h-.764)));
     ao*=1.-desk*(.42*exp(-9.*a)+.29*exp(-12.*min(edge,bay-edge)));
     float station=mod(t-lane+.5*bay,bay)-.5*bay;
     vec2 work=vec2(size67.z-a,station);
     float bookDist80=length(max(abs(work-vec2(.61,.523))-vec2(.138,.098),0.));
     float base=length(max(abs(work-vec2(size67.z-.131,0.))-vec2(.086,.111),0.));
     ao*=1.-desk*(.47*exp(-56.*bookDist80)+.45*exp(-22.*base)+.12*exp(-6.*abs(a-.131)));
     ao*=1.-cabinet*(.21*exp(-19.*abs(h-1.749))+.25*exp(-11.*abs(h-2.10)));
     float blinds=smoothstep(.02,.16,fract((t+.39*p.x+.76*h)*1.08))*(1.-smoothstep(.82,.97,fract((t+.39*p.x+.76*h)*1.08)));
     day*=.75+.38*blinds;
     ao*=1.-.19*exp(-11.*abs(side-.115))*(1.-smoothstep(.01,.36,h));
     ao*=1.-.25*exp(-10.*abs(h-1.71))*(1.-smoothstep(.4,.73,side));
     float folders=length(max(abs(work-vec2(size67.z-.26,.55))-vec2(.20,.15),0.));
     float grading=length(max(abs(work-vec2(.21,.57))-vec2(.145,.105),0.));
     float leftPile=length(max(abs(work-vec2(size67.z-.26,-.53))-vec2(.155,.11),0.));
     float occlude=min(min(folders,grading),leftPile);
     ao*=1.-desk*.57*exp(-25.*occlude);
     float gridEdge=abs(abs(station)-.5*bay);
     ao*=1.-.25*inside*exp(-7.*gridEdge)*(1.-smoothstep(.75,1.24,h));
     ao*=1.-.22*exp(-11.*abs(h-.765))*inside*(1.-abs(n.y));
     ao*=1.-.32*exp(-7.*abs(h-1.745))*(1.-smoothstep(.18,.45,side));
     float slant=dot(vec3(-.44,.13,.69),p);
     float wash=smoothstep(-.65,.43,sin(4.3*slant)+.45*sin(6.1*slant));
     day*=.70+.72*wash;
     float velvet=clamp(.59+.31*n.y+.074*n.z,.38,1.);
     vec3 lit=vec3(1.03,.97,.89)*(velvet+.72*glow)+vec3(.65,.83,1.05)*day*(.39+1.72*sky);
     float grazing=pow(1.-abs(clamp(dot(n,view67),-1.,1.)),3.);
     diffuseColor.rgb=ao*(diffuseColor.rgb*lit+vec3(.038*spec+.010*grazing+.018*sky*day));`);
   };
   return m
  })
 })
}
function officeSet(r){
 const BD=r.depth;
 const {c,w,dir,front,y,couch,door}=r,edge=0x6a7474,black=0x191d23,iv=0xecebe3,walnut=0x805f48,
  oak=0xb39876,softGrey=0xd1d2ce;
 const B=(m,u,h,t,w,k,d)=>box(m,u,h,-t,w,k,d);
 const R=(m,u,h,t,w,k,d,f,rx=0)=>put(easedBox(w,k,d,f),m,u,h,-t,1,1,1,0,rx);
 const shade=(u,t,w,d,h=.012)=>put(planeGeo,contact,u,h,-t,w,d,1,0,-PI/2);
 const pin=(m,u,h,t,rad,H)=>put(cylGeo,m,u,h,-t,2*rad,H,2*rad);
 const floor=material('officeFloor'+w,512,1024,(g,w,h)=>{
  let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e1e0db');q.addColorStop(.55,'#c3c1bb');q.addColorStop(1,'#c8c6c0');
  g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#6c675c57';g.lineWidth=1;
  const cols=Math.round(cfg.officeWidth/.72);for(let i=0;i<cols;i++)for(let j=0;j<14;j++)g.strokeRect(i*w/cols,j*h/14,w/cols,h/14);
  noise(g,w,h,13)
 },false);
 put(planeGeo,floor,0,.005,-BD/2,w-.183,BD-.29,1,0,-PI/2);

 const local=seed56(Math.floor(2481+c*61+r.fl*121+BD*11));
 const wood67=(name,base)=>material('staff-'+name,768,512,(g,w,h)=>{
  const f=seed56(3211);
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<1200;i++){
   const v=f()*h,amp=f()*4;
   g.strokeStyle=i%3?'#693b1813':'#ffffe623';g.lineWidth=.4+f()*1.8;
   g.beginPath();g.moveTo(0,v);g.bezierCurveTo(230,v+amp,480,v-amp*1.6,w,v+amp*.5);g.stroke()
  }
  noise(g,w,h,9)
 });
 const veneer=wood67('oak','#987655'),grain=wood67('maple','#aa8d70');
 const weave=material('staff-cloth',512,256,(g,w,h)=>{
  g.fillStyle='#647477';g.fillRect(0,0,w,h);noise(g,w,h,27);
  g.fillStyle='#24252720';for(let j=0;j<w;j+=3)g.fillRect(j,0,1,h);
  for(let j=0;j<h;j+=4)g.fillRect(0,j,w,1)
 });
 const leather=material('staff-leather',384,384,(g,w,h)=>{
  g.fillStyle='#3b3634';g.fillRect(0,0,w,h);noise(g,w,h,26);
  g.strokeStyle='#746860';g.lineWidth=1;g.setLineDash([4,3]);g.strokeRect(11,11,w-22,h-22)
 });
 const keyboard=material('staff-keys',768,272,(g,w,h)=>{
  g.fillStyle='#25292b';g.fillRect(0,0,w,h);
  for(let j=0;j<6;j++)for(let i=0;i<18;i++){
   if(j===5&&i>3&&i<10)continue;
   let x=i*42+6,y=6+j*44;
   g.fillStyle='#141719';g.fillRect(x,y,40,42);
   g.fillStyle='#45474a';g.fillRect(x+1,y+1,j===5&&i===3?289:37,36);
   g.fillStyle='#ddddda';g.font='13px Arial';g.fillText(['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'][j-1]?.[i]||'–',x+7,y+17)
  }
 });
 const paper=material('staff-notes',384,552,(g,w,h)=>{
  g.fillStyle='#fffef1';g.fillRect(0,0,w,h);g.fillStyle='#474440';g.font='bold 21px Microsoft YaHei';g.fillText('课堂教学设计',127,48);
  for(let j=0;j<20;j++){g.fillStyle='#9c9c94';g.fillRect(32,83+21*j,320,1);g.fillStyle='#616366';for(let k=0;k<8+j%5;k++)g.fillRect(35+24*k,74+21*j,21-j%5,3)}
  g.strokeStyle='#b05043';g.lineWidth=2;g.beginPath();g.moveTo(266,399);g.lineTo(286,412);g.lineTo(340,361);g.stroke()
 });
 const schedule=material('staff-roster',768,504,(g,w,h)=>{
  g.fillStyle='#f2efe5';g.fillRect(0,0,w,h);g.fillStyle='#32464c';g.font='bold 36px Microsoft YaHei';g.fillText('学期课程安排',276,60);
  for(let i=0;i<6;i++)for(let j=0;j<9;j++){
   const x=32+i*117,y=88+j*43;
   if(!i||!j){g.fillStyle='#c1cfcd';g.fillRect(x,y,117,43)}
   g.lineWidth=1;g.strokeStyle='#717b79';g.strokeRect(x,y,117,43);
   g.textAlign='center';g.font='22px Microsoft YaHei';g.fillStyle='#324349';
   g.fillText(!j?['节次','周一','周二','周三','周四','周五'][i]:!i?String(j):['语文','数学','英语','物理','化学','历史','自习','地理'][(i*3+j*5)%8],x+58,y+30)
  }
 });
 // Adjustable slats and pull cords at the outer window.
 const span78=r.open78,blind=0xd3d2ca;
 B(0xb8b8b0,0,H-.398,BD-.246,span78+.14,.095,.092);
 for(let j=0;j<9;j++)put(boxGeo,blind,0,H-.464-j*.054,-BD+.242,span78+.08,.011,.078,0,-.48);
 for(let s of [-1,1])B(0x8a8984,s*(span78/2-.14),H-.70,BD-.203,.006,.555,.006);
 B(edge,0,H-.935,BD-.228,span78+.08,.026,.064);
 // Wall bulletin strip with pinned timetables and lesson sheets.
 for(const sign of [-1,1]){
  const side=sign*(w*.5-.125),t=r.dims.lane+(sign===1?-.48:.69);
  B(0x706456,side,1.245,t,.054,.686,1.89);
  B(0xa88a66,side-sign*.029,1.245,t,.015,.622,1.833);
  pane(schedule,side-sign*.04,1.234,-t,.83,.546,-sign*PI/2);
  for(let j of [-1,1]){
   pane(paper,side-sign*.04,1.251,-t+j*.633,.30,.418,-sign*PI/2);
   put(ballGeo,j>0?0x903f32:0x424b59,side-sign*.044,1.434,-t+j*.633,.023,.023,.023)
  }
 }
 // Task-specific screens: spreadsheet, lesson manuscript and idle display.
 function screen67(mode){
  const m=material('staff-screen'+mode,768,448,(g,w,h)=>{
   let q=g.createLinearGradient(0,h,w,0);q.addColorStop(0,'#182128');q.addColorStop(1,'#56646c');g.fillStyle=q;g.fillRect(0,0,w,h);
   if(mode===2)return;
   g.fillStyle=mode?'#416490':'#35675a';g.fillRect(0,0,w,40);
   g.font='18px Microsoft YaHei';g.fillStyle='white';g.fillText(mode?'教案   /   本周教学计划':'工作表   /   教学进度统计',21,27);
   g.fillStyle='#ced5da';g.fillRect(0,40,w,382);g.fillStyle='#f4f5ed';g.fillRect(mode?162:12,79,mode?444:746,343);
   for(let j=0;j<12;j++){
    g.fillStyle='#859091';g.fillRect(mode?204:14,111+j*24,mode?300+(j*31)%71:738,mode?3:1);
    if(!mode)for(let i=0;i<10;i++){
      g.fillStyle='#8b9890';g.fillRect(21+72*i,81,1,340);
      if(j===0||i===0||i===8&&j%3===0){g.fillStyle=j===0?'#b9cdbb':i===0?'#e2e8eb':'#efcfbf';g.fillRect(22+72*i,88+j*24,71,22)}
      g.font='13px Microsoft YaHei';g.fillStyle='#363d43';g.fillText(j===0?['班级','周次','应到','实到','均分','最高分','优秀率','及格率','缺交','备注'][i]:i===0?j+' 班':i===1?'第3周':i===9?'':String(i===8?j%3:i===2?54:i===3?54-j%3:64+(i*j)%32)+(i===6||i===7?'%':''),32+72*i,104+j*24)
    }
   }
   g.fillStyle='#dadfe3';for(let j=0;j<10;j++)g.fillRect(14+j*32,430,17,12)
   g.fillStyle='#e7e9ec';g.fillRect(0,40,768,34);
   g.font='13px Microsoft YaHei';g.fillStyle='#273342';g.fillText('文件      开始      插入      页面布局      数据      审阅      视图                           宋体       11      B    I    U',17,62);
   g.fillStyle='#2e343e';g.fillRect(0,421,768,27);
   for(let i=0;i<7;i++){g.fillStyle=['#7dafe4','#efbd5c','#6bb49f','#9ab4cd'][i%4];g.fillRect(198+i*33,428,14,14)}
   g.fillStyle='#fff';g.fillText('15:42',712,440);
  },false);m.userData.luminous=true;return m
 }
 // Three individually upholstered cushions and a slim recessed plinth.
 shade(couch,.62,2.67,1.61);
 for(let s of [-1,1])for(let t of [.32,.884])pin(black,couch+s*.811,.073,t,.036,.136);
 R(black,couch,.226,.584,1.916,.224,.786,.045);
 R(black,couch,.568,.274,1.902,.645,.179,.063);
 for(let s of [-1,1])R(leather,couch+s*.874,.448,.59,.179,.469,.815,.066);
 for(let j of [-1,0,1]){
  let u=couch+j*.523;
  for(let s of [-1,1]){B(0x73665b,u+s*.219,.434,.961,.003,.004,.042);tube(0x756557,u+s*.212,.536,-.521,u+s*.212,.916,-.472,.0024)}
  R(leather,u,.397,.692,.516,.178,.608,.053);
  R(leather,u,.726,.403,.516,.518,.185,.068,.13);
  for(let sign of [-1,1])put(ballGeo,black,u+sign*.112,.763,-.488,.022,.021,.012);
 }
 // Interior plaster with a warm reflected gradient and local cabinet occlusion.
 const plaster=material('officeWall',1024,384,(g,w,h)=>{
  let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c9c8c0');q.addColorStop(.12,'#efeee9');q.addColorStop(.66,'#f1f0e8');q.addColorStop(1,'#c9c7bc');
  g.fillStyle=q;g.fillRect(0,0,w,h);noise(g,w,h,7)
 },false);
 for(let side of [-1,1]){
  pane(plaster,side*(w/2-0.092),(H-.26)/2,-BD*.5,BD-.315,H-.26,-side*PI/2);
  const begin=side===Math.sign(couch)?.268:r.dims.lane-r.dims.length/2,end=r.dims.lane+r.dims.length/2;
  pane(ao,side*(w/2-.094),1.467,-(begin+end)/2,end-begin+.03,.505,-side*PI/2)
 }
 let ceiling=material('officeCeiling',256,768,(g,w,h)=>{
  g.fillStyle='#eae9e3';g.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
   let v=h/2+i*.309*h-.309*h;
   let q=g.createRadialGradient(w/2,v,9,w/2,v,127);q.addColorStop(0,'#fffef7');q.addColorStop(1,'#f1eee400');
   g.fillStyle=q;g.fillRect(0,0,w,h)
  }
  noise(g,w,h,6)
 },false);
 put(planeGeo,ceiling,0,H-.265,-BD/2,w-.18,BD-.314,1,0,PI/2);
 // Window trim below the wall cabinets and ceiling reveals.
 for(let s of [-1,1]){
  B(0xd5d4cb,s*(w/2-0.117),H-.301,BD/2,.062,.086,BD-.32);
  B(0xa19f97,s*(w/2-0.124),.14,BD/2,.018,.019,BD-.34);
 }
 const {lane,half,step:bay,chair,length}=r.dims;
 
 // Shared spine with three facing pairs; cross-screens separate adjacent desks.
 for(let j=-1;j<=1;j++)shade(0,lane+j*bay,half*3.65,3.09);
 B(0xbdac97,0,.387,lane,.069,.709,length-.09);
 B(weave,0,1.018,lane,.057,.583,length-.03);
 B(0xbad1c9,0,1.319,lane,.073,.032,length-.018);
 for(let n of [-1.5,-.5,.5,1.5]){
  let t=lane+n*bay;
  B(edge,0,1.036,t,.069,.614,.047);
  if(Math.abs(n)<1){
   B(weave,0,.991,t,half*2-.054,.473,.041);B(0xb6cbc4,0,1.239,t,half*2-.04,.024,.053);
  }
  B(veneer,0,.386,t,half*2-.075,.692,.04);
  if(Math.abs(n)>1){for(let s of [-1,1]){B(edge,s*(half-.081),.39,t,.031,.707,.054);B(edge,s*.024,.39,t,.031,.707,.052)}B(edge,0,.072,t,half*2-.077,.084,.049)}
  B(edge,0,.044,t,half*2-.125,.054,.048)
 }
 const bookColors=[0x464e5a,0x995649,0x527273,0xad835c,0xe5e0cf,0x546989,0x90897e,0x384647];
 const faculty79=['语数英','物化生','政史地'][(r.fl+({左翼:0,中间:1,右翼:2}[r.which]??0)+3)%3];
 function title79(idx,j){const a=shelf79.filter(m=>m.userData.subject===faculty79[(idx-1)%3]);return a[(j+idx)%a.length]}
 function guide80(idx){return guides80.get(faculty79[(idx-1)%3])}
// Shared print textures; actual piles are assembled independently per teacher.
 const pulp81=material('pulp81',512,128,(g,w,h)=>{
   let f=seed56(121);
   for(let i=0;i<h;i++){let l=170+f()*79;g.fillStyle='rgb('+l+','+(l-4)+','+(l-14)+')';g.fillRect(0,i,w,1)}
   for(let i=0;i<66;i++){g.fillStyle='#fffde429';g.fillRect(f()*w,f()*h,33+f()*170,1)}
   noise(g,w,h,10)
 });
 const files81=[0x486780,0x39445b,0x687b77,0x85483c,0xb99569,0x7595ad,0x516376,0x54685b];
 function copy81(i){
  return material('copy81_'+i,512,720,(g,w,h)=>{
   const f=seed56(i*67239+591),red='#ae2822';
   g.fillStyle=['#faf7eb','#ece9df','#f8f7f4','#efeee8','#fffcef','#f4f4f0'][i];g.fillRect(0,0,w,h);
   g.fillStyle='#282929';g.font='bold 23px SimSun';g.textAlign='center';
   g.fillText(['高三年级阶段性测试　答题卡','周测错题整理与分析','备课组教学进度表','高三年级一轮复习　综合练习','限时训练　参考答案','课堂练习　学生答卷'][i],256,46);
   g.font='14px SimSun';g.fillText('班级 __________　姓名 __________　学号 __________　得分 _______',256,79);
   g.textAlign='left';g.strokeStyle='#706e68';g.strokeRect(25,94,462,583);
   for(let j=0;j<23;j++){
    let y=117+24*j;g.fillStyle='#515256';g.font='13px SimSun';
    if(i===2){for(let k=0;k<6;k++){g.strokeRect(25+77*k,y-22,77,24);g.fillText(k?['复习','讲评','自习','检测','订正','备课'][(k*j+j)%6]:'第'+(j+1)+'周',36+k*77,y-6)}continue}
    if(i===0&&j<6){for(let k=0;k<3;k++){g.fillText((k*6+j+1)+'  [A] [B] [C] [D]',34+151*k,y-4);g.fillRect(61+151*k+26*Math.floor(4*f()),y-15,17,11)}continue}
    if(j%6===0){g.font='bold 14px SimSun';g.fillText((j/6+1)+'．'+['请根据所给材料，完成下列各题。','对比分析，归纳要点。','写出主要步骤，说明理由。','综合应用与拓展练习。'][j/6],38,y-5);continue}
    for(let k=0;k<(j%6===5?14:34);k++){
     const x=42+k*12.4;if(f()<.13)continue;
     g.fillStyle=j%6===2&&i===1?'#887247':'#383d43';g.fillRect(x,y-13,9,1.4);
     for(let m=0;m<4;m++)g.fillRect(x+f()*8,y-14,1,3+f()*7);
     g.fillRect(x,y-8,7,1.1)
    }
    if(i===1&&j%6===2){g.fillStyle='#f1c32859';g.fillRect(41,y-17,200+97*f(),17)}
   }
   if(i===0||i===5||i===3){
    g.strokeStyle=red;g.lineWidth=3;g.fillStyle=red;g.font='italic 38px KaiTi';g.fillText([86,91,78,94,89,82][i]+'',423,63);
    for(let j=0;j<6;j++){let x=303+95*f(),y=169+j*91;g.beginPath();g.moveTo(x,y);g.lineTo(x+15,y+11);g.quadraticCurveTo(x+36,y-21,x+65,y-32);g.stroke()}
    g.beginPath();g.ellipse(191,389,75,16,-.04,0,2*PI);g.stroke();g.font='italic 23px KaiTi';g.fillText('补充过程',254,424)
   }
   g.font='13px SimSun';g.fillStyle='#474746';g.fillText('第 '+(i+1)+' 页　共 8 页',195,704);noise(g,w,h,10)
  })
 }
 function pile81(X,Z,Y,qty,angle,kind,rand,scale=1){
   let y=Y;const W=.214*scale,D=.298*scale;
   shade(X,-Z,W*1.9,D*1.65,Y+.0007);
   for(let j=0;j<qty;j++){
    const a=angle+(rand()-.5)*.32,dx=X+scale*(rand()-.5)*.036,dz=Z+scale*(rand()-.5)*.045;
    const thin=j>=qty-2,h=thin?.0015:.012+.027*rand(),color=files81[Math.floor(rand()*8)];
    if(!thin&&j%3===0){put(boxGeo,color,dx,y+.0016,dz,W+.013,.003,D+.013,a);y+=.0034}
    put(boxGeo,thin?0xe9e6da:pulp81,dx,y+h/2,dz,W,h,D,a);y+=h;
    if(!thin&&j%2===1)put(boxGeo,[0xe2c168,0xbfc173,0xc08575][j%3],dx+.139*Math.sin(a),y,dz+.139*Math.cos(a),.036,.001,.061,a);
    if(thin||j===qty-3)put(planeGeo,copy81((kind+qty-1-j)%6),dx,y+.00024,dz,W,D,1,a,-PI/2);
    y+=.00038
   }
   return y
 }
 function biro81(X,Z,Y,a,color){
   const at=(d,h=0)=>[X+Math.cos(a)*d,Y+h,Z+Math.sin(a)*d];
   tube(color,...at(-.062),...at(.064),.0046);
   tube(0xa7a7a4,...at(-.072),...at(-.062),.003);
   tube(0x282524,...at(-.075),...at(-.072),.0014);
   tube(color,...at(.023),...at(.071),.0059);
   tube(0xc3bfb3,...at(.028,.006),...at(.067,.006),.0013)
 }
 const labels81=Array.from({length:5},(_,i)=>material('file81_'+i,120,570,(g,w,h)=>{
  g.fillStyle=['#374e70','#8e806c','#515963','#627b82','#865948'][i];g.fillRect(0,0,w,h);
  g.fillStyle='#edebdb';g.fillRect(16,31,88,374);g.fillStyle='#323236';g.textAlign='center';g.font='bold 40px SimSun';
  [...['模拟试卷','教学计划','班级档案','备课资料','成绩分析'][i]].forEach((ch,k)=>g.fillText(ch,60,92+k*60));
  g.font='26px Arial';g.fillText('0'+(i+1),60,372);g.fillStyle='#cbc9bf';g.beginPath();g.arc(60,491,29,0,2*PI);g.fill();g.fillStyle='#252624';g.beginPath();g.arc(60,491,19,0,2*PI);g.fill();noise(g,w,h,14)
 }));


 let idx=0;
 for(let p of r.stations){
  let {side:s,t,row}=p;idx++;
  const depth=half-.027,centre=(half+.027)*.5;
  B(walnut,s*centre,.734,t,depth-.005,.044,bay-.035);
  B(grain,s*centre,.758,t,depth,.012,bay-.035);
  B(iv,s*(half-.316),.359,t+.592,.545,.662,.396);
  for(let j=0;j<3;j++){
   B(softGrey,s*(half-.038),.158+j*.203,t+.592,.026,.194,.39);
   B(edge,s*(half-.018),.212+j*.203,t+.592,.027,.019,.135);
  }
  // Keep each workstation within reach of its own edge.
  const screen=.131;
  B(black,s*screen,.776,t,.17,.022,.216);
  B(edge,s*(screen-.043),.927,t,.028,.291,.042);
  B(black,s*(screen-.017),1.082,t,.019,.350,.596);
  pane(screen67((idx+Math.abs(r.fl))%3),s*(screen-.0068),1.086,-t,.576,.324,s*PI/2);
  B(leather,s*(half-.228),.766,t-.071,.404,.004,.817);
  B(0x35404b,s*(half-.228),.783,t,.146,.029,.383);
  put(planeGeo,keyboard,s*(half-.228),.7985,-t,.381,.144,1,s*PI/2,-PI/2);
  const wire=0x292826;
  const A=s*(half-.274),T=-t+.051;
  tube(wire,A,.775,T,A-s*.076,.769,T+.151,.004);
  tube(wire,A-s*.076,.769,T+.151,s*(screen-.069),.769,T+.108,.004);
  tube(wire,s*(screen-.069),.769,T+.108,s*(screen-.057),1.023,-t,.005);
  B(0x34373a,s*(screen-.030),1.069,t,.009,.166,.314);
  for(let j=0;j<6;j++)B(black,s*(screen-.035),1.101+j*.008,t,.003,.003,.226);
  shade(s*screen,t,.516,.708,.765);
  shade(s*(half-.615),t+.548,.512,.429,.766);





  if(half>1.05){
   // Small individual notes, not identical rows of props.
   const j=idx%2?-1:1;
   pane(idx%3?paper:schedule,s*.031,1.079,-t+j*.257,.229,idx%3?.313:.149,s*PI/2);
    const note80=material('memo80'+idx,256,192,(g,w,h)=>{
     g.fillStyle=['#ebe1ae','#c7dfdc','#e3d0c4'][idx%3];g.fillRect(0,0,w,h);
     g.fillStyle='#464749';g.font='28px KaiTi';g.fillText(['周三集体备课','试卷讲评','整理错题'][idx%3],19,61);
     g.fillText(['14:30 教研组','第 '+(idx+2)+' 节','本周五前'][idx%3],18,122);noise(g,w,h,11)
    },false);
    pane(note80,s*.036,1.18,-t+j*.505,.112,.085,s*PI/2);
    put(ballGeo,0x914132,s*.04,1.215,-t+j*.505,.012,.013,.013);
   for(let m=0;m<2;m++)B(m?0xe3d7a6:0xc1d2d6,s*.034,1.18-m*.106,t+j*.505,.003,.087,.083);
   B(0x494b47,s*.145,.783,t-.223,.11,.042,.178);
   for(let m of [-1,1])B(iv,s*.145,.805,t-.223+m*.037,.063,.005,.054)
  }
  put(ballGeo,0x394247,s*(half-.19),.79,-t+.31,.091,.049,.049);
  for(let j=0;j<(idx+Math.abs(r.fl))%4+1;j++){
   const cover=j===(idx+Math.abs(r.fl))%4?guide80(idx):title79(idx,j),a=s*PI/2+.154*Math.sin(idx*11+j*7+r.fl),xx=s*(half-.615)+.009*Math.sin(j+idx),zz=-t-.523+.009*Math.cos(j*5),yy=.764+.027*j;
   put(boxGeo,cover.userData.tint?parseInt(cover.userData.tint.slice(1),16):bookColors[(idx+j*3)%8],xx,yy+.0134,zz,.206,.0267,.285,a);
   put(boxGeo,0xf1ead7,xx,yy+.0135,zz,.202,.023,.286,a);
   put(planeGeo,cover,xx,yy+.027,zz,.206,.285,1,a,-PI/2)
  }
  if((idx+r.fl)%3!==0){
   const cx=s*(half-.405),ct=t-.731,glaze=[0xd5d4c8,0x606d70,0xa4b2b0][idx%3];
   shade(cx,ct,.214,.209,.766);
   pin(glaze,cx,.824,ct,.045,.118);
   pin(0xeeeae1,cx,.884,ct,.0455,.004);
   pin(0x54402e,cx,.8865,ct,.041,.0015);
   pin(0x947458,cx,.887,ct,.038,.001);
   for(let j=0;j<10;j++){
    const a=-1.65+j*.33,b=a+.33;
    tube(glaze,cx,.827+.034*Math.sin(a),-ct-.041-.031*Math.cos(a),cx,.827+.034*Math.sin(b),-ct-.041-.031*Math.cos(b),.005)
   }
  }
  if(idx%2){
   pin(iv,s*(half-.57),.836,t-.515,.054,.144);
   pin(0x343432,s*(half-.57),.909,t-.515,.049,.004);
   for(let j=0;j<9;j++){let a=j*2.42,b=s*(half-.57)+.061*Math.cos(a),z=-t+.515+.068*Math.sin(a),h=.966+.065*local();
   tube([0x19232d,0x942825,0xe4ded2,0x3c4f69][j%4],s*(half-.57)+.021*Math.cos(a),.86,-t+.515+.021*Math.sin(a),b,h,z,.0048);pin(0xc6c4b9,b,h,-z,.0049,.006)}
  }else{
   pin(0xd8bea4,s*(half-.57),.827,t-.515,.067,.126);
   pin(0x422d20,s*(half-.57),.892,t-.515,.065,.009);
   for(let j=0;j<13;j++){
    const a=j*2.4,k=.056+.026*Math.sin(j*11),h=.088+.055*Math.cos(j*7);
    const X=s*(half-.57)+k*Math.sin(a),Z=-t+.515+k*Math.cos(a);
    tube(0x425833,s*(half-.57),.89,-t+.515,X,.90+h,Z,.002);
    put(ballGeo,[0x405c35,0x597842,0x29432b,0x718345][j%4],X,.90+h,Z,.046,.008,.102,a,.28+.53*Math.sin(a),.15)
   }
  }
  const f81=seed56(7743+Math.round((c+121)*613)+r.fl*98503+idx*934577),turn=s*PI/2;
  const profile=(idx+Math.round(Math.abs(c)*3)+r.fl+6)%6;
  const heavy=profile===1||profile===4;
  const front=s*(half-.208),back=s*(half-.61);
  // A working copy on the desk edge, with an uncapped pen and loose answer sheets.
  const working=pile81(front,-t-.573,.765,heavy?6:2+Math.floor(f81()*3),turn-.19+f81()*.34,profile,f81);
  biro81(front,-t-.62,working+.006,.1+s*.45,profile%3?0x9f2924:0x222632);
  if(half>1.11){
   const bulk=profile===2?4:6+Math.floor(f81()*6);
   const by=pile81(s*.265,-t+.53,.765,bulk,turn+.04,(profile+2)%6,f81,1.04);
   if(heavy||profile===3){
    put(boxGeo,0x324253,s*.257,by+.005,-t+.54,.083,.009,.156,turn+.22);
    put(boxGeo,0x111717,s*.257,by+.010,-t+.54,.077,.002,.148,turn+.22)
   }
   // An upright file sorter with marked dividers and protruding handouts.
   let depth=.102;const count=3+Math.floor(f81()*4);
   B(0x384047,s*.276,.771,t+.54,.41,.012,.299);
   for(let j=0;j<count;j++){
    const thick=.039+.023*f81(),ht=.257+.059*f81(),pos=depth+thick/2,off=t+.54+.042*(f81()-.5);
    B(files81[(idx+j)%8],s*pos,.777+ht/2,off,thick,ht,.24);
    B(0xdfdbca,s*pos,.777+ht,off,.85*thick,.006,.222);
    pane(j===count-1?spine79(guide80(idx)):labels81[(idx+j)%5],s*pos,.777+ht/2,-off+.121,thick,ht);
    if(j===count-1)pane(guide80(idx),s*(pos+thick*.5+.0004),.777+ht/2,-off,.24,ht,s*PI/2);
    if(j%2===1)B(0xf5f3e7,s*pos,.779+ht,off,.004,.028+.041*f81(),.21);
    depth+=thick+.003
   }
   B(0x40454b,s*.075,.878,t+.54,.008,.21,.293);
   if(profile%2){
    const h=pile81(s*.45,-t-.012,.765,3+profile,turn+.09,1,f81,.88);
    biro81(s*.45,-t-.015,h+.006,-.41,0x2b3744)
   }
  }
  // A second partly sorted pile across the mouse mat or a spread with a binding crease.
  if(profile===0||profile===3||profile===5){
    const xx=s*(half-.204),zz=-t+.567;
    for(let j of [-1,1]){
     const z=zz-j*s*.092;
     put(boxGeo,0x774f38,xx,.772,z,.185,.005,.261,turn);
     put(boxGeo,pulp81,xx,.780,z,.18,.013,.257,turn);
     put(planeGeo,copy81(j>0?1:5),xx,.787,z,.18,.257,1,turn,-PI/2)
    }
    B(0x90816c,xx,.786,t-.567,.254,.003,.005);
    biro81(xx,zz+.045,.793,-.36,0x8a2221)
  }else{
    const h=pile81(front,-t+.539,.769,profile===2?8:3,turn+.11,5,f81,.94);
    biro81(front,-t+.53,h+.006,.68,0x344556)
  }
  if(profile!==2){
   const X=back,Z=t-.69;
   shade(X,Z,.217,.206,.765);
   const col=[0x414444,0xc0b7a6,0x787e7d,0x526275,0x632d30,0xaca699][profile];
   pin(col,X,.886,Z,.039,.24);pin(0xc7c6be,X,1.005,Z,.04,.015);
   pin(col,X,1.029,Z,.04,.037);pin(0x333531,X,.771,Z,.04,.009)
  }
  // Clip the teacher's own papers to the side of the cubicle, not in a straight row.
  if(row!==-1){
   for(let j=0;j<(heavy?4:2);j++){
    const U=s*(.25+j*.209+.033*f81()),hh=1.028+.083*f81(),d=-t+bay/2-.022-j*.0012;
    put(planeGeo,j===1?schedule:copy81((j+idx)%6),U,hh,d,j===1?.309:.206,j===1?.205:.285,1,PI,0,(f81()-.5)*.15);
    put(ballGeo,0x8b322a,U,hh+(j===1?.091:.131),d-.006,.014,.014,.012)
   }
  }
  if(half>1.1){
   for(let j=0;j<3+profile%3;j++){
    const dz=-t-.07+j*.108,yy=1.16-.105*f81();
    put(boxGeo,[0xddca82,0xacc1b1,0xd29b86][j%3],s*.033,yy,dz,.003,.089,.09);
    for(let l=0;l<3;l++)B(0x74736a,s*.035,yy+.013-l*.014,-dz,.002,.002,.045+f81()*.023)
   }
  }











  if(profile!==4){
   // Printouts waiting to be filed, partly under the pad, with separate angled corners.
   for(let j=0;j<3;j++){
    const X=s*(half-.461+.039*f81()),Z=-t+.319+.045*f81(),a=turn+.53*(f81()-.5);
    put(planeGeo,copy81((j+idx)%6),X,.765+j*.00085,Z,.19,.274,1,a,-PI/2)
   }
  }
  // Paper cartons sit entirely under the end of the desk, against the panel.
  if(profile!==2&&half>1.03){
   const X=s*(half-.335),Z=t-.599;
   shade(X,Z,.869,.765,.009);
   for(let j=0;j<(heavy?2:1);j++){
    let h=.012+j*.296;
    B(0xab835a,X,h+.139,Z,.465,.272,.325);
    B(0xbf986d,X,h+.268,Z,.477,.048,.338);
    B(0x9b784c,X+s*.233,h+.143,Z,.003,.231,.061);
    pane(material('boxLabel81'+j,480,256,(g,w,h)=>{
     g.fillStyle='#e8dfbf';g.fillRect(0,0,w,h);g.fillStyle='#343331';g.font='bold 56px SimSun';g.fillText(j?'备课资料':'期中试卷',27,82);
     g.font='30px Arial';g.fillText('A4    210 × 297 mm     70 g',31,142);
     for(let k=0;k<80;k++)g.fillRect(35+4*k,171,1+(k*7%3),48);noise(g,w,h,23)
    }),X+s*.236,h+.143,-Z,.192,.099,s*PI/2)
   }
  }
  if(profile===1||profile===3||profile===5){
   const X=s*(half-.076),Z=-t+.071;
   put(planeGeo,copy81(0),X,.770,Z,.134,.135,1,turn-.33,-PI/2);
   biro81(X,Z,.776,.78,0x833331)
  }
  const wireZ=-t-.171;
  for(let j=0;j<15;j++){
    const cord=k=>[s*(half-.21-(half-.34)*k/15),.774+.008*Math.sin(PI*k/15),wireZ-.09*Math.sin(PI*k/15)+.047*Math.sin(2*PI*k/15+idx)];
    tube(0x262829,...cord(j),...cord(j+1),.0025)
  }
  if(row!==-1){
    const msg=profile%2?2:5;
    for(let j=0;j<3;j++){
     let U=s*(.34+j*.229),h=1+.053*f81();
     put(planeGeo,copy81((j+msg)%6),U,h,-t-bay/2+.025,.216,.3,1,0,0,.12*(f81()-.5));
     put(ballGeo,0x9d6146,U,h+.14,-t-bay/2+.029,.014,.014,.009)
    }
  }

  const roomBatch=groups;groups=new Map();
  const u=s*chair;shade(u,t,.973,1.014);
  pin(black,u,.263,t,.031,.358);
  for(let j=0;j<5;j++){
   let a=2*PI*j/5,ex=u+.23*Math.cos(a),ez=-t+.23*Math.sin(a);
   tube(edge,u,.096,-t,ex,.078,ez,.019);put(ballGeo,black,ex,.042,ez,.068,.074,.067)
  }
  R(0x404d55,u,.461,t,.466,.102,.495,.038);
  B(black,u+s*.194,.647,t,.046,.399,.065);
  R(0x2a3034,u+s*.224,.814,t,.082,.49,.469,.037,-.05);
  for(let j=0;j<2;j++)B(edge,u+s*.274,.814,t+.135*(j?1:-1),.013,.35,.022);
  B(black,u+s*.278,.714,t,.026,.047,.423);
  for(let h of [-1,1]){B(black,u,.563,t+h*.232,.031,.149,.027);B(edge,u,.646,t+h*.232,.206,.029,.045)}
  if((profile===1||profile===0||profile===4)&&half>1.03){
    const cloth81=resource55('coat81'+s,()=>{
     const geo=new planeGeo.constructor(1,1,24,32),a=geo.attributes.position;
     for(let i=0;i<a.count;i++){
      const l=a.getX(i)*2,d=.5-a.getY(i),fold=.016*Math.sin(l*13+3*d)+.012*Math.cos(l*21-2*d);
      const k=Math.max(0,(d-.26)/.74),b=PI*Math.min(1,d/.26);
      const X=.232-.089*Math.cos(b)+fold*(.42+k)+k*.007;
      const Y=1.022+.075*Math.sin(b)-k*(.612-.085*l*l+.036*l)+.013*Math.cos(4*l+3*d);
      a.setXYZ(i,s*X,Y,.237*l*(1+.125*k)+.032*k+.018*Math.sin(4*d))
     }
     geo.computeVertexNormals();return geo
    });
    const cloth=material('drape81'+profile,384,512,(g,w,h)=>{
     g.fillStyle=profile===1?'#343f51':profile===4?'#675554':'#8f8777';g.fillRect(0,0,w,h);
     g.strokeStyle='#00000049';g.lineWidth=4;g.strokeRect(9,9,w-18,h-18);
     g.fillStyle='#ffffff0c';for(let j=0;j<h;j+=7)g.fillRect(0,j,w,2);noise(g,w,h,17)
    },false);
    cloth.side=2;put(cloth81,cloth,u,0,-t,1,1,1)
  }

  p.seat=compileSet();groups=roomBatch;
  bookCabinet(s,t,bay,idx);
 }
 // Fill the remaining wall on the sofa side, leaving the window reveal and the folded door free.
 const begin=.268,join=lane-length/2,ext=(join-begin)/2;
 for(let j=0;j<2;j++)bookCabinet(Math.sign(couch),begin+ext*(j+.5),ext,7+j);
 function bookCabinet(s,t,bay,idx){
  // Continuous wall-mounted book cupboard: open shelves below, closed doors above.
  let back=s*(w/2-0.135);
  B(0x977658,back,2.235,t,.061,1.015,bay+.001);
  for(let h of [1.727,2.122,2.744])B(veneer,s*(w/2-0.270),h,t,.345,.041,bay+.002);
  for(let n of [-bay/2+.012,0,bay/2-.012])B(veneer,s*(w/2-0.270),2.235,t+n,.344,1.012,.024);
  for(let n of [-1,1]){
   B(0xcac7bc,s*(w/2-0.436),2.427,t+n*bay*.25,.036,.571,bay/2-.032);
   B(edge,s*(w/2-.483),2.294,t+n*.064,.013,.165,.013);
   for(let v of [2.222,2.366])B(edge,s*(w/2-.467),v,t+n*.064,.033,.012,.012);
   let start=t+n*bay*.25-bay*.21;
   const total=17;
   const stack=local()<.45;
   if(stack){
    const X=s*(w/2-.286),Z=-start-.19;
    const y=pile81(X,Z,1.748,6+Math.floor(local()*5),PI/2,idx%6,local,.88);
    put(boxGeo,0x433846,X,y+.012,Z,.2,.023,.265,PI/2);
    put(planeGeo,guide80(idx),X,y+.024,Z,.2,.265,1,PI/2,-PI/2);




   }
   let at=start+(stack?.375:.012);
   if(!stack&&local()>.43){
    const cover=n===1?guide80(idx):title79(idx,0),u=s*(w/2-.333);
    B(iv,u,1.908,at+.116,.026,.318,.227);
    pane(cover,u-s*.0135,1.908,-at-.116,.227,.318,-s*PI/2);at+=.246
   }
   for(let j=0;j<total;j++){
    const wide=.027+local()*.04;
    if(at+wide>start+bay*.432)break;
    const v=at+wide*.5,depth=w/2-.298+local()*.052,h=.205+.112*local();
    const shade=bookColors[(j+idx*3+Math.floor(local()*5))%8];
    B(shade,s*depth,1.749+h/2,v,.239,h,wide-.002);
    const cover=j%3===0?guide80(idx):title79(idx,j);
    pane((idx+j*2)%5<2?labels81[(idx+j)%5]:spine79(cover),s*(depth-.120),1.749+h/2,-v,wide-.002,h,-s*PI/2);
    pane(cover,s*depth,1.749+h/2,-v+wide/2-.0006,.239,h);



    B(iv,s*depth,1.749+h,v,.218,.003,wide*.87);
    if(j%4===1)B(0xe2ddcd,s*depth,1.75+h,v,.203,.038,.006);
    if(j===2&&n===1)B(0xe9d085,s*(depth-.123),1.79+h*.5,v,.003,.035,.07);
    at+=wide+.001
   }
  }
 }
 let g=compileSet();for(let p of r.stations)g.add(p.seat);officeLight67(r,g);g.position.set(c,y,front);g.rotation.y=dir===1?0:PI;r.group=g;world.add(g)
}
function focusOffices(){
 const here=inOffice();if($('chairKey').hidden===!!here)$('chairKey').hidden=!here;if(here)hud96('chairLabel',here.tucked?'拉出椅子':'收起椅子');for(let r of offices)if(r.group)r.group.visible=(!here||here===r)&&!inClass()&&!flyOrigin97&&r.fl===(ground?-1:level())&&Math.abs(x-r.c)<11&&Math.abs(z-(r.front+r.back)/2)<15
}


function room(x0,x1,front,dir,y,type,id,depth=D){if((type===2&&front===BN)||(type===1&&id.startsWith('B')))depth=BD;
 let a=Math.min(x0,x1),b=Math.max(x0,x1),w=b-a,x=(a+b)/2,back=front-dir*depth,ang=dir>0?0:PI,wcStall=0;
 if(type===3&&a>0&&story<=4){
  // Grow only the stall zone; the inner door and the wash area keep their V17 positions.
  const start=front===BT?front-.139:front,d0=start-back+1.60+washExtension;
  const split0=washExtension+Math.min(3.78,(d0-1.60-washExtension)*.398);
  wcStall=stallGrow*Math.max(0,d0-.196-split0);
  if(front===AN){back-=.94;wcStall=0}
  else back-=1.60+washExtension+wcStall;
 }
 plans[story].rooms.push([a,b,Math.min(front,back),Math.max(front,back),type]);
 if(type===2)return office(a,b,front,dir,y,depth,front===AE?"A":"B");
 if(type===1)return classroom(a,b,front,dir,y,id);
 if(type===3&&a>0&&story<=4){
  const start=front===BT?front-.139:front;
  const block=front===BT?'B':'A';
  addWC(block,x,start,back,story,wcStall);
  if(!story)addWC(block,x,start,back,-1,wcStall);
  return
 }
 if(type===3)return washLobby(a,b,front,y,depth);
}
// Uncovered walk with low tiled wall and stainless railings; no window panels or roof.
function parapet(x0,z0,x1,z1,y){
 const alongX=z0===z1,wide=Math.abs(x1-x0),deep=Math.abs(z1-z0),len=wide+deep;
 if(len<.009)return;
 function beam(m,dy,w,h){box(m,(x0+x1)/2,y+dy,(z0+z1)/2,alongX?len:w,h,alongX?w:len)}
 beam(tile,.075,.205,.15);beam(blue,S/2+.075,.18,S-.15);beam(white,S+.033,.246,.066);
 for(const h of [.257,.46])tube(brushedRail,x0,y+S+h,z0,x1,y+S+h,z1,h>.3?.036:.021);
 const n=Math.ceil(len/1.5);
 if(!alongX&&(Math.abs(x0)===I||Math.abs(x0)===O))openings.push({x:x0,z:(z0+z1)/2,nx:Math.abs(x0)===I?-Math.sign(x0):Math.sign(x0),nz:0,half:len/2-.45,y,sill:S+.50});
 for(let j=0;j<=n;j++){let x=x0+(x1-x0)*j/n,z=z0+(z1-z0)*j/n;tube(brushedRail,x,y+S+.063,z,x,y+S+.46,z,.026);tube(brushedRail,x,y+S+.066,z,x,y+S+.086,z,.049)}
}
function terrace(s,outer,y){
 let xx=t=>s*(J+t),edge=J+deckWidth,north=BN-BD,south=BN+U,high=y+cfg.rise;
 const base=cfg.rise/3;
 if(J>O){
  slab(s*O,s*J,BN,south,y,true);
  parapet(s*O,south,s*J,south,y);
 }
 // The entire former outboard classroom/office bay is now a reachable roof deck.
 path(s*edge,s*outer,north,south);path(s*J,s*edge,BB,south);
 rect(floorMat,s*edge,s*outer,north,south,y-.185,.185+cfg.rise);
 for(let i=0;i<3;i++){
  let a=xx(i*.38),b=xx((i+1)*.38),t=base*(i+1);
  rect(0xa4b0b8,a,b,BB,south,y-.185,.155+t);
  rect(floorMat,a,b,BB,south,y+t-.03,.03);
  rect(0xcc9343,xx(i*.38+.013),xx(i*.38+.057),BB,south,y+t,.004);
  rect(dark,xx(i*.38+.082),xx(i*.38+.095),BB,south,y+t,.003)
 }
 parapet(s*outer,north,s*outer,south,high);
 parapet(s*edge,north,s*outer,north,high);
 parapet(s*edge,north,s*edge,BB,high);
 parapet(s*J,BB,s*edge,BB,y);
 parapet(s*J,south,s*edge,south,y);
 parapet(s*edge,south,s*outer,south,high);
 rect(tile,s*J,s*edge,south-.091,south+.091,y,cfg.rise);
 rect(tile,s*J,s*edge,BB-.091,BB+.091,y,cfg.rise);
 function block(x,z,w,d){plans[story].furniture.push([x-w/2,x+w/2,z-d/2,z+d/2])}
  if(s===1){
   const mid89=(edge+outer)/2,cz=(north+south)/2;
   const net=material('pingNet83',512,64,(g,W,H)=>{
    g.clearRect(0,0,W,H);g.fillStyle='#132331';
    for(let i=0;i<W;i+=5)g.fillRect(i,0,1.8,H);
    for(let i=0;i<H;i+=5)g.fillRect(0,i,W,1.8)
   },false);net.transparent=true;net.side=T.DoubleSide;net.depthWrite=false;
   for(let lane of [-1,1]){
    const z=cz,cx=mid89+lane*Math.min(2.65,(outer-edge)*.19),scale87=1.15;
    const part=(m,u,h,v,w,k,d)=>box(m,cx-v*scale87,high+h,z+u*scale87,d*scale87,k,w*scale87);
    block(cx,z,1.55*scale87,2.74*scale87);
    put(planeGeo,contact,cx,high+.008,z,3.05*scale87,4.65*scale87,1,0,-PI/2);
    part(0x192f41,0,.711,0,2.73,.046,1.51);
    part(0x116498,0,.747,0,2.74,.026,1.525);
    for(const j of [-1,1]){
     part(0xfafaf5,j*1.36,.762,0,.02,.003,1.525);
     part(0xfafaf5,0,.762,j*.752,2.74,.003,.02);
     part(0x142939,0,.804,j*.865,.032,.258,.032);
     part(0x344f61,0,.713,j*.795,.042,.031,.174);
     for(let k of [-1,1]){
      part(0x304758,j*.949,.35,k*.597,.064,.70,.064);
      part(0x162630,j*.949,.041,k*.597,.095,.079,.09);
      tube(0x475d68,cx-k*.597*scale87,high+.24,z+j*.949*scale87,cx-k*.597*scale87,high+.69,z+j*.53*scale87,.023)
     }
     part(0x3c5264,j*.949,.241,0,.048,.046,1.21);
     part(0x405867,0,.269,j*.597,1.9,.043,.035)
    }
    part(white,0,.763,0,2.71,.003,.006);
    pane(net,cx,high+.84,z,1.73*scale87,.152,0);
    part(white,0,.916,z-z,.015,.014,1.74)
   }
  }

 // Seating sits outside the through path.
 for(let u of [.26,.72]){
  let x=s*(edge+(outer-edge)*u),z=north+1.2;
  for(let side of [-1,1]){
   box(dark,x+side*.99,high+.22,z,.081,.44,.64);
   box(dark,x+side*.99,high+.65,z-.29,.078,.62,.064)
  }
  for(let i=0;i<5;i++)box(i%2?0xbf7849:0xc68854,x,high+.45,z-.23+.114*i,2.5,.068,.105);
  for(let i=0;i<3;i++)box(0xbd7849,x,high+.61+i*.143,z-.31,2.5,.122,.06);
  block(x,z,2.55,.72);
 }
 for(let z of [south-1.04,north+1.1]){
  let x=s*(outer-.82);block(x,z,1.04,1.15);
  box(0xd3dcd8,x,high+.32,z,.92,.62,1.04);box(white,x,high+.61,z,1,.12,1.11);
  box(0x6d5744,x,high+.68,z,.86,.035,.98);
  for(let j=0;j<11;j++)put(treeGeo,[0x498354,0x66994c,0x488467][j%3],x+Math.cos(j*2.39)*.28,high+.88+(j%3)*.09,z+.29*Math.sin(j*2.39),.63,.64,.57,j)
 }
}
function leafMat(hand){
 const key='sash'+hand;
 if(!cache.has(key)){
  let map=tex(512,768,(g,w,h)=>{
   let sky=g.createLinearGradient(0,0,170,h);sky.addColorStop(0,'#b8e9ff50');sky.addColorStop(.7,'#a6e3fc2f');sky.addColorStop(1,'#6293af40');g.fillStyle=sky;g.fillRect(0,0,w,h);
   g.fillStyle='#ffffff18';g.beginPath();g.moveTo(245,0);g.lineTo(364,0);g.lineTo(48,h);g.lineTo(0,h);g.lineTo(0,620);g.fill();
   for(let [c,l] of [['#324a5b',40],['#c6d4da',32],['#f7fcff',10]]){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(0,0,w,h)}
   let x=hand<0?w-28:11;g.fillStyle='#324959';g.fillRect(x-2,359,20,83);g.fillStyle='#ebf0f2';g.fillRect(x+2,368,10,65)
  });
  cache.set(key,glaze75(new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false}),true))
 }
 return cache.get(key)
}
function stairWindow(mid,z,width,y,top,label){
 let bottom=y+H/2,hole=Math.min(2.38,width*.62),height=Math.min(1.78,H-.99-1.02),base=bottom+.99;
 function wall(cx,b,w,h){box(tile,cx,b+h/2,z,w,h,.225)}
 if(story===-1)wall(mid,y-.18,width,H/2+.18);
 if(story===top){wall(mid,bottom,width,H/2);return}
 wall(mid,bottom,width,.99);wall(mid,base+height,width,H-.99-height);
 let strip=(width-hole)*.5;
 for(let side of [-1,1])wall(mid+side*(hole+strip)*.5,base,strip,height);
 box(white,mid,base-.029,z,hole+.2,.071,.35);
 for(let side of [-1,1]){
  box(0x647786,mid+side*(hole/2-.038),base+height*.5,z,.076,height,.119);
  box(0x647786,mid,base+height*(side+1)*.5,z,hole,.085,.148);
  box(light,mid,base+.036,z+side*.042,hole,.03,.025);
 }
 const panes=[];
 for(let hand of [-1,1]){
  let sash=new T.Mesh(planeGeo,leafMat(hand));sash.scale.set(hole*.5-.04,height-.072,1);
  sash.position.set(mid+hand*(hole*.25-.04),base+height*.5,z+hand*.03);world.add(sash);panes.push(sash)
 }
 windows3d.push({panes,mid,z,bottom,hole,label,open:0,target:0,hand:0});

}

// Shared hinged corridor door: rest direction ext (+1 = leaf to +x, -1 = leaf to -x),
// hinged on the jamb chosen by ext and swinging into the room (-dir on z).
// Classroom doors use the outer jamb (end-wall side); office doors keep the inner jamb.
const courtGlass=glass.clone();
courtGlass.opacity=.17;
function swingLeaf(room,dx,dir,ext,front,fl,kind){
 const group=new T.Group(),hinge=dx-ext*.5,hz=front-dir*.062;
 group.position.set(hinge,room.y,hz);
 group.rotation.y=ext===1?0:Math.PI;
 group.add(door56(kind));
 world.add(group);
 const office=kind==='office';
 return {group,room,kind,dx,dir,ext,hinge,hz,front,fl,len:1,angle:96*PI/180,open:0,target:0,
  nearU:office?1.05:.95,nearT:office?1.95:1.75,farU:office?1.52:1.55,farT:office?2.32:2.25}
}
function swingHit(X,Z,f){
 for(const s of swings){
  if(s.fl!==f)continue;
  if(Math.abs(X-s.hinge)>1.38||Math.abs(Z-s.hz)>1.38)continue;
  const xr=s.group.rotation.y,dx=Math.cos(xr),dz=-Math.sin(xr);
  let u=(X-s.hinge)*dx+(Z-s.hz)*dz;u=Math.max(0,Math.min(s.len,u));
  const m=.027+bodyMargin();
  const dist=Math.hypot(X-(s.hinge+u*dx),Z-(s.hz+u*dz));
  if(dist<m){
   if(s.open<.99){
    const k=clamp((x-s.hinge)*dx+(z-s.hz)*dz,0,s.len);
    if(dist>Math.hypot(x-s.hinge-k*dx,z-s.hz-k*dz)+1e-7)continue
   }
   if(s.kind==='sideLecture'){
    const oldU=clamp((x-s.hinge)*dx+(z-s.hz)*dz,0,s.len);
    const oldDist=Math.hypot(x-(s.hinge+oldU*dx),z-(s.hz+oldU*dz));
    // A moving door can overlap the player. Permit movement out of it.
    if(oldDist<m&&dist>oldDist+1e-7)continue;
    if(s.open>.94)continue;
   }
   return true
  }
 }
}

function currentSash(){
 const r=inWC();
 if(r){
  const dist=z-r.z+r.d-.076;
  if(dist<.03||dist>3.75||Math.cos(yaw)<.46)return;
  const cross=x+Math.tan(yaw)*dist;
  const w=r.windows.find(q=>Math.abs(cross-q.mid)<q.hole/2+.025);
  if(w)w.aim=cross;
  return w
 }
 const officePane=officeWindows.find(w=>Math.abs(w.bottom-y)<.53&&Math.abs(x-w.mid)<1.19&&Math.abs(z-w.z)<(inOffice()===w.room?3.12:1.8)&&Math.cos(yaw)*(z-w.z)>.31);
 if(officePane)return officePane;
 const p=atStairs();
 if(!p||Math.cos(yaw)<.46)return;
 return windows3d.find(w=>Math.abs(w.bottom-y)<.84&&Math.abs(w.mid-x)<(p.b-p.a)/2&&z>w.z-.02&&z-w.z<3.5)
}
function hud96(id,text){
 const node=$(id);
 if(node.hidden!==(text===null))node.hidden=text===null;
 if(text!==null&&node.textContent!==text)node.textContent=text
}
function updateWindowKey(){hud96('windowKey',prompt96()??null)}
function prompt96(){
 const w=currentSash();
 if(w?.wc){const i=w.aim<w.mid?0:1,l=w.leaves[i],o=w.leaves[1-i];return 'E　'+(l.target?'合上':o.target?'换推':'推开')+(w.side<0?'左窗':'右窗')+(i?' · 右扇':' · 左扇')}
 if(stuckWC()){return 'E　右门向外卡住 · 合不上'}
 const cub=wcDoor();if(cub){return 'E　'+(cub.target?'关闭':'打开')+(cub.tools?'工具房':'隔间门')}
 const store=nearStore();
 if(store){return 'E　'+(store.target?'关闭':'打开')+'工具房 0'+(store.j+1)}
 if(!w&&!flight&&!sitting){
  const u=Math.sin(yaw),v=-Math.cos(yaw);
  if(aim68(u,v)||riverVault68(u,v)){return 'W + 空格　翻越'}
 }
 if(w){const left=(x<w.mid)===(z>w.z);return 'E　'+(w.target?'合上推拉窗':'推开'+(left?'左':'右')+'窗扇')}

}
function slideWindow(){
 const pane=currentSash();
 if(pane?.wc){
  const i=pane.aim<pane.mid?0:1,l=pane.leaves[i],next=l.target?0:1;
  l.target=next;if(next)pane.leaves[1-i].target=0;dirty=true;return
 }
 if(stuckWC()){message('右门已经向外卡住，合不上');return}
 const door=wcDoor();if(door)return toggleWC(door);
 const store=nearStore();if(store)return toggleStore(store);

 let w=currentSash();if(!w)return;
 if(!w.target&&w.open===0)w.hand=x<w.mid?0:1;
 w.target=1-w.target;dirty=true
}
function animateSashes(dt){
 proximity(dt);
 for(let r of toilets)for(let d of r.doors)if(d.phase!==d.target)swingWC(d,d.phase+clamp(d.target-d.phase,-dt*2.9,dt*2.9));
 for(let r of stores)if(r.open!==r.target)setStore(r,r.open+clamp(r.target-r.open,-dt*2.48,dt*2.48));

 for(let w of [...windows3d,...officeWindows])if(w.open!==w.target){
  w.open+=clamp(w.target-w.open,-dt*2,dt*2);
  let t=w.open*w.open*(3-2*w.open);w.panes[w.hand].position.x=w.mid+(w.hand?1:-1)*(w.hole*.25-.04)*(1-1.9*t);
  dirty=true
 }
 for(let w of washWindows){
  let moved=false;
  for(let i=0;i<2;i++){
   const l=w.leaves[i];if(l.open!==l.target){l.open+=clamp(l.target-l.open,-dt*2,dt*2);moved=true}
   const t=l.open*l.open*(3-2*l.open);w.panes[i].position.x=w.mid+(i?1:-1)*(w.hole*.25-.04)*(1-1.9*t)
  }
  if(moved)dirty=true
 }
}

