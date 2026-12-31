let pendingDetailTasks=[];
function build(){
 try{window.__zlDiag&&window.__zlDiag.mark('build-start','floor=init')}catch(e){}
 for(const leaf of leaves56)leaf.traverse(o=>o.dispose?.());
 leaves56.length=lights56.length=0;
 for(const w of washWindows)for(const leaf of w.panes)leaf.traverse(o=>o.dispose?.());
 washWindows.length=0;
 for(const r of toilets)r.fixedRight.traverse(o=>o.dispose?.());
 for(const d of tracks)d.grey?.traverse(o=>o.dispose?.());
 for(let r of toilets){r.top?.geometry.dispose();r.root.traverse(o=>o.dispose?.())}toilets=[];
 for(let r of stores)r.root.traverse(m=>m.dispose?.());stores=[];
 for(let r of offices)r.group.traverse(m=>m.dispose?.());offices=[];officeWindows=[];
 for(let g of sets)g.children.forEach(m=>m.dispose());for(const r of classes)r.lod?.traverse(o=>o.dispose?.());classes=[];sets=[];cloth();
 if(world){for(const o of world.children)if(o.userData.autumn)o.traverse(m=>{m.geometry?.dispose();m.material?.dispose();m.dispose?.()});scene.remove(world);world.children.forEach(o=>{if(o.geometry?.userData.stair)o.geometry.dispose();o.dispose?.()})}
 dapple75.start();
window.__zlBuildTimes=[];
const _bt=(n,fn)=>{const t=performance.now();try{fn()}finally{const d=performance.now()-t;window.__zlBuildTimes.push([n,Math.round(d)]);if(d>12)console.debug('[zhilan] build '+n+' '+Math.round(d)+'ms')}};
pendingDetailTasks=[];
world=new T.Group();world.matrixAutoUpdate=false;scene.add(world);rng=12577;groups=new Map();
_bt('plan',plan);
for(let i=0;i<=5;i++)_bt('standard'+i,()=>standard(i));
_bt('yardBase',yardBase);_bt('crown50',crown50);_bt('ceilings',indexCeilings85);_bt('flush',flush);_bt('tracks',mountTracks);_bt('autumn',autumn);_bt('index68',index68);
 dapple75.finish();
 // Instance-local matrices are static; articulated parent groups still animate.
 world.traverse(o=>{if(o.isInstancedMesh){o.updateMatrix();o.matrixAutoUpdate=false}});

lines75.set(BT,AF,I,O);width75.set(BS,AS,(first.moat.C+first.moat.E)/2,H);
renderer.shadowMap.needsUpdate=true;dirty=true
 try{window.__zlDiag&&window.__zlDiag.mark('build-done','floor=init')}catch(e){}
}
build();
let detailGen=0,detailTasks=[],detailPos=0,detailScheduled=false;
function cancelBuildDetails(){detailGen++;detailTasks=[];detailPos=0;detailScheduled=false}
function scheduleBuildDetails(delay){
 if(detailScheduled)return;detailScheduled=true;const gen=detailGen;
 setTimeout(()=>{detailScheduled=false;if(gen!==detailGen)return;if(document.hidden){scheduleBuildDetails(800);return}if(typeof flyOrigin97!=='undefined'&&flyOrigin97){scheduleBuildDetails(500);return}runBuildDetails(gen)},delay);
}
function runBuildDetails(gen){
 if(gen!==detailGen)return;const t0=performance.now();
 try{
  let ran=false;
  while(detailPos<detailTasks.length&&performance.now()-t0<6){const __di=detailPos,__dt=performance.now();detailTasks[detailPos++]();ran=true;const __dd=performance.now()-__dt;if(__dd>20)console.debug('[zhilan] detail '+__di+' '+Math.round(__dd)+'ms')}
  if(ran){try{const __ft=performance.now();flush();dirty=true;if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;const __fd=performance.now()-__ft;if(__fd>20)console.debug('[zhilan] flush '+Math.round(__fd)+'ms @'+detailPos)}catch(err){console.warn('flush details failed',err)}}
 }catch(err){
  try{console.warn('后台校园细节加载失败，保留基础画面',err);window.__zlMark&&window.__zlMark('details-failed',String(err&&err.message||err))}catch{}
  detailTasks=[];try{if(photo48)photo48.startEnhance()}catch{};return;
 }
 if(detailPos<detailTasks.length)scheduleBuildDetails(matchMedia('(pointer:coarse)').matches?48:16);
 else{try{window.__zlMark&&window.__zlMark('details-done')}catch{};try{if(photo48)photo48.startEnhance()}catch{}}
}
function startBuildDetails(){
 cancelBuildDetails();detailTasks=[];
 for(const _t of pendingDetailTasks)detailTasks.push(_t);
 for(let st=0;st<4;st++){
  detailTasks.push(()=>roomSetsStyleHead(st));
  for(const r of classes)if(r.style===st)detailTasks.push(()=>roomSetsRoom(r));
 }
 for(let r of offices) detailTasks.push(()=>officeSet(r));
 detailTasks.push(()=>yardGarden());
 detailTasks.push(()=>yardTrees());
 detailTasks.push(()=>plant76());
 scheduleBuildDetails(80);
}
// Continuous support surfaces. Ground height is tracked separately from the jump arc.
let jumpsUsed=0;
let x=0,z=0,y=0,dy=0,v=0,yaw=0,pitch=0,drag=null,ax=0,az=0,bob=0,gait=0,clock=0,keys=new Set(),lastText='',notif,mode='';
let holding97={rise97:null,sink97:null};
const RAD=.185,eye=1.63,level=()=>clamp(Math.round(y/H),0,5);
function message(t){$('notice').textContent=t;$('notice').style.opacity='1';clearTimeout(notif);notif=setTimeout(()=>$('notice').style.opacity='0',1980)}
function stop(){leanOut=false;keys.clear();ax=az=0;$('knob').style.transform='none';drag=null;
 holding97.rise97=holding97.sink97=null;
 if(typeof resetStick98==='function'){try{resetStick98()}catch{}}
}
function spawn(f=2){sitting=null;flight=null;ground=false;lowView=false;
 stop();if(f===5){x=-8;z=AE+U*.52;y=5*H;jumpsUsed=dy=v=bob=0;yaw=1.43;pitch=0;dirty=true;return}let pitchZ=(AZ-BS)/Math.round((AZ-BS)/3.8);
 x=-I-.45;z=BS+1.43*pitchZ;y=H*f;jumpsUsed=dy=v=bob=0;
 yaw=Math.atan2(-x,z-(BS+AS)/2)-.08;pitch=-Math.atan2(y+eye+H-2.45,Math.hypot(x,z-(BS+AS)/2))+.073;dirty=true
}
function support(X,Z,Y){
 if(Math.abs(Y-H)<.34&&inRestBay(X,Z))return H+(BT-Z<bayRun?1:2)*bayRise;
 if(Math.abs(Y)<H*.49&&onApproach(X,Z))return sidePlan().height(BT-Z);
 if(inAnnex(X,Z)){
  if(Math.abs(Y)<H*.49)return hallLevel(0,X,Z);
  if(Math.abs(Y-2*H-courtRise)<.34||courtThreshold(X,Z)&&Math.abs(Y-2*H)<.01)return 2*H+courtRise
 }
 if(Math.abs(Y)<.34){
  if(insideFlag(X,Z))return 0;
  for(let g of first.outside){
   if(g.front){const h=frontHeight(g,X,Z);if(h!=null&&h>=-.22)return 0;continue}
   if(onSideFill(g,X,Z))return 0;
   const [t,u]=stairXY(g,X,Z);if(t>=0&&t<.36&&u>=g.a&&u<=g.b)return 0}
  for(let p of first.cores)if(X>p.cuts[1]&&X<(p.triple?p.cuts[2]:p.b)&&p.z0-Z>=0&&p.z0-Z<.36)return 0
 }
 const fl=clamp(Math.round(Y/H),0,5);
 for(let [a,b,c,d] of plans[fl].indoor)if(X>=a&&X<=b&&Z>=c&&Z<=d&&Math.abs(Y-fl*H)<.34)return fl*H;
 for(let [a,b,c,d] of plans[fl].paths)if(X>=a-.0001&&X<=b+.0001&&Z>=c-.0001&&Z<=d+.0001){
  let h=fl*H;
  if(fl===4&&Math.abs(X)>J&&Z<=BN+U+.001){
   if(Math.abs(X)<J+deckWidth&&Z<BB+.10)return NaN;
   h+=cfg.rise*clamp((Math.abs(X)-J)/deckWidth,0,1);
  }
  return Math.abs(h-Y)<.34||(fl===2&&courtThreshold(X,Z)&&Math.abs(Y-h-courtRise)<.01)?h:NaN
 }
 for(let p of steps){
  let t=(Z-p.z0)*p.s;if(X<p.a||X>p.b||t<0||t>p.span)continue;
  if(t>=p.flightRun){let h=(Math.round(Y/H-.5)+.5)*H;return h>0&&h<p.top*H&&Math.abs(h-Y)<.35?h:NaN}
  let i=X<p.cuts[1]?0:p.triple&&X>p.cuts[2]?2:1;
  let delta=(p.up(i)?1:-1)*t/p.flightRun*H/2,base=Math.round((Y-delta)/H)*H;
  if(base<-.01||base>p.top*H+.01||p.up(i)&&base>=H*p.top-.01||!p.up(i)&&base<.01)return NaN;
  return Math.abs(base+delta-Y)<.34?base+delta:NaN
 }
 return NaN
}
// Only outward-facing bays can start a transfer. A vertical jump alone cannot exit.
function groundOK(X,Z,landing=false){
 if(!landing&&ground&&!flight&&channel68(x,z))return channel68(X,Z);
 if(riverHit65(X,Z)||northStop64(X,Z)||block63(X,Z))return false;
 if(landing||!flight&&ground){
  if(hallBlocked(X,Z,-1))return false;
  if(benchAt(X,Z)&&y+dy<first.y+.471-1e-6)return false;
  if(wcHit(X,Z,-1)||swingHit(X,Z,-1)||blocked68(first,X,Z,.148,!landing))return false;
  if(toilets.some(r=>r.f===-1&&Math.abs(X-r.x)<2.3+r.padWC&&r.z-Z>=-.42&&r.z-Z<r.d))return true
 const stone=pond76(X,Z);
 if(stone>=3&&(landing||y+dy<stoneHeight89(stone)-.001))return false;
 }
 if(Math.abs(X)>first.moat.E-.1||Z<first.rear.line-10.6||Z>80||pond76(X,Z)<0)return false;
 for(let [a,b,c,d] of foundations)if(X>a-.24&&X<b+.24&&Z>c-.24&&Z<d+.24)return false;
 return true;
}

function headNow(){
 let h=y+dy+onStage()+wcStep()+(sitting?1.155:lowView?1.18:eye)+bob;
 if(flight)h-=Math.max(0,h-flight.base-flight.limit)*clamp(flight.remaining/.45,0,1);
 return h;
}
function yardView(){sitting=null;
 stop();flight=null;ground=true;lowView=false;
 x=0;z=(BS+AS)/2+radius53+2.135;y=groundHeight(x,z);jumpsUsed=v=dy=bob=0;yaw=0;pitch=.14;dirty=true;$('tour').hidden=true
}
function groundWalk(X,Z){
 if(groundOK(X,z))x=X;
 if(groundOK(x,Z))z=Z;
 if(ground&&!flight){
  const top=benchAt(x,z),h=top?first.y+.471:groundHeight(x,z);
  // Preserve absolute foot height across the seat; a stopped jump lands on the slats.
  if(h!==y&&Math.hypot(x,z-first.cz)<radius53&&pond76(x,z)!==2)dy=Math.max(0,y+dy-h);
  if(h!==y&&(pond76(x,z)===2||y<first.garden.y-.2&&!channel68(x,z)))dy=Math.max(0,y+dy-h);
if(top||y>first.y+.46&&Math.abs(z-benchZ)<.56)dy=Math.max(0,y+dy-h);
  if(dy&&inAnnex(x,z))dy=Math.max(0,y+dy-h);  y=h
 }
 dirty=true
}

function onStage(){
 const r=inClass();
 return r?.isA&&r.width/2-r.k*(x-r.c)<.105+aFit.stage&&Math.abs(z-r.z)<3.255?.16:0
}


function bodyMargin(){const r=inClass();return r?(r.isA?.125:.146):.162}
function move(X,Z){
 if(flight)return;
 if(trackHit(X,Z,ground?-1:level()))return;
 if(lowerMove(X,Z))return;
 if(ground){groundWalk(X,Z);return}
 // Guide glancing approaches inside the jamb without bypassing wall tests.
 if(level()===2&&Math.abs(Z-BT)<.90&&Math.abs(Z-BT)<Math.abs(z-BT)){
  const center=Math.sign(X)*courtGate,off=X-center;
  if(Math.abs(off)<=.52&&Math.abs(off)>.25)
   X-=Math.sign(off)*Math.min(Math.abs(off)-.25,Math.abs(z-Z)*.82);
 }
 if(hallBlocked(X,Z,level()))return;
 if(level()===1&&Z<BT){
  const {cx,cz,seats}=restBay(Math.sign(X));
  if(Math.hypot(X-cx,Z-cz)<.47+RAD||seats.some(q=>Math.hypot(X-q.x,Z-q.z)<.23+RAD))return
 }
 if(wcHit(X,Z,level()))return;
 if(swingHit(X,Z,level()))return;

 const limit=level()===2&&courtThreshold(X,Z)?courtRise+.001:.25;
 let h=support(X,Z,y);if(!Number.isFinite(h)||Math.abs(y-h)>limit)return;
 for(let p of steps){
  let t=(Z-p.z0)*p.s;
  if(t<-.12||t>p.span||X<p.a-RAD||X>p.b+RAD)continue;
  if(t<p.flightRun+.26&&t>-.12&&p.cuts.some(u=>Math.abs(X-u)<RAD+.065))return;
  if(t>p.span-.39)return;
 }
 if(blocked68(plans[level()],X,Z,bodyMargin()))return;
 for(let i=0;i<8;i++){
 let a=i*PI/4;
 if(!Number.isFinite(support(X+RAD*Math.cos(a),Z+RAD*Math.sin(a),h)))return
 }
 if(dy&&inAnnex(X,Z))dy=Math.max(0,y+dy-h); x=X;z=Z;y=h;dirty=true
}
// World-space landing planes. Keep structural obstacles separate from furniture.
function support83(){
 if(!dy||flight||sitting)return 0;
 const hall=auditorium(),list=hall?hall.platforms83:ground?null:plans[level()].bins68.get(Math.floor(x/3));
 let h=0;
 if(list)for(const a of list)if(a.top83!=null&&rect68(x,z,a)<.0009)h=Math.max(h,a.top83-y);
 return h
}
function clear83(a,X,Z){
 if(!dy)return false;
 // A narrow foot contact allows landing on the cushion between the writing ledge and the back.
 if(rect68(X,Z,a)>=.0009)return true;
 return y+dy>=a.top83-.001
}

let flyOrigin97=null;
// Maximum horizontal distance we may snap to a nearby legal standing surface.
// Do not search farther (and never fall back to a known/takeoff coordinate):
// a distant candidate would look like teleporting back to where the player started.
const LANDING_MAX_DIST=6.5;
// Re-validate a candidate with the same collision/support checks used on foot.
function landingSafe97(q){
 if(!q||!Number.isFinite(q.X)||!Number.isFinite(q.Z)||!Number.isFinite(q.h))return false;
 const fl=q.fl??(q.low?0:clamp(Math.round(q.h/H),0,5));
 if(q.low)return groundOK(q.X,q.Z,true)&&!trackHit(q.X,q.Z,-1)&&!benchAt(q.X,q.Z);
 const t=support(q.X,q.Z,q.h);
 return Number.isFinite(t)&&Math.abs(t-q.h)<.34
  &&!hallBlocked(q.X,q.Z,fl)&&!wcHit(q.X,q.Z,fl)&&!swingHit(q.X,q.Z,fl)&&!trackHit(q.X,q.Z,fl)
  &&!blocked68(plans[fl],q.X,q.Z,.164,false);
}
// Find a nearby safe standing position after leaving flight. Prefer the same
// floor near the end position, then lower floors, then nearby ground.
function landing97(fx,fz,fy){
 const start=clamp(Math.round(fy/H),0,5),off=[[0,0]];
 const radii=[.35,.7,1.1,1.5,2,2.6,3.3,4.2,5.2,6.5].filter(r=>r<=LANDING_MAX_DIST);
 for(const r of radii)for(let i=0;i<16;i++){const a=i*Math.PI/8;off.push([Math.cos(a)*r,Math.sin(a)*r])}
 const inRange=(X,Z)=>Math.hypot(X-fx,Z-fz)<=LANDING_MAX_DIST+1e-6;
 const order=[];
 for(let f=start;f>=0;f--)order.push(f);
 for(let f=start+1;f<=5;f++)order.push(f);
 for(const fl of order){
  for(const [dx,dz] of off){
   if(!inRange(fx+dx,fz+dz))continue;
   const q=fl===0?yardSpot68(fx+dx,fz+dz):upperSpot68(fx+dx,fz+dz,fl*H);
   const cand=q&&{...q,fl};
   if(cand&&inRange(cand.X,cand.Z)&&landingSafe97(cand))return cand;
  }
 }
 return null;
}
function switchFly97(){
 if(sitting)toggleSeat();
 stop();
 const active=!!flyOrigin97;
 if(active){
  const fx=x,fz=z,fy=y,fyaw=yaw,fpitch=pitch;
  const q=landing97(fx,fz,fy);
  if(!q){
   message('附近没有安全落点，请移动到开阔区域后再退出飞行');
   canvas.focus({preventScroll:true});
   return;
  }
  x=q.X;z=q.Z;y=q.h;ground=!!q.low;
  yaw=fyaw;pitch=clamp(fpitch,-1.47,1.47);
  flyOrigin97=null;flight=null;lowView=false;leanOut=false;
  dy=0;v=0;jumpsUsed=0;bob=0;dirty=true;
 }else{
  flyOrigin97={x,y,z};
  y=camera.position.y-eye;ground=y<-H/2;flight=null;lowView=false;dy=v=jumpsUsed=0;bob=0;dirty=true;
 }
 const on=!!flyOrigin97;
 document.body.classList.toggle('flying97',on);
 $('fly97').setAttribute('aria-pressed',String(on));
 $('fly97').querySelector('span').textContent=on?'退出飞行':'飞行模式';
 document.querySelectorAll('footer span').forEach((s,i)=>{
  if(i>2)return;
  if(!s.dataset.walk)s.dataset.walk=s.innerHTML;
  s.innerHTML=on?['<kbd>WASD</kbd> 沿视角飞行','<kbd>空格</kbd> 上升 · <kbd>C</kbd> 下降','<kbd>Shift</kbd> 加速 · B 退出'][i]:s.dataset.walk
 });
 canvas.focus({preventScroll:true});
 message(on?'飞行模式 · 自由飞行':'已退出飞行 · 停在当前位置')
}
$('fly97').onclick=switchFly97;
function releaseHold97(id,pid){if(pid!=null&&holding97[id]!==pid)return;holding97[id]=null;keys.delete(id)}
for(const id of ['rise97','sink97']){
 const btn=$(id);
 if(!btn)continue;
 btn.addEventListener('pointerdown',e=>{
  if(holding97[id]!=null)return;
  holding97[id]=e.pointerId;keys.add(id);
  try{btn.setPointerCapture(e.pointerId)}catch{}
  if(e.cancelable)e.preventDefault();
 });
 const end=e=>{if(holding97[id]===e.pointerId)releaseHold97(id,e.pointerId)};
 btn.addEventListener('pointerup',end);
 btn.addEventListener('pointercancel',end);
 btn.addEventListener('lostpointercapture',e=>{
  // Touch may lose capture while the finger is still down; window pointerup/cancel finishes it.
  if(holding97[id]===e.pointerId&&e.pointerType==='mouse'&&e.buttons===0)releaseHold97(id,e.pointerId);
 });
 addEventListener('pointerup',end);
 addEventListener('pointercancel',end);
 btn.addEventListener('contextmenu',e=>e.preventDefault());
}
addEventListener('blur',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});

function step(dt){
 const pf=perfMonitor;
 if(!pf||!pf.enabled)return stepBody(dt);
 const t0=pf.beginStep();
 try{return stepBody(dt)}finally{pf.endStep(t0)}
}
function stepBody(dt){
 if(dt>.024){const n=Math.ceil(dt/.024);for(let i=0;i<n;i++)stepBody(dt/n);return}
 if(sitting){if(ax||az||[...keys].some(k=>/^Key[WASD]$/.test(k)))toggleSeat();return}
 let k=s=>+keys.has(s),r=k('ArrowRight')-k('ArrowLeft'),up=k('ArrowUp')-k('ArrowDown');
 if(r||up)look(r*dt*475,-up*dt*360);
 if(!v&&!dy&&!flight)keys.delete('vault');let f=Math.max(k('KeyW'),k('vault'))-k('KeyS')+az,l=k('KeyD')-k('KeyA')+ax,mag=Math.max(1,Math.hypot(f,l)),u=dt*(k('ShiftLeft')||k('ShiftRight')?5.75:3.25)/mag,n=Math.ceil(u/.057);
 if(flyOrigin97){
  const h=Math.max(k('Space'),k('rise97'))-Math.max(k('KeyC'),k('sink97'));
  if(f||l||h){
   const speed=dt*(k('ShiftLeft')||k('ShiftRight')?16:6)/Math.max(1,Math.hypot(f,l,h));
   const forward=f*Math.cos(pitch);
   x+=speed*(Math.sin(yaw)*forward+Math.cos(yaw)*l);
   z+=speed*(-Math.cos(yaw)*forward+Math.sin(yaw)*l);
   y+=speed*(Math.sin(pitch)*f+h);ground=y<-H/2;dirty=true
  }
  return
 }
 let ox=x,oz=z;
 if(leanOut&&(f||l||dy)){leanOut=false;dirty=true}
 if(flight){airStep(dt);return}
 if((f||l)&&startVault68(Math.cos(yaw)*l+Math.sin(yaw)*f,Math.sin(yaw)*l-Math.cos(yaw)*f)){airStep(dt);return}
 if(f||l)for(let i=0;i<n;i++){move(x+(Math.cos(yaw)*l+Math.sin(yaw)*f)*u/n,z);move(x,z+(Math.sin(yaw)*l-Math.cos(yaw)*f)*u/n)}

 let dist=Math.hypot(x-ox,z-oz);gait+=dist*3.78;
  if(dy||v)stopAtSlab76();
  const top83=support83();
  if(top83>0&&v<=0&&dy+v*dt-6.3*dt*dt<=top83){dy=top83;v=jumpsUsed=0;dirty=true;return}
  const seat=dy>0&&officeSeat80();
  if(seat&&v<=0&&dy>=.511&&dy+v*dt-6.3*dt*dt<=.512){dy=.512;v=jumpsUsed=0;dirty=true;return}
 if(v||dy){dy+=v*dt-6.3*dt*dt;v-=dt*12.6;stopAtSlab76();if(dy<=0)jumpsUsed=dy=v=0;dirty=true}
 if(dist>.0001||bob){bob=dist>.0001&&!dy?Math.sin(gait)*.021:0;dirty=true}
}
function jump(){
 if(sitting){toggleSeat();return}
 if(flyOrigin97||flight||!$('editor').hidden||roster.open||jumpsUsed>=2)return;
 // Original V7 ground impulse. The air jump replaces vertical speed and keeps current elevation.
 v=jumpsUsed===0?5.04:5.28;if(auditorium()||inClass())v=Math.max(v,5.62);
 jumpsUsed++;dirty=true
}
function look(a,b){yaw+=a*.0031;pitch=clamp(pitch-b*.0031,-1.47,1.47);dirty=true}
function atStairs(){if(ground||flight)return;return steps.find(p=>x>=p.a&&x<=p.b&&(z-p.z0)*p.s>=0&&(z-p.z0)*p.s<=p.span)}
function sector(){
 if(!flight&&!ground&&level()===1&&inRestBay(x,z))return 'B 栋 · 三楼'+(x<0?'左':'右')+'侧休息平台';
 const wc=inWC();if(wc)return wc.name+(x-wc.x>wc.toolU+.08+wc.padWC&&wc.z-z<wc.split?' · 工具房':'');
 if(!flight&&!ground&&extraLobbies.some(l=>l.f===level()&&Math.abs(x-l.x)<2.3&&z<l.front&&z>l.front-3.05))return 'A 栋 · 卫生间前室';
 if(flight)return '室外 · 空中';
 if(!ground&&level()===0&&onApproach(x,z))return 'B 栋 · 阶梯教室'+(x<0?'左':'右')+'侧入口';
 const hall=auditorium();if(hall)return 'B 栋 · '+hall.name;
 if(!ground&&level()===2&&inAnnex(x,z))return 'B 栋 · 四楼活动坪';
 const area=frontSector();if(area)return area;
 if(leanOut==="rear"&&!ground)return "四楼 · 楼后俯瞰";if(leanOut==="garden"&&!ground)return "四楼 · 西坪俯瞰";if(leanOut&&!ground)return "五楼 · 俯瞰旗杆坪";if(ground)return inOffice()?'B 栋 · 阶梯教室旁办公室':firstName();
 if(!level()&&Math.abs(x)>AT&&first.outside.some(g=>z>=g.a&&z<=g.b))return '二楼 · 外伸平台';
 const sr=inStore();if(sr)return 'A 栋 · '+(sr.s<0?'左':'右')+'翼工具房 0'+(sr.j+1);
 let off=inOffice();if(off)return off.building+' 栋 · '+off.which+'办公室';
 let room=inClass();if(room)return room.id+' · '+(room.k<0?'讲台在图左 ←':'讲台在图右 →');
 let p=atStairs();if(p)return p.label;
 if(level()===4&&z<=BN+U&&Math.abs(x)>J)return x<0?'B 栋 · 左休息坪':'B 栋 · 右休息坪';
 if(level()===4&&z>=BN&&z<AN&&Math.abs(x)>I&&Math.abs(x)<O)return x<0?'左露天连廊':'右露天连廊';
 if(z<=BN+U)return 'B 栋 · 教学走廊';
 if(z<AN)return (x<0?'左':'右')+(level()===4?'露天连廊':'连廊');
 if(z>AE-.06)return 'A 栋 · 主走廊';
 return x<0?'A 栋 · 左翼':'A 栋 · 右翼'
}































































































/* Classroom-only light field. 12 orthographic visibility maps in local classroom
   coordinates. Static furniture is rendered once per set, never per video frame. */
let photo48=createPhoto48();
function createPhoto48(){
 const gl48=renderer.getContext();
 const usePost=!Q_LOW&&POST_CAPABLE;
 if(!usePost){
  let enhanced=true;
  return {start(){renderer.render(scene,camera)},sample(){},dispose(){},bakes:()=>0,skyBakes:()=>0,
   prewarm(){renderer.shadowMap.needsUpdate=true;},cancelEnhance(){},prepareBase(){},
   startEnhance(){enhanced=true;dirty=true;renderer.shadowMap.needsUpdate=true;try{window.__zlBoot&&window.__zlBoot.setEnhance('done','基础模式就绪')}catch(e){}},
   ready:()=>true,enhanced:()=>enhanced,usePost:()=>false};
 }
 // Static hemispherical visibility. The atlas is built in campus coordinates, not relative to the eye.
 const res=Math.min(renderer.capabilities.maxTextureSize/4,QS.res);
 const hemi=new T.WebGLRenderTarget(res*4,res*4,{format:T.RedFormat,depthTexture:new T.DepthTexture(res*4,res*4,T.UnsignedIntType)});
 const horizon=Array.from({length:16},()=>new T.Matrix4()),sunset=horizon.map(()=>new T.Vector3());
 const stamp=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false});
 const zones=Array.from({length:16},()=>new T.Vector4()),bounds=zones.map(()=>new T.Vector4());
 let passes=0;
 function bakeCampus(){
  const cam=new T.OrthographicCamera(-63,63,63,-63,.1,204),center=V(0,8,0);
  const states=world.children.map(o=>[o,o.visible]),auto=renderer.autoClear;
  const blocks=classes.filter(r=>r.fl===0);
  zones.forEach((v,i)=>{
   const r=blocks[i];if(!r){v.set(0,0,-20,-1);return}
   v.set(r.z,-r.c,r.style,(r.isA?6:r.style===0?4:5)*H);
   bounds[i].set(r.depth*.5-.05,r.width*.5-.035,H-.23,r.winRight?1:-1)
  });
  try{
   world.overrideMaterial=stamp;
   for(const [o] of states)o.visible=o.isInstancedMesh&&o.castShadow;
   hemi.viewport.set(0,0,res*4,res*4);renderer.setRenderTarget(hemi);renderer.clear();renderer.autoClear=false;
   for(let i=0;i<16;i++){
    const h=(i+.7)/16,a=i*2.39996,r=Math.sqrt(1-h*h);
    sunset[i].set(r*Math.cos(a),h,r*Math.sin(a));
    cam.position.copy(center).addScaledVector(sunset[i],98);cam.lookAt(center);cam.updateMatrixWorld();
    horizon[i].multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    hemi.viewport.set(i%4*res,Math.floor(i/4)*res,res,res);
    renderer.setRenderTarget(hemi);renderer.render(world,cam);passes++
   }
  }finally{world.overrideMaterial=null;for(const [o,v] of states)o.visible=v;renderer.setRenderTarget(null);renderer.autoClear=auto}
 }

 const plane=new T.PlaneGeometry(2,2),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const depth=new T.ShaderMaterial({side:T.DoubleSide,colorWrite:false,vertexShader:`
 varying vec3 q;
 void main(){vec4 p=instanceMatrix*vec4(position,1.);q=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*p;}`,
 fragmentShader:`varying vec3 q;void main(){if(q.y>3.28)discard;gl_FragColor=vec4(1.);}`});
 const rt=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});
 const raw=rt(1,1),avg=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
 if(renderer.capabilities.isWebGL2&&QS.samples>0)raw.samples=Math.min(QS.samples,renderer.capabilities.maxSamples);
 const size=QS.atlas;
 const cache=Array.from({length:4},()=>({atlas:new T.WebGLRenderTarget(size*4,size*3,{format:T.RedFormat,depthTexture:new T.DepthTexture(size*4,size*3,T.UnsignedIntType)}),
 matrices:Array.from({length:12},()=>new T.Matrix4()),dirs:Array.from({length:12},()=>new T.Vector3())}));
 let count=0;
 function bake(r){
  const g=sets[r.style],slot=cache[r.style];if(slot.baked===g)return;
  const {atlas,matrices,dirs}=slot,vis0=g.visible;g.visible=true;
  g.updateWorldMatrix(true,true);
  const saved=g.children.map(m=>[m,m.material,m.visible]);
  const cam=new T.OrthographicCamera(-9,9,9,-9,.1,46),origin=V(0,1.15,0),auto=renderer.autoClear;
  const turn=new T.Matrix4().extractRotation(g.matrixWorld),sg=r.winRight?1:-1;
  try{
   for(const [m,mat] of saved){m.visible=!mat.transparent;m.material=depth}
   renderer.setRenderTarget(atlas);renderer.clear();renderer.autoClear=false;
   for(let i=0;i<12;i++){
    const a=2.4*i;
    if(i<6)dirs[i].set(sg,.21+.18*(i%3),[-.79,-.39,-.08,.13,.44,.82][i]).normalize();
    else dirs[i].set(.67*Math.cos(a),1,.67*Math.sin(a)).normalize();
    cam.position.copy(origin).addScaledVector(dirs[i],22);cam.lookAt(origin);cam.updateMatrixWorld();
    matrices[i].multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    cam.position.applyMatrix4(g.matrixWorld);cam.quaternion.premultiply(new T.Quaternion().setFromRotationMatrix(turn));cam.updateMatrixWorld();
    atlas.viewport.set(i%4*size,Math.floor(i/4)*size,size,size);
    renderer.setRenderTarget(atlas);renderer.render(g,cam)
   }
   slot.baked=g;count++
  }finally{
   g.visible=vis0;for(const [m,mat,vis] of saved){m.material=mat;m.visible=vis}
   renderer.autoClear=auto;renderer.setRenderTarget(null)
  }
 }
 const u={leafShadow75:dapple75.out,hemi:hemi.depthTexture,horizon,sunset,zones,bounds,led56:new T.Vector4(),ledHeight63:0,north55:BT,storyH:H,porch58:new T.Vector4(),windowPlane51:AS+.1125,rgb:raw.texture,dep:raw.depthTexture,shad:cache[0].atlas.depthTexture,s1:cache[1].atlas.depthTexture,s2:cache[2].atlas.depthTexture,s3:cache[3].atlas.depthTexture,
  lightVP:cache.flatMap(c=>c.matrices),ld:cache.flatMap(c=>c.dirs),sizes:cache.map(()=>new T.Vector4()),offsets:cache.map(()=>new T.Vector4()),
  pv:new T.Matrix4(),eyePos:V(0,0,0),room:new T.Vector4(),px:new T.Vector2(),frameId:0,cover:0,amount:1,acc:avg.texture};
 const uniforms=Object.fromEntries(Object.entries(u).map(([k,value])=>[k,{value}]));
 const pass=(frag,blend)=>new T.Mesh(plane,new T.ShaderMaterial({uniforms,transparent:blend,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v; uniform vec2 px;uniform sampler2D rgb,dep,shad,acc;uniform float frameId,cover,amount;'+frag}));
 const light=pass(`
 uniform mat4 horizon[16];uniform vec3 sunset[16];uniform sampler2D hemi,leafShadow75;uniform vec4 zones[16],bounds[16];uniform vec4 led56;uniform float ledHeight63;uniform vec4 porch58;uniform float north55,storyH,windowPlane51;
 uniform mat4 pv,lightVP[48];uniform vec3 eyePos,ld[48];uniform vec4 sizes[4],offsets[4];uniform sampler2D s1,s2,s3;
 vec3 pointAt(vec2 uv){vec4 p=pv*vec4(uv*2.-1.,texture2D(dep,uv).x*2.-1.,1.);return p.xyz/p.w;}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float grain69(vec2 q,float density,float footprint){
  return mix(hash(floor(q*density)),.5,smoothstep(.25,1.12,density*footprint));
 }
 vec3 nearDiff(vec3 a,vec3 b){return dot(a,a)<dot(b,b)?a:b;}
 void main(){
  vec3 c=texture2D(rgb,v).rgb;
  vec3 p=pointAt(v),view=eyePos-p;
  float dist=length(view);view/=max(.001,dist);
  int slot=-1;vec4 room=vec4(0.);float curtainClosed=.38;
  vec3 local=vec3(0.);
  if(texture2D(dep,v).x>.99980){gl_FragColor=vec4(c,amount);return;}
  if(p.y>=0.){
   for(int j=0;j<16;j++){
    vec4 z=zones[j],s=bounds[j];vec2 delta=p.xz-z.xy;
    if(z.w>p.y&&abs(delta.x)<s.x&&abs(delta.y)<s.y&&mod(p.y,storyH)<s.z){
     room=s;slot=int(z.z);local=vec3(delta.x,mod(p.y,storyH),delta.y);
     if(length(p-local-offsets[slot].xyz)<.15)curtainClosed=offsets[slot].w;
     break;
    }
   }
  }
  vec3 dx=nearDiff(pointAt(v+vec2(px.x,0))-p,p-pointAt(v-vec2(px.x,0)));
  vec3 dy=nearDiff(pointAt(v+vec2(0,px.y))-p,p-pointAt(v-vec2(0,px.y)));
  vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,1.e-10));if(dot(n,view)<0.)n=-n;
  float jitter=fract(hash(gl_FragCoord.xy)+frameId*.61803399),ang=jitter*6.28318;
  vec2 ray=vec2(cos(ang),sin(ang));
  float ao=0.;
  for(int i=0;i<${QS.ao};i++){
   float t=(float(i)+.3+jitter*.65)/float(${QS.ao});
   vec3 d=pointAt(v+ray*px*(1.8+(.44*t*t)/(max(.28,dist)*px.y)))-p;
   float len=length(d);
   ao+=max(0.,dot(n,d)/max(.001,len)-.095)*(.94-smoothstep(.015,.64,len)*.94);
   ray=mat2(-.737,.676,-.676,-.737)*ray;
  }
  ao*=16./float(${QS.ao});
  ao=exp(-ao*.305);
  if(slot<0){
   vec3 wp=vec3(-p.z,p.y,p.x),wn=vec3(-n.z,n.y,n.x);
   float skySum=0.,skyWeight=0.;
   for(int i=0;i<${QS.sky};i++){
    int ii=i*16/${QS.sky};
    float w=dot(wn,sunset[ii]);if(w<.001)continue;
    vec3 t=(horizon[ii]*vec4(wp+wn*.052,1.)).xyz*.5+.5;
    vec2 uv=(vec2(mod(float(ii),4.),floor(float(ii)/4.))+t.xy+ray*.00039*sqrt(jitter))*.25;
    float v0=step(t.z-.00028,texture2D(hemi,uv).x);
    skySum+=w*v0;skyWeight+=w;ray=vec2(-ray.y,ray.x);
   }
   float skyVis=skySum/max(.25,skyWeight);
   float ext=smoothstep(45.,64.,max(abs(wp.x),abs(wp.z)));
   float elev=smoothstep(-4.,18.,wp.y);
   // Diffuse bounce remains visible under the eaves and on the shaded stair flights.
   // Use the baked open hemisphere instead of switching exposure at a doorway.
   float openness=smoothstep(.008,.57,skyVis);
   vec3 bounce=mix(vec3(.602,.604,.621),vec3(.62,.634,.662),elev);
   vec3 lux=bounce+vec3(.401,.469,.544)*openness+vec3(.233,.259,.281)*skyVis;
   float underside=max(-wn.y,0.);
   lux+=vec3(.068,.058,.048)*underside;
   float courtReturn=(1.-smoothstep(9.,16.,abs(wp.z-2.)))*(1.-smoothstep(13.,21.,abs(wp.x)));
   lux+=vec3(.124,.119,.135)*courtReturn*(1.-smoothstep(-1.,5.,wp.y))*(1.-abs(wn.y)*.82);
   // Soft reflected light from the central stairwell window, tied to the actual opening.
   float paneY=mod(wp.y+storyH-.99-.5*min(1.78,storyH-2.01),storyH)-storyH*.5;
   vec3 d51=vec3(wp.x*.385,paneY*.5,(wp.z-windowPlane51)*.29);
   float wash=exp(-dot(d51,d51)*.82)*smoothstep(-.06,.26,wp.z-windowPlane51);
   lux+=vec3(.40,.45,.51)*wash*(.61+.39*max(-wn.z,0.));
   lux=mix(lux,vec3(1.),ext);
   // The facade is lit by an open plaza. Through its openings one sees the
   // roofed gallery, not a second sunlit wall. Ease to indoor exposure on approach.
   float plazaView=smoothstep(.1,8.,eyePos.x-porch58.y);
   float recess=porch58.y-wp.z;
   float gallery=smoothstep(.11,1.67,recess)*(1.-smoothstep(4.,7.,recess))
                *(1.-smoothstep(porch58.x-.2,porch58.x+1.1,abs(wp.x)));
   float roofMask=1.-smoothstep(5.88*storyH,6.*storyH,wp.y);
   float groundArcade=1.-smoothstep(-.3,0.,wp.y);
   lux*=1.-gallery*roofMask*(.09+plazaView*(.53+.13*groundArcade));
   // Softly roofed side galleries around the court. Direct light and masonry
   // remain visible at each opening while the ceiling recedes behind the glazing.
   float innerWing=smoothstep(.1,1.35,abs(wp.x)-porch58.z)*(1.-smoothstep(3.,5.,abs(wp.x)-porch58.z));
   innerWing*=1.-smoothstep(porch58.w-1.,porch58.w+1.,abs(wp.z-2.));
   float yardView=1.-smoothstep(porch58.z-7.,porch58.z-.15,abs(eyePos.z));
   lux*=1.-innerWing*yardView*(.23+.32*underside)*(1.-smoothstep(3.9,4.,wp.y/storyH));
   // More diffuse open-sky light in the square than direct warm specular light.
   float apron=smoothstep(-.12,.64,wp.z-porch58.y)*(1.-smoothstep(.05,.23,abs(wp.y+storyH-.072)));
   lux*=1.-apron*.185;
   lux*=1.-.19*plazaView*(1.-smoothstep(.2,.65,abs(recess)))*roofMask;

   
   vec2 sunUv75=wp.xz/180.+.5;
   float leaf75=texture2D(leafShadow75,sunUv75).r;
   float low75=1.-smoothstep(.3,.57,abs(wp.y+storyH));
   float clipping75=1.-smoothstep(.455,.5,max(abs(sunUv75.x-.5),abs(sunUv75.y-.5)));
   lux*=1.-vec3(.51,.448,.328)*leaf75*low75*clipping75*smoothstep(.54,.96,wn.y);

float edgeHigh=clamp(1.-abs(wn.y),0.,1.);
   
   float footprint69=max(length(dx),length(dy));
   float soil=grain69(wp.xz,134.,footprint69)+grain69(wp.xz,41.,footprint69)*.59;
   if(wp.y<-3.5&&wn.y>.5&&c.g>1.15*c.r)c*=.8+.21*soil;
   if(wp.z>32.&&wp.y<-3.4&&wn.y>.5)c*=.57+.18*soil;
   if(edgeHigh>.5){
    vec2 surf=vec2(wp.x+wp.z,wp.y);
    float micro=grain69(surf,310.,footprint69)+.54*grain69(surf,68.,footprint69);
    c*=.945+.072*micro;
   }
   vec3 result=c*lux*ao;
   // A bounded interior light field, shared by the room and exterior viewpoints.
   float t55=wp.z-north55+16.12, sx55=abs(wp.x),ceil55=2.*storyH-.92;
   if(t55>.175&&t55<15.945&&sx55<7.448&&wp.y>-.04&&wp.y<ceil55+.16){
    float dz=abs(fract(t55/(16.12/6.))-.5)*(16.12/6.);
    float du=abs(fract(wp.x/1.896+.5)-.5)*1.896;
    float dc=max(0.,ceil55-wp.y);
    float rim=1.-smoothstep(5.5,7.5,sx55);
    float halo=exp(-9.*(du*du+dz*dz));
    float strip=exp(-4.5*max(0.,1.24-dz));
    float upper=1.-smoothstep(0.,1.25,dc);
    float fill=.22*max(wn.y,0.)+.065*max(-wn.y,0.)+.13*halo+upper*.07;
    float wash55=.21*exp(-.77*(7.45-sx55))*(.7+.3*cos(t55*1.49));
    vec3 extra=vec3(.415,.415,.43)+vec3(fill+wash55);
    extra+=vec3(.20,.155,.085)*exp(-.8*(15.93-t55));
    extra+=vec3(.95,.96,1.02)*upper*(strip*1.84+halo*.68)*rim;
    extra-=vec3(.24)*upper*max(-wn.y,0.);
    result=c*(lux+extra)*pow(ao,1.02);
    vec3 rv=reflect(vec3(view.z,-view.y,-view.x),wn);
    if(sx55>6.95&&abs(wn.x)>.80&&rv.y>.07&&wp.y>1.0&&c.r>.18){
     vec2 v55=wp.xz+rv.xz*dc/rv.y;
     float stripe=abs(fract((v55.y-north55+16.12)/(16.12/6.)+.5)-.5);
     vec2 beam=fract(vec2(v55.x/1.896+.5,(v55.y-north55+16.12)/(16.12/6.)))-.5;
     float gain=smoothstep(.18,.56,c.g)*.28+.052;
     result+=vec3(1.,.99,.94)*gain*(exp(-stripe*30.)+1.9*exp(-dot(beam,beam)*216.))*(1.-smoothstep(6.,7.,abs(v55.x)));
    }
   }
   result+=vec3(.92,.89,.8)*step(.982,min(c.r,min(c.g,c.b+.052)))*smoothstep(.8,1.,-wn.y);
   result+=vec3(.025,.029,.035)*skyVis*pow(1.-abs(dot(view,n)),4.);
   result=mix(result,vec3(.8,.889,1.),.022*smoothstep(45.,85.,dist));
   if(abs(wp.x-led56.x)<.006&&abs(wp.z-led56.z)<led56.w&&abs(wp.y-led56.y)<ledHeight63)result=vec3(0.);
   gl_FragColor=vec4(result,amount);return;
  }
  p=local;
  float win=room.x-p.x*room.w;
  float edge=min(room.x-abs(p.x),room.y-abs(p.z));
  float corner=1.-.14*exp(-max(0.,edge)*6.)-.14*exp(-abs(room.z-p.y)*6.)-.12*exp(-abs(p.y)*8.);
  vec3 R=reflect(-view,n);
  float windowLight=0.,overhead=0.;
  for(int i=0;i<${QS.room};i++){
   int k=slot*12+i;float cosine=dot(n,ld[k]);if(cosine<.001)continue;
   vec3 t=(lightVP[k]*vec4(p+n*.009,1.)).xyz*.5+.5;
   vec2 cell=vec2(mod(float(i),4.),floor(float(i)/4.));
   vec2 loc=(cell+t.xy+ray*(.00082*sqrt(jitter)))/vec2(4.,3.);
   float depLight=slot==0?texture2D(shad,loc).x:slot==1?texture2D(s1,loc).x:slot==2?texture2D(s2,loc).x:texture2D(s3,loc).x;float vis=step(t.z-.00019,depLight);
   if(i<6)windowLight+=vis*cosine;else overhead+=vis*cosine;
   ray=vec2(ray.y,-ray.x);
  }
  overhead*=6./float(${QS.room}-6);
  float fall=exp(-max(0.,win)*.194);
  float open=1.-.57*smoothstep(.15,1.,curtainClosed);
  vec3 bounce=mix(vec3(.152,.148,.143),vec3(.365,.364,.355),smoothstep(.05,2.,p.y));
  bounce+=vec3(.253,.281,.319)*fall*open;
  vec3 lux=bounce*corner+vec3(.96,1.01,1.09)*(.554*windowLight*fall*open)+vec3(1.,.967,.91)*(.076*overhead);
  // Soft area-light response in local classroom space. Diffuse return remains
  // when the curtains close; only the window term depends on the opening.
  bool typeA=slot==3;
  vec2 spacing=vec2((room.x+.05)*(typeA?.39:slot==2?.534:10./17.),(room.y+.035)*(typeA?12.8:10.)/21.);
  vec2 rows=typeA?vec2(2.,1.):vec2(1.);
  vec2 centre=clamp(floor(p.xz/spacing+.5),-rows,rows)*spacing;
  vec2 delta=p.xz-centre;
  if(!typeA)delta.y*=.70;
  float nearPanel=exp(-1.16*dot(delta,delta));
  float topReturn=smoothstep(room.z-1.15,room.z-.07,p.y);
  float stageWash=exp(-.95*max(0.,p.z+room.y))*(1.-smoothstep(2.3,3.65,abs(p.x)))
    *smoothstep(.45,1.35,p.y)*(1.-smoothstep(2.64,3.27,p.y));
  float roomFill=.185+.052*max(0.,n.y)+(.105+.235*nearPanel)*topReturn;
  roomFill+=.10*nearPanel+.37*stageWash;
  lux+=vec3(1.,.995,.975)*(roomFill*mix(.77,1.,corner)+.022*overhead);
  // Only the diffuser surfaces have an HDR base colour. White paint is not a light.
  float panel=smoothstep(1.38,2.95,min(c.r,min(c.g,c.b)));
  float cloth=1.-smoothstep(.34,.415,win);
  float rim=smoothstep(.94,1.2,p.y)*(1.-smoothstep(room.z-.23,room.z-.04,p.y));
  float transmit=cloth*rim*smoothstep(.24,.58,win+.28)*smoothstep(.22,.49,c.b);
  lux+=transmit*(.78+.36*sin(p.z*1.65))*vec3(.92,1.,1.16);
  float varnish=smoothstep(.12,.36,c.r-c.b)*smoothstep(.69,.76,p.y)*(1.-smoothstep(.79,.83,p.y));
  float furniture=1.-smoothstep(1.05,1.24,p.y);
  float gloss=.004+.064*varnish+.029*step(p.y,.07)+(.006+.047*furniture)*(1.-smoothstep(.02,.09,abs(c.b-c.r)));
  float toward=R.x*room.w;
  vec3 hit=p+R*(win/max(.001,toward));
  float sheen=smoothstep(.02,.22,toward)*smoothstep(.82,1.26,hit.y)*(1.-smoothstep(room.z-.45,room.z,hit.y))*(1.-smoothstep(room.y-.55,room.y,abs(hit.z)));
  sheen*=.65+.35*smoothstep(.0,.13,abs(sin(hit.z*3.)));
  float spec=pow(max(R.y,0.),17.)*.22;
  vec2 ceilHit=p.xz+R.xz*(room.z-p.y)/max(.04,R.y);
  vec2 tileDist=abs(fract(ceilHit/vec2(2.4,2.4)+.5)-.5)*2.4;
  float panelGlow=(1.-smoothstep(.12,.47,max(tileDist.x,tileDist.y)))*smoothstep(.2,.72,R.y);
  if(!typeA){
   vec2 lampUV=abs(ceilHit-clamp(floor(ceilHit/spacing+.5),-rows,rows)*spacing);
   vec2 lampSize=slot==2?vec2(.16,.64):vec2(.25,.39);
   panelGlow=(1.-smoothstep(.55,1.4,max(lampUV.x/lampSize.x,lampUV.y/lampSize.y)))*smoothstep(.2,.72,R.y);
  }
  spec+=panelGlow*(.9+2.8*varnish);
  lux+=vec3(.055,.033,.014)*smoothstep(.13,.72,p.y)*(1.-smoothstep(.82,1.5,p.y))*max(-n.y,0.);
  
  float scatter=pow(max(.0,dot(R,normalize(vec3(room.w,.26,.02)))),6.);
  spec+=2.1*scatter;
  if(abs(p.z)>room.y-.29&&p.y>1.1)spec*=.24;
  if(abs(p.z)>room.y-.29&&p.y>1.1)sheen*=.25;
  float glare=1.-smoothstep(0.,.32,abs(p.y-room.z+.13));
  lux*=1.-glare*.045;
  lux*=.93+.09*sin(p.z*1.46+.43)*exp(-max(0.,win)*.39);
  lux+=vec3(.14,.19,.26)*fall*fall*rim*open;
  if(transmit>.01)lux+=vec3(.2,.26,.32)*transmit*(.5+.5*cos(3.1*p.z))*smoothstep(1.,1.4,p.y)*(1.-smoothstep(2.53,2.97,p.y));
  // Directional light from the long teaching-room window, with soft penumbra.
  float depth75=clamp(win*.115,0.,1.);
  float aperture75=p.y+.89*win;
  float sun75=smoothstep(.86,1.32,aperture75)*(1.-smoothstep(2.57,3.45,aperture75));
  float w75=abs(fract((p.z-.42*win)/1.7+.5)-.5);
  float shafts75=sun75*open*smoothstep(.01,.142+.065*win,w75);
  float lam75=max(0.,dot(n,normalize(vec3(room.w,.89,-.42))));
  lux*=vec3(.93,.934,.949)+vec3(.087,.11,.125)*fall;
  lux+=vec3(.78,.59,.356)*shafts75*lam75*(.61+.28*min(windowLight,1.));
  
  // Ambient fill fades away from the window and under the desks.
  float shade75=1.-smoothstep(.045,.8,p.y);
  float dim75=1.-smoothstep(.1,1.5,windowLight*fall+overhead*.41);
  lux*=vec3(1.)-vec3(.21,.189,.142)*depth75-vec3(.19,.16,.12)*shade75*dim75;
  vec3 clr=c*lux*ao+gloss*(sheen*open*2.5+spec)*ao*vec3(.88,.96,1.09);
  clr=mix(clr,vec3(4.45,4.42,4.26),panel);
  if(abs(p.z+room.y)<.38&&p.y>1.13&&p.y<2.69&&abs(p.x)<1.38)clr+=c*.43;
  if(transmit>.02)clr=mix(clr,c*(1.18+.49*sin(p.z*1.65)+.32*smoothstep(1.1,2.7,p.y)),.49*transmit);
  float slat=step(.48,p.y)*(1.-step(.93,p.y))*(1.-smoothstep(.03,.115,abs(c.r-c.b)))*step(.07,c.r)*(1.-step(.39,c.r));
  clr+=slat*(.032+.063*pow(max(R.y,0.),4.)+.11*scatter)*ao;
  // Never replace the lighted room with a grey silhouette. Retain the window
  // reflection and limit transmission at grazing angles, including across LODs.
  float fromCourt=smoothstep(.05,1.8,view.x*room.w*dist-win);
  float grazing=pow(1.-clamp(abs(view.x),0.,1.),2.);
  vec3 veil=mix(vec3(.018,.036,.065),vec3(.107,.157,.224),smoothstep(.11,.95,-view.y));
  float through=mix(.525,.32,grazing);
  vec3 behind=clr*vec3(.94,.985,1.)*through+veil*(.43+.28*grazing);
  behind*=1.-.22*cloth*rim;
  behind=mix(behind,vec3(2.48,2.43,2.28),panel);
  clr=mix(clr,behind,fromCourt);
  gl_FragColor=vec4(clr,amount);
 }`,true);
 const lens=pass(`
 void main(){
  vec3 c=texture2D(acc,v).rgb,bloom=vec3(0.);
  vec2 ray=vec2(.62,.78);
  for(int i=0;i<${QS.bloom};i++){
   vec3 s=texture2D(acc,v+ray*(1.+float(i)*1.9)*px).rgb;
   bloom+=min(max(s-1.16,vec3(0.)),vec3(1.5))*${(0.042/QS.bloom).toFixed(4)};
   ray=mat2(-.737,.676,-.676,-.737)*ray;
  }
  // Four bilinear taps form a compact spatial filter. No previous frame
  // participates, so thin high-contrast edges never trail behind the camera.
  vec2 r=px*.34;
  vec3 center69=(texture2D(acc,v+r).rgb+texture2D(acc,v-r).rgb+
                 texture2D(acc,v+vec2(r.x,-r.y)).rgb+texture2D(acc,v+vec2(-r.x,r.y)).rgb)*.25;
  c=mix(c,center69,.766)+bloom*.85;
  // Daylight print: keep dark mullions crisp and whites below the clipping point.
  c=max(c,vec3(0.));
  float Y=dot(c,vec3(.2126,.7152,.0722));
  c*=.917+.156*smoothstep(.029,.385,Y);
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.941);
  c=max(c,vec3(0.));
  c=min(c,vec3(.514))+.486*(1.-exp(-max(vec3(0.),c-.514)/.486));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`,false);
 let index=0,active;
 let enhanced=!usePost, enhanceGen=0, taskList=[], taskPos=0, enhanceScheduled=false;
 function setEnhanceBadge(mode,text){try{window.__zlBoot&&window.__zlBoot.setEnhance(mode,text)}catch{}}
 function setEnhanceUniforms(){const screen=first.screen;uniforms.ledHeight63.value=screen.h/2-.0435;uniforms.led56.value.set(I+.185,screen.y,screen.z,screen.w/2-.043);uniforms.north55.value=BT;uniforms.storyH.value=H;uniforms.porch58.value.set(AB,AF,I,(AS-BS)*.5);uniforms.windowPlane51.value=AS+.1125;}
 let campusStates=null,campusCams=null;
 function campusSetup(){
  const blocks=classes.filter(r=>r.fl===0);
  zones.forEach((v,i)=>{const r=blocks[i];if(!r){v.set(0,0,-20,-1);return}v.set(r.z,-r.c,r.style,(r.isA?6:r.style===0?4:5)*H);bounds[i].set(r.depth*.5-.05,r.width*.5-.035,H-.23,r.winRight?1:-1)});
  campusStates=world.children.map(o=>[o,o.visible]);
  const center=V(0,8,0);campusCams=[];
  const auto=renderer.autoClear;
  try{renderer.setRenderTarget(hemi);renderer.clear();}finally{renderer.autoClear=auto;renderer.setRenderTarget(null)}
  for(let i=0;i<16;i++){
   const h=(i+.7)/16,a=i*2.39996,r=Math.sqrt(1-h*h);sunset[i].set(r*Math.cos(a),h,r*Math.sin(a));
   const cam=new T.OrthographicCamera(-63,63,63,-63,.1,204);
   cam.position.copy(center).addScaledVector(sunset[i],98);cam.lookAt(center);cam.updateMatrixWorld();
   horizon[i].multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);campusCams.push(cam);
  }
 }
 function campusStep(i){
  const states=campusStates,auto=renderer.autoClear,cam=campusCams[i];
  try{
   world.overrideMaterial=stamp;for(const [o] of states)o.visible=o.isInstancedMesh&&o.castShadow;
   renderer.setRenderTarget(hemi);renderer.autoClear=false;renderer.autoClear=false;
   hemi.viewport.set(i%4*res,Math.floor(i/4)*res,res,res);
   renderer.render(world,cam);passes++;
  }finally{world.overrideMaterial=null;for(const [o,v] of states)o.visible=v;renderer.setRenderTarget(null);renderer.autoClear=auto}
 }
 function classStep(style,i){
  const r=classes.find(r=>r.style===style);if(!r)return;
  const g=sets[style],slot=cache[style];if(slot.baked===g)return;
  const {atlas,matrices,dirs}=slot,vis0=g.visible;g.visible=true;g.updateWorldMatrix(true,true);
  const saved=g.children.map(m=>[m,m.material,m.visible]);
  const cam=new T.OrthographicCamera(-9,9,9,-9,.1,46),origin=V(0,1.15,0),auto=renderer.autoClear;
  const turn=new T.Matrix4().extractRotation(g.matrixWorld),sg=r.winRight?1:-1;
  try{
   for(const [m,mat] of saved){m.visible=!mat.transparent;m.material=depth}
   renderer.setRenderTarget(atlas);if(i===0)renderer.clear();renderer.autoClear=false;
   const a=2.4*i;
   if(i<6)dirs[i].set(sg,.21+.18*(i%3),[-.79,-.39,-.08,.13,.44,.82][i]).normalize();
   else dirs[i].set(.67*Math.cos(a),1,.67*Math.sin(a)).normalize();
   cam.position.copy(origin).addScaledVector(dirs[i],22);cam.lookAt(origin);cam.updateMatrixWorld();
   matrices[i].multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   cam.position.applyMatrix4(g.matrixWorld);cam.quaternion.premultiply(new T.Quaternion().setFromRotationMatrix(turn));cam.updateMatrixWorld();
   atlas.viewport.set(i%4*size,Math.floor(i/4)*size,size,size);
   renderer.setRenderTarget(atlas);renderer.render(g,cam);
   if(i===11){slot.baked=g;count++}
  }finally{g.visible=vis0;for(const [m,mat,vis] of saved){m.material=mat;m.visible=vis}renderer.autoClear=auto;renderer.setRenderTarget(null)}
 }
 function makeTasks(){
  const tasks=[];if(!usePost)return tasks;
  tasks.push(()=>campusSetup());
  for(let i=0;i<16;i++)tasks.push(()=>campusStep(i));
  for(let st=0;st<4;st++){const r=classes.find(r=>r.style===st);if(!r)continue;if(cache[st].baked===sets[st])continue;for(let i=0;i<12;i++)tasks.push(()=>classStep(st,i))}
  tasks.push(()=>{setEnhanceUniforms();enhanced=true;active=true;dirty=true;renderer.shadowMap.needsUpdate=true;setEnhanceBadge('done','后台画质增强完成')});
  return tasks;
 }
 // Do not submit more bake passes while the GPU is still processing the last one.
 let bakeFence=null;
 function scheduleEnhance(delay){
  if(enhanceScheduled)return;enhanceScheduled=true;const gen=enhanceGen;
  setTimeout(()=>{enhanceScheduled=false;if(gen!==enhanceGen)return;if(document.hidden){scheduleEnhance(800);return}runEnhanceSlice(gen)},delay);
 }
 function runEnhanceSlice(gen){
  if(gen!==enhanceGen)return;
  try{
   if(bakeFence){
    if(gl48.clientWaitSync(bakeFence,0,0)===gl48.TIMEOUT_EXPIRED){scheduleEnhance(24);return}
    gl48.deleteSync(bakeFence);bakeFence=null;
   }
   if(taskPos<taskList.length)taskList[taskPos++]();
   if(taskPos<taskList.length)bakeFence=gl48.fenceSync(gl48.SYNC_GPU_COMMANDS_COMPLETE,0);
  }catch(err){
   try{console.warn('后台画质增强失败，已保留基础画面',err);setEnhanceBadge('failed',String(err&&err.message||err));}catch{}
   enhanced=true;active=true;taskList=[];return;
  }
  if(taskPos<taskList.length)scheduleEnhance(matchMedia('(pointer:coarse)').matches?48:16);
  else{try{setEnhanceUniforms()}catch{};enhanced=true;active=true;dirty=true;renderer.shadowMap.needsUpdate=true;setEnhanceBadge('done','后台画质增强完成')}
 }
 function startEnhance(){
  if(!usePost){enhanced=true;active=true;renderer.shadowMap.needsUpdate=true;dirty=true;try{setEnhanceBadge('done','基础模式就绪')}catch(e){};return;}
  cancelEnhance();enhanced=false;active=false;setEnhanceUniforms();
  taskList=makeTasks();taskPos=0;setEnhanceBadge('baking','后台画质增强中…');scheduleEnhance(Q_HIGH?550:100);
 }
 function cancelEnhance(){
  if(bakeFence){gl48.deleteSync(bakeFence);bakeFence=null}
  enhanceGen++;taskList=[];taskPos=0;if(enhanceScheduled){enhanceScheduled=false}
 }
 const halton=(i,b)=>{let v=0,s=1;while(i){s/=b;v+=s*(i%b);i=Math.floor(i/b)}return v};
 function sample(){
  // The interactive view always uses the same native target and MSAA resolve.
  const w=canvas.width,h=canvas.height,src=raw,accum=avg;
  src.setSize(w,h);accum.setSize(w,h);u.px.set(1/w,1/h);
  uniforms.rgb.value=src.texture;uniforms.dep.value=src.depthTexture;uniforms.acc.value=accum.texture;
  const proj=camera.projectionMatrix,ox=proj.elements[8],oy=proj.elements[9];
  try{
   if(index){proj.elements[8]=(halton(index,2)-.5)*2/w;proj.elements[9]=(halton(index,3)-.5)*2/h}
   renderer.setRenderTarget(src);renderer.render(scene,camera);
   const inv=u.pv.makeRotationY(PI/2);
   u.eyePos.copy(camera.position).applyMatrix4(inv);
   inv.multiply(camera.matrixWorld).multiply(new T.Matrix4().copy(proj).invert());
   for(let j=0;j<4;j++){
    const g=sets[j],b=g.userData.room;
    if(!g.visible){u.sizes[j].set(-10,-10,-10,0);continue}
    u.sizes[j].set(b.depth/2,b.width/2,H-.26,b.winRight?1:-1);
    u.offsets[j].set(b.z,b.y,-b.c,b.coverage);
   }
   uniforms.frameId.value=index;uniforms.cover.value=0;uniforms.amount.value=1/(index+1);
   renderer.setRenderTarget(accum);renderer.autoClear=!index;renderer.render(light,quadCam);
   renderer.autoClear=true;renderer.setRenderTarget(null);renderer.render(lens,quadCam);index++
  }finally{renderer.autoClear=true;renderer.setRenderTarget(null);proj.elements[8]=ox;proj.elements[9]=oy}
 }
 function start(){
  index=0;active=null;
  if(!usePost||!enhanced){enhanced=!usePost;active=!usePost?true:false;renderer.render(scene,camera);return}
  active=true;sample()
 }
 function dispose(){
  cancelEnhance();
  for(const target of [hemi,raw,avg,...cache.map(slot=>slot.atlas)])target.dispose();
  for(const resource of [stamp,depth,light.material,lens.material,plane])resource.dispose();
 }
 return {start,sample,dispose,bakes:()=>count,skyBakes:()=>passes,prewarm(){
  if(!usePost){enhanced=true;renderer.shadowMap.needsUpdate=true;return}
  bakeCampus();setEnhanceUniforms();for(let i=0;i<4;i++)bake(classes.find(r=>r.style===i));
  enhanced=true;active=true;renderer.shadowMap.needsUpdate=true
 },startEnhance,cancelEnhance,prepareBase:()=>{if(usePost)setEnhanceUniforms()},ready:()=>!usePost||!!(active&&enhanced),enhanced:()=>enhanced,usePost:()=>usePost}
}
