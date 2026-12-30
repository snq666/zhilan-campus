function render(){
 const lensAngle=leanOut==='photo'?48:lowView?57:73;
 if(camera.aspect>=1&&camera.fov!==lensAngle){camera.fov=lensAngle;camera.updateProjectionMatrix()}

 focusWC();focusStores();focusOffices();focusRooms();let head=flyOrigin97?y+eye:y+dy+onStage()+wcStep()+(sitting?1.155:lowView?1.18:eye)+bob;
 if(!flyOrigin97)head=Math.min(head,ceiling85());
 // Duck slightly through the open sash; ease back up beyond the frame.
 if(flight)head-=Math.max(0,head-flight.base-flight.limit)*clamp(flight.remaining/.45,0,1);
 
 camera.position.set(x-(leanOut==='garden'?1.13:0),head,z+(leanOut==='rear'?-1.86:leanOut===true?.95:0));camera.rotation.set(pitch,-yaw,0,'YXZ');
 let fl=ground?-1:flight?clamp(Math.floor(y/H+.02),-1,5):level(),name=sector(),label=fl+name;
 if(atStairs()&&Math.abs(y/H-fl)>.1){let i=Math.floor(y/H)+2;name+=' · '+i+'–'+(i+1)+'F';label=fl+name}
 if(label!==lastText){$('place').textContent=name;for(let [i,b] of Array.from($('floors').children).entries())b.classList.toggle('on',i===fl+1);lastText=label}
 const jumpLabel=jumpsUsed===1?'二段跳':'跳跃';if($('jump').getAttribute('aria-label')!==jumpLabel)$('jump').setAttribute('aria-label',jumpLabel);if(!phone98)updateWindowKey();updateTurf76();
reflectWC();photo48.start();dirty=false
}
function animate(t){
 const pf=perfMonitor;try{if(pf)pf.beginFrame(t)}catch{}
 try{
  let dt=Math.min(.12,(t-clock)/1e3);clock=t;
  animateSashes(dt);if($('editor').hidden&&!roster.open)step(dt);
  // No idle jitter or resolution switch. Multi-sampling with projection offsets
  // is reserved for export, where all samples complete before presentation.
  let rendered=false;
  if(dirty){render();rendered=true}
  try{if(typeof dynQ!=='undefined')dynQ.tick(t,rendered)}catch{}
 }finally{try{if(pf)pf.endFrame(t)}catch{}}
 requestAnimationFrame(animate)
}
function _floorTo(i){if(flyOrigin97)switchFly97();sitting=null;
 if(inOffice()?.west&&i===-1){
  stop();ground=true;x=first.west.dx;z=BT+1.82;y=groundHeight(x,z);
  yaw=0;pitch=-.08;dy=v=bob=jumpsUsed=0;dirty=true;return
 }
 if(inOffice()?.west&&i<5){
  const r=offices.find(o=>o.west&&o.fl===i);stop();ground=i<0;
  x=r.dx;z=BT-1.55;y=r.y;yaw=-.52;pitch=-.18;dy=v=bob=jumpsUsed=0;dirty=true;return
 }
 if(inAnnex(x,z)||!ground&&level()===0&&onApproach(x,z)){if(i===-1||i===0||i===2)visit(i<0?78:i===0?79:80);else spawn(i);return}
 const wc=inWC();if(wc&&i<5){const dest=toilets.find(r=>r.b===wc.b&&r.f===i);stop();ground=i<0;x=dest.x;z=dest.z-.76;y=dest.y;yaw=0;pitch=-.095;jumpsUsed=dy=v=0;dirty=true;return}
 if(i===-1){yardView();return}if(flight||ground){spawn(i);return}
 let target=support(x,z,i*H),m=bodyMargin();
 if(atStairs()||!Number.isFinite(target)||plans[i].furniture.some(([a,b,c,d])=>x>a-m&&x<b+m&&z>c-m&&z<d+m))spawn(i);
 else{stop();y=target;jumpsUsed=dy=v=0;dirty=true}
 message(i===5?'A 栋 · 七楼（不接 B 栋）':'已切换至 '+(i+2)+' 楼')
}
function floorTo(i){const t0=performance.now();try{window.__zlDiag&&window.__zlDiag.mark('floor-switch','to='+i+' from='+level())}catch(e){}try{return _floorTo(i)}finally{try{window.__zlDiag&&window.__zlDiag.mark('floor-done','to='+i+' '+Math.round(performance.now()-t0)+'ms')}catch(e){}}}
for(let i=-1;i<=5;i++){let b=document.createElement('button');b.textContent=(i+2)+'F';b.onclick=()=>floorTo(i);$('floors').append(b)}
function toggleFull(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>message('请按 F11 全屏'))}catch{message('请按 F11 全屏')}}
function lock(){try{canvas.requestPointerLock()?.catch(()=>message('可按住鼠标拖动环视'))}catch{message('可按住鼠标拖动环视')}}
$('lock').onclick=lock;$('fs').onclick=toggleFull;$('reset').onclick=()=>spawn();
document.addEventListener('pointerlockchange',()=>{let l=document.pointerLockElement===canvas;document.body.classList.toggle('lock',l);stop();if(l)message(flyOrigin97?'空格上升 · C 下降 · B 退出飞行':'空格跳跃 · 空中再按一次二段跳 · Esc 释放鼠标')});
canvas.onpointerdown=e=>{if(drag)return;canvas.focus({preventScroll:true});$('tour').hidden=true;if(!document.pointerLockElement&&$('editor').hidden){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,e.timeStamp,0]}};
canvas.ondblclick=()=>{if(matchMedia('(pointer:fine)').matches)lock()};
document.addEventListener('pointermove',e=>{if(document.pointerLockElement)look(e.movementX,e.movementY);else if(drag&&drag[2]===e.pointerId&&canvas.hasPointerCapture(e.pointerId)){
 const [dx,dz]=viewDelta99(e.clientX-drag[0],e.clientY-drag[1]);
 const gain=phone98?clamp(820/Math.min(innerWidth,innerHeight),1.25,2.35):1;
 look(dx*gain,dz*gain);drag[0]=e.clientX;drag[1]=e.clientY;drag[4]+=Math.hypot(dx,dz)
}});
canvas.onpointerup=e=>{
 if(!drag||drag[2]!==e.pointerId)return;
 const tap=phone98&&drag[4]<9&&e.timeStamp-drag[3]<320;
 drag=null;
 if(tap&&prompt96()?.startsWith('E'))slideWindow()
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.[2]===e.pointerId)drag=null};
let joy=$('joystick');
let stick98=null;
function stickMove98(e){
 if(stick98?.id!==e.pointerId)return;
 if(e.cancelable)e.preventDefault();
 const {x,y,r}=stick98,[dx,down]=viewDelta99(e.clientX-x,e.clientY-y),dz=-down,len=Math.hypot(dx,dz);
 const scale=clamp((len-4)/(r-4),0,1)/Math.max(1,len);
 ax=dx*scale;az=dz*scale;
 $('knob').style.transform='translate('+ax*r+'px,'+(-az*r)+'px)'
}
function resetStick98(){stick98=null;ax=az=0;try{$('knob').style.transform='none'}catch{}}
joy.addEventListener('pointerdown',e=>{
 if(stick98)return;
 if(e.cancelable)e.preventDefault();
 const rect=joy.getBoundingClientRect();
 stick98={id:e.pointerId,x:rect.left+rect.width/2,y:rect.top+rect.height/2,r:rect.width*.29};
 try{joy.setPointerCapture(e.pointerId)}catch{}
 stickMove98(e)
});
joy.addEventListener('pointermove',stickMove98);
function endStick98(e){if(stick98?.id===e.pointerId)resetStick98()}
window.addEventListener('pointermove',stickMove98,{passive:false});
window.addEventListener('pointerup',endStick98);
window.addEventListener('pointercancel',endStick98);
joy.addEventListener('pointerup',endStick98);
joy.addEventListener('pointercancel',endStick98);
joy.addEventListener('lostpointercapture',e=>{
 // Do not drop an active touch just because capture was released; window pointerup/cancel ends it.
 if(stick98?.id===e.pointerId&&e.pointerType==='mouse'&&e.buttons===0)resetStick98()
});
if(phone98){
 const release98=()=>{resetStick98();stop()};
 addEventListener('blur',release98);addEventListener('orientationchange',release98);addEventListener('resize',release98);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release98()})
}
$('jump').addEventListener('pointerdown',e=>{
 if(e.cancelable)e.preventDefault();
 jump()
});
for(const id of ['joystick','jump','fly97','rise97','sink97']){
 const el=$(id);if(el)el.addEventListener('contextmenu',e=>e.preventDefault())
}
// Render the actual furniture with the ceiling and upper walls clipped away.
const roster=$('roster');
function seatOverview(){
 const r=inClass();if(!r?.isA||roster.open)return;
 stop();if(document.pointerLockElement)document.exitPointerLock();
 $('tour').hidden=true;focusRooms();
 const w=r.depth,h=r.width,view=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,1.69);
 view.position.set(r.c,r.y+1.64,r.z);view.up.set(r.k,0,0);view.lookAt(r.c,r.y,r.z);
 renderer.render(scene,view);const shot=$('seatsShot');shot.style.aspectRatio=w+' / '+h;shot.src=canvas.toDataURL('image/png');
 const d=aDim(),marks=$('groupMarks');marks.replaceChildren();
 d.groups.forEach((group,i)=>{
  const mark=document.createElement('span');mark.textContent=i+1+' 组';
  if(group.length===1)mark.className='single';
  mark.style.left=clamp(100*(.5+(group[0]+group.at(-1))/(2*w)),5,95)+'%';marks.append(mark)
 });
 $('rosterTitle').textContent=r.id+'　'+d.groups.length+' 组 · '+d.rows+' 排 · '+(d.cols.length*d.rows-1)+' 座';
 render();roster.showModal()
}
$('seatsView').onclick=seatOverview;$('rosterBack').onclick=()=>roster.close();
roster.onclose=()=>{stop();canvas.focus({preventScroll:true})};
addEventListener('keydown',e=>{
 if($('hud').hidden){
  if(e.code==='Escape'){clean92(false);return}
  if(['KeyG','KeyH','KeyM'].includes(e.code))return
 }
 if($('album92').open||$('notes87').open||$('groundPlan').open)return;
 if(roster.open){if(e.code==='KeyG'&&!e.repeat)roster.close();return}
 if(e.code==='KeyG'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&$('editor').hidden&&!e.repeat){seatOverview();return}

 if(e.code==='Escape'){$('editor').hidden=true;$('tour').hidden=true}
 if(!$('editor').hidden||e.metaKey||e.altKey)return;
 if(e.ctrlKey)return;
 if(e.code==='Space'||e.code.startsWith('Arrow')||/^Key[WASDERFMH]$/.test(e.code)||e.code==='ControlLeft'||e.code==='ControlRight')e.preventDefault();
 if(e.repeat||(e.code==='Space'&&keys.has('Space')))return;keys.add(e.code);
 if(e.code==='KeyB'){e.preventDefault();switchFly97();return}
 if(flyOrigin97&&['Space','KeyC','KeyE','KeyQ','KeyV','KeyT'].includes(e.code))return;
 if(flyOrigin97&&e.code==='KeyR')switchFly97();
 if(e.code==='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)capture48();if(e.code==='KeyQ')toggleSeat();if(e.code==='KeyT')toggleChairs();if(e.code==='KeyC')curtain();if(e.code==='KeyV'&&inClass()){lowView=!lowView;dirty=true}if(e.code==='KeyE')slideWindow();if(e.code==='Space')jump();if(e.code==='KeyR')spawn();if(e.code==='KeyF')toggleFull();if(e.code==='KeyM'){$('mini').hidden=!$('mini').hidden;dirty=true}
 if(e.code==='KeyH')clean92(true);
 if(/^Digit[1-7]$/.test(e.code))floorTo(+e.code[5]-2)
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function fields(obj){
 $('fields').replaceChildren();
 for(let k of Object.keys(schema)){let [text,start,min,max,inc]=schema[k],l=document.createElement('label'),o=document.createElement('output'),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=inc;i.value=obj[k];i.id='num_'+k;l.textContent=text;l.append(o,i);i.oninput=()=>o.value=k==='seats'?i.value+' 座':(+i.value).toFixed(k==='gap'?4:2)+' m';i.oninput();$('fields').append(l)}
}
$('tune').onclick=()=>{$('tour').hidden=true;stop();fields(cfg);$('editor').hidden=!$('editor').hidden};
$('close').onclick=()=>$('editor').hidden=true;$('defaults').onclick=()=>fields(defaults);
$('import').onclick=()=>$('load').click();
$('load').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{if(file.size>5000)throw Error();const obj={...defaults,...JSON.parse(await file.text())};for(let k of Object.keys(schema)){let v=obj[k];if(!Number.isFinite(v)||v<schema[k][2]||v>schema[k][3])throw Error()}fields(obj);message('已读取参数，请点击应用调整')}catch{message('参数格式或范围不正确')}e.target.value=''
};
function settings(){return Object.fromEntries(Object.keys(schema).map(k=>[k,+$('num_'+k).value]))}
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(settings(),null,2)],{type:'application/json'}));a.download='Zhilan.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
$('apply').onclick=()=>{let annexBefore=auditorium()?.fl??(!ground&&level()===2&&inAnnex(x,z)?2:null),wcBefore=inWC(),i=level(),old=inOffice(),roomBefore=inClass()?.id,u=old?(x-old.c)*old.dir:0,t=old?(old.front-z)*old.dir:0;
 cfg=settings();$('editor').hidden=true;photo48.cancelEnhance();cancelBuildDetails();build();startBuildDetails();
 if(old){
  const r=offices.find(q=>q.fl===old.fl&&q.which===old.which&&q.building===old.building);
  stop();y=r.y;jumpsUsed=dy=v=bob=0;dirty=true;
  x=r.c+r.dir*clamp(u,-r.w/2+.39,r.w/2-.39);z=r.front-r.dir*clamp(t,.5,r.depth-.44);
  if((r.fl<0?first.barriers:plans[i].furniture).some(([a,b,c,d])=>x>a-.2&&x<b+.2&&z>c-.2&&z<d+.2)){
    x=r.c-r.dir*(r.w/2-.643);z=r.front-r.dir*1.31;yaw=(r.dir<0?PI:0)+.403;pitch=-.235
  }
 }else if(annexBefore!==null){visit(annexBefore<0?78:annexBefore===0?79:80)}else if(wcBefore){stop();[x,z,y,yaw,pitch]=wcView(wcBefore.b,wcBefore.number,1);jumpsUsed=dy=v=bob=0;dirty=true}else if(roomBefore?.startsWith("A")){stop();[x,z,y,yaw,pitch]=classView(roomBefore,0,cfg.A/2-.74,0,-.17);jumpsUsed=dy=v=bob=0;dirty=true}else spawn(i);try{localStorage.setItem(storeKey,JSON.stringify(cfg));message('尺寸已更新并保存')}catch{message('尺寸已更新，仅本次有效')}};
$('chairKey').onclick=toggleChairs;$('windowKey').onclick=()=>{if(wcDoor()||nearStore()||currentSash()||stuckWC())slideWindow();else{jump();if(v>0)keys.add('vault')}};
const tour=$('tour');
$('visit').onclick=()=>{stop();$('editor').hidden=true;tour.hidden=!tour.hidden};
function capture48(){
 const room=inClass();if(!room||roster.open||!$('editor').hidden)return;
 render();if(photo48.ready())for(let i=1;i<64;i++)photo48.sample();
 const tag=document.createElement('a');tag.download=room.id+'-'+Date.now()+'.png';tag.href=canvas.toDataURL('image/png');tag.click();dirty=true
}
$('save48').onclick=capture48;
$('cloth').onclick=curtain;$('angle').onclick=()=>{lowView=!lowView;dirty=true};
const spots=[
 ['A404 · 八组七排',()=>classView('A404',0,cfg.A/2-.7,0,-.185)],
 ['A404 · 讲桌后看全班',()=>classView('A404',0,-cfg.A/2+.764,PI,-.208)],
 ['A404 · 贴墙单座与同桌',()=>classView('A404',aDim().aisles[1],cfg.A/2-1.1,-.57,-.263)],
 ['B 栋 · 卫生间门与窗齐平',()=>[I+1.42,BN-.17,2*H,-.899,-.105]],
 ['连廊窗边 · W ＋ 空格',()=>{let span=(AZ-BS)/Math.round((AZ-BS)/3.8);return [-I-1.34,BS+span*2.5,2*H,PI/2,-.34]}],
 ['右翼办公室 · 沙发旁吊柜',()=>officeView('右翼',-cfg.officeWidth/2+.91,1.78,1.61,-.01)],
 ['办公室 · 沙发与双扇窗',()=>officeView('中间',-.085,2.898,PI+.134,-.22)],
 ['办公室 · 六工位与书柜',()=>officeView('中间',-cfg.officeWidth/2+.643,1.31,.403,-.235)],
 ...['B402','B403','B404'].map(id=>[id+' · 讲台靠右',()=>classView(id,classDim().centre,classDim().last+.97,0,-.08)]),
 ['B402 · 后排空地与蓝柜',()=>classView('B402',classDim().pitch-classDim().centre,classDim().last-.973,.24-PI,-.121)],
 ['B402 · 靠窗课桌',()=>classView('B402',-classDim().centre,classDim().last-.86,-.94,-.25)],
 ['B402 · 从走廊进教室',()=>{let r=classes.find(q=>q.id==='B402');return [r.b-.86,r.front-U*.56,r.y,PI,-.07]}],
 ['六楼 · 加长的右连廊',()=>[I+L*.5,BN+1.32,4*H,PI,-.075]],
 ['五楼 · 加宽的楼梯前厅',()=>[I+L*.32,BB-1.05,3*H+1.05*H/2/run,PI-.045,-.49]],
 ['A 栋 · 工具房旁的侧梯',()=>[-AL-U*.43,sideEntry-2.36,4*H,-PI+.59,-.06]],
 ['B 栋 · 左休息坪',()=>[-I-.75,BN+1.13,4*H,-1.27,-.132]],


 ['B 栋 · 楼梯间推拉窗',()=>[I+L*.73,BB-run-.63,3.5*H,-.37,.13]],
 ['A 栋 · 七楼主廊',()=>[-7.6,AE+U*.51,5*H,1.38,0]],
 ['B 栋 · 右休息坪',()=>[I+.75,BN+1.13,4*H,1.27,-.132]],
 ['A 栋 · 右侧楼梯',()=>[AL+U*.43,sideEntry-2.36,4*H,PI-.59,-.06]],
 ['A404 · 教室外窗',()=>classView('A404',aDim().aisles[0],-cfg.A/4,-PI/2,-.286)],
 ['A 栋 · 左翼办公室六工位',()=>officeView('左翼',cfg.aOffice/2-.71,2.65,-.338,-.212,'A')],
 ['A 栋 · 右翼办公室沙发窗',()=>officeView('右翼',-.17,2.31,PI-.088,-.176,'A')],
 ['A 栋 · 工位后的吊柜',()=>officeView('右翼',-cfg.aOffice/2+.7,3.62,.87,-.062,'A')],
 ['A404 · 后门通道',()=>classView('A404',aDim().aisles.at(-1),cfg.A/2-1.71,2.089,-.49)],
 ['A404 · 贴墙的第七排',()=>classView('A404',aDim().aisles[1],cfg.A/2-2.46,PI-.91,-.372)],
 ['A404 · 黑板与讲桌间距',()=>classView('A404',-D/2+.96,-cfg.A/2+.94,1.776,-.234)],
 ['A 栋 · 工具房门口',()=>storeView(0)],
 ['工具房 01 · 挂架与置物架',()=>storeView(0,true)],
 ['工具房 02 · 墙角堆放',()=>storeView(1,true)],
 ['B 栋 · 五楼两级台阶',()=>wcView('B',5,1)],
 ['A 栋 · 四楼女厕',()=>wcView('A',4,1)],
 ['B 栋 · 加长洗手区',()=>wcView('B',5,2)],
 ['A 栋 · 卫生间工具房',()=>wcView('A',3,3)],
 ['B 栋 · 一楼男厕入口',()=>wcView('B',1,0)],
 ['A 栋 · 一楼男厕入口',()=>wcView('A',1,0)],
 ['B 栋 · 蹲位隔间',()=>wcView('B',4,4)],
 ['B 栋 · 五楼外入口',()=>wcView('B',5,0)],
 ['B 栋 · 向外卡住的右门',()=>{let r=toilets.find(a=>a.b==='B'&&a.number===5);return [r.x-Math.min(1.04,.32+r.padWC),r.z-r.split+2.39,r.y,.51,-.185]}],
 ['B 栋 · 双推窗与中间墙',()=>{let r=toilets.find(a=>a.b==='B'&&a.number===5);return [r.x,r.z-r.d+3.28,r.y,0,.003]}]
,
 ['一楼 · 屈原池',()=>down(0,first.cz+11,0,.06)],
 ['一楼 · 北廊三室',()=>down(I-1.4,BN-2.44,-1.82,.03)],
 ['一楼 · 化学实验室门外',()=>down(first.rooms[2].c,BN-1.92,PI,-.18)],
 ['一楼 · 生物器材室门外',()=>down(first.rooms[0].c,BN-1.92,PI,-.13)],
 ['一楼 · 双通道与中央梯',()=>down(0,AF+11.5,0,.006)],
 ['一楼 · 左侧外梯',()=>{let g=first.outside[0];return down(-g.end-4.9,g.b+2,1.06,.15)}],
 ['二楼 · 右侧外伸平台',()=>[AT-.85,(first.outside[2].a+first.outside[2].b)/2,0,PI/2,-.29]],
 ['一楼 · 两翼空房',()=>{let r=first.rooms[6];return down(r.c,r.front-1.5,0,-.13)}]
,
 ['A 栋 · 广场正面',()=>down(0,Math.min(AF+46,79.8),0,.193)],
 ['一楼 · 柱间木凳',()=>down(-gapEdge-1.23,benchZ-.93,-2.03,-.28)],
 ['二楼 · 侧梯平台',()=>[AT+2.48,sideEntry+1.3,0,PI+.85,-.16]],
 ['二楼 · 梯形旗杆坪',()=>[-7.4,AF-1.53,0,1.91,-.11]],
 ['二楼 · 正面下楼',()=>[first.outside[3].root-1.7,first.outside[3].back+1.68,0,PI/2,-.48]],
 ['五楼 · 俯看旗杆坪',()=>[-1.12,AF-.51,3*H,2.93,-1.29]],
 ['一楼 · 正面与侧面外梯',()=>down(-edgeX-8,apronZ+16,.636,.042)],
 ['一楼 · 左通道',()=>down(-5.65,benchZ+2.8,0,-.03)],
 ['一楼 · 正面转角外梯',()=>{const g=first.outside[1];return down(-g.b+.5,g.end+8,.16,.068)}],
 ['一楼 · 室内侧梯下段',()=>down(-AT-2.6,sideEntry+1.66,.97,-.022)],
 ['一楼 · 中央楼梯窗墙',()=>down(0,AS-9,PI,.83)],
 ['一楼 · 通道下一级',()=>down(5.65,AS-3.65,PI-.24,-.3)],
 ['一楼 · 连廊与草坪',()=>down(-I+1.95,first.cz+.22,-.91,-.42)],
 ['一楼 · 北出口上三级',()=>{let e=first.exit;return down((e.a+e.b)/2,e.z+2.35,0,-.39)}],
 ['一楼 · 北出口下六级',()=>{let e=first.exit;return down((e.a+e.b)/2,e.z-e.end-2.2,PI,-.18)}],
 ['二楼 · 工具房 03 端墙',()=>[-frontLayout(-1).root+1.58,AF-1.18,0,-1.22,-.055]],
 ['二楼 · 无柱前廊',()=>[-AB+3.95,AF-1.52,0,PI/2+.028,-.09]],
 ['二楼 · 中央梯形坪',()=>[-7.65,AF-2,0,2.07,-.16]],
 ['一楼 · 左侧斜梯口',()=>{let g=frontLayout(-1);return down(-g.a-2.4,g.end+7.2,.04,.075)}],
 ['一楼 · 侧廊板底',()=>down(-AB-1.55,AE+.76,-1.04,.16)],
 ['一楼 · 侧梯前坪',()=>down(-AT-1.72,AE+2.1,.32,-.05)],
 ['楼前广场 · 双梯斜视',()=>down(-AT-5.65,AF+14.66,.56,.137)],
 ['一楼 · 正面梯下口',()=>{const g=frontLayout(-1);return down(-g.neck-3.25,g.end+10,.055,.062)}],
 ['二楼 · 外梯连廊',()=>[-AT-.55,sideEntry+6.65,0,PI-.024,-.16]],
 ['二楼 · 折返下广场',()=>{const g=frontLayout(-1);return [-g.root+2.1,g.start-.69,0,-1.86,-.52]}],
 ['一楼 · 侧梯与休息台',()=>{const g=first.outside[0];return down(-g.end-6.1,g.b+6, .86,.107)}],
 ['二楼 · 加长侧梯平台',()=>{const g=first.outside[0];ground=true;return [-(g.start+1.43),g.b-1.32,sideHeight(g,1.43),1.226,-.36]}],
 ['二楼 · 侧梯梯形转角',()=>{const g=first.outside[0];return [-(g.outer+2.23),g.b-2.14,0,PI-.07,-.33]}],
 ['一楼 · 第一阶梯教室',()=>hallView(-1,LT.depth-11.53,-3.33,.235,-.17)],
 ['二楼 · 多媒体教室 · 后排',()=>hallView(0,2.5,3.33,-.286,-.092)],
 ['四楼 · 屋顶活动坪',()=>hallView(2,.93,-3.6,.30,-.29)],
 ['一楼 · 讲台看座席',()=>hallView(-1,LT.depth-2,1,PI+.06,-.04)],
 ['二楼 · 讲台看座席',()=>hallView(0,LT.depth-2,1,PI+.06,.082)],
 ['一楼 · 阶梯教室入口',()=>down(-10.95,BT-LT.door+.65,1.33,-.07)],
 ['二楼 · 左侧六级台阶',()=>approachView(-1)],
 ['四楼 · 活动坪回看 B 栋',()=>hallView(2,12.62,5.34,PI+.37,.044)],
 ['二楼 · 右侧六级台阶',()=>approachView(1)],
 ['二楼 · 左侧门',()=>approachView(-1,true)],
 ['二楼 · 右侧门',()=>approachView(1,true)],
 ['二楼 · 两侧通道',()=>hallView(0,LT.door,-3.33,-PI/2,-.13)],
 ['一楼 · 左入口直角栏杆',()=>down(first.exits[0].mid,BT+U*.91,0,-.18)],
 ['一楼 · 对面下六级',()=>down(-9.52,BT-LT.door,.04,-.52)],
 ['一楼 · 右入口直角栏杆',()=>down(first.exits[1].mid,BT+U*.91,0,-.18)],
 ['二楼 · 缩短的侧坪',()=>[-10.02,BT-2.23,sidePlan().h,.29,-.222]],
 ['A404 · 课桌椅近看',()=>classView('A404',aDim().aisles[3],aDim().last-.18,-.54,-.47)],
 ['B402 · 课桌椅侧面',()=>classView('B402',classDim().centre,classDim().last+1.19,.64,-.415)],
 ['B 栋 · 大办公室门口',()=>[first.west.dx-1.21,BT+2.62,0,.34,-.09]],
 ['B 栋 · 大办公室六工位',()=>[first.west.dx,BT-1.58,0,-.54,-.22]],
 ['一楼 · 大办公室',()=>down(first.west.dx-2.7,BT+2.49,.44,-.05)],
 ...[-1,1].map(s=>['三楼 · '+(s<0?'左':'右')+'侧休息平台',()=>[restBay(s).cx-s*.93,BT+2.22,H,s*.24,-.19]]),
 ['四楼 · 活动坪入口',()=>[courtGate-1.55,BT+2.58,2*H,.32,-.14]],
 ['三楼 · B 栋走廊',()=>[2,BT+1.05,H,PI*.62,-.08]],
 ['B401 · 午后自习',()=>classView('B401',1.205,2.26,-.34,.018)],
 ['B403 · 讲台与蓝帘',()=>classView('B403',-1.205,-.48,.38,.084)],
 ['B401 · 后墙储物柜',()=>classView('B401',1.205,-.18,PI+.56,-.044)],
 ['B401 · 窗边课桌',()=>classView('B401',1.205,3.38,-.98,-.088)],
 ['中庭 · B 栋正面',()=>down(2,AS-1,-.131,.34)],
 ['四楼 · 隔庭看对楼',()=>[I+.33,BS+2.5*bay50()-.23,2*H,-1.94,.055]],
 ['四楼 · 蓝白砖与窗台',()=>[-I-.34,BS+1.5*bay50()+.32,2*H,1.10,.04]],
 ['广场 · A 栋全景',()=>down(0,AF+36,0,.273)],
 ['二楼 · B204 台阶',()=>[10.1,BT-3,sidePlan().h,PI-.23,-.18]],
 ['北侧 · 窗台与外机',()=>down(-13.1,BS+4.05,.46,.805)],
 ['一楼 · 西侧外梯分类桶',()=>{const g=first.outside.find(g=>!g.front&&g.s<0);return down(-g.start+4.48,(g.a+g.b)/2,-PI/2,-.115)}],
 ['三楼 · A 栋中央楼梯',()=>[-.27,AE+.095,H,.031,-.32]],
 ['中庭 · 午后日光',()=>down(-6.2,AS-4,.59,.366)],
 ['屈原池 · 正面',()=>down(0,first.cz+10.92,0,.155)],
 ['屈原池 · 西侧石栏',()=>down(-6.32,first.cz+8.71,.627,.159)],
 ['屈原池 · 过桥仰望',()=>down(0,first.cz+4.67,0,.43)],
 ['屈原池 · 荷叶与跌水',()=>down(4.03,first.cz+.95,1.37,-.23)],
 ['屈原池 · 楼上俯看',()=>[-I-.45,BS+1.43*bay50(),2*H,Math.atan2(I+.45,BS+1.43*bay50()-first.cz),-.46]],
 ['一楼 · 东侧外梯分类桶',()=>{const g=first.outside.find(g=>!g.front&&g.s>0);return down(g.start-4.48,(g.a+g.b)/2,PI/2,-.115)}],
 ['二楼 · 多媒体教室全景',()=>hallView(0,LT.depth-2,1,PI,.095)],
 ['二楼 · 多媒体教室窗侧',()=>hallView(0,LT.depth-6.1,-3.32,PI-.65,.08)],
 ['二楼 · 多媒体教室走道',()=>hallView(0,LT.depth-5.19,3.32,PI+.42,.067)],
 ['一楼 · 实验室外电子屏',()=>down(I+6.29,BS-1.82,-1.08,.04)],
 ['一楼 · 西楼梯封墙',()=>down(-O+.52,BB+4.56,.066,-.04)],
 ['二楼 · 灰门与对开气窗',()=>{const r=classes.find(r=>r.fl===0&&r.dir===1);return [r.b+.44,r.front+2.89,r.y,-.39,-.025]}],
 ['二楼 · 走廊看门',()=>{const r=classes.find(r=>r.fl===0&&r.dir===1);return [r.b-3.3,r.front+2.55,r.y,1.02,.063]}],
 ['二楼 · 相邻两间教室',()=>[ -I+cfg.B,BN-2.81,0,PI,-.042]],
 ['二楼 · 教室内看门',()=>[ -I+cfg.B-2.42,BN+2.73,0,.52,.045]],
 ['二楼 · 灰门与玻璃窗近景',()=>{const d=swings.find(d=>d.kind==='class'&&d.fl===0&&d.room.isA&&[2,3,8,11,16,19].includes(d.group.children[0].userData.door56.style));return d?[d.dx-.38,d.front+2.46,d.room.y,.17,-.065]:spots[127][1]()}],
 ['屈原池 · 西岸看教室灯光',()=>down(-8.82,first.cz-3.36,.662,.395)],
 ['屈原池 · 北岸看窗帘',()=>down(1.15,first.cz-8.81,-.56,.60)],
 ['B401 · 九宫格吸顶灯',()=>classView('B401',0,5.59,0,.52)],
 ['B403 · 九宫格吊灯',()=>classView('B403',0,5.59,0,.52)],
 ['一楼 · 西连廊看木亭',()=>down(-O-.54,(AN-D+BN+U+1.2)/2+2.23,-1.08,.078)],
 ['一楼 · 从树下望向木亭',()=>down(-first.moat.C-.8,(AN-D+BN+U+1.2)/2+4.01,1.725,.059)],
 ['一楼 · 木亭台阶',()=>down(-O-11.9,(AN-D+BN+U+1.2)/2+3.9,.81,.092)],
 ['一楼 · 木亭内看小桥',()=>down(-O-7.55,(AN-D+BN+U+1.2)/2-1.22,-1.91,-.134)],
 ['一楼 · 东翼石书',()=>down(O+.77,(AN-D+BN+U+1.2)/2+3.08,1.04,.024)],
 ['一楼 · 石桥与水渠',()=>down(-first.moat.M+.6,(AN-D+BN+U+1.2)/2+1.76-shift67,1.29,-.07)],
 ['一楼 · 石书侧面',()=>down(O+12.85,(AN-D+BN+U+1.2)/2-4.6,-2.142,-.073)],
 ['四楼 · 西坪俯瞰',()=>[-O+.48,BS+bay50()*2.41,2*H,-.998,-.858]],
 ['一楼 · 西侧林荫路',()=>down(-first.moat.C-1,(AN-D+BN+U+1.2)/2+7,.38,-.11)],
 ['一楼 · 楼后向右看',()=>down(14.8,BT-LT.depth-3.2,2.023,.046)],
 ['一楼 · 楼后向左看',()=>down(-8.84,BT-LT.depth-3.38,-2.082,.12)],
 ['一楼 · 隔栏看日晷',()=>down(J+6.51,BT-LT.depth-6.16,-2.888,.015)],
 ['一楼 · 日晷近景',()=>down(J+5.03,BN-BD-6.4,-2.76,.077)],
 ['一楼 · 从草坪看石书',()=>down(O+10.44,Math.min(first.garden.z+6.45,first.moat.S-first.moat.width-1.55),-.225,.067)],
 ['一楼 · 阶梯教室外',()=>down(-11,BT-LT.depth-2.15,.02,.074)],
 ['一楼 · 沿楼后路',()=>down(39.91,BT-LT.depth-10.4,-1.35,.012)],
 ['一楼 · 楼后西侧',()=>down(-O-20.2,BN-BD-8.35,1.953,.04)],
 ['四楼 · 楼后俯瞰',()=>[5.83,BT-LT.depth+1.13,2*H+courtRise,1.382,-.61]],
 ['一楼 · 北侧林荫路',()=>down(-10.47,BT-LT.depth-14.2,-1.028,.042)],
 ['一楼 · 石书近景',()=>down(O+10.3,first.garden.z+2.7,-.356,-.028)],
 ['一楼 · 东坪望连廊',()=>down(O+14.22,Math.min(first.garden.z+5.9,first.moat.S-first.moat.width-1.6),-.916,.103)],
 ['一楼 · 东侧校道',()=>down((first.moat?.C??O+25.3)+3.2,first.garden.z-4.58,-2.444,.026)],
 ['一楼 · 沿河看石桥',()=>down((first.moat?.L??O+22)+.87,first.garden.z-5.34,-2.811,-.29)],
 ['一楼 · 楼后沿河',()=>down((first.moat?.L??O+22)-5.4,first.rear.line-.65,-1.84,-.233)],
 ['一楼 · 东侧楼端',()=>down(O+13.79,first.garden.z-2.02,2.462,.45)],
 ['一楼 · 东北河湾',()=>down((first.moat?.L??O+22)+.87,first.rear.line-1.08,-2.301,-.259)],
 ['一楼 · 广场东侧',()=>down(edgeX+6,AF+4.66,-.985,-.168)],
 ['一楼 · 西北河湾',()=>down(-(first.moat?.L??O+22)-.69,first.rear.line-.72,2.47,-.223)],
 ['一楼 · 亭边看桥',()=>down(-O-16.2,first.garden.z+3.14,-1.401,-.061)],
 ['一楼 · 东侧河湾',()=>down(first.moat.L+.896,first.moat.S-.62,-.915,-.355)],
 ['一楼 · 西侧河湾',()=>down(-first.moat.L-.896,first.moat.S-.62,.915,-.355)],
 ['一楼 · 东桥望 A 栋',()=>down(first.moat.L-.18,first.moat.sides[1][0]-.63,-2.59,-.19)],
 ['一楼 · 石书望连廊',()=>down(O+13.54,first.garden.z+1.48,-1.42,.438)],
 ['一楼 · B 栋东侧小径',()=>down((J+cfg.B+cfg.officeWidth+first.moat.M)*.5,BN+U+5.64,0,.027)],
 ['一楼 · A 栋背面水岸',()=>down(first.moat.L+.87,AN-D-2.56,-1.423,-.25)],
 ['一楼 · 近看河道尽头',()=>down(O+1.54,AN-D-4.56,1.89,-.216)],
 ['一楼 · 东坪拱桥',()=>down(first.moat.M-4.37,first.garden.z+.63,1.55,-.242)],
 ['一楼 · 东桥侧影',()=>down(first.moat.M-1.8,first.garden.z-3.53,2.347,-.25)],
 ['一楼 · 西坪拱桥',()=>down(-first.moat.M+4.22,first.garden.z+.14,-1.64,-.22)],
 ['一楼 · A 栋临水面',()=>down(O+12.83,first.garden.z+3.02,2.58,-.056)],
 ['一楼 · 实验室外窗',()=>down(4.39,BS+9.72,.038,.04)],
 ['一楼 · 化学室门外',()=>down(first.rooms[2].dx-.7,BN-2.66,2.912,-.092)],
 ['一楼 · 阶梯教室东墙',()=>down(13.15,BT-11.71,-1.56,.176)],
 ['一楼 · B 栋楼梯接缝',()=>down(-O-.68,first.rear.line-.58,PI,.442)],
 ['一楼 · 北路向外看',()=>down(-24.6,first.rear.line-.72,-.22,-.12)],
 ['四楼 · B 栋六工位',()=>officeView('中间',-.34,1.65,.051,-.132)],
 ['四楼 · 办公桌细节',()=>officeView('中间',-cfg.officeWidth/2+.39,2.693,.586,-.403)],
 ['四楼 · 办公室窗边',()=>officeView('中间',.15,2.992,PI+.102,-.19)],
 ['四楼 · A 栋办公室',()=>officeView('左翼',cfg.aOffice/2-.476,1.817,-.373,-.156,'A')],
 ...['A404','A403','B402','B403','B404','B401'].map(id=>[id+' · 黑板',()=>classView(id,0,.91,0,.024)]),
 ['A404 · 后黑板',()=>classView('A404',0,-1.3,PI,0)],
 ['B402 · 后黑板',()=>classView('B402',0,-.28,PI,0)],
 ['B402 · 窗边试跳',()=>classView('B402',classDim().aisles.at(-1),1.76,PI/2,-.25)],
 ['一楼 · 河栏试跳',()=>down(first.moat.L+1.36,first.garden.z-3.55,-PI/2,-.37)]
,['二楼 · 银杏叶近看',()=>[-AT-3.65,sideEntry+.60,0,-.33,.13]],['二楼 · 侧梯银杏',()=>[-AT-.46,sideEntry+2.5,0,-.78,.47]],
];
function bay50(){return (AZ-BS)/Math.round((AZ-BS)/3.8)}
spots.push(['西侧 · 林荫道',()=>down(-(first.moat.C+first.moat.E)/2,28,-.54,.21)],['B 栋 · 阶梯教室旁办公室',()=>{const q=officeView('阶梯教室旁',1.54,1.48,-.18,-.08);q[2]=0;return q}]);
spots.push(['一楼 · A 栋文化长廊',()=>down(-gapEdge+.89,benchZ-1.17,-PI/2+.12,-.07)]);
function down(X,Z,A,P){ground=true;return [X,Z,groundHeight(X,Z),A,P]}
function visit(i){sitting=null;flight=null;ground=false;stop();leanOut=i===153?'rear':i===143?'garden':i===137?'photo':i===55;lowView=i===94||i===95||i>=103&&i<107;[x,z,y,yaw,pitch]=spots[i][1]();jumpsUsed=v=dy=bob=0;dirty=true;tour.hidden=true;canvas.focus({preventScroll:true})}
[spots.length-3,spots.length-2,spots.length-1,spots.length-4,185,186,187,188,189,190,191,192,193,194,172,173,174,175,176,177,178,179,180,181,182,183,184,167,168,169,170,171,165,166,156,155,157,158,159,160,161,162,163,164,145,146,149,148,147,152,153,151,154,150,136,137,140,125,138,139,141,142,143,144,134,135,132,133,103,104,0,106,117,107,110,115,114,131,122,118,116,120,119,129,127,130,128,126,124,123,79,113,121,108,109,111,112,105,101,102,99,100,90,92,96,97,98,94,95,93,83,91,78,82,84,86,87,88,89,8,80,81,85,77,76,71,72,73,74,75,65,66,67,68,69,70,58,59,60,61,62,63,64,50,46,57,51,52,53,54,55,56,47,48,42,43,44,45,49,41,40,34,39,35,33,32,38,36,37,29,30,31,28,1,26,27,2,23,24,25,...Array.from({length:20},(_,j)=>j+3).filter(i=>i!==8)].forEach((i,pos)=>{let b=document.createElement('button');b.innerHTML='<b>'+String(pos+1).padStart(2,'0')+'</b>'+spots[i][0];b.onclick=()=>visit(i);tour.append(b)});

// Live atlas: use coordinates of the built storey, not a separate drawing.
const floorSheet=$('groundPlan'),atlas=$('atlas');
function drawAtlas(){
 const g=atlas.getContext('2d'),ink='#173c49',green='#266f6a',nav=[];
 const top=Math.min(BB-reach,first.rear.line-11.1,BN-BD,...toilets.filter(r=>r.f<0).map(r=>r.z-r.d)),bottom=first.outside[1].end+2;
 const m=Math.min(14.7,1030/(bottom-top)),cx=900,cy=677-(bottom+top)*m/2;
 function rec(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function txt(str,x,y,size,col=ink,align='center',weight=600){
  g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px "Microsoft YaHei",sans-serif';g.fillStyle=col;g.fillText(str,x,y)
 }
 function dot(x,y,r,col){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=col;g.fill()}
 function plot(a,b,c,d,col,border){
  rec(cx+a*m,cy+c*m,(b-a)*m,(d-c)*m,col);
  if(border){g.lineWidth=2;g.strokeStyle=border;g.strokeRect(cx+a*m,cy+c*m,(b-a)*m,(d-c)*m)}
 }
 const label=(str,x,y,size=21,color=ink)=>txt(str,cx+x*m,cy+y*m,size,color);
 function mark(a,b,c,d,fn){nav.push({a:Math.min(a,b),b:Math.max(a,b),c:Math.min(c,d),d:Math.max(c,d),fn})}
 function go(X,Z,A=0,up=false){sitting=null;flight=null;ground=!up;stop();lowView=false;x=X;z=Z;y=up?0:groundHeight(X,Z);yaw=A;pitch=-.13;jumpsUsed=v=dy=bob=0;dirty=true}
 rec(0,0,1800,1320,'#f6f8f4');
 for(let i=-30;i<31;i++){
  rec(cx+i*m*2,113,1,1105,'#e7edea');rec(0,cy+i*m*2,1800,1,'#e7edea')
 }
 rec(0,0,1800,114,ink);
 txt('01F',55,58,51,'#ffe1a6','left');txt('教学楼   /   一楼平面图',209,58,35,'#f1faf8','left');
 txt('点击河湾、庭园或房间直达',1625,59,25,'#c4e6e2','right',400);
 dot(1720,57,32,'#305461');txt('×',1720,54,40,'white');
 const path='#e4e0d4',empty='#d5e3ea',stroke='#658393',stair='#eab25d';
 for(let [a,b,c,d] of layout)plot(a,b,c,d,path);
 plot(-I,I,BS,AS,'#d9e9da');
 plot(-gapEdge,gapEdge,AS,AE,path);
 for(const [a,b,c,d] of first.pads)if(c>=sideEntry&&d>AE)plot(a,b,c,d,path);
 plot(-AB-storeDepth,AB+storeDepth,AE,apronZ,path);
 plot(-edgeX,edgeX,apronZ,bottom,'#f1e9db');
 plot(-first.moat.P,first.moat.P,AF+.65,bottom,'#f1e9db');
 g.save();g.translate(cx,cy);g.scale(m,m);plan63(g);g.restore();
 for(const s of [-1,1]){
  const u=s*(O+(s<0?7.55:8.42)),t=first.garden.z-(s<0?1.22:2.93+retreat86);
  label(s<0?'木亭':'石书',u,t,18,s<0?'#fffbe8':ink);mark(u-3,u+3,t-3,t+3,()=>visit(s<0?136:149))
 }
 for(const [title,u,t,id] of [['东北弯',first.moat.L,first.moat.N,161],['西北弯',-first.moat.L,first.moat.N,163],['东河弯',first.moat.L,first.moat.S,165],['西河弯',-first.moat.L,first.moat.S,166],['日晷',J+3,BN-BD-2,148],['西庭',-J-7,BN-BD-4,152],['楼后路',0,first.rear.line-5.3,151]]){
  if(title.endsWith('弯')){
   rec(cx+u*m-33,cy+t*m-13,66,26,'#155462');label(title,u,t,17,'#fff')
  }else label(title,u,t,17,'#fff');mark(u-3,u+3,t-2,t+2,()=>visit(id))
 }
 for(let b of first.benches)plot(b.l,b.r,b.z-.24,b.z+.24,'#a16a43');
 for(let t of [first.cz-10,first.cz,first.cz+10])plot(-I,I,t-.8,t+.8,'#f1efe2');
 plot(-1.3,1.3,BS,AS,'#f1efe2');
 for(let s of [-1,1])for(let t of [-1,1]){
  let x=cx+s*m*10.4,z=cy+(first.cz+t*6.25)*m;
  dot(x,z,2.2*m,'#b1cdb5');dot(x-4,z-3,1.65*m,'#93b99d')
 }
 for(let [r,col] of [[walk53,'#f9eed7'],[rim53,'#fffcf1'],[radius53,'#438d96'],[water53-.15,'#60a8ac']])dot(cx,cy+first.cz*m,r*m,col);
 g.save();g.translate(cx,cy+first.cz*m);g.scale(m,m);pondPlan54(g);g.restore();label('屈原池',0,first.cz,28,'#233b47');mark(-rim53,rim53,first.cz-rim53,first.cz+rim53,()=>visit(116));
 for(const r of first.rooms){
  const z=(r.lo+r.hi)/2,chem=r.kind==='chem';
  if(r.kind==='hall'){
   plot(r.a,r.b,r.lo,r.hi,'#446783',ink);
   for(const s of [-1,1])plot(s*LT.half-.33,s*LT.half+.33,BT-LT.door-1,BT-LT.door+1,'#fffdfa');
   label('第一阶梯教室',0,z,23,'white');mark(r.a,r.b,r.lo,r.hi,()=>visit(78));continue
  }
  plot(r.a,r.b,r.lo,r.hi,r.name?chem?'#296186':green:empty,r.name?ink:stroke);
  if(r.kind==='bio'){
   label('生物实验',r.c,z-1.09,22,'white');label('器材室 '+(r.index+1),r.c,z+1.09,22,'white')
  }else label(r.name||'空房 '+String(r.index+1).padStart(2,'0'),r.c,z,r.name?24:19,r.name?'white':ink);
  if(r.locked){mark(r.a,r.b,r.lo,r.hi,()=>go(r.dx,BN-1.92,PI));continue}
  plot(r.c-.76,r.c+.76,r.front-.31,r.front+.31,'#fffdfa');
  mark(r.a,r.b,r.lo,r.hi,()=>go(r.c,r.front-r.dir*1.48,r.dir>0?0:PI))
 }
 for(const r of toilets)if(r.f<0){
  plot(r.x-r.width/2,r.x+r.width/2,r.z-r.d,r.z,'#ddd9e9','#807e98');
  label('男卫生间',r.x,r.z-r.d/2,19);mark(r.x-r.width/2,r.x+r.width/2,r.z-r.d,r.z,()=>go(r.x,r.z-.76))
 }
 for(let p of first.cores){
  plot(p.a,p.b,p.z0-p.span,p.z0,stair,'#966830');
  for(let j=1;j<=5;j++)plot(p.a,p.b,p.z0-p.flightRun*j/5,p.z0-p.flightRun*j/5+.09,'#a87736');
  label('↑',(p.a+p.b)/2,p.z0-p.span+.86,24);
  mark(p.a,p.b,p.z0-p.span,p.z0,()=>go((p.a+p.cuts[1])/2,p.z0+1.3))
 }
 {const r=first.west;
  plot(r.a,r.b,r.back,r.front,'#b68e60',ink);
  plot(r.dx-.55,r.dx+.55,BT-.35,BT+.35,'white');
  label('办公室',r.c,BT-r.depth/2,19,'white');mark(r.a,r.b,r.back,BT,()=>go(r.dx,BT+1.82,0))
 }
 plot(O,J,BB-reach,BB,"#344e62");
 plot(-J,-O,BB-reach,BB,"#344e62");
 for(const e of first.exits){
  plot(e.a,e.b,e.z-e.end,e.z,path);
  for(let i=0;i<e.steps.length;i++){
   const t=e.steps[i].t;
   plot(e.a,i<3?e.mid:e.b,e.z-t-.27,e.z-t,stair);
   plot(e.a,i<3?e.mid:e.b,e.z-t-.062,e.z-t,'#996831')
  }
  plot(e.mid-.055,e.mid+.055,e.z-e.turn,e.z,ink);plot(e.mid,e.b,e.z-e.turn-.11,e.z-e.turn,ink);
  plot(e.s*LT.half-.33,e.s*LT.half+.33,BT-LT.door-1,BT-LT.door+1,'#fffdfa');
  mark(e.a,e.b,e.z-e.end,e.z,()=>visit(e.s<0?90:92))
 }
 for(const st of first.outside){
  const {s,a,b,start,end,front,root}=st;
  if(front){
   frontMap(st,plot,(poly,col)=>mapFace(g,poly,col,m,cx,cy));
   label(s>0?'↴':'↵',s*(a+b)/2,start-1.65,23);
   mark(s*(root-3.6),fanPoint(st,st.w+st.outside,st.len)[0],apronZ,end,()=>go(s*(root-1.5),start-1.82,s*PI/2,true))
  }else{
   plot(s*AT,s*start,sideEntry,b,'#fff1ce','#bb904f');plot(s*start,s*end,a,b,stair,'#966830');
   const f=frontLayout(s);
   plot(s*st.lip,s*st.outer,b,AF,'#fff1ce');
   plot(s*f.root,s*st.outer,AF,f.back,'#fff1ce');
   mapFace(g,sideFill(st),'#fff1ce',m,cx,cy);
   sideMap(st,plot);
   label('平台',s*(AT+start)/2,(a+b)/2,17);label(s<0?'← 外梯':'外梯 →',s*(start+end)/2,b+1.6,18);
   mark(s*AT,s*end,a,b,()=>go(s*(AT-.75),(a+b)/2,s*PI/2,true))
  }
 }
 for(const bin of first.bins)plot(bin.x-.315,bin.x+.315,bin.z-.397,bin.z+.397,bin.food?'#2ba56c':'#23272a');
 label('B 栋',0,top+1.9,28,green);label('A 栋  ·  楼前广场',0,apronZ+5.8,23,green);
 for(let s of [-1,1]){
  label('通',s*5.65,AE-3.7,17);label('道',s*5.65,AE-2,17);
  mark(s*3.65,s*gapEdge,AS,AE,()=>go(s*5.65,AE+1.3))
 }
 g.beginPath();for(let [u,v] of [[-flagBase,0],[flagBase,0],[flagTip,flagDepth],[-flagTip,flagDepth]])g.lineTo(cx+u*m,cy+(apronZ+v)*m);g.closePath();g.fillStyle='#fff1ce';g.fill();g.strokeStyle='#bb904f';g.stroke();
 label('旗杆坪',0,apronZ+flagDepth/2,18);mark(-flagBase,flagBase,apronZ,apronZ+flagDepth,()=>visit(53));
 rec(0,1220,1800,100,ink);
 for(const [x,c,label] of [[58,empty,'空房'],[226,'#60b2a2','器材室'],[426,'#71add3','实验室'],[630,stair,'楼梯'],[799,path,'走廊'],[966,'#ddd9e9','卫生间'],[1153,'#2199b8','河道']]){
  rec(x,1256,30,28,c);txt(label,x+44,1271,24,'#fff','left')
 }
 txt('虚线为桥下水道 · 非实测',1740,1271,23,'#c4e6e2','right',400);
 atlas.onclick=e=>{
  const bounds=atlas.getBoundingClientRect(),u=(e.clientX-bounds.left)*1800/bounds.width,v=(e.clientY-bounds.top)*1320/bounds.height;
  if(u>1630&&v<115){floorSheet.close();return}
  const x=(u-cx)/m,z=(v-cy)/m;
  for(const q of nav)if(x>=q.a&&x<=q.b&&z>=q.c&&z<=q.d){floorSheet.close();q.fn();return}
 }
}
$('groundBtn').onclick=()=>{stop();tour.hidden=true;$('editor').hidden=true;drawAtlas();floorSheet.showModal()};
floorSheet.onclick=e=>{if(e.target===floorSheet)floorSheet.close()};
visit(116);
photo48.prepareBase();
dirty=true;
render();
try{window.__zlMark&&window.__zlMark('first-render')}catch{}
try{window.__zlBoot&&window.__zlBoot.ready()}catch{}
try{window.__zlMark&&window.__zlMark('enter')}catch{}
requestAnimationFrame(animate);
startBuildDetails();
