function stairs(x0,x1,z0,s,y,triple,label){
 let a=Math.min(x0,x1),b=Math.max(x0,x1),mid=(a+b)/2,width=b-a,z=t=>z0+s*t;
 const cuts=triple?[a,a+2.12,b-2.12,b]:[a,mid,b],up=i=>triple?i!==1:i===0,span=triple?D-.1125:reach,fin=z(span);
 const flightRun=triple?(span+run)/2:run;
 const count=triple?Math.round(flightRun/.42):N,tread=flightRun/count;
 const openBase=story===-1&&!triple;
 const top=label.startsWith('A')?5:4;
 if(!y)steps.push({a,b,z0,s,cuts,up,triple,label,top,span,flightRun,count});

 for(let edge of [a,b]){
  const from=openBase?flightRun:0,L=span-from,zc=z(from+L/2);
  box(tile,edge,y+H/2,zc,.17,H,L);
  box(0xb8d3e1,edge+(edge===a?.093:-.093),y+.68,zc,.034,1.36,L);
  if(openBase){
   const header=edge===a?.26:H/2;
   box(tile,edge,y+H-header/2,z(flightRun/2),.17,header,flightRun)
  }
 }
 const half=H/2;
 stairWindow(mid,fin,width,y,top,label);
 if(story<top)rect(floorMat,a,b,z(flightRun),fin,y+half-.166,.166);
 if(story===top)rect(tile,a,b,z0,fin,y+H-.22,.22);
 const bottomFlight=story===-1;if(bottomFlight)rect(tile,a,b,z0,fin,y-.28,.18);
 for(let i=0;i<cuts.length-1;i++){
  let l=cuts[i],r=cuts[i+1],cx=(l+r)/2,upward=up(i),w=r-l;
  if(openBase&&!upward)continue;
  if((upward&&story===top)||(!upward&&bottomFlight)){
    if(story===4&&top===4&&upward){
      for(const h of [.56,1.115])tube(brushedRail,l+.04,y+h,z(.06),r-.04,y+h,z(.06),h>1?.039:.025);
      for(const u of [l+.04,r-.04]){
       tube(brushedRail,u,y,z(.06),u,y+1.115,z(.06),.035);
       tube(brushedRail,u,y,z(.06),u,y+.035,z(.06),.068);
       put(ballGeo,brushedRail,u,y+1.115,z(.06),.078,.078,.078)
      }


      const plan=plans[story];plan.furniture.push([l,r,z(.06)-.04,z(.06)+.04]);continue
    }
    box(0xc5d9e6,cx,y+(H-.23)/2,z(.06),w-.035,H-.23,.12);
    box(blue,cx,y+.53,z(-.016),w-.1,1.06,.04);
    pane(way89(bottomFlight?'01 F':'0'+(top+2)+' F'),cx,y+1.86,z(-.04),1.14,.38,s<0?0:PI);
    continue
  }
  const k=upward?1:-1;
  for(let j=0;j<count;j++){
   let yt=y+(upward?j+1:-j)*half/count;
   box(0xb5bdc2,cx,yt-.113,z((j+.5)*tread),w-.035,.222,tread);
   box(0xe4e2da,cx,yt-.025,z((j+.5)*tread),w-.013,.05,tread+.002);
   box(j===0||j===count-1?0xc28335:0x5f7078,cx,yt+.003,z((j+(upward?.13:.87))*tread),w-.05,.008,.039)
  }
  let o=upward?.065:.076;
  for(let side of [l+o,r-o]){
   tube(brushedRail,side,y+.97,z(.01),side,y+.97+k*half,z(flightRun),.043);
   if(!openBase&&(side===l+o&&i===0||side===r-o&&i===cuts.length-2))continue;
   tube(brushedRail,side,y+.49,z(.01),side,y+.49+k*half,z(flightRun),.021);
   for(let j=0;j<=count;j+=1){if(j%3&&j!==count)continue;const t=j/count,h=y+k*t*half,q=z(t*flightRun);
    tube(brushedRail,side,h-.103,q,side,h+.97,q,.027)
   }
  }
  pane(way89((upward?'↑ ':'↓ ')+(2+Math.round(y/H)+(upward?1:-1))+' F'),cx,y-.07,z(-.02),.6,.15,s<0?0:PI)
 }
 for(let side of [a,b]){
 if(openBase)continue;
 let signX=side===a?side+.093:side-.093;
 pane(way89('0'+(2+Math.round(y/H))+' F'),signX,y+1.95,z(1.05),1.21,.425,side===a?PI/2:-PI/2);
 }
}
// Standard floor geometry, with separate floor plans for the open decks and the A-only top.
// Cleaning rooms use a local frame: +u right, +t inward, h above floor.
const storeDepth=3.45;let stores=[];
const bucketGeo=new T.CylinderGeometry(.5,.39,1,24,1,true),rimGeo=new T.TorusGeometry(1,.049,7,30);
const bucketLining=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
function storeBatch(draw){
 const prev=groups,batch=new T.Group(),bins=new Map();groups=new Map();
 try{
  draw();
  for(let {geo,m,list} of groups.values()){
    const tint=m.isMeshLambertMaterial&&!m.map, key=geo.id+':'+(tint?'solid':m.id);
    if(!bins.has(key))bins.set(key,{geo,mat:tint?flat(0xffffff):m,parts:[]});
    const b=bins.get(key);for(let v of list)b.parts.push([v,v.flatCol!=null?new T.Color(v.flatCol):(tint?m.color:null)]);
  }
  for(let {geo,mat,parts} of bins.values()){
   const obj=new T.InstancedMesh(geo,mat,parts.length);
   if(geo===bucketGeo)obj.material=bucketLining;
   parts.forEach(([v,c],i)=>{obj.setMatrixAt(i,v);if(c)obj.setColorAt(i,c)});
   batch.add(obj)
  }
 }finally{groups=prev}
 return batch
}
function storeLeaf(){const leaf=door56('store');leaf.scale.x=1.136;return leaf}
function makeStore(s,y,z,w,j){
 const f=story,p=plans[f],k=w/2,A=AB,t=storeDepth,hi=H-.2;
 const style=(j+f+(s>0?1:0))%2,seed=(f*11+j*5+(s>0?3:0))%7;
 const shift=Math.max(0,k-.077-.35-.6395);
 const r={s,y,z,w,k,f,j,style,seed,open:0,target:0,inside:null,du:shift,doorZ:z+s*shift};
 const xyz=(u,h,d)=>[s*(A+d),y+h,z+s*u];
 const area=(u,d,a,b)=>[s*(A+d)-b/2,s*(A+d)+b/2,z+s*u-a/2,z+s*u+a/2];
 const B=(m,u,h,d,a,b,c)=>box(m,...xyz(u,h,d),c,b,a);
 p.rooms.push([s*AB,s*(AB+t),z-k,z+k,4]);
 p.indoor.push(area(0,t/2,w-.19,t-.21),area(shift,.04,1.14,.36));
 r.bar=area(shift,.04,1.18,.105);p.furniture.push(r.bar);
 p.furniture.push(area(shift-.57,.63,.072,1.12),area(0,t*.89,w-.15,t*.21));
 for(let side of [-1,1]){
   p.furniture.push(area(shift/2+side*(k+.57)/2,.062,Math.max(.02,k-side*shift-.57),.125));
   B(tile,shift/2+side*(k+.61)/2,hi/2,.063,Math.max(.02,k-side*shift-.61),hi,.126);
   B(steel56,shift+side*.603,1.103,.057,.073,2.206,.204);
   B(0xecece3,side*(k-.039),hi/2,t/2,.076,hi,t-.12);
 }
 if(style){
     p.furniture.push(area(-k+.46,2.29,.78,1.0),area(k-.55,2.47,1.05,.77),area(k-.4,1.14,.66,.96))
 }else{
   p.furniture.push(area(k-.39,2.24,.66,1.16),area(-k+.36,1.92,.62,1.42))
 }
 B(floorMat,0,-.095,t/2,w,.19,t);
 B(0xf3f3ee,0,H-.1,t/2,w,.2,t);
 B(tile,0,hi/2,t-.064,w,hi,.128);
 B(tile,shift,(hi+3.02)/2,.063,1.22,hi-3.02,.126);
 lightsOver56(...xyz(shift,0,0),-s*PI/2,1.22,.126);
 B(0xb6c5ca,shift,.009,.071,1.14,.017,.18);
 const root=r.root=new T.Group();root.position.set(...xyz(0,0,0));root.rotation.y=-s*PI/2;world.add(root);
 const door=r.door=storeLeaf();door.position.set(shift-.57,0,-.055);root.add(door);stores.push(r);
}
function storeInterior(r){
 const part=storeProps({...r,k:2.03});part.scale.set((r.k-.08)/1.95,1,storeDepth/4.4);return part
}
function storeProps(r){
 return storeBatch(()=>{
 const {style,seed}=r,k=r.k-.08,h=H-.2;
 const concrete=material('tool-finish',768,880,(g,w,b)=>{
  let gradient=g.createRadialGradient(w*.51,b*.55,25,w*.5,b*.5,538);
  gradient.addColorStop(0,'#c9c8bc');gradient.addColorStop(.55,'#b5b5aa');gradient.addColorStop(1,'#727977');
  g.fillStyle=gradient;g.fillRect(0,0,w,b);
  let a=9349;
  for(let i=0;i<47300;i++){
    a=(Math.imul(a,1664525)+1013904223)>>>0; const px=a/4294967296;
    a=(Math.imul(a,1664525)+1013904223)>>>0;g.fillStyle=(a&32768)?'#fbfaf433':'#27303424';
    g.fillRect(px*w,a/4294967296*b,1.7,1.4)
  }
  g.strokeStyle='#52595773';g.lineWidth=1.3;for(let i=0;i<7;i++)for(let j=0;j<8;j++)g.strokeRect(i*w/7,j*b/8,w/7,b/8)
 });
 if(!r.compact)put(planeGeo,concrete,0,.003,-2.188,k*2,4.12,1,0,-PI/2);
 const steel=0xabbfc3,ink=0x374955,rubber=0x223139,cream=0xf3ead6,wood=0xc58f53,red=0xbe4433,green=0x188575,sky=0x368fc3,gold=0xe4a038;
 const colors=[sky,red,green,0xe78e35,0x4272ac,0x64a099,0x8a9e4e],accent=style?green:sky;
 const B=(m,u,y,d,w,b,l,a=0)=>put(boxGeo,m,u,y,-d,w,b,l,a);
 const R=(m,u,y,d,w,b)=>put(cylGeo,m,u,y,-d,w,b,w);
 const L=(m,u,y,d,U,Y,D,t)=>tube(m,u,y,-d,U,Y,-D,t);
 const ring=(m,u,y,d,w)=>put(rimGeo,m,u,y,-d,w,w,w,0,PI/2);
 const shade=(u,d,w,l)=>put(planeGeo,contact,u,.008,-d,w,l,1,0,-PI/2);
 const sticker=(text,u,y,d,w,b,col='#2a6368')=>pane(sign(text,col),u,y,-d,w,b);
 if(r.compact===2){
   B(ink,0,1.54,.124,.976,.094,.055);
   for(let i=-1;i<=1;i++){
     B(steel,.32*i,1.54,.065,.088,.108,.14);
     tool(.32*i,0,i===0?0:1,2+i,0,.03,.298)
   }
   return
 }
 if(r.compact){
   for(let j=0;j<3;j++)tool(-.37+j*.37,1.08,j===1?1:0,j,.11*Math.sin(j+seed),.23);
   tool(-.37,.72,2,2,.09,.47);bucket(.065,.65,colors[seed]);bin(.36,.02,style?green:0x415972,'垃圾桶',true);
   if(style)bucket(-.25,-.61,red);
   else for(let i=0;i<3;i++)bottle(-.4+i*.16,0,-.6,i);
   return
 }
 // Washable wall skirt, kickboards, coved edges and fluorescent strip.
 for(let [m,Y,b] of [[style?0xc5dbd3:0xd0dfe6,.63,1.24],[style?0x50877b:0x5c8096,1.257,.049],[0x586871,.078,.153]]){
  B(m,0,Y,4.25,k*2,b,Y===.078?.057:.04);
  for(let s of [-1,1])B(m,s*(k-.012),Y,2.18,Y===.078?.052:.032,b,4.12)
 }
 soft(0,0,-4.217,2*k,0,.63);
 for(let a of [-1,1])soft(a*(k-.033),0,-2.18,4.07,-a*PI/2,.46);
 
 B(0x9eaaaf,0,h-.048,2.23,1.23,.09,.32);
 for(let a of [-1,1])B(lamp,0,h-.096,2.23+a*.074,1.16,.024,.116);
 B(0xdbd8ca,0,2.19,4.24,1.23,.405,.056);
 sticker(style?'用后归位':'清洁用具',0,2.19,4.203,1.19,.365,style?'#317267':'#3b6686');
 function tool(u,d,type,i,lean=0,slant=0,lift=0){
  const c=colors[(seed+i)%7],top=lift+(type===0?1.63:type===1?1.46:.97)+.037*(i%3),head=lift+(type===2?.115:.206);
  L(type===1?wood:steel,u,head,d,u+lean,top,d+slant,.016);
  L(c,u+.88*lean,top-.15,d+.88*slant,u+lean,top+.01,d+slant,.022);
  R(c,u,head+.03,d,.057,.148);
  shade(u,d,.72,.57);
  if(type===0){
   B(c,u,lift+.234,d,.214,.062,.09);
   for(let a=0;a<22;a++){
    const dx=Math.cos(a*2.4),dz=Math.sin(a*2.4),col=[0x87928f,0xddd9c9,0xb6bfb8,0x9ca7a6,cream][a%5];
    const end=(.122+.041*Math.cos(a*6.52));
    L(col,u+dx*.083,lift+.211,d+dz*.024,u+dx*end,lift+.039,d+dz*.081,.016);
    L(col,u+dx*end,lift+.039,d+dz*.081,u+dx*(end+.055),lift+.021,d+dz*.14,.015)
   }
  }else if(type===1){
   B(c,u,lift+.193,d,.297,.064,.079);
   for(let j=-10;j<=10;j++){
    const col=[0xc68e43,0xe0af60,0xa16b32,0xe7c887][(j+12)%4];
    L(col,u+j*.013,lift+.166,d,u+j*.0177,lift+.022,d+.008*Math.sin(j),.012)
   }
   B(ink,u,lift+.142,d,.273,.019,.053)
  }else{
   B(c,u,lift+.022,d-.136,.34,.035,.321);B(c,u,lift+.093,d,.34,.151,.032);
   for(let a of [-1,1])B(c,u+a*.16,lift+.064,d-.118,.021,.101,.245);
   B(ink,u,lift+.022,d-.3,.34,.026,.021);
   B(c,u+lean,top,d+slant,.153,.036,.038)
  }
 }
 function bucket(u,d,col,y=0,w=.438,b=.359){
  if(!y)shade(u,d,w*1.63,w*1.53);
  put(bucketGeo,col,u,y+b/2+.009,-d,w,b,w);ring(col,u,y+b+.008,d,w/2);
  R(0x384950,u,y+b*.52,d,w*.862,.008);
  for(let j=0;j<11;j++){
   const p=j*PI/11,q=p+PI/11,f=w*.513;
   L(steel,u+Math.cos(p)*f,y+b*.85-f*.63*Math.sin(p),d-f*.97*Math.sin(p),u+Math.cos(q)*f,y+b*.85-f*.63*Math.sin(q),d-f*.97*Math.sin(q),.008)
  }
 }
 function bin(u,d,c,txt,closed){
  shade(u,d,1.05,1.03);
  B(c,u,.467,d,.523,.767,.506);B(c,u,.85,d,.585,.086,.564);
  B(rubber,u,.9,d,.531,.031,.494);
  if(closed){B(c,u,.94,d,.61,.066,.576);B(ink,u,.994,d,.19,.05,.07)}
  else {put(boxGeo,c,u,1.163,-d-.301,.59,.55,.046,0,.14);B(ink,u,1.32,d+.285,.19,.049,.063)}
  for(let s of [-1,1]){
   put(cylGeo,rubber,u+s*.256,.108,-d-.168,.206,.072,.206,0,0,PI/2);
   B(c,u+s*.205,.48,d-.26,.025,.586,.018)
  }
  sticker(txt,u,.574,d-.258,.345,.125,c===green?'#125c50':'#354d65');
  B(ink,u,.118,d-.303,.212,.05,.121)
 }
 function bottle(u,y,d,i){
  const cap=colors[(i+seed)%7];R(cream,u,y+.137,d,.108,.24);R(cap,u,y+.139,d,.112,.105);
  put(ballGeo,cream,u,y+.263,-d,.109,.103,.109);R(cap,u,y+.32,d,.054,.057);if(i%2)B(cap,u+.023,y+.36,d,.105,.026,.022)
 }
 function shelf(u,d,side){
  const w=.49,len=1.44;shade(u,d,.89,2.02);
  for(let i of [-1,1])for(let j of [-1,1])B(ink,u+i*.222,.847,d+j*.698,.036,1.678,.038);
  for(let i=0;i<4;i++)B(0x899da4,u,.15+i*.486,d,w,.043,len);
  for(let i=0;i<5;i++)bottle(u+side*.102,1.629,d-.52+i*.234,i);
  for(let i of [-1,1])B(i<0?0xb48350:0xc99e6b,u,.342,d+i*.334,.422,.339,.58);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)B([cream,0x6aaebf,0xe6bc75][(i+j+seed)%3],u,1.174+i*.074,d+(j-1)*.414,.39,.068,.36);
  bucket(u,d-.33,red,.658,.375,.279);bucket(u,d+.28,sky,.658,.374,.303)
 }
 if(!style){
  B(ink,0,1.373,4.159,2.96,.129,.069);
  for(let i=0;i<7;i++){
   const u=(i-3)*.418;
   B(steel,u,1.373,4.071,.094,.091,.221);
   tool(u,3.98,i<3?0:1,i,0,.04,.114+(i%2)*.042)
  }
  shelf(-k+.29,2.42,1);
  bin(k-.395,3.198,green,'厨余垃圾',true);bin(k-.395,2.453,0x415972,'其他垃圾',true);
  tool(-k+.71,3.61,2,1,-.18,.16);tool(-k+1.13,3.61,2,2,-.12,.16);
  bucket(.18,3.52,colors[(seed+3)%7]);bucket(.69,3.49,red)
 }else{
  for(let i=0;i<6;i++){
   const u=-.24+i*.268;
   tool(u,3.612+.259*(i%2),i%2,i,.37*Math.cos(i*1.2+seed),.591-.259*(i%2))
  }
  bin(-k+.45,3.61,0x465666,'其他垃圾',false);bin(-k+.56,2.751,green,'厨余垃圾',true);
  tool(-.63,3.78,2,0,.126,.422);tool(-1.06,3.535,2,3,.122,.665);
  for(let j=0;j<4;j++)bucket(k-.42,3.081,colors[(seed+j)%7],.066*j,.524,.356);
  bucket(k-.985,3.175,gold);
  const u=k-.383;
  B(0x84a2aa,u,.336,1.47,.556,.655,1.044);B(cream,u,.67,1.47,.576,.041,1.081);
  for(let i=0;i<4;i++)bottle(u,.679,1.412+i*.152,i);
  B(0xcd9d61,u,.834,1.134,.428,.277,.331);
  shade(u,1.47,1.02,1.74);
  for(let t of [-1,1])put(boxGeo,gold,-k+.43,.417,-2.125-t*.151,.394,.84,.034,0,t*.35);
  B(ink,-k+.43,.823,2.125,.34,.063,.04);
  put(planeGeo,sign('小心地滑','#ffd252','#352c12'),-k+.43,.477,-1.968,.371,.149,1,0,-.35)
 }
 })
}

function inStore(){
 if(!ground&&!flight)return stores.find(r=>r.f===level()&&r.s*x>AB&&r.s*x<AB+storeDepth&&Math.abs(z-r.z)<r.k)
}
function nearStore(){
 if(ground||flight)return;
 return stores.find(r=>{
  const d=r.s*x-AB,u=(z-r.z)*r.s-r.du;
  if(Math.abs(y-r.y)>.08||Math.abs(u)>r.k-.04||Math.hypot(u,d)>2.63)return false;
  return Math.abs(d)<.26||(u*Math.cos(yaw)-d*Math.sin(yaw))*r.s>.36*Math.hypot(u,d)
 })
}
function setStore(r,t){
 r.open=t;r.door.rotation.y=t*t*(3-2*t)*PI/2;
 if(t>0&&!r.inside){r.inside=storeInterior(r);r.root.add(r.inside)}
 r.bar[2]=r.doorZ-.59;r.bar[3]=r.doorZ+.59;
 if(t===1)r.bar[2]=r.bar[3]=r.z+r.s*(r.du-.57);
 dirty=true
}
function toggleStore(r){
 if((r.target||r.s*x>AB)&&r.s*x-AB>-.3&&r.s*x-AB<1.51&&Math.abs(z-r.doorZ)<.93){
  message('请先离开门扇转动范围');return
 }
 r.target=1-r.target;r.manual=!r.target;
 if(!r.target)setStore(r,Math.min(r.open,.999))
}
function storeView(j,enter=false){
 const r=stores.find(q=>q.f===2&&q.s===-1&&q.j===j);
 if(enter){r.target=1;setStore(r,1)}
 return [r.s*(AB+(enter?.89:-1.63)),r.doorZ,r.y,r.s*PI/2,enter?-.386:-.219]
}
function focusStores(){
 const here=inStore();if(here&&!here.inside){try{window.__zlDiag&&window.__zlDiag.mark('store-interior-start','')}catch(e){};here.inside=storeInterior(here);here.root.add(here.inside);try{window.__zlDiag&&window.__zlDiag.mark('store-interior-done','')}catch(e){}}
 for(const r of stores){
  r.root.visible=!ground&&r.f===level()&&Math.abs(x-r.s*AB)<22&&Math.abs(z-r.z)<23;
  if(r.inside)r.inside.visible=r.open>0||here===r
 }
}
// Facing the window: u right, t inward; both wings share a south entrance.
let toilets=[];
let padWC,wcWidth;const washWindows=[];
const washExtension=1.20,stallGrow=.16,fixedOpen=150*PI/180;
const porcelain=0xf5faf8, alloy=0x8eacb7, pipeColor=0xc0d4dc;
const basinGeo=new T.LatheGeometry([new T.Vector2(.02,-.145),new T.Vector2(.078,-.124),new T.Vector2(.16,-.095),new T.Vector2(.224,-.012),new T.Vector2(.234,0),new T.Vector2(.254,.006),new T.Vector2(.268,-.009),new T.Vector2(.222,-.129),new T.Vector2(.091,-.189),new T.Vector2(.02,-.19)],36);
const bowlMat=new T.MeshPhongMaterial({color:0xf7faf6,side:T.DoubleSide,specular:0x667580,shininess:75});
const wcTile=rep('wall',2.4,0xf4f6ee,9,9);
const wcFloor=rep('floor',2.4,0xc5c8c3,6,6);
const aWashWidth=()=>wcWidth,bWashWidth=()=>Math.max(4.628,wcWidth-1.25);
function addWC(b,c,z,back,f,stallExt=0){
 const wcWidth=b==="B"?bWashWidth():aWashWidth(),padWC=(wcWidth-4.6)/2;
 const d=z-back,y=f<0?YG+.075:f*H,number=f+2,male=number%2===1;
 const split=washExtension+Math.min(3.78,(d-stallExt-1.60-washExtension)*.398),end=d-.14;
 const root=new T.Group();root.position.set(c,y,z);world.add(root);
 const r={b,x:c,z,y,d,f,number,male,split,end,root,doors:[],mirrors:[],walls:[],name:b+' 栋 · '+(male?'男':'女')+'卫生间'};
 r.padWC=padWC;r.width=wcWidth; toilets.push(r);
 if(f>=0){
  plans[f].indoor.push([c-2.204-padWC,c+2.204+padWC,back+.09,z-.073],[c-1.214,c+.754,z-.24,z+.19]);
  rect(floorMat,c-2.3-padWC,c+2.3+padWC,z,z+(b==='B'?.139:.001),y-.16,.16)
 }
 // Exterior shell and transom remain visible from the courtyard.
 const hi=H-(f<0?.32:.21);
 r.hi=hi;
 const panel=(m,u,h,t,w,l,a)=>box(m,c+u,y+h,z-t,w,l,a);
 // Leave room at the stall corners even when the aisle slider is at its minimum.
 const edgeWin=Math.min(2.32,padWC+.886-.065),pier=Math.min(.4,edgeWin*.23);
 const bayWidth=edgeWin-pier,outer=wcWidth*.5;
 r.windows=[];r.pier=2*pier;
 panel(wcFloor,0,-.087,d/2,wcWidth,.174,d);
 panel(0xf1f2ef,0,hi+.075,d/2,wcWidth,.15,d);
 for(const s of [-1,1]){
  panel(wcTile,(2.25+padWC)*s,hi/2,d/2,.1,hi,d);
  const extra=s<0?.46:0,center=(1.54+(padWC+extra)/2)*s;
  panel(tile,center,hi/2,.066,1.52+padWC-extra,hi,.132);
  panel(trim,center,.116,-.016,1.52+padWC-extra,.232,.035);
  panel(dark,(.763+extra)*s,1.209,.055,.069,2.418,.16);
  panel(tile,(outer+edgeWin)*s/2,hi/2,d-.063,outer-edgeWin,hi,.126)
 }
 panel(tile,-.23,(hi+2.39)/2,.066,2.02,hi-2.39,.132);
 panel(dark,-.23,2.396,.059,2.052,.073,.166);
 // Full-depth tiled masonry, not a painted mullion across continuous glass.
 panel(tile,0,hi/2,d-.063,pier*2,hi,.126);
 let glass=material('wcFrost',256,512,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#edfaff');gr.addColorStop(.42,'#d7edf5');gr.addColorStop(1,'#aecdd9');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=5){g.fillStyle='#ffffff42';g.fillRect(i,0,2,h)}
 },false);
 for(const side of [-1,1]){
  const u=side*(pier+bayWidth*.5),mid=c+u,bottom=1.18,top=hi-.245;
  panel(tile,u,bottom/2,d-.063,bayWidth,bottom,.126);
  panel(tile,u,hi-.1225,d-.063,bayWidth,.245,.126);
  panel(blue,u,.645,d+.017,bayWidth-.05,.796,.044);
  panel(porcelain,u,bottom-.032,d-.127,bayWidth+.094,.064,.274);
  const rail=0x657e8c,bright=0xc7d6db;
  for(let h of [bottom,top]){
    panel(rail,u,h,d-.071,bayWidth+.06,.066,.165);
    for(let k of [-1,1])panel(bright,u,h+(h===top?-.037:.037),d-.075+k*.031,bayWidth,.011,.018)
  }
  for(let k of [-1,1])panel(rail,u+k*(bayWidth/2-.017),(bottom+top)/2,d-.071,.048,top-bottom,.165);
  const panes=[],pw=bayWidth/2-.032,ph=top-bottom-.077;
  for(let k of [-1,1]){
    const leaf=storeBatch(()=>{
      for(let s of [-1,1]){
       pane(glass,0,0,s*.005,pw-.041,ph-.043,s===1?0:PI);
       box(alloy,s*(pw-.033)/2,0,0,.033,ph,.039);
       box(bright,0,s*(ph-.036)/2,0,pw-.052,.036,.041);
       box(rail,s*(pw/2-.037),0,0,.008,ph-.071,.023)
      }
      const handle=-k*(pw/2-.054),cy=1.70-(bottom+top)*.5;
      box(0x364b58,handle,cy,.016,.036,.201,.026);
      box(bright,handle,cy,.032,.015,.16,.005);
    });
    leaf.position.set(mid+k*(bayWidth*.25-.04),y+(top+bottom)/2,z-d+.076+k*.031);
    world.add(leaf);panes.push(leaf)
  }
  const w={wc:r,side,mid,z:z-d+.076,bottom:y,hole:bayWidth,panes,leaves:[{open:0,target:0},{open:0,target:0}]};
  r.windows.push(w);washWindows.push(w)
 }
 const hit=(a,b,l,h)=>r.walls.push([a+Math.sign(a)*padWC,b+Math.sign(b)*padWC,l,h]);
 r.walls.push([-2.33-padWC,-1.19,0,.144],[.73,2.33+padWC,0,.144]);
 hit(-2.33,-2.2,.1,d);hit(2.2,2.33,.1,d);hit(-2.33,2.33,end,d);
 hit(-2.25,-1.424,.24,split-.07);
 const half=r.inner=Math.min(.86,.707+padWC),rim=2.20+padWC;
 r.walls.push([-rim,-half,split-.065,split+.065],[half,rim,split-.065,split+.065]);
 for(let s of [-1,1]){
  const u=s*(rim+half)/2;
  panel(wcTile,u,hi/2,split,rim-half,hi,.13);
  panel(male?0x4b858b:0x92676d,u,1.28,split,rim-half,.069,.143);
  panel(dark,s*half,1.185,split,.062,2.37,.155)
 }
 panel(wcTile,0,(hi+2.37)/2,split,half*2,hi-2.37,.13);
 panel(dark,0,2.37,split,2*half+.075,.074,.161);
 // Corridor entry is permanently open.
 // Left leaf remains automatic. Right leaf is physically held open into the wash area.
 const leafWidth=half-.031;
 r.innerLeaf=track('inner',c-leafWidth/2,z-split,y,f,leafWidth,-1,2.325);
 const hingeU=half-.033,hingeT=split-.079;
 // Pivot around the hinge edge so a larger opening angle keeps the hinge in place.
 const ca=-Math.cos(fixedOpen),sa=Math.sin(fixedOpen),edgeU=hingeU+ca*leafWidth,edgeT=hingeT-sa*leafWidth;
 r.hingeU=hingeU;r.hingeT=hingeT;r.edgeU=edgeU;r.edgeT=edgeT;r.leafWidth=leafWidth;
 r.fixedRight=greySlider({width:leafWidth,height:2.325,x:c+hingeU+ca*leafWidth/2,y,z:z-hingeT+sa*leafWidth/2});
 r.fixedRight.rotation.y=fixedOpen-PI;
 for(const h of [.24,1.16,2.09]){
  panel(0x53606a,hingeU+.017,h,hingeT,.05,.125,.062);
  panel(0xabb5b8,hingeU+.037,h,hingeT-.051,.014,.104,.087)
 }
 // Floor chock sits under the free edge of the leaf at 150 degrees.
 panel(0x39474e,edgeU-.052,.036,edgeT-.055,.126,.072,.102);
 panel(0xc4cccd,edgeU-.052,.077,edgeT-.068,.094,.011,.07);
 r.leafSeg=[hingeU,hingeT,edgeU,edgeT];
 function door(s,u,t,pitch,tools=false){
   const gap=Math.min(tools?.82:.91,pitch-.105),start=t-gap/2,stop=t+gap/2;
   hit(u-.037,u+.037,t-pitch/2,start);hit(u-.037,u+.037,stop,t+pitch/2);
   r.doors.push({r,s,u:u+s*padWC,t,pitch,gap,start,stop,tools,phase:0,target:0})
 }
 r.toolU=Math.max(.40,half+.115-padWC,edgeU+.07-padWC);
 door(1,r.toolU,.18+(split-.30)*.26,(split-.30)*.52,true);
 hit(r.toolU-.036,r.toolU+.036,.18+(split-.30)*.52,split);
 hit(r.toolU,2.21,split-.93,split);
 const from=split+.056,span=end-from;
 r.from=from;r.pitch=span/5;r.edge=from+3*r.pitch;
 function row(s,n,base,step){
   const u=s*.91;
   for(let j=0;j<=n;j++){
    const t=base+j*step;
    hit(s===1?u:-2.21,s===1?2.21:u,t-.024,t+.024);
    if(j<n)door(s,u,t+step/2,step)
   }
 }
 if(male)row(1,5,from,r.pitch);else row(1,4,from+span*.117,span*.883/4);
 if(male){
  row(-1,2,r.edge,r.pitch);hit(-2.2,-1.705,from,r.edge)
 }else row(-1,5,from,r.pitch)
}
function wcInterior(r){
 const padWC=r.padWC;
 const {d,split,from,end,hi,edge,male}=r;
 const l=r.counterLength=split-1.275,mid=.26+l/2,mop=split-.535;
 const tint=male?0x85babe:0xd2aba8,edgeCol=male?0x4b858b:0x92676d,steel=0x809399;
 let spread=true;
 const shift=x=>spread?x+Math.sign(x)*padWC:x;
 const B=(m,x,y,t,w,h,l)=>box(m,shift(x),y,-t,w,h,l);
 const R=(m,x,y,t,w,h)=>put(cylGeo,m,shift(x),y,-t,w,h,w);
 const L=(x,y,t,X,Y,T,a=.017)=>tube(alloy,shift(x),y,-t,shift(X),Y,-T,a);
 const dark=0x435967;
 function basin(u,h,t,sx,sz){
  put(basinGeo,bowlMat,shift(u),h,-t,sx,1,sz);
  R(0x46575d,u,h-.145,t,.061,.014)
 }
 function plate(u,t,s,y,w,h,col){put(planeGeo,col,shift(u),y,-t,w,h,1,s*PI/2)}
 r.root.add(storeBatch(()=>{
  for(let i of [-1,1]){

   B(edgeCol,i*2.19,1.28,d/2,.024,.069,d-.25);
   B(steel,i*2.188,.067,d/2,.025,.131,d-.25)
  }
  for(let t of [split/2,split+(end-split)*.24,split+(end-split)*.74]){
   B(steel,0,hi-.03,t,.35,.06,1.25);B(lamp,0,hi-.069,t,.305,.024,1.21)
  }
  
  // Counter with two cutouts. Oval bowls and metal taps project above it.
  B(0x8e9ea2,-1.8,.673,mid,.61,.092,l);
  B(0xf3f2e8,-2.117,.788,mid,.085,.124,l);
  B(0xe7e6db,-1.492,.788,mid,.052,.124,l);
  for(let sign of [-1,1]){
   let t=mid+sign*l*.244;
   basin(-1.765,.909,t,1.13,1.18);
   L(-2.077,.879,t,-2.077,1.11,t,.027);L(-2.077,1.11,t,-1.834,1.11,t,.023);
   L(-1.843,1.113,t,-1.843,1.058,t,.024);B(pipeColor,-2.041,1.155,t,.124,.018,.036);
   L(-1.791,.24,t,-1.791,.692,t,.052);L(-1.791,.24,t,-2.18,.24,t,.05);
   
   put(planeGeo,contact,shift(-1.758),.013,-t,.842,1.05,1,0,-PI/2)
  }
  const sh=new T.Shape();sh.moveTo(-.369,-l/2);sh.lineTo(.328,-l/2);sh.lineTo(.328,l/2);sh.lineTo(-.369,l/2);sh.closePath();
  for(const side of [-1,1]){const path=new T.Path();path.absellipse(0,side*l*.244,.274,.285,0,2*PI,true);sh.holes.push(path)}
  const counter=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.058,bevelEnabled:false,curveSegments:26}),flat(0xeae6db));
  counter.position.set(shift(-1.765),.846,-mid);counter.rotation.x=-PI/2;r.root.add(counter);r.top=counter;
  for(let i of [-1,1])B(0xc9c8b8,-1.84,.348,mid+i*(l/2-.06),.55,.698,.079);
  // Soap, spout, drain and wall trim.
  R(0x6baaa4,-1.82,1.016,mid,.098,.223);R(porcelain,-1.82,1.161,mid,.036,.076);
  B(porcelain,-1.782,1.205,mid,.111,.02,.033);
  B(steel,-1.17,.01,mid,.154,.018,.154);for(let i=-3;i<=3;i++)B(dark,-1.17+i*.019,.021,mid,.008,.005,.123);
  // Low service sink to the right when looking at the hand basins.
  B(wcTile,-1.803,.102,mop,.72,.204,.776);
  B(0xafc5c6,-1.803,.209,mop,.618,.019,.662);
  for(let s of [-1,1]){
   B(porcelain,-1.803+s*.329,.296,mop,.068,.265,.775);
   B(porcelain,-1.803,.296,mop+s*.355,.628,.265,.068);
   B(0xd8e3df,-1.803+s*.329,.435,mop,.077,.024,.793);
   B(0xd8e3df,-1.803,.435,mop+s*.355,.618,.024,.08)
  }
  R(steel,-1.86,.226,mop,.14,.018);R(dark,-1.86,.238,mop,.10,.01);
  for(let j=-2;j<=2;j++)B(alloy,-1.86+j*.017,.245,mop,.007,.007,.076);
  L(-2.15,.29,mop,-2.15,.99,mop,.026);L(-2.18,.935,mop,-1.887,.935,mop,.029);
  L(-1.887,.935,mop,-1.887,.861,mop,.025);
  R(alloy,-2.028,.988,mop,.057,.095);B(0x367a9a,-2.028,1.04,mop,.053,.034,.142);
  B(wcTile,r.toolU,hi/2,.18+(split-.30)*.76,.1,hi,(split-.30)*.48+.16);
  B(0x5f7883,r.toolU,(hi+2.22)/2,.18+(split-.30)*.26,.12,hi-2.22,(split-.30)*.52+.04);
  for(let door of r.doors){
   const {s,t,pitch,gap,start,stop,tools}=door,u=door.u-s*padWC;
   for(let a of [-1,1]){
    const ww=(pitch-gap)/2;
    B(tools?steel:edgeCol,u,hi/2,t+a*(gap/2+ww/2),.084,hi-.025,ww);
    B(alloy,u,hi/2,t+a*gap/2,.102,hi-.05,.024)
   }
   if(tools)continue;
   B(steel,u,hi-.047,t,.091,.094,pitch);
   for(let a of [-1,1]){
    const v=t+a*pitch/2;
    B(tint,1.55*s,hi/2,v,1.297,hi-.228,.044);
    B(steel,s*1.117,.078,v,.089,.152,.073)
   }
   // Glazed white squat pan: two tread plates, recessed well and flush pipe.
   const X=1.57*s;
   put(planeGeo,contact,shift(X),.01,-t,1.28,.73,1,0,-PI/2);
   B(0xd4dede,X,.036,t,.855,.058,.506);
   B(porcelain,X,.068,t,.827,.034,.487);
   put(ballGeo,0x758e95,shift(X),.085,-t,.641,.012,.244);
   put(ballGeo,0xc3d5da,shift(X),.092,-t,.581,.011,.197);
   R(dark,X+.201*s,.102,t,.093,.009);
   for(let a of [-1,1]){
    B(porcelain,X,.088,t+a*.18,.66,.05,.12);
    for(let j=-6;j<=6;j++)B(0xc0cccc,X+j*.043,.116,t+a*.18,.012,.009,.093)
   }
   L(s*2.116,.119,t,s*2.116,1.092,t,.028);
   L(s*2.116,.119,t,s*1.922,.119,t,.028);
   B(alloy,s*2.119,1.088,t,.11,.15,.125);B(pipeColor,s*2.044,1.088,t,.047,.067,.072)
  }
  if(male){
   const span=edge-from,raised=r.number===5,base=raised?.3:0;
   if(raised){
    for(let j=0;j<2;j++){
     const w=1.477-.348*j;
     B(wcFloor,-2.19+w/2,.075+.15*j,from+span/2,w,.15,span);
     B(0xd8a751,-2.19+w-.027,.154+.15*j,from+span/2,.048,.007,span-.039)
    }
   }
   for(let i=0;i<4;i++){
    const t=from+span*(i+.5)/4;
    put(ballGeo,porcelain,shift(-2.115),base+.76,-t,.241,.716,.398);
    put(ballGeo,0xd0dfe2,shift(-2.013),base+.756,-t,.081,.543,.306);
    put(ballGeo,porcelain,shift(-2.031),base+.364,-t,.277,.519,.27);
    basin(-1.99,base+.544,t,.859,.779);
    L(-2.12,base+1.052,t,-2.12,base+1.376,t,.019);
    B(alloy,-2.105,base+1.35,t,.116,.169,.125);B(dark,-2.041,base+1.36,t,.018,.072,.071);
    if(i<3)B(tint,-1.94,base+.888,t+span/8,.503,.95,.035)
   }
  }
 }));
 spread=false;

 const gear=storeProps({compact:true,seed:(r.number+(r.b==='A'?1:2))%7,style:r.number%2});
 gear.position.set(1.29+padWC+(r.toolU-.40)/2,0,-(split-.66));gear.scale.set(1.23*(2.2-r.toolU)/1.8,.96,.421);
 r.root.add(gear);
 const rack=storeProps({compact:2,seed:r.number+1,style:0});
 rack.rotation.y=-PI/2;rack.position.set(2.047+padWC,0,-r.doors[0].t);rack.scale.set(.90,1,.80);
 r.root.add(rack);
 for(let door of r.doors){
  const {s,u,start,gap,tools}=door,y0=tools?.024:.15,y1=tools?2.217:hi-.40,height=y1-y0;
  const leaf=door.mesh=storeBatch(()=>{
   B(paint56((r.number+Math.round(7*door.t)+s+31)%6,true),0,(y0+y1)/2,gap/2,.048,height,gap-.028);
   for(let a of [-1,1]){
    B(steel,0,a===1?y1-.015:y0+.015,gap/2,.057,.027,gap-.027);
    B(dark,a*.038,1.033,gap-.104,.043,.115,.075);
    B(pipeColor,a*.067,1.044,gap-.157,.038,.034,.157);
    for(let h of [.44,1.99])B(steel,a*.03,h,.032,.044,.122,.044)
   }
   if(!tools){
    B(0xe7f2ed,-s*.027,1.57,gap/2,.018,.133,.17);
    B(0x349378,-s*.039,1.57,gap/2,.017,.048,.089)
   }else for(let i=0;i<8;i++)B(steel,-.034,.26+i*.04,gap/2,.029,.021,gap*.66)
  });
  door.bottom=y0;door.top=y1;leaf.position.set(u,0,-start);r.root.add(leaf);swingWC(door,door.phase)
 }
 mirrorWC(r,-2.159-padWC,mid,1.786,l,1.31,1);

 r.loaded=true
}

const reflections=[0].map(()=>new T.WebGLRenderTarget(640,384)),reflectCam=new T.PerspectiveCamera();
const mirrorsFX=reflections.map(rt=>new T.ShaderMaterial({
 uniforms:{image:{value:rt.texture},vp:{value:new T.Matrix4()}},
 vertexShader:'uniform mat4 vp;varying vec4 coord;void main(){vec4 p=modelMatrix*vec4(position,1.);coord=vp*p;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`uniform sampler2D image;varying vec4 coord;
 void main(){vec2 q=coord.xy/coord.w*.5+.5;vec3 c=texture2D(image,q).rgb;
 gl_FragColor=vec4(c*vec3(.79,.87,.88)+vec3(.036,.061,.07),1.);
 #include <colorspace_fragment>
 }`
}));
function mirrorWC(r,u,t,h,w,l,n){
 const i=r.mirrors.length;
 const frame=new T.Mesh(boxGeo,flat(0x57717b));
 frame.position.set(u-n*.029,h,-t);frame.scale.set(.052,l+.069,w+.07);r.root.add(frame);
 const mesh=new T.Mesh(planeGeo,mirrorsFX[i]);mesh.position.set(u,h,-t);
 mesh.rotation.y=n*PI/2;mesh.scale.set(w,l,1);r.root.add(mesh);
 r.mirrors.push({mesh,n,x:r.x+u,i})
}
function reflectWC(){
 const r=inWC();
 for(let q of toilets)if(q.root.visible)for(let m of q.mirrors)m.mesh.visible=false;
 if(!r||r.z-z>r.split+.28||!r.loaded)return;
 
 camera.updateMatrixWorld();
 const cam=reflectCam;
 for(const {mesh,n,x:planeX,i} of r.mirrors){
  if((x-planeX)*n<.035||Math.sin(yaw)*n>.84)continue;
  cam.copy(camera,false);cam.position.x=2*planeX-x;
  cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
  // Clip the reflected frustum at the mirror plane, not at the virtual eye.
  const plane=new T.Plane(V(n,0,0),-n*planeX-.012).applyMatrix4(cam.matrixWorldInverse);
  const k=new T.Vector4(...plane.normal.toArray(),plane.constant),a=cam.projectionMatrix.elements;
  const q=new T.Vector4(Math.sign(k.x)/a[0],Math.sign(k.y)/a[5],-1,(1+a[10])/a[14]);
  k.multiplyScalar(2/k.dot(q));a[2]=k.x;a[6]=k.y;a[10]=k.z+1;a[14]=k.w;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  mesh.material.uniforms.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  renderer.setRenderTarget(reflections[i]);renderer.render(scene,cam)
 }
 renderer.setRenderTarget(null);
 for(const m of r.mirrors)m.mesh.visible=(x-m.x)*m.n>.035&&Math.sin(yaw)*m.n<=.84
}
function inWC(){
 if(!flight)return toilets.find(r=>r.f===(ground?-1:level())&&Math.abs(x-r.x)<2.29+r.padWC&&z<r.z&&z>r.z-r.d)
}
function stuckWC(){
 const r=inWC();if(!r)return;
 const cp=Math.cos(pitch),dx=Math.sin(yaw)*cp,dz=-Math.cos(yaw)*cp,dy=Math.sin(pitch);
 const hx=r.x+r.hingeU,hz=r.z-r.hingeT,sx=r.edgeU-r.hingeU,sz=r.hingeT-r.edgeT;
 const den=dx*sz-dz*sx;if(Math.abs(den)<1e-7)return;
 const qx=hx-camera.position.x,qz=hz-camera.position.z;
 const s=(qx*sz-qz*sx)/den,q=(qx*dz-qz*dx)/den;
 if(s<.08||s>2.65||q<0||q>1)return;
 const hy=camera.position.y+s*dy;
 if(hy>r.y+.01&&hy<r.y+2.34)return r
}
function focusWC(){
 const here=inWC();
 for(let r of toilets){
  r.root.visible=r.f===(ground?-1:level())&&Math.abs(x-r.x)<11&&Math.abs(z-r.z)<r.d+6;
  if(r.root.visible&&!r.loaded){
   if(phone98&&here!==r)continue;
   try{window.__zlDiag&&window.__zlDiag.mark('wc-interior-start',r.name)}catch(e){}
   wcInterior(r);
   try{window.__zlDiag&&window.__zlDiag.mark('wc-interior-done',r.name)}catch(e){}
  }
 }
}
function wcDoor(){
 const r=inWC();if(!r)return;
 let best,score=2.0;
 for(let d of r.doors){
  let U=d.u+r.x-x,D=d.t+z-r.z,dist=Math.hypot(U,D);
  if(Math.abs(D)>d.pitch*.68+.05||Math.abs(U)>1.88||Math.sign(r.split-d.t)!==Math.sign(r.split+z-r.z))continue;
  const dot=(Math.sin(yaw)*U+Math.cos(yaw)*D)/Math.max(.01,dist);
  if(dot<.48&&dist>.275)continue;
  const a=dist+.63*(1-dot)+Math.abs(D)*.54;if(a<score){best=d;score=a}
 }
 return best
}
function swingWC(d,phase){
 d.phase=phase;if(d.mesh)d.mesh.rotation.y=-d.s*phase*phase*(3-2*phase)*PI/2;dirty=true
}
function toggleWC(d){
 const p=(x-d.r.x-d.u)*d.s,q=d.r.z-z-d.start;
 if(p>-.17&&Math.hypot(p,q)<(d.tools?d.gap*.5+.17:d.gap+.122)){
  message('请离门稍远一点，再开关门');return
 }
 d.target=1-d.target;d.manual=!d.target;dirty=true
}
function wcHit(X,Z,f){
 for(const r of toilets){
  if(r.f!==f)continue;
  const u=X-r.x,t=r.z-Z,m=.151;
  if(Math.abs(u)>2.54+r.padWC||t<-.23||t>r.d+.22)continue;
  for(const [a,b,l,h] of r.walls)if(u>a-m&&u<b+m&&t>l-m&&t<h+m)return true;
   {const ax=r.hingeU,at=r.hingeT,dx=r.edgeU-ax,dt=r.edgeT-at,l2=dx*dx+dt*dt;let h=((u-ax)*dx+(t-at)*dt)/l2;h=Math.max(0,Math.min(1,h));if(Math.hypot(u-(ax+h*dx),t-(at+h*dt))<.024+m)return true}
  for(const d of r.doors){
   let p=(u-d.u)*d.s;
   if(t<d.start-m||t>d.stop+m)continue;
   if(d.phase===1){if(p>-.08&&p<d.gap+m&&t<d.start+m+.033)return true}
   else if(Math.abs(p)<m+.04||d.phase>0&&p>0&&Math.hypot(p,t-d.start)<d.gap+m)return true
  }
 }
 return false
}
function wcStep(){
 let r=inWC();if(!r||r.number!==5||r.z-z<r.from||r.z-z>r.edge)return 0;
 return (x-r.x< -1.061-r.padWC?.30:x-r.x<-.713-r.padWC?.15:0)
}
function wcView(b,n,i){
 const r=toilets.find(r=>r.b===b&&r.number===n);ground=n===1;
 const pos=(u,t,a,p)=>[r.x+u,r.z-t,r.y,a,p];
 if(i===0)return pos(-.23,-1.87,0,.056);
 if(i===1)return pos(r.male?.88-r.padWC:0,r.split+.34,r.male?-.63:0,r.male?-.31:-.13);
 if(i===2)return pos(Math.min(.22,r.padWC+.07),r.split*.23,-1.015,-.226);
 if(i===3)return pos(-.79+r.padWC,r.doors[0].t,1.31,-.13);
 const d=r.doors[1];d.target=1;swingWC(d,1);return pos(-.28+r.padWC,d.t,PI/2,-.539)
}
// North extension of B. Local depth t increases away from the courtyard.
// Local t is measured from the teaching wall, northwards on 1F, southwards on 2F.
const LT={half:7.65,depth:16.12,door:5.93,rows:10,first:3.8,pitch:1.065,
 blocks:[[-5.32,4],[0,8],[5.32,4]],seat:.665,aisle:3.33};
let halls=[];
const hallBase=f=>f<0?first.y:f*H;
function hallTier(f,t){
 const n=clamp(1+Math.floor((t-LT.first)/LT.pitch),0,LT.rows);
 return f===0?n*(.95/7):n*(entryRise/7)
}
const fromScreen=(f,t)=>LT.depth-t;
function sideGap(f,c,j){return c!==0&&(j===5||j===6)}
function inAnnex(X,Z){return Math.abs(X)<=LT.half&&Z<=BT&&Z>=BT-LT.depth}
function lecternLevel(X,t){return t<2.23&&Math.abs(X)<4.61?.157:0}
// 2F: two matching flights perpendicular to the corridor, then splayed landings.
function sidePlan(){
 const {half:w,door}=LT,outer=I-bWashWidth()-.02;
 const end=door+1.72,turn=end-3.14,tip=w+3.54,step=.343,top=6*step,h=hallTier(0,LT.depth-door+.01);
 const edge=t=>outer-(outer-tip)*clamp((t-turn)/(end-turn),0,1);
 const height=t=>h*clamp(1+Math.floor(t/step),0,6)/6;
 return {w,outer,door,end,turn,tip,step,top,h,edge,height}
}
function onApproach(X,Z){
 const p=sidePlan(),t=BT-Z,u=Math.abs(X);
 return t>=0&&t<=p.end&&u>=p.w&&u<=p.edge(t)
}
function approachView(s,atDoor=false){
 const p=sidePlan(),a=atDoor?p.w+2.09:(p.w+p.outer)/2;
 return [s*a,BT+(atDoor?-p.door:U*.81),atDoor?p.h:0,atDoor?-s*PI/2:-s*.046,atDoor?-.056:-.14]
}
function lectureAccess(){
 const {plate,finish}=stairWorks();
 const {w,outer,door,end,turn,tip,step,top,h}=sidePlan();
 for(const s of [-1,1]){
  const x=s*w,X=s*outer,k=s*tip;
  for(let j=0;j<6;j++){
   const z=BT-j*step,y=h*(j+1)/6;
   rect(stone,x,X,z-step,z,y-.26,.23);rect(dayTile,x,X,z-step,z,y-.03,.03);
   rect(j===0||j===5?0xbb8534:0x475b66,x+s*.045,X-s*.095,z-.08,z-.036,y,.005)
  }
  plate(dayTile,[[x,BT-top],[X,BT-top],[X,BT-turn],[k,BT-end],[x,BT-end]],h,.23);
  // Both sides now adjoin full-height walls.
  solidRail(X,BT-turn,k,BT-end,h);solidRail(k,BT-end,x,BT-end,h);
  // Low wall on the exposed return. Office on the left, WC on the right.
  
  tube(brushedRail,s*(w+.154),.917,BT,s*(w+.154),h+.917,BT-top,.039);
  for(const t of [.09,top*.5,top-.03])tube(brushedRail,s*w,.92+h*t/top,BT-t,s*(w+.15),.92+h*t/top,BT-t,.024);

 }
 finish()
}
function lectureSideDoor(r,s,m,high){
 const {half:w,door:t}=LT,Z=BT-t,X=s*(w-.10),a=t-1.26,b=t+1.26;
 const up=r.fl===0,base=r.y,h=base+(up?sidePlan().h:entryRise);
 function jamb(q,v,base,top){
  box(tile,X,(base+top)/2,BT-(q+v)/2,.2,top-base,v-q);
  box(0xe2bf95,s*(w-.214),(base+top)/2,BT-(q+v)/2,.035,top-base,v-q)
 }
 const H56=up?.72:Math.min(.39,high-h-2.27);
 jamb(a,t-1.04,base,high);jamb(t+1.04,b,base,high);
 if(H56>.20)lightsOver56(s*w,h,Z,s*PI/2,2.08,.20,H56,true);
 jamb(t-1.04,t+1.04,h+(H56>.20?2.25+H56:2.22),high);jamb(t-1.04,t+1.04,base,h-.02);
 box(dayTile,X,h-.01,Z,.36,.022,2.12);
 if(H56<=.20)box(steel56,X,h+2.22,Z,.35,.136,2.22);
 for(const e of [-1,1]){
  box(steel56,X,h+1.1,Z-e*1.038,.36,2.2,.08);
  // Quarter turn around the original local hinge. Move the sensor and hit segment with it.
  const d=swingLeaf(r,e*.5,-s,-e,0,r.fl,'sideLecture');
  d.hinge=s*(w-.081);d.hz=Z-e;d.front=d.hinge;d.dx=Z-e*.5;
  d.group.position.set(d.hinge,h,d.hz);d.group.rotation.y+=PI/2;
  d.angle=PI/2;d.nearT=2.14;d.farT=2.54;d.nearU=1.49;d.farU=1.75;

  swings.push(d);r.doors.push(d)
 }
 if(up)exit55(s,h+.72,Z);else{
  box(0x414749,s*(w-.215),h+2.217,Z,.065,.174,.95);
  pane(sign('安全出口','#197457'),s*(w-.249),h+2.217,Z,.9,.155,-s*PI/2)
 }
 const edge=Z-LT.pitch;
 rect(m.felt,s*3.94,s*(w-.105),Z,edge,h-.199,.201);
 rect(0x92aebe,s*3.94,s*(w-.105),edge,edge+.04,h+.003,.006)
}
function sideMap(g,draw){
 const p=sidePlan();
 for(let s of [-1,1]){
  g.fillStyle='#c9e6ed';g.beginPath();
  for(const [u,t] of [[p.w,0],[p.outer,0],[p.outer,p.turn],[p.tip,p.end],[p.w,p.end]])g.lineTo(s*u,BT-t);
  g.closePath();g.fill();
  for(let j=0;j<6;j++)draw(s*p.w,s*p.outer,BT-j*p.step,BT-(j+.78)*p.step,'#d79a46');
  draw(s*p.w-.42,s*p.w+.42,BT-p.door-1,BT-p.door+1,'#ffffff')
 }
}
function hallLevel(f,X,Z){
 const t=BT-Z,q=fromScreen(f,t);
 if(Math.abs(X)>=3.94&&Math.abs(t-LT.door)<LT.pitch)return hallBase(f)+(f===0?sidePlan().h:entryRise);
 return hallBase(f)+hallTier(f,q)+lecternLevel(X,q)
}
function auditorium(){
 if(flight||!inAnnex(x,z))return;
 return ground?halls[0]:level()===0?halls[1]:null
}
function hallBlocked(X,Z,f){
 const t=BT-Z,u=Math.abs(X),{half:w,depth:d,door}=LT;
 if(f===0){
  const p=sidePlan();
  if(t>=-.31&&t<=p.end+.25&&u<=p.outer+.12){
   if(u>w-.39&&u<w+.39)return Math.abs(t-p.door)>.67;
   if(u>=w+.39)return t>p.end-.37||u>p.edge(t)-.38;
   if(t<.48)return true
  }
 }
 if(t<-.31||t>d+.28||u>w+.28)return false;
 if(f===1)return t>-.28;
 if(f===2){
  if(t<.40&&Math.abs(u-courtGate)>.5-RAD)return true;
  return t>=0&&(u>w-.35||t>d-.35||u>w-1.01&&t>4.5&&t<11.8)
 }
 if(f!==-1&&f!==0)return false;
 if(u>w-.39)return Math.abs(t-door)>.67;
 const q=fromScreen(f,t);
 if(q>d-.49||f===0&&q>d-.83&&Math.abs(u-5.05)<.52)return true;
 if(q<.48||q<.76&&u<4.97||f===0&&q<.88&&u<4.69)return true;
 const hall=halls[f+1];if(!hall)return false;
 return hall.hits.some(([a,b,c,d])=>X>a&&X<b&&t>c&&t<d)||hall.platforms83.some(a=>rect68(X,Z,a)<.0225&&!clear83(a,X,Z))
}
function hallSeat(){
 const r=auditorium();if(!r||dy||v)return;
 let best,dist=1.14;
 for(let seat of r.seats){
  const d=Math.hypot(x-seat.x,z-seat.z);
  if(d<dist){best=seat;dist=d}
 }
 return best
}
function hallView(f,t,u,angle=PI,p=-.16){
 ground=f===-1;
 return [u,BT-t,f===2?2*H+courtRise:hallLevel(f,u,BT-t),angle,p]
}
function lectureFinish(){
 const wood=(name,base,streak)=>material('lt-'+name,512,128,(g,w,h)=>{
  g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<124;i++){
   g.fillStyle=i%3?streak:'#fff6c113';g.fillRect((i*137)%640-160,i*47%h,110+i*23%350,1)
  }
  noise(g,w,h,5)
 });
 const drape=material('lt-folds',256,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffffff');grad.addColorStop(1,'#e0e0e0');
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<w;i++){const a=i*Math.PI/23;g.fillStyle='rgba(0,0,0,'+(.11+.08*Math.sin(a)+.03*Math.sin(a*2))+')';g.fillRect(i,0,1,h)}
 });
 drape.color.setHex(curtainBlue62);
 return {desk:wood('elm','#d39a60','#87492424'),oak:wood('oak','#a75738','#57291a32'),frame:wood('rail','#7a4031','#3718143a'),drape,
  felt:repFloor(),glow:material('lt-cove',4,4,(g,w,h)=>{g.fillStyle='#fffae9';g.fillRect(0,0,w,h)},false)}
 function repFloor(){
  return material('lt-aisle',256,128,(g,w,h)=>{g.fillStyle='#4274ba';g.fillRect(0,0,w,h);noise(g,w,h,16)})
 }
}
// Original, offline screen graphics. No web photographs or people are embedded.
function hallScreen(){return off68}
// Media hall. Model coordinates: u across the row, t measured back from the screen.
function resource55(key,make){
 key='media55/'+key;if(!cache.has(key))cache.set(key,make());return cache.get(key)
}
function finishes55(){
 const wood=resource55('ash',()=>new T.MeshPhongMaterial({shininess:21,specular:0x262523,map:tex(1024,256,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,0,h);['#e8c591','#f1d39e','#e4bf89','#edcd99'].forEach((c,i)=>grad.addColorStop(i/3,c));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<1200;i++){
   let v=rand()*h,x=rand()*w-240;g.strokeStyle=i%3?'#9e632920':'#fff7ce68';g.lineWidth=.24+rand()*.81;
   g.beginPath();g.moveTo(x,v);g.quadraticCurveTo(x+200,v+rand()*5-2,x+160+rand()*390,v+rand()*3);g.stroke()
  }noise(g,w,h,6)
 })}));
 const felt=material('carpet55',1024,160,(g,w,h)=>{
  g.fillStyle='#3574c2';g.fillRect(0,0,w,h);
  for(let i=0;i<1600;i++){const x=rand()*w,y=rand()*h,r=rand()*17;
   const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'#accffc16':'#192c6416');gr.addColorStop(1,'#4972aa00');
   g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)
  }noise(g,w,h,15)
 });
 const stone=resource55('marble',()=>{
  const map=tex(1024,1024,(g,w,h)=>{
   const pixels=g.createImageData(w,h),p=pixels.data;
   const grids=Array.from({length:8},(_,i)=>{let n=4<<i;return Array.from({length:n*n},()=>rand()-.5)});
   function sample(i,x,y){
    let n=4<<i,a=grids[i],u=x*n,v=y*n,I=Math.floor(u),J=Math.floor(v),f=u-I,k=v-J;
    f=f*f*(3-2*f);k=k*k*(3-2*k);let row=j=>a[(j&n-1)*n+(I&n-1)]*(1-f)+a[(j&n-1)*n+((I+1)&n-1)]*f;
    return row(J)*(1-k)+row(J+1)*k
   }
   for(let i=0;i<w*h;i++){
    let x=i%w/w,y=(i/w|0)/h,q=0;
    for(let j=0;j<8;j++)q+=sample(j,x,y)*(.82**j);
    let vein=18*Math.exp(-Math.abs(q+.24)*33);let light=13*q-vein+rand()*5;
    p[i*4]=243+light;p[i*4+1]=230+light;p[i*4+2]=203+light;p[i*4+3]=255
   }g.putImageData(pixels,0,0)
  });map.wrapS=map.wrapT=T.RepeatWrapping;
  let m=new T.MeshPhongMaterial({map,shininess:54,specular:0x343332});
  m.onBeforeCompile=sh=>{
   sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 p55=(instanceMatrix*vec4(position,1.)).xyz;
   vec3 n55=abs(normalize(mat3(instanceMatrix)*normal));
   vMapUv=vec2(n55.x>.5?p55.z:p55.x,n55.y>.5?p55.z:p55.y)/1.84;`);
  };m.customProgramCacheKey=()=>'hall-marble55';return m
 });
 const fabric=material('royal55',512,640,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,0,h);
  for(let [u,v] of [[0,'#3486fa'],[.055,'#1461e1'],[.28,'#074ccb'],[.91,'#0441b8'],[1,'#03369b']])grad.addColorStop(u,v);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  g.save();g.translate(256,167);g.scale(.74,.74);emblem55(g,'#ffdc5c');g.restore();
  g.fillStyle='#ffe07b';g.textAlign='center';g.font='bold 37px KaiTi,serif';g.fillText('常德芷兰实验学校',256,313,412);
  g.font='bold 16px Georgia';g.fillText('CHANGDE ZHILAN EXPERIMENTAL SCHOOL',256,341,396);
  for(let i=0;i<h;i+=3){g.fillStyle='#08194310';g.fillRect(0,i,w,1)}
  noise(g,w,h,11)
 });
 return {felt,wood,stone,fabric,frame:flat(0x753326),oak:flat(0x823628)}
}

function exit55(s,h,Z){
 const x=s*(LT.half-.316),a=-s*PI/2;
 box(0x262d2a,x,h+2.543,Z,.09,.205,.575);
 pane(sign('安全出口','#036845','#93ffc4'),x-.047*s,h+2.543,Z,.541,.164,a);
 box(0xe8e6dd,x,h+2.541,Z+.5*s,.115,.168,.25);
 for(let k of [-1,1]){
  put(cylGeo,0xb4afa3,x,h+2.69,Z+s*.5+k*.071,.119,.082,.119,a,PI/2);
  put(cylGeo,0xfaf7e9,x-.043*s,h+2.69,Z+s*.5+k*.071,.092,.014,.092,a,PI/2)
 }
}
function media55({w,d,high,tier,B,pic,mat,r,shadow,hit}){
 const {stone,wood,fabric}=mat,ivory=0xf7f3eb,steel=0x90908c,black=0x202124,oak=0x744022;
 const top=high-.69,entry=d-LT.door,rise=sidePlan().h,back=tier(d);
 const mesh=(geo,m,u,h,t,W,H,D,ry=0,rx=0,rz=0)=>put(geo,m,u,h,BT-t,W,H,D,ry,rx,rz);
 function rounded(key,radius,curve=false){
  return resource55(key,()=>{
   const g=new T.BoxGeometry(1,1,1,Q_LOW?4:14,Q_LOW?3:10,Q_LOW?2:6),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
   for(let i=0;i<p.count;i++){
    let a=V(p.getX(i),p.getY(i),p.getZ(i)),b=a.clone().clampScalar(-.5+radius,.5-radius),normal=a.sub(b).normalize();
    b.addScaledVector(normal,radius);const X=b.x,Y=b.y,Z=b.z;
    if(curve){
     b.x*=1+.117*Y;b.z+=X*X*.68-Y*.88-.14*Math.cos(PI*Y);
     normal.x-=1.36*X*normal.z*.13;normal.y+=normal.z*.103;normal.normalize();
     uv.setXY(i,.5+X*(Z>0?1:-1),Y+.5)
    }
    p.setXYZ(i,b.x,b.y,b.z);n.setXYZ(i,normal.x,normal.y,normal.z)
   }
   return g
  })
 }
 const chair=rounded('sleeve',.124,true),seat=rounded('cushion',.16),lip=rounded('edge',.046);
 const slats=(m,x,h,t,W,H,s=0)=>{
  const N=Math.round(W/.043),u=W/N;
  if(!s)B(m,x,h,t,W,H,.08);else B(m,x,h,t,.08,H,W);
  for(let i=0;i<N;i++){
   if(s)B(0x532b22,x-s*.041,h,t-W/2+u*(i+.5),.009,H,.0055);
   else B(0xb88550,x-W/2+u*(i+.5),h,t-.041,.005,H,.008)
  }
 };
 // Raised rows. The same pitch, doors, seat centres and walkable aisle widths drive collisions.
 for(let j=0;j<LT.rows;j++){
  const t=LT.first+j*LT.pitch,h=tier(t+.1);
  for(const [c,count] of LT.blocks){
   if(sideGap(0,c,j))continue;
   const width=count*LT.seat;
   mesh(rounded('tableTop',.004),wood,c,h+.747,t+.242,width,.059,.411);
   B(wood,c,h+.483,t+.088,width-.04,.497,.052);
   B(0xb08a53,c,h+.708,t+.246,width-.046,.016,.374);
   for(let s of [-1,1]){
    B(wood,c+s*(width/2-.023),h+.362,t+.241,.046,.72,.406);
    B(0x6d563a,c+s*(width/2-.023),h+.012,t+.241,.05,.024,.41)
   }
   for(let k=0;k<count;k++){
    const u=c+(k-(count-1)/2)*LT.seat;
    if(k&&k%2===0)B(wood,u-LT.seat/2,h+.36,t+.22,.042,.72,.355);
    for(let s of [-1,1]){
     B(oak,u+s*.215,h+.218,t+.53,.047,.436,.048);
     B(oak,u+s*.197,h+.298,t+.903,.037,.596,.037);
     B(oak,u+s*.215,h+.155,t+.71,.026,.034,.35)
    }
    B(oak,u,h+.387,t+.718,.502,.075,.436);
    B(oak,u,h+.172,t+.887,.443,.036,.033);
    mesh(seat,0xfff5dd,u,h+.459,t+.694,.519,.094,.439);
    mesh(chair,fabric,u,h+.825,t+.929,.545,.654,.093);
    r.seats.push({x:u,z:BT-t-.71,y:h})
   }
   shadow(c,t+.59,h,width*1.4,1.19)
  }
 }
 // Honey-toned rear acoustic wall, a rib every 43 mm, gold stone pilasters.
 B(tile,0,high/2,d-.09,2*w,high,.18);
 B(blue,0,back+.48,d+.025,2*w-.42,.72,.064);
 slats(0xffdc92,0,(back+top)*.5,d-.218,w*2-.4,top-back);
 B(oak,0,back+.083,d-.273,w*2-.4,.166,.035);
 const calligraphy=material('rear55',2048,512,(g,W,H)=>{
  g.font='bold 162px STXingkai,KaiTi,serif';g.fillStyle='#4e2379';
  g.shadowColor='#40182466';g.shadowBlur=7;g.shadowOffsetY=6;
  g.fillText('叩 问 心 灵',114,203);g.fillText('绽 放 生 命',1001,424)
 },false);
 calligraphy.transparent=true;calligraphy.alphaTest=.38;
 pic(calligraphy,0,back+2.40,d-.269,8.17,1.94,0);
 for(let s of [-1,1]){
  B(stone,s*5.05,(back+top)/2,d-.431,.634,top-back,.462);
  B(oak,s*5.05,back+.078,d-.431,.66,.156,.48);
  for(let k=1;back+k*.9<top;k++)B(0xcdbdaa,s*5.05,back+k*.9,d-.664,.633,.004,.006);
  B(0xa69983,s*3.59,back+1.01,d-.31,1.88,1.04,.074);
  B(0xe0dddc,s*3.59,back+1.01,d-.353,1.83,.99,.017)
 }

 // Two side door surrounds and fluted pale-blue curtains. The openings stay transparent to the campus.
 const fold=resource55('pleats',()=>{
  const g=new T.PlaneGeometry(1,1,Q_LOW?36:Q_MED?72:108,Q_LOW?6:Q_MED?10:16),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),a=x*12*PI+.28*Math.sin(8*x+4*y);
   p.setXYZ(i,x*(1-y*.115)+.009*Math.cos(3*y),y+.006*Math.sin(a),(.77*Math.sin(a)+.16*Math.sin(2*a))*(1-.16*y))
  }
  g.computeVertexNormals();return g
 });
 const drape=resource55('silk',()=>new T.MeshPhongMaterial({color:curtainBlue62,side:T.DoubleSide,shininess:22,specular:0x555e69}));
 const frame=0x252c30;
 for(let s of [-1,1]){
  let side=s*(w-.1);
  const span=(m,h,t,H,D,L=.2,U=.1)=>B(m,s*(w-U),h,t,L,H,D);
  const face=(m,h,t,H,D,U=.249)=>span(m,h,t,H,D,.033,U);
  for(let [l,b] of [[.12,4.09],[4.09,entry-1.26],[entry+1.26,d-.12]]){
   const rear=l>entry,t=(l+b)*.5,len=b-l,win=rear?2.19:2.42,sill=tier(t)+.88,up=sill+3.09;
   span(tile,sill*.5,t,sill,len);span(tile,(high+up)*.5,t,high-up,len);
   face(stone,sill*.5,t,sill,len,.211);face(stone,(up+top)*.5,t,top-up,len,.211);
   span(blue,sill-.48,t,.72,len-.22,.032,-.012);
   const margin=(len-win)/2;
   for(let k of [-1,1]){
    const v=t+k*(win+margin)/2;
    span(tile,(sill+up)*.5,v,up-sill,margin);
    face(stone,(sill+up)*.5,v,up-sill,margin,.211);
    for(let v=0;v<6;v++){
     const h=v*.91+.89;
     if(h>sill&&h<up)face(0xbdb2a3,h,t+k*(win+margin)/2,.005,margin,.23);
     else if(k===1)face(0xbdb2a3,h,t,.005,len,.23)
    }
   }
   for(let k of [-1,0,1])span(frame,(sill+up)/2,t+k*win/2,up-sill,.063,.124);
   for(let h of [sill,sill+2.06,up])span(frame,h,t,.074,win,.132);
   span(stone,sill-.037,t,.071,win+.25,.354,.18);
   port68(-side,BT-d+t,-s,0,win/2-.04,r.y+tier(t),.94,'lecture');
   pic(glass,side,(sill+up)/2,t,win,up-sill,-s*PI/2);
   tube(0xf4eedf,s*(w-.38),up+.21,BT-t-win*.62,s*(w-.38),up+.21,BT-t+win*.62,.024);
   for(let k of [-1,1]){
    let center=t+k*win*.483;
    mesh(ballGeo,ivory,s*(w-.38),up+.21,t+k*win*.62,.097,.097,.097);
    mesh(fold,drape,s*(w-.398),(sill+up)*.5-.025,center,.534,up-sill+.39,.083,-s*PI/2);
    for(let j=-3;j<=3;j++)mesh(resource55('ring',()=>new T.TorusGeometry(.037,.006,7,20)),steel,s*(w-.38),up+.202,center+j*.079,1,1,1)
   }
   span(stone,top*.5,l+.083,top,.37,.19,.276);
   face(oak,tier(t)+.079,t,.158,len,.238)
  }
  const edge=s*(w-.229),dh=rise+2.97;
  slats(0xa66141,edge,(top+dh)/2,entry,3.59,top-dh,s);
  for(let k of [-1,1]){
   slats(0xa66141,edge,dh*.5,entry+k*1.433,.718,dh,s);
   span(steel56,rise+1.12,entry+1.07*k,2.24,.087,.18,.249);
   const t=entry+k*1.966;
   span(stone,top*.5,t,top,.676,.31,.337);
   for(let j=1;j*.877<top;j++)face(0xb6a996,j*.877,t,.005,.674,.48);
   for(let i=0;i<4;i++){
    const a=i*PI/2+.18;
    mesh(ballGeo,0xc02116,s*(w-.575),rise+1.98+.153*Math.sin(a),t+.153*Math.cos(a),.197,.229,.227)
   }
   mesh(ballGeo,0xf6c166,s*(w-.70),rise+1.98,t,.134,.134,.134)
  }
  span(steel56,rise+2.24,entry,.114,2.23,.18,.249);
  face(ivory,rise+1.31,entry+1.32,.126,.104,.288);
  // Wall-mounted loudspeaker, tilt bracket and recessed drivers
  const st=entry+2.48,sh=rise+3.22;
  span(black,sh-.32,st,.64,.199,.16,.275);span(black,sh-.42,st,.083,.133,.57,.45);
  mesh(lip,black,s*(w-.645),sh,st,.46,.85,.378,-s*PI/2,.195);
  for(let k of [-1,1]){
   for(let j of [0,1])mesh(cylGeo,j?0x202226:0x101215,s*(w-.845-.032*k-.014*j),sh+.177*k,st,(k<0?.326:.217)-j*.066,.022,(k<0?.326:.217)-j*.066,-s*PI/2,PI/2+.19)
  }
 }
 // Coffered ceiling: recessed bays, lamp bezels, air returns, sensors and suspended monitors.
 const pitch=d/6;
 B(0xe5e4df,0,top+.17,d/2,2*w-.36,.087,d);
 for(let s of [-1,1])B(ivory,s*(w-.645),top-.016,d/2,1.03,.356,d);
 for(let j=0;j<6;j++){
  let t=(j+.5)*pitch;
  B(0xf9f8f5,0,top-.008,t,2*w-2.02,.184,pitch-.208);
  for(let k of [-1,1]){
   B(lamp,0,top-.044,t+k*(pitch/2-.089),2*w-2.12,.071,.046);
   B(ivory,0,top-.105,t+k*(pitch/2-.133),2*w-2.10,.076,.063)
  }
  for(let k=-3;k<=3;k++){
   const u=k*1.896;
   mesh(cylGeo,steel,u,top-.109,t,.203,.019,.203);
   mesh(cylGeo,lamp,u,top-.122,t,.155,.018,.155)
  }
  if(j%2)for(let k of [-1,1]){
   B(0xb7afa2,k*4.48,top-.119,t+.32,.535,.032,.342);
   for(let i=-4;i<=4;i++)B(0x5d574e,k*4.48+i*.051,top-.14,t+.32,.026,.015,.30)
  }
  mesh(cylGeo,0xe1ded4,.91,top-.137,t+.33,.164,.075,.164)
 }
 B(ivory,0,top-.275,d-2.55,2*w-.39,.384,.438);
 B(0x2e3033,0,top-.5,d-2.56,.25,.09,.159);mesh(ballGeo,black,0,top-.57,d-2.56,.13,.152,.142);
 for(let s of [-1,1]){
  const u=s*4.72,t=6.71,h=4.14,tilt=-.178;
  mesh(cylGeo,black,u,(top+h)/2,t-.19,.047,top-h,.047);
  mesh(cylGeo,steel,u,top-.14,t-.19,.186,.061,.186);
  function tv(m,x,v,dep,W,H,D,geo=boxGeo){
   mesh(geo,m,u+x,h+v*Math.cos(tilt)-dep*Math.sin(tilt),t-v*Math.sin(tilt)-dep*Math.cos(tilt),W,H,D,0,tilt)
  }
  tv(0x17191b,0,0,0,1.71,.991,.068,lip);
  mesh(planeGeo,hallScreen(true),u,h+.036*Math.sin(tilt),t+.036*Math.cos(tilt),1.64,.925,1,PI,-tilt);
  tv(0x292a2d,0,0,.056,1.32,.652,.069,lip);tv(black,0,.01,.12,.67,.263,.092);
  for(let k of [-1,1]){
   tv(black,k*.236,0,.105,.046,.53,.044);
   for(let j=0;j<13;j++)tv(0x101214,k*(.38+.017*j),-.213,.093,.009,.104,.01)
  }
  for(let j=0;j<9;j++){
   const point=k=>[u+.36*k/9,h-.31*Math.sin(k*PI/9)-.13*k/9,BT-t+.18];
   tube(0x181819,...point(j),...point(j+1),.009)
  }
 }
}
function lectureRoom(f,mat){
 const {half:w,depth:d,door,first:t0,pitch:step,rows,blocks,seat}=LT;
 const big=f===0,y=hallBase(f),high=big?2*H-.23:-y-.22;
 const r={y,fl:f,name:big?'第二阶梯教室 · 多媒体':'第一阶梯教室',hits:[],seats:[],doors:[]};r.platforms83=[];
 halls.push(r);
 if(!big)first.rooms.push(Object.assign(r,{a:-w,b:w,c:0,front:BT,dir:1,back:BT-d,depth:d,lo:BT-d,hi:BT,index:4,kind:'hall'}));
 const start=new Map([...groups].map(([key,g])=>[key,g.list.length]));
 const tier=t=>hallTier(f,t);
 const B=(m,u,v,t,a,b,c)=>box(m,u,y+v,BT-t,a,b,c);
 const pic=(m,u,h,t,a,b,rot=PI)=>pane(m,u,y+h,BT-t,a,b,rot);
 const hit=(u,t,a,b,p=.195)=>r.hits.push([u-a/2-p,u+a/2+p,t-b/2-p,t+b/2+p]);
 const shadow=(u,t,h,a,b)=>put(planeGeo,contact,u,y+h+.009,BT-t,a,b,1,0,-PI/2);
 let letters84; let walnut=mat.frame,desk=big?mat.oak:mat.desk,panel=big?0xe2bf95:0xe7d4aa,metal=0x3d4549,cloth=big?0xf0dfbd:0x8293a3;
 if(big)mat={...mat,...finishes55()};
  if(!big){

   const textile=material('blue84',1024,128,(g,w,h)=>{
    let q=g.createLinearGradient(0,0,0,h);
    ['#699ddd','#538ad0','#4274bd','#477ec6'].forEach((c,i)=>q.addColorStop(i/3,c));
    g.fillStyle=q;g.fillRect(0,0,w,h);noise(g,w,h,13)
   });
   const drape84=material('olive84',512,512,(g,w,h)=>{
    for(let i=0;i<w;i++){let v=161+32*Math.sin(i*.085)+11*Math.cos(i*.17);g.fillStyle='rgb('+v+','+(v+4)+','+(v-38)+')';g.fillRect(i,0,1,h)}
    noise(g,w,h,12)
   });mat={...mat,drape:drape84};
   letters84=function(key,txt,color){
    let m=material(key,2048,160,(g,w,h)=>{
     g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='bold 123px KaiTi,serif';g.shadowColor='#25171075';g.shadowBlur=6;g.shadowOffsetY=6;
     [...txt].forEach((c,i)=>g.fillText(c,(i+.5)*w/txt.length,h*.51))
    });m.transparent=true;return m
   }





   const grain=(id,base)=>{
    const m=material(id,1024,256,(g,w,h)=>{
     const f=seed56(1835);
     g.fillStyle=base;g.fillRect(0,0,w,h);
     for(let j=0;j<600;j++){
      let a=f()*w*.75-230,b=f()*h,amp=f()*8;
      g.strokeStyle=j%3?'#763b0d11':'#fff6d619';g.lineWidth=.35+f()*1.5;
      g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a+240,b+amp,a+397,b-amp,a+640,b+f()*3);g.stroke()
     }
     let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#54321a1a');q.addColorStop(.12,'#ffffff09');q.addColorStop(.82,'#35190905');q.addColorStop(1,'#431d0024');g.fillStyle=q;g.fillRect(0,0,w,h);noise(g,w,h,9)
    });
    return m
   };
   desk=grain('hallOak83','#e4ab67');walnut=grain('hallWalnut83','#a7703c');
   panel=material('sand84',1024,512,(g,w,h)=>{
    g.fillStyle='#f4dcb1';g.fillRect(0,0,w,h);noise(g,w,h,8);
    g.fillStyle='#7d593e38';for(let i=0;i<w;i+=128)g.fillRect(i,0,1,h);
    for(let j=0;j<h;j+=171)g.fillRect(0,j,w,1)
   });
   cloth=material('hallTwill83',384,384,(g,w,h)=>{
    g.fillStyle='#8194ab';g.fillRect(0,0,w,h);
    for(let j=0;j<w;j+=3){g.fillStyle='#eee4c61e';g.fillRect(j,0,1,h);g.fillStyle='#080f1c17';g.fillRect(0,j,w,1)}
    let q=g.createRadialGradient(193,157,52,190,180,235);q.addColorStop(0,'#fff9ef16');q.addColorStop(1,'#23314d78');g.fillStyle=q;g.fillRect(0,0,w,h);
    g.strokeStyle='#b7c1c583';g.setLineDash([5,4]);g.strokeRect(13,13,w-26,h-26);noise(g,w,h,21)
   });
   for(const m of [desk,cloth,panel,textile]){m.emissiveMap=m.map;m.emissive.setScalar(m===cloth?.33:.27)} mat={...mat,desk,frame:walnut,felt:textile}
  }

  // Each structural band has a matching floor altitude and a continuous soffit.
 for(let j=-1;j<rows;j++){
  const a=j<0?0:t0+j*step,b=j===rows-1?d:t0+(j+1)*step,h=tier(a+.02),t=(a+b)/2;
  const inset=j===rows-1?.035:0;
  B(mat.felt,0,h-.027,t-inset,w*2-.065,.054,b-a-inset*2);
  const bottom=big?-.225:-.27;
  B(big?0xede9df:tile,0,(h-.054+bottom)/2,t-inset,w*2-.065,h-bottom-.054,b-a-inset*2);
  if(j>=0){
   const riser=h-tier(a-.01);
   B(0x244c8a,0,h-riser/2,a,2*w-.28,riser,.012);
   B(big?0xe2c892:0x97b2c3,0,h+.003,a+.034,2*w-.31,.007,big?.023:.038)
  }
 }
 // The teaching wall has no corridor doors on either floor.
 for(const [a,b] of [[-w,w]]){
  const u=(a+b)/2;B(tile,u,high/2,.085,b-a,high,.17);
  B(blue,u,.462,-.016,b-a,.87,.032);B(white,u,.93,-.025,b-a,.055,.069);
  B(panel,u,high/2,.201,b-a,high,.065)
 }
 if(big)media55({w,d,high,tier,B,pic,mat,r,shadow,hit});else{
 for(const s of [-1,1]){
  const entry=fromScreen(f,door),l=entry-1.26,b=entry+1.26;
  const bays=big?[[.12,l*.50],[l*.50,l],[b,d-.12]]:[[.12,l],[b,(b+d)/2],[(b+d)/2,d-.12]];
  for(let k=0;k<bays.length;k++){
   const [near,far]=bays[k],span=far-near,t=(near+far)/2;
   const bt=big&&k===2?sidePlan().h+1.07:!big&&k===0?1.44:.96+tier(t)*(big?1:.74);
   const wh=big?(k===2?2.09:2.89):Math.min(1.44,high-bt-.24),up=bt+wh,X=s*(w-.1);
   if(!big&&s===-1&&k===0){
    B(tile,X,high/2,t,.2,high,span);
    B(panel,s*(w-.213),high/2,t,.03,high,span);
    B(0x835741,s*(w-.233),tier(t)+.102,t,.035,.18,span);
    B(blue,s*(w+.012),bt-.48,t,.032,.7,span-.4);
    r.closedEast=true;continue
   }
   B(tile,X,bt/2,t,.2,bt,span);B(tile,X,(high+up)/2,t,.2,high-up,span);
   B(blue,s*(w+.012),bt-.48,t,.032,.7,span-.4);
   for(let e of [-1,1])B(tile,X,bt+wh/2,t+e*(span/2-.275),.2,wh,.55);
   B(panel,s*(w-.213),bt*.5,t,.03,bt,span);
   B(0x835741,s*(w-.233),tier(t)+.102,t,.035,.18,span);
   B(0xdac9af,s*(w-.215),(high+up)/2,t,.04,high-up,span);
   B(walnut,s*(w-.108),bt,t,.32,.067,span-.64);
   for(let e of [0,1])B(dark,X,bt+wh*e,t,.14,.058,span-.94);
   for(let e of [-1,0,1])B(trim,X,bt+wh/2,t+e*(span/2-.56),.11,wh,.064);
   B(trim,X,up-.38,t,.074,.044,span-1.08);
   port68(-X,BT-d+t,-s,0,span/2-.56,y+tier(t),bt-tier(t),'lecture');
   pic(glass,X,bt+wh/2,t,span-1.08,wh,-s*PI/2);
   B(walnut,s*(w-.3),up+.11,t,.197,.091,span-.45);
   for(let e of [-1,1])pic(mat.drape,s*(w-.355),bt+wh/2-.065,t+e*(span/2-.627),.73,wh+.28,-s*PI/2);
   B(k%2?mat.oak:walnut,s*(w-.252),high/2,t-span/2+(k?0:.254),.132,high,.33);

  }
  B(mat.oak,s*(w-.28),high*.5,d-.24,.16,high,.26)
 }

 // Rear wall: acoustic slats, vents and school lettering.
 const backRise=tier(d),height=high-backRise-.035;
 B(tile,0,high/2,d-.09,w*2,high,.18);
 B(blue,0,backRise+.48,d+.025,w*2-.42,.72,.064);
 B(panel,0,backRise+height/2,d-.203,2*w-.47,height,.05);
 B(walnut,0,backRise+.12,d-.239,2*w-.44,.21,.04);
 for(const u of [-5.65,-1.95,1.95,5.65]){
   const h=backRise+.97;
   B(0xe6e1d3,u,h,d-.25,1.65,.88,.09);
   B(0x4d5657,u,h,d-.304,1.55,.79,.026);
   for(let s of [-1,1]){
    B(0x667577,u+s*.38,h,d-.323,.703,.716,.014);
    B(0xced2cb,u+s*.36,h-.22,d-.339,.69,.025,.022)
   }
   B(white,u,h,d-.35,.039,.8,.036);
   B(0xf4eee2,u,h-.462,d-.35,1.73,.062,.29)
 }
 pic(letters84('motto84','滋兰育芷  砥柱中华','#7a2724'),0,high-.525,d-.27,5.64,.38,0);










 // The upper seating rises toward B, over a level first-floor ceiling.
 const ceil=big?high:high-.038;
 // Four longitudinal coffer bays with alternating luminous recesses.
 const coffer84=material('coffer84',256,128,(g,w,h)=>{
   let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c2bdab');q.addColorStop(.24,'#fffdec');q.addColorStop(.76,'#fffef1');q.addColorStop(1,'#cec8b7');
   g.fillStyle=q;g.fillRect(0,0,w,h)
 },false);
 B(0xf4f1e9,0,ceil+.009,d/2,2*w-.4,.05,d-.35);
 for(let k=-2;k<=2;k++){
   let u=k*3.68;B(0xf6f3ec,u,ceil-.107,d/2,.235,.206,d-.4);
   for(let s of [-1,1])B(0xbebfb9,u+s*.13,ceil-.148,d/2,.033,.044,d-.4)
 }
 for(let j=0;j<7;j++){
  const t=.24+(j+.5)*(d-.48)/7;
  B(0xf4f2ec,0,ceil-.071,t-.91,2*w-.48,.144,.43);
  for(let k=-2;k<2;k++){
   const u=(k+.5)*3.68;
   B(0xb7b4a8,u,ceil-.042,t+.36,3.35,.056,1.03);
   B(coffer84,u,ceil-.073,t+.36,3.22,.014,.91);
   for(let s of [-1,1]){
    put(cylGeo,0x949695,u+s*1.245,y+ceil-.15,BT-t+.91,.185,.015,.185);
    put(cylGeo,lamp,u+s*1.245,y+ceil-.16,BT-t+.91,.129,.01,.129)
   }
  }
 }
 }
























 // IT lectern on a timber dais, recessed screen, chalk tray, speakers.
 B(walnut,0,.075,1.2,9.22,.15,2.06);
 B(mat.desk,0,.15,1.2,9.22,.022,2.06);
 B(0xecbc78,0,.131,2.235,9.21,.038,.016);
 const ph=big?4.06:1.59,pc=big?3.27:1.69,pw=big?8.3:3.32;
 B(0xf5e6ce,0,2.895,.264,7.86,.61,.053);
 B(0xe3dfd6,0,1.32,.267,7.86,2.44,.052);
 for(let s of [-1,1])B(0xa07854,3.875*s,1.4,.324,.129,2.54,.126);
 if(!big){
  B(0x414443,0,pc,.314,7.51,ph+.19,.105);
  B(0x244f49,0,pc,.34,7.36,ph,.032);
  for(let j=0;j<4;j++)B(0xacaea6,0,.28+j*.144,.312,7.49,.007,.022);
  for(let j=0;j<7;j++)B(0x596467,.51,.538+j*.058,1.719,.87,.018,.012);
  B(0xb1b5af,0,.835,.408,7.45,.067,.178);
  B(white,-1.18,.893,.458,.166,.037,.038);
  B(0xcf993c,-1.64,.91,.442,.22,.091,.084);
  pic(letters84('school84','湖南常德芷兰实验学校','#153a85'),0,2.89,.305,6.12,.437);
  const slate84=material('writing84',1024,512,(g,w,h)=>{
    g.fillStyle='#305451';g.fillRect(0,0,w,h);noise(g,w,h,19);
    let rand=seed56(68);
    for(let k=0;k<230;k++){g.fillStyle='#ffffff06';g.fillRect(rand()*w,rand()*h,rand()*224,rand()*23)}
    g.strokeStyle='#faf8df95';g.lineWidth=2;g.beginPath();g.moveTo(390,302);g.lineTo(965,302);g.moveTo(486,114);g.lineTo(486,445);
    g.moveTo(397,302-107*Math.sin(-89/55));for(let i=0;i<530;i++)g.lineTo(397+i,302-107*Math.sin((i-89)/55));g.stroke();
    hand86(g,'y = A sin (ωx + φ)',73,91,43,466,'#f5f1cdd0',seed56(103));dust86(g,w,h,seed56(731))
  });pic(slate84,-1.83,pc,.371,3.64,ph-.03);

  const clock=material('lt-clock',256,256,(g,w,h)=>{
   g.fillStyle='#424846';g.beginPath();g.arc(128,128,127,0,2*PI);g.fill();g.fillStyle='#fffef6';g.beginPath();g.arc(128,128,114,0,2*PI);g.fill();
   g.translate(128,128);g.fillStyle='#1d3140';for(let i=0;i<12;i++){g.rotate(PI/6);g.fillRect(-4,-103,8,17)}
   g.rotate(-1.08);g.fillRect(-5,-64,10,72);g.rotate(2);g.fillRect(-3,-87,6,98)
  });clock.transparent=true;pic(clock,-4.32,2.28,.31,.56,.56)
 }
 if(!big)B(0xdadcd7,0,.493,.356,7.52,.631,.026);const u=big?0:1.78;
 if(big){
  for(let s of [-1,1])B(0xd7c2a5,s*4.362,pc,.37,.257,ph+.63,.225);
  B(0xf2e6d3,0,pc+ph/2+.184,.392,pw+.69,.246,.269);
  B(0x89503e,0,pc-ph/2-.145,.388,pw+.69,.177,.249);
  B(0xa16143,0,.39,.326,pw+.68,.76,.142);
 }
 B(0x17252d,u,pc,.42,pw+.126,ph+.128,.139);
 pic(hallScreen(big),u,pc,.493,pw,ph);
 const deskX=big?3.23:.51,base=big?walnut:0x798794;
 B(base,deskX,.696,1.326,1.46,1.07,.72);
 B(big?mat.oak:0xb9c6c9,deskX,.69,1.695,1.32,.79,.036);
 B(0xa8b2b4,deskX,1.249,1.326,1.62,.095,.824);
 B(metal,deskX,1.38,1.18,.65,.23,.09);
 B(metal,deskX-.47,1.306,1.52,.153,.038,.135);
 tube(0x364452,deskX-.47,y+1.313,BT-1.52,deskX-.44,y+1.588,BT-1.28,.014);
 put(ballGeo,dark,deskX-.44,y+1.588,BT-1.28,.068,.058,.13);
 hit(deskX,1.326,1.62,.83);shadow(deskX,1.326,.16,2.8,1.8);
 for(let s of [-1,1]){
  const h=big?4.36:2.63;
  B(0x293139,s*5.19,h,.486,.48,big?.947:.653,.397);
  for(let k of [-1,1])put(cylGeo,0x171d21,s*5.19,y+h+k*.16,BT-.69,.27,.029,.27,0,PI/2);

 }
 // Continuous writing ledges and three banks of individually upholstered seats.
 if(!big) for(let j=0;j<rows;j++){
  const t=t0+j*step,h=tier(t+.1);
  for(const [c,n] of blocks){
   if(sideGap(f,c,j))continue;
   const width=n*seat;
   put(easedBox(width,.064,.39,.012),desk,c,y+h+.744,BT-t-.231,1,1,1);
   B(0x765238,c,h+.739,t+.425,width,.047,.009);
   B(0xb7926c,c,h+.763,t+.427,width,.006,.009);
   B(desk,c,h+.474,t+.099,width-.04,.521,.049);
   B(walnut,c,h+.709,t+.425,width,.042,.025);
   B(0x353942,c,h+.136,t+.724,width-.32,.071,.11);
   for(let k=0;k<n;k++){
    const u=c+(k-(n-1)/2)*seat;
    B(metal,u,h+.242,t+.23,.055,.48,.071);
    B(metal,u,h+.263,t+.746,.099,.367,.22);
    B(walnut,u,h+.416,t+.722,.564,.065,.433);
    put(easedBox(.54,.086,.416,.035),cloth,u,y+h+.467,BT-t-.705,1,1,1);
    put(easedBox(.566,.627,.072,.035),cloth,u,y+h+.767,BT-t-.934,1,1,1,0,-.085);
    put(easedBox(.543,.54,.089,.043),cloth,u,y+h+.78,BT-t-.891,1,1,1,0,-.085);
    shadow(u,t+.712,h,.84,.79);
    for(let a of [-1,1])put(ballGeo,0x4c5764,u+a*.233,y+h+.862,BT-t-.985,.014,.014,.01);




    if((j*13+k*7+Math.round(c*7))%5===0){
     const angle=.14*Math.sin(j+k);
     put(boxGeo,0xe8e1ce,u,y+h+.78,BT-t-.229,.208,.006,.284,angle);
     put(planeGeo,cache.get('paper'),u,y+h+.784,BT-t-.229,.208,.284,1,angle,-PI/2);
     tube(0x29374b,u+.05,y+h+.79,BT-t-.204,u+.157,y+h+.79,BT-t-.255,.005)
    }
    put(easedBox(.562,.049,.078,.023),cloth,u,y+h+1.072,BT-t-.958,1,1,1);
    B(desk,u+.299,h+.667,t+.731,.059,.051,.421);
    r.seats.push({x:u,z:BT-t-.71,y:y+h})
   }
   shadow(c,t+.522,h,width*1.44,1.21);

  }
 }
 {
  // Rotate only the current hall's newly batched instances, including lettering and lighting.
  const flip=new T.Matrix4().makeRotationY(PI).setPosition(0,0,2*BT-d);
  for(const [key,g] of groups)for(let i=start.get(key)||0;i<g.list.length;i++)g.list[i].premultiply(flip);
  r.hits=r.hits.map(([a,b,t,v])=>[-b,-a,d-v,d-t]);
  for(const q of r.seats){q.x=-q.x;q.z=2*BT-d-q.z;q.look=0}
   // Transform the interaction surfaces with the same flip as the rendered rows.
   for(let j=0;j<rows;j++)for(const [c,n] of blocks){
    if(sideGap(f,c,j))continue;
    const t=t0+j*step,base=y+tier(t+.1),z=BT-d+t;
    function surface(x,off,w,len,h){
     const a=[x-w/2,x+w/2,z+off-len/2,z+off+len/2];a.top83=base+h;r.platforms83.push(a)
    }
    surface(-c,.235,n*seat,.412,.777);
    for(let k=0;k<n;k++){
     const x=-c-(k-(n-1)/2)*seat;
     surface(x,.69,.558,.407,.51);surface(x,.938,.578,.118,big?1.152:1.107)
    }
   }
  }
 // Door leaves, collision axes and outside landings share the same world centreline.
 for(const s of [-1,1])lectureSideDoor(r,s,mat,y+high)
}
const courtRise=.48,courtGate=5.72;
function courtThreshold(X,Z){
 return Math.abs(Math.abs(X)-courtGate)<=.51&&Math.abs(Z-BT)<=RAD+.12
}
function courtEntry(w){
 const base=2*H,top=base+courtRise;
 const sill=1.25,head=H-.66;
 function wall(l,r){
  const cx=(l+r)/2,len=r-l,n=Math.max(1,Math.round(len/1.22));
  rect(tile,l,r,BT-.12,BT+.12,base,sill-.06);
  rect(blue,l,r,BT+.12,BT+.137,base+.12,sill-.26);
  rect(white,l,r,BT-.15,BT+.15,base+sill-.06,.06);
  port68(cx,BT,0,-1,len/2-.06,base,sill,'court',{two:true});
  pane(courtGlass,cx,base+(sill+head)/2,BT,len-.06,head-sill);
  for(const h of [sill+.035,head-.49,head-.035])box(dark,cx,base+h,BT,len,.07,.11);
  for(let j=0;j<=n;j++)box(dark,l+.03+(len-.06)*j/n,base+(head+sill)/2,BT,.06,head-sill,.103)
 }
 wall(-courtGate+.54,courtGate-.54);
 for(const s of [-1,1]){
  const dx=s*courtGate;
  wall(Math.min(s*w,dx+s*.54),Math.max(s*w,dx+s*.54));
  for(const k of [-1,1])box(steel56,dx+k*.55,base+1.14,BT,.10,2.28,.235);
  const clear=Math.min(.68,H-.66-2.25);
  lightsOver56(dx,base,BT+.12,0,1.08,.24,clear,true);
  box(tile,dx,base+(2.25+clear+H-.63)/2,BT,1.2,H-.63-2.25-clear,.21);
  box(0xb0b7b7,dx,base+courtRise/2,BT+.004,1,courtRise,.008);
  box(0xd59c3f,dx,top+.003,BT-.042,1,.006,.039);
  const gate=swingLeaf({y:base},dx,-1,-s,BT,2,'court');
  // Slide outwards along the corridor wall, outside the jamb.
  gate.slide91=gate.hinge;gate.hz=BT+.205;gate.group.position.z=gate.hz;
  gate.angle=0;gate.nearT=2.05;gate.nearU=1.47;gate.farU=1.85;
  swings.push(gate)
 }
}

