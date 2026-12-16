import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
const $=id=>document.getElementById(id);
const views=[
 ['本部全景',[-135,318,414],[-24,2,37],45,'本部全景　·　查看「前后四廊」「乘云楼」「办公楼」核对接缝。','Campus'],
 ['主楼内院',[-1,65,98],[0,6,25],55,'屈原像两侧为南北向玻璃廊桥。东西两端经转角厅接回南楼。','Block','Block'],
 ['双桥俯视',[0,86,25.01],[0,0,25],57,'北向俯视。两条窄桥从北座延伸到转角厅，南侧短廊接主楼。','Bridges','Block'],
 ['西玻璃廊桥',[-8,10,19.8],[-24.45,10.4,18.3],70,'从内院向西看。窗格、白砖柱、蓝色窗裙参照庭院实拍推定。','West'],
 ['东玻璃廊桥',[6,10,21],[22.05,10,18.4],70,'从内院向东看。桥端向东转入转角厅，再向南走到主楼。','Bridges'],
 ['桥内向北',[-24.45,8.48,28.6],[-24.45,8.49,12],72,'三层，沿西侧玻璃廊桥看向北楼。可从「走一圈」切换楼层。','West'],
 ['楼道平面',[0,81,26.02],[0,6.92,26],57,'沿橙色线可经过两条玻璃廊桥和两座转角厅。这里是三层开顶导览模型。','Route','Route'],
 ['三层剖看',[-57,58,96],[0,7.6,28],51,'南楼两端的楼梯井与走廊相接，内院一侧为北楼横廊。','Circuit','Circuit'],
 ['主楼正面',[-1.6,4.3,106],[0,11.7,54],49,'文化长廊在首层，左右两端有通向二层平台的室外大台阶。','Main'],
 ['南楼楼道',[22.72,12.04,53.9],[-8,12.04,53.9],71,'四层示意教室外廊，向西可经过楼梯口、教室门和挂伞杆。','Corridor'],
 ['北楼横廊',[21.8,8.48,5.08],[-14,8.48,5.08],71,'三层北楼横廊，西端左转是西侧玻璃廊桥。','Bridges'],
 ['楼梯间',[19.39,8.49,52.18],[19.39,9.11,46.31],74,'南楼东侧折梯。楼梯位置根据照片和开间作推定。','Stairs'],
 ['屈原像',[0,1.82,33.75],[0,4.04,22],49,'从石栏开口看屈原像和身后的北座。点「图层」可隐藏送考牌和红旗。','Pond','Block'],
 ['石刻与衣褶',[1.84,4.33,29.87],[0,4.3,22],57,'正面取自实拍轮廓，题刻按笔画描摹。前后厚度及背面为推定。','Poet','Block'],
 ['内院全貌',[-14,19.1,42.7],[0,2.72,21],73,'水池、南向栈桥、叠石和树池。两侧廊桥的首层留有通往庭院的开口。','Court','Block'],
 ['北楼正面',[-.75,12.2,51.7],[-.75,12.2,6.8],49,'北楼屋顶保留圆顶和女儿墙。十组窗、蓝色窗裙和外机按照片拟合。','North','North'],
 ['池边看双桥',[.1,1.92,41.38],[0,7,17.65],72,'按内院正面实拍取景。照片只覆盖侧翼局部，两桥首层门位暂按模型推定。','Yard','Block'],
 ['文化长廊',[-8.51,1.51,63.38],[-8.83,2.24,54.14],54,'展墙、题匾与挂联按照片拟合，位置暂放在首层西侧。','Gallery'],
 ['教室开顶',[-2,13,16],[0,1,.2],53,'教学样间，窗帘、讲台、桌椅及楼梯均可单独查看。','StudyOpen','StudyOpen'],
 ['餐英厅',[-12.7,2.51,-58],[8.9,4.9,-58],53,'入口朝西，朱柱、蓝色腰线、金色题字和洗手台。','Dining'],
 ['就餐区',[24,28,27],[1,1,0],54,'开顶模型。餐桌、取餐窗口数量按照片节奏延展。','DiningOpen','DiningOpen'],
 ['商店开顶',[10,14,16],[0,1.1,0],52,'商店独立样间。货架、冷柜和收银台按照片试排，实际位置待核实。','ShopOpen','ShopOpen'],
 ['南门',[.4,2.6,161],[0,9.83,118],51,'南门上方的蓝色球体、芷兰校徽与金色校名。选择「南门校徽」可近看浮雕。','Gate'],
 ['乘云楼',[56,8.4,91],[91,11,88.5],63,'东南院落，楼名与星炬朝西。','Chengyun'],
 ['运动区',[-16,127,83],[-114,2,-40],57,'田径场、看台、篮球场和排球场。','Track'],
 ['柳叶大道天桥',[89,16,182],[54,6,155.6],53,'校门外的人行天桥。此处与主楼玻璃廊桥分开建模。','Bridge'],
 ['北向总图',[-22,520,25.05],[-22,0,25],42,'上北下南。点击两侧箭头浏览，或点「走一圈」进入主楼。','Plan'],
 ['办公楼',[-28,5.6,99],[-46,10.61,70],51,'办公楼正面。金色楼名下为内退门廊，右侧墙面有两列办学题字。','Office'],
 ['图书馆',[28,5.6,99],[46,10.61,70],51,'图书馆门廊、立面竖窗和题字。侧翼及背面为影像估计。','Library'],
 ['体育馆',[-130,7.24,9],[-131,12,63],52,'从跑道看北立面。五环、成组玻璃和屋架参考运动场照片。','Gym'],
 ['乘云楼院口',[79,3.6,87.7],[102,8.1,99.8],69,'向东南看南翼侧墙、柱列与敞廊。柱高、花盆和水池位置待校准。','Chengyun'],
 ['兰亭',[77.6,2.2,11],[83,3.27,.88],52,'按照片细化瓦垄、翘角、匾额和三面靠椅。位置推定。','Pavilion'],
 ['躬行桥',[107,1.68,21.68],[107,1.49,14],53,'花岗岩拱面、石柱及描金桥名。花饰位置和造型按照片估配。','Water'],
 ['东区阳台楼',[61,7.1,11.8],[93,10.8,-14],51,'分段阳台与山墙金字参照照片，楼栋归属待核。','Dorm'],
 ['南门题字',[2.55,12.34,138.5],[2.55,12.34,121.9],48,'八个金字按近照逐字描摹，背架及安装尺寸按照片估计。','Title','Gate'],
 ['主楼外梯',[-25.8,2.65,72.7],[-29.85,3.92,56],47,'从广场西侧看折返平台、栏杆和梯下斜撑。','Main'],
 ['南门校徽',[-8.89,11.865,126.19],[-8.89,11.865,122.8],46,'上弧英文、下弧中文。中心图案依原图描摹，环形小字为近似字体。','Emblem','Gate'],
 ['北楼与配楼',[-3,77,37],[-1,11,-3],53,'圆顶楼两端向后伸出，东西配楼靠侧面接入。后方独立楼已移除。','Annex','Annex'],
 ['西侧接廊',[-22.44,8.5,-1.06],[-34.5,8.5,-1.06],77,'从北楼三层向西看，穿过短廊进入西配楼。','Annex','Annex'],
 ['东侧接廊',[20.88,8.5,-1.06],[34.3,8.5,-1.06],77,'从北楼三层向东看，穿过短廊进入东配楼。','Annex','Annex'],
 ['文化長廊匾额',[-9.03,3.89,59.68],[-9.03,3.89,57.85],50,'主楼首层匾额，朱红题字根据实拍轮廓重建。','Tablet','Tablet'],
 ['Z 形门楣',[-9.5,8.25,142.5],[-9.45,11.6,122.5],34,'沿高檐下沿看内收圆角，再向左下方看斜段和低檐。弧度及斜率按照片估配。','Fold'],
 ['门下仰视',[2.7,1.64,131.5],[2.8,7.35,117.4],57,'雨棚下的三联天幕、分格板、筒灯及右侧展墙。云纹从仰拍照分色提取。','Soffit'],
 ['西翼挑窗',[-10.1,3.67,138.6],[-19.7,5.45,120.7],46,'两层玻璃窗外沿错开，二层带圆角窗套及平台栏杆。','GateIso'],
 ['实拍机位',...__gatecam__,'南门正面照拟合视角。按 H 隐藏界面。','Gate'],
 ['前侧西直廊',[-12,38,42],[-27.35,17.6,41.1],49,'从内院向西看，左接南楼，右接西转角楼。灰顶为推定轮廓。','Bridges'],
 ['前侧东直廊',[12,38,42],[27.35,17.6,41.1],49,'从内院向东看，直廊从转角楼南墙接入南楼。','Bridges'],
 ['北侧全景',[6,55,-62],[-1,11,-4],54,'从北面看两端凸出的矩形屋面和侧接短廊。此处左东右西。','Annex'],
 ['前后四廊',[0,420,22.01],[0,17,22],11.6,'上北下南。北楼两端侧接配楼，前侧短廊沿南北方向直连。','Plan'],
 ['前侧廊内',[-27.35,8.5,38.09],[-27.35,8.5,44.39],76,'三层由西转角厅经直廊进入南楼。','Circuit','Block'],
 ['航拍角度',...__roofcam__,'从南向北看主体楼群。用七处标记拟合视角，另以两侧前檐核对，屋顶小间和被遮挡的门窗为推定。','Block'],
 ['广场两侧',[0,164,119],[0,8,62],39,'左侧办公楼、右侧图书馆，各自沿完整外轮廓建模。','Plan'],
 ['办公楼屋面',[-40,48,107],[-56,11,67],38,'西侧办公楼。沿绿色屋面看向折角的玻璃窗带和入口。','Office'],
 ['图书馆屋面',[40,48,107],[56,11,67],38,'东侧图书馆。外墙沿入口处转折，屋面连续。','Library'],
 ['长廊正面',[-.25,1.62,8.71],[-.55,2.17,-.8],49,'金匾、落款、回纹及三幅柱联都从原照取形。','Gallery','Gallery'],
 ['长廊展墙',[-9.28,1.57,56.44],[-9.28,1.59,53.63],68,'一横三竖，保留可见墨迹。小字受原图分辨率限制。','Gallery'],
 ['长廊通道',[-5.54,1.59,55.26],[-5.54,1.6,45.2],75,'看向内院。梁架、方灯与右侧通道按照片估配。','Gallery'],
 ['体育馆包角',[-88.9,13,43.7],[-106,17,62.18],47,'从东北侧看连续圆角幕墙、斜边和挑檐下的三角桁架。','Gym'],
 ['看台座席',[-148.8,9.8,-25],[-166,5.6,-36],43,'蓝黄浅绿两翼座席、中央主席台及分段钢架棚参考开学典礼和军训照片；跨度、座数为估配。','Stand'],
 ['乘云楼北翼',[92.6,5.2,99.5],[105,10,75],56,'从院内看成对窗列、侧窗与空调支架。','Chengyun'],
 ['餐英厅门廊',[-5,2.21,-58],[7.31,5.44,-58],58,'看向金字、挑台腰线和门廊下的灯具、洗手台与门扇。','Dining'],
 ['阳台楼屋面',[86,42,8],[96,19,-14.9],49,'按正射影像分组布置屋面设备，保留中部空隙。','Dorm'],
 ['北院两楼',[73,45,-56],[103,9,-98],53,'北院的敞廊、屋面设备、外窗及山墙。','NorthCourt'],
 ['北侧配楼',[12,25,-67],[29,6,-92],49,'从西南侧查看配楼的窗沿和屋面。体量及细部均有估配。','Auxiliary'],
 ['东区楼距',[101,210,-35.95],[101,0,-36],48,'上北下南。按正射屋面重新估配三栋阳台楼、北院和东侧小楼。','Plan'],
 ['体育馆南面',[-180,20,147],[-126,13,108],46,'四面玻璃分格，南侧和西侧的尺寸与颜色为估配。','Gym'],
 ['餐厅侧门',[-32,4.8,9],[-12.9,3.4,-1.72],59,'南侧四组双扇门。两侧与后门数量、间距按开间估配。','Dining','Dining'],
 ['四角楼内梯',[0,108,23.51],[0,0,23.5],48,'上北下南。前左、前右、后左、后右各一处内部上行梯；本图剖去墙顶，保留一至二层楼梯与楼板。位置、尺寸及首跑朝向为估配。','FourStairs','FourStairs'],
 ['后部楼内梯',[-21.55,1.78,-4.3],[-21.55,2.1,-9.0],77,'西北角双跑内梯近看，可旋转查看另一处。四角分布依据现场说明，后两梯通向六层，前两梯通向七层；具体方向待更多图证。','RearStairs','RearStairs']
];
const layerNames={entry:'南门、校徽及题字',angles:'办公楼与图书馆',east:'乘云楼',festival:'内院送考牌和红旗',school:'主楼及内院',bridge:'玻璃廊桥和回廊',type:'主楼学期条幅',field:'体育馆与运动区',trees:'树木与灌木',other:'其他建筑与设施',land:'道路与铺地'};
let renderer,scene,cam,light,loaded=false,lite=false,current=0,focus='',seq=0,pending=false;
const disabled=new Set,cache=new Map,urls=new Map;
const status=$('note'),objects=[];
const sr=document.body.dataset;
sr.camera='god';sr.lock='0';
const E=(id,fn)=>$(id).onclick=fn;
const coords=v=>new T.Vector3(...v);
const info=()=>views[current];
const asset=()=>info()[6]||'Campus';
const showImage=()=>lite||!loaded;

/* ================= 可行走栅格（tools/bake-walk.mjs 预烘） ================= */
let grid=null;
function walkGrid(){
 if(grid||!walk)return grid;
 const raw=b64=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return gunzipSync(u)};
 const h=raw(walk.h),o=raw(walk.off),w=raw(walk.w),wo=raw(walk.woff);
 grid={res:walk.res,x0:walk.x0,z0:walk.z0,nx:walk.nx,nz:walk.nz,
  h:Int16Array.from(new Int16Array(h.buffer,h.byteOffset,h.byteLength>>1)),
  off:Uint32Array.from(new Uint32Array(o.buffer,o.byteOffset,o.byteLength>>2)),
  w:Int16Array.from(new Int16Array(w.buffer,w.byteOffset,w.byteLength>>1)),
  woff:Uint32Array.from(new Uint32Array(wo.buffer,wo.byteOffset,wo.byteLength>>2))};
 return grid
}
function cellAt(x,z){const g=walkGrid();if(!g)return -1;
 const ix=Math.floor((x-g.x0)/g.res),iz=Math.floor((z-g.z0)/g.res);
 return(ix<0||iz<0||ix>=g.nx||iz>=g.nz)?-1:iz*g.nx+ix}
// 该点"身体区间"内有没有墙体（脚底 feet，身高 1.3m 的碰撞带）
function wallAt(x,z,feet){
 const g=walkGrid(),k=cellAt(x,z);
 if(k<0)return true;
 const lo=feet+.32,hi=feet+1.55;
 for(let i=g.woff[k];i<g.woff[k+1];i++){
  const a=g.w[i*2]/100,b=g.w[i*2+1]/100;
  if(a<hi&&b>lo)return true
 }
 return false
}
// 脚底附近最近的一层地面：半径内取"不高于 feet+step"的最高层
function groundAt(x,z,feet,step){
 const g=walkGrid();if(!g)return null;const r=.34;let best=null;
 for(const[dx,dz]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
  const k=cellAt(x+dx,z+dz);if(k<0)continue;
  for(let i=g.off[k];i<g.off[k+1];i++){const y=g.h[i]/100;
   if(y<=feet+step&&(best===null||y>best))best=y}
 }
 return best
}
// 从某个高度往下找第一层地面（出生点/切视角用）
function floorNear(x,z,fromY){
 const g=walkGrid();if(!g)return null;let best=null;
 for(let ox=-1.5;ox<=1.5;ox+=.5)for(let oz=-1.5;oz<=1.5;oz+=.5){
  const k=cellAt(x+ox,z+oz);if(k<0)continue;
  for(let i=g.off[k];i<g.off[k+1];i++){const y=g.h[i]/100;
   if(y<=fromY&&(best===null||y>best))best=y}
  if(best!==null&&Math.hypot(ox,oz)<.6)return best;
 }
 return best
}
// 在 (x,z) 附近找一个"有地面且不是墙"的落脚点（取最低一层＝地面，不是屋顶）
function spawnAt(x,z){
 const g=walkGrid();
 if(g){
  for(const R of[2.6,1.2])for(let r=0;r<70;r+=1.2)for(let a=0;a<24;a++){
   const px=x+Math.cos((a/24)*6.2832)*r,pz=z+Math.sin((a/24)*6.2832)*r;
   if(cellAt(px,pz)<0)continue;
   const y=groundLow(px,pz);
   if(y===null)continue;
   if(wallAt(px,pz,y))continue;
   if(!clearAt(px,pz,y,R))continue;        // 周围留空地，避免贴墙、卡栏杆或站在屋檐下
   player.x=px;player.z=pz;player.y=y+0.002;vy=0;grounded=true;return
  }
 }
 player.x=x;player.z=z;player.y=groundLow(x,z)??.13;vy=0;grounded=true
}
// 楼层瞬移：把玩家直接放到该层走廊环线上（主楼没有可走楼梯，用楼层选择代替爬楼）
function goFloor(n){
 const g=walkGrid();
 if(n===7){ // 南楼楼梯口：站到一层梯段脚下，朝上坡方向
  player.x=-21.1;player.z=44.9;player.y=.134;vy=0;grounded=true;
  yaw=Math.PI;pitch=0;sr.floor='7';sr.floorDbg='南楼楼梯口';
  return
 }
 const inGarden=n===0;
 const idx=inGarden?0:Math.max(0,Math.min(routes.loop_points.length-1,n-1));
 const pts=inGarden?routes.garden_points:(routes.loop_points[idx]||[]);
 if(!pts||!pts.length)return;
 const base=inGarden?routes.height[0]:(routes.height[idx]??.13);
 const ANCH=[[-24.4,30],[-24.4,20],[24.4,30],[24.4,20],[0,47],[0,24],[-12,44],[12,44]];
 const DIRS=[[0,-1],[0,1],[-1,0],[1,0]];
 let best=null,bestScore=-1;
 if(g&&!inGarden){
  for(const[ax,az]of ANCH)for(const[dx,dz]of DIRS){
   const k=cellAt(ax,az);if(k<0)continue;
   for(let i=g.off[k];i<g.off[k+1];i++){const y=g.h[i]/100;
    if(Math.abs(y-base)>.6)continue;
    if(solidAt(ax,az,y))continue;
    let run=0;for(let t=.5;t<=16;t+=.5){if(solidAt(ax+dx*t,az+dz*t,y))break;run=t}
    if(run>bestScore){bestScore=run;best=[ax,az,y,dx,dz]}
   }
  }
  if(best&&bestScore>=8){
   player.x=best[0];player.z=best[1];player.y=best[2]+.002;vy=0;grounded=true;
   yaw=Math.atan2(-best[3],-best[4]);pitch=0;sr.floor=String(n);
   sr.floorDbg='anchor '+best[0]+','+best[1]+' y='+best[2]+' run='+bestScore;
   return
  }
 }
 let bx=pts[0][0],bz=pts[0][1],bd=1e9;
 for(const[x,z]of pts){const d=(x-player.x)**2+(z-player.z)**2;if(d<bd){bd=d;bx=x;bz=z}}
 player.x=bx;player.z=bz;player.y=(groundLow(bx,bz)??base)+.002;vy=0;grounded=true;
 yaw=Math.atan2(-(pts[1]?pts[1][0]-bx:0),-(pts[1]?pts[1][1]-bz:-1));pitch=0;
 sr.floor=String(n);
 sr.floorDbg='fallback n='+n+' score='+bestScore;
}
function clearAt(x,z,y,r=1.1){
 const k=r/Math.SQRT2;
 for(const[dx,dz]of[[r,0],[-r,0],[0,r],[0,-r],[k,k],[k,-k],[-k,k],[-k,-k]])if(solidAt(x+dx,z+dz,y))return false;
 return true
}
// 附近"最低的一层地面"（跨房间时取地面层，避免站到屋顶）
function groundLow(x,z){
 const g=walkGrid();if(!g)return null;let best=null;
 for(let ox=-.6;ox<=.6;ox+=.6)for(let oz=-.6;oz<=.6;oz+=.6){
  const k=cellAt(x+ox,z+oz);if(k<0)continue;
  for(let i=g.off[k];i<g.off[k+1];i++){const y=g.h[i]/100;
   if(y>-.5&&y<80&&(best===null||y<best))best=y}
 }
 return best
}

/* ================= 视角控制器：第一视角 / 上帝视角 ================= */
const held=new Set();
const EYE=1.62,STEP=.46,RADIUS=.36,GRAV=19;
let mode='god',yaw=0,pitch=-.25,camPos=new T.Vector3(0,150,220);
let player={x:0,y:.13,z:0},vy=0,grounded=false,godSpeed=58,dragLook=null;
const dirOf=()=>new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
function look(dx,dy,k=.0023){yaw-=dx*k;pitch=T.MathUtils.clamp(pitch-dy*k,-1.45,1.45)}
function applyCam(){
 if(!cam)return;
 if(mode==='walk')cam.position.set(player.x,player.y+EYE,player.z);else cam.position.copy(camPos);
 cam.rotation.set(pitch,yaw,0,'YXZ')
}
function setMode(m){
 mode=m;
 const walking=m==='walk';
 document.body.classList.toggle('walk',walking);
 if(walking){
  walkGrid();
  if(cam){const t=coords(info()[2]);spawnAt(t.x,t.z);pitch=0;
   cam.near=.045;cam.fov=innerWidth<760?88:72;cam.updateProjectionMatrix()}
 }else{
  if(cam){camPos.copy(cam.position);cam.near=.1;cam.fov=info()[3];
   pitch=T.MathUtils.clamp(pitch,-1.15,-.32);cam.updateProjectionMatrix()}
 }
 $('vmode').textContent=walking?'切上帝视角':'回第一视角';
 $('help').textContent=walking?'WASD 移动　·　Shift 快走　·　空格跳　·　点击画面锁定鼠标　·　V 切上帝视角'
  :'WASD 平移　·　Q/E 升降　·　拖动环视　·　滚轮推进　·　V 切第一视角';
 sr.camera=mode;applyCam();render()
}
function solidAt(x,z,feet){
 return [[0,0],[RADIUS,0],[-RADIUS,0],[0,RADIUS],[0,-RADIUS],
  [RADIUS*.7,RADIUS*.7],[-RADIUS*.7,RADIUS*.7],[RADIUS*.7,-RADIUS*.7],[-RADIUS*.7,-RADIUS*.7]]
  .some(([a,b])=>wallAt(x+a,z+b,feet))
}
function tryMove(dx,dz){
 for(const[ax,az]of[[dx,0],[0,dz]]){          // 轴分离，撞墙时沿墙滑
  if(!ax&&!az)continue;
  const nx=player.x+ax,nz=player.z+az;
  /* 正常走：目标格没有墙、脚下有 ≤STEP 的地面 */
  let ok=false,g=null;
  if(!solidAt(nx,nz,player.y)){const t=groundAt(nx,nz,player.y+STEP,STEP);if(t!==null&&t<=player.y+STEP){ok=true;g=t}}
  /* 抬腿：楼梯的踏步常常比 STEP 半步高一点，抬 0.55m 再试一次（不会跨楼层，楼层高 3.3m） */
  if(!ok){
   const up=player.y+.55;
   if(!solidAt(nx,nz,up)){const t=groundAt(nx,nz,up+STEP,STEP);if(t!==null&&t<=up+STEP&&t>player.y-.02){ok=true;g=t}}
  }
  if(!ok)continue;
  player.x=nx;player.z=nz;
  if(g>player.y+.001){player.y=g;vy=0;grounded=true}
 }
}
function stepWalk(dt){
 const run=held.has('ShiftLeft')||held.has('ShiftRight');
 const sp=run?15:7.2;
 let f=0,s=0;
 if(held.has('KeyW'))f+=1;if(held.has('KeyS'))f-=1;
 if(held.has('KeyD'))s+=1;if(held.has('KeyA'))s-=1;
 if(f||s){
  const l=Math.hypot(f,s);f/=l;s/=l;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  tryMove((f*fx+s*rx)*sp*dt,(f*fz+s*rz)*sp*dt)
 }
 if(held.has('Space')&&grounded){vy=5.6;grounded=false}
 vy-=GRAV*dt;player.y+=vy*dt;
 const floor=groundAt(player.x,player.z,player.y+STEP,STEP);
 if(floor!==null&&player.y<=floor+.001){player.y=floor;vy=0;grounded=true}
 if(player.y<-20){spawnAt(player.x||0,player.z||25)}
}
function stepGod(dt){
 const sp=godSpeed*dt;
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 let f=0,s=0,u=0;
 if(held.has('KeyW'))f+=1;if(held.has('KeyS'))f-=1;
 if(held.has('KeyD'))s+=1;if(held.has('KeyA'))s-=1;
 if(held.has('KeyE'))u+=1;if(held.has('KeyQ'))u-=1;
 if(f||s){const l=Math.hypot(f,s);f/=l;s/=l}
 camPos.x+=(f*fx+s*rx)*sp;camPos.z+=(f*fz+s*rz)*sp;camPos.y+=u*sp;
 if(camPos.y<1.5)camPos.y=1.5
}
let rafLoop=0,lastT=0;
function frame(now){
 rafLoop=requestAnimationFrame(frame);
 const dt=lastT?Math.min(.05,(now-lastT)/1000):0;lastT=now;
 if(!renderer||lite||!loaded)return;
 if(!touring){if(dt>0)(mode==='walk'?stepWalk:stepGod)(dt);applyCam()}
 try{
  renderer.render(scene,cam);sr.view=current;sr.calls=renderer.info.render.calls;sr.frame=(+sr.frame||0)+1;
  if(sr.frame%6===0)sr.pos=[player.x,player.y,player.z,cam.position.x,cam.position.y,cam.position.z].map(v=>v.toFixed(2)).join(',');
  $('north').firstElementChild.style.transform='rotate('+yaw+'rad)'
 }catch(e){fallback(e)}
}

function attach(name){
 if(urls.has(name))return urls.get(name);
 const bin=atob(assets[name]),arr=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
 const blob=new Blob([gunzipSync(arr)],{type:'model/gltf-binary'});
 const obj={blob,url:URL.createObjectURL(blob)};urls.set(name,obj);return obj
}
function layer(m){
 let path='';for(let p=m;p;p=p.parent)path=(p.userData?.name||p.name)+'/'+path;
 return /南门/.test(path)?'entry':/办公楼|图书馆/.test(path)?'angles':/乘云楼/.test(path)?'east':/送考布置/.test(path)?'festival':/实拍学期条幅/.test(path)?'type':/玻璃廊桥|回廊/.test(path)?'bridge':/本部|主楼|转角楼|北座|西配楼|东配楼/.test(path)?'school':/行道树|花池/.test(path)?'trees':/看台|田径场|体育馆|球区|乒乓/.test(path)?'field':/场地|市政/.test(path)?'land':'other'
}
// Retain Sculta mesh data. 每个图层烘成一块（顶点色代替材质色），把上千次 draw call 压到十几次；
// 透明材质仍走 InstancedMesh，避免烘焙丢 opacity。
async function read(name){
 if(!cache.has(name))cache.set(name,(async()=>{
  const open=async n=>(await new GLTFLoader().parseAsync(await attach(n).blob.arrayBuffer(),'')).scene;
  const g=await open(name);
  if(name==='Campus'&&assets.Trees)g.add(await open('Trees'));
  if(name==='Campus'&&assets.Teaching)g.add(await open('Teaching'));  // 教学楼内部结构（新建）   // 卡片树是独立资产，并进本部根节点，图层仍按节点名判定
  g.updateMatrixWorld(true);
  const buckets=new Map,seen=new Map,texb=new Map;
  g.traverse(m=>{
   if(!m.isMesh)return;
   const l=layer(m);seen.set(l,(seen.get(l)||0)+1);
   if(Array.isArray(m.material))return;
   if(m.material.map){                                            // 带贴图的（树皮/叶片）保留 uv，不能烘焙进顶点色
    const k=l+'|t'+m.material.uuid;if(!texb.has(k))texb.set(k,{l,list:[]});texb.get(k).list.push(m);return
   }
   if(m.material.transparent)return;   // 透明件/多材质留旧路径
   const k=l+(m.material.emissive&&m.material.emissive.getHex()?'|e':'');
   if(!buckets.has(k))buckets.set(k,{l,geos:[],emissive:!!(m.material.emissive&&m.material.emissive.getHex())});
   buckets.get(k).geos.push(m)
  });
  const root=new T.Group,color=new T.Color;
  for(const {l,geos,emissive} of buckets.values()){
   const indexed=geos.every(m=>m.geometry.index),parts=[];
   for(const m of geos){
    const geo=indexed?m.geometry.clone():m.geometry.toNonIndexed();
    geo.applyMatrix4(m.matrixWorld);
    for(const a of Object.keys(geo.attributes))if(a!=='position'&&a!=='normal')geo.deleteAttribute(a);
    color.set(m.material.color||0xffffff);
    const n=geo.attributes.position.count,arr=new Float32Array(n*3);
    for(let i=0;i<n;i++){arr[i*3]=color.r;arr[i*3+1]=color.g;arr[i*3+2]=color.b}
    geo.setAttribute('color',new T.BufferAttribute(arr,3));parts.push(geo)
   }
   const merged=parts.length>1?mergeGeometries(parts,false):parts[0];
   if(!merged){parts.forEach(p=>p.dispose());continue}
   parts.forEach(p=>{if(p!==merged)p.dispose()});
   merged.computeBoundingSphere();
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:0});
   if(emissive){mat.emissive=new T.Color(1,.92,.7);mat.emissiveIntensity=.5}
   const mesh=new T.Mesh(merged,mat);mesh.userData.l=l;root.add(mesh)
  }
  for(const {l,list} of texb.values()){
   const mat=list[0].material.clone();
   mat.side=T.DoubleSide;mat.roughness=.86;mat.metalness=0;
   const b=new T.InstancedMesh(list[0].geometry,mat,list.length);
   b.frustumCulled=false;                       // 单棵包围球盖不住全场，关掉视锥剔除
   list.forEach((o,i)=>b.setMatrixAt(i,o.matrixWorld));
   b.userData.l=l;root.add(b)
  }
  const groups=new Map;
  g.traverse(m=>{if(!m.isMesh||!m.material.transparent)return;const key=layer(m)+m.geometry.uuid+m.material.uuid;
   if(!groups.has(key))groups.set(key,{l:layer(m),list:[]});groups.get(key).list.push(m)});
  for(const {l,list} of groups.values()){
   const m=list[0],b=new T.InstancedMesh(m.geometry,m.material,list.length);
   list.forEach((o,i)=>b.setMatrixAt(i,o.matrixWorld));b.userData.l=l;root.add(b)
  }
  if(name==='Campus'||name==='Block')sr.festival=String(seen.get('festival')||0);
  scene.add(root);root.visible=false;sr['loaded'+name]=String(root.children.length);
  objects.push([name,root]);return root
 })());
 return cache.get(name)
}
function vis(){
 for(const [name,obj]of objects){obj.visible=name===asset();if(obj.visible)obj.children.forEach(o=>{o.visible=!['Campus','Block'].includes(name)||!disabled.has(o.userData.l)})}
 $('layers').disabled=lite||!['Campus','Block'].includes(asset());
 for(const k of Object.keys(layerNames))$('l'+k).parentElement.hidden=asset()==='Block'&&!['festival','school','type','bridge'].includes(k);
 sr.showFestival=String(objects.some(([n,root])=>root.visible&&root.children.some(o=>o.visible&&o.userData.l==='festival')));$('layers').style.opacity=$('layers').disabled?'.4':'1';
 render()
}
function render(){if(!loaded||lite||pending)return;pending=true;requestAnimationFrame(()=>{
 pending=false;if(lite)return;
 try{renderer.render(scene,cam);sr.view=current;sr.calls=renderer.info.render.calls;sr.frame=(+sr.frame||0)+1;
 $('north').firstElementChild.style.transform='rotate('+yaw+'rad)'}catch(e){fallback(e)}
})}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();render()}
function panel(which=''){
 let flag=false;
 for(const k of ['info','layers']){let b=k===which&&$(k+'Sheet').hidden;flag||=b;$(k+'Sheet').hidden=!b;$(k).setAttribute('aria-expanded',b)}
 document.body.classList.toggle('panel',flag)
}
let scale=1,dx=0,dy=0,drag;
function photo(){scale=Math.min(7,Math.max(.6,scale));$('photo').style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'}
function zoom(f){
 if(lite){scale/=f;photo();return}
 if(!loaded)return;
 if(mode==='walk'){cam.fov=T.MathUtils.clamp(cam.fov*f,34,100);cam.updateProjectionMatrix();render();return}
 camPos.addScaledVector(dirOf(),(1-f)*45);render()
}
function setupCamera(){
 const v=info(),inside=[5,9,10,11,38,39,49,55,56].includes(current);
 const pos=coords(v[1]),tgt=coords(v[2]),d=tgt.clone().sub(pos),len=d.length();
 cam.fov=v[3];cam.near=inside?.028:.1;cam.far=2600;
 if(cam.aspect<1.34&&!inside){
  if([0,1,2,6,7,14,15,16,17,20,22,34,36,37,40,45,46,47,48,50,54,57,58,59,60,61,62,63,64,65,66].includes(current))
   pos.copy(tgt).addScaledVector(d.clone().normalize(),len*1.34/cam.aspect);
  else cam.fov=Math.min(106,2*Math.atan(Math.tan(cam.fov*Math.PI/360)*1.34/cam.aspect)*180/Math.PI)
 }
 yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(T.MathUtils.clamp(d.y/len,-1,1));
 camPos.copy(pos);
 if(mode==='walk'){const t=coords(v[2]);spawnAt(t.x,t.z);pitch=0}else{player.x=pos.x;player.z=pos.z}
 cam.updateProjectionMatrix();applyCam()
}
function fallback(e){
 console.warn('图集模式',e?.message||'');lite=true;loaded=false;sr.fallback='true';jump(current);
 status.textContent='当前使用离线图集，可浏览、缩放和下载。用 Chrome 或 Edge 打开可重试三维。'
}
async function jump(i){
 stopTour();panel();current=(i+views.length)%views.length;
 const token=++seq,v=info(),name=asset();
 scale=1;dx=dy=0;photo();$('photo').src='data:image/png;base64,'+pics[v[5]];
 $('photo').alt=v[0]+' · '+v[5];$('photos').hidden=!showImage();$('scene').hidden=lite;
 $('mode').textContent=lite?'三维漫游':'轻量图集';$('garden').textContent=lite?'屈原像':'逛内院';$('go').textContent=lite?'楼道图':'▶ 走一圈';
 $('num').textContent=String(current+1).padStart(2,'0')+' / '+views.length;$('where').textContent=v[0];status.textContent=v[4];
 $('help').textContent=lite?'拖动平移　·　滚轮缩放　·　左右键切换'
  :mode==='walk'?'WASD 移动　·　Shift 快走　·　空格跳　·　点击画面锁定鼠标　·　V 切上帝视角'
  :'WASD 平移　·　Q/E 升降　·　拖动环视　·　滚轮推进　·　V 切第一视角';
 $('vmode').textContent=mode==='walk'?'切上帝视角':'回第一视角';
 document.querySelectorAll('#strip button').forEach((o,j)=>{o.classList.toggle('active',j===current);o.setAttribute('aria-pressed',j===current)});
 $('v'+current).scrollIntoView({block:'nearest',inline:'center'});sr.mode=lite?'images':'3d';sr.selected=current;
 $('download').download=name+'.glb';$('download').href=attach(name).url;
 if(lite){sr.view=current;vis();return}
 try{
  if(!renderer)init();
  if(!loaded)status.textContent='正在载入离线三维模型，可先看图集。';
  await read(name);if(token!==seq)return;
  loaded=true;$('photos').hidden=true;status.textContent=v[4];setupCamera();vis()
 }catch(e){if(token===seq)fallback(e)}
}
let glance=null;
let inGarden=false;let touring=false,playing=false,t=0,prevTime=0,raf=0,route,total;
function stopTour(){
 glance=null;touring=playing=false;cancelAnimationFrame(raf);$('tour').hidden=true;document.body.classList.remove('tour');sr.tour='off';
 if(!cam)return;
 // 退出步行：把当前机位交还给视角控制器
 const d=cam.getWorldDirection(new T.Vector3());
 yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(T.MathUtils.clamp(d.y,-1,1));
 camPos.copy(cam.position)
}
function routeForFloor(){
 const floor=+$('floor').value;total=0;route=[];
 inGarden=floor===6;
 const pts=(inGarden?routes.garden_points:routes.loop_points[floor]).map(([x,z])=>new T.Vector3(x,routes.height[inGarden?0:floor]+1.58,z));
 if(!inGarden){pts.pop();pts.unshift(pts.at(-1).clone())}
 $('num').textContent=inGarden?'内院步行':'主楼步行';status.textContent=inGarden?'从南楼出发，经过圆池、北座和栈桥。可暂停环顾。':'沿橙线对应的通路行进。可切楼层、拖动进度，暂停后环顾。';
 for(let i=0;i<pts.length-1;i++){
  let len=pts[i].distanceTo(pts[i+1]);route.push({a:pts[i],b:pts[i+1],s:total,len});total+=len
 }
}
function at(r){
 let m=inGarden?T.MathUtils.clamp(r,0,total-.00001):((r%total)+total)%total,u=route.find(q=>q.s+q.len>=m)||route[0];
 return u.a.clone().lerp(u.b,(m-u.s)/u.len)
}
function pos(){
 const dist=t*total,eye=at(dist),dir=at(dist+1.52).sub(at(dist-.56)).normalize();
 if(inGarden&&dist>total-8){
  const approach=T.MathUtils.smoothstep(dist,total-8,total);
  eye.y+=.051*T.MathUtils.smoothstep(dist,total-5.55,total-5.17);
  dir.lerp(new T.Vector3(0,4.48,22).sub(eye).normalize(),approach).normalize()
 }
 cam.position.copy(eye);cam.lookAt(eye.clone().addScaledVector(dir,1.64));
 $('scrub').value=Math.round(t*1000);$('progress').textContent=Math.round(t*100)+'%';
 $('where').textContent=($('floor').selectedIndex+1)+' 层 · '+(eye.z<6.85?'北楼横廊':eye.z>44.39?'南楼走廊':eye.z>38.25?(eye.x<0?'西短廊':'东短廊'):eye.z>29.75?(eye.x<0?'西转角厅':'东转角厅'):(eye.x<0?'西玻璃廊桥':'东玻璃廊桥'));
 if(inGarden)$('where').textContent=dist>total-5.3?'内院 · 屈原像栈桥':eye.z>44.39?'南楼 · 中央门厅':eye.z<6.85?'北座 · 首层横廊':eye.z>=30?'内院 · 池南':eye.x<0?'内院 · 西岸':'内院 · 东岸';
 sr.distance=dist.toFixed(2);render()
}
function tick(now){
 if(!playing||!touring)return;
 if(prevTime)t=Math.min(1,t+Math.min(.25,(now-prevTime)/1000)*(inGarden?2.45:3.75)/total);
 prevTime=now;pos();if(t>=1){pause();return}raf=requestAnimationFrame(tick)
}
function pause(){playing=false;cancelAnimationFrame(raf);$('play').textContent=t>=1?'重走':'继续';sr.tour='paused'}
function play(){glance=null;if(t>=1)t=0;prevTime=0;playing=true;$('play').textContent='暂停';sr.tour='playing';raf=requestAnimationFrame(tick)}
async function startTour(yard=false){
 if(lite)return jump(yard?12:6);
 if(yard)$('floor').value='6';else if($('floor').value==='6')$('floor').value='2';
 await jump(5);if(lite||current!==5||!loaded)return;
 disabled.delete('bridge');disabled.delete('school');$('lbridge').checked=$('lschool').checked=true;vis();
 touring=true;document.body.classList.add('tour');$('tour').hidden=false;$('num').textContent='主楼步行';status.textContent='沿橙线对应的通路行进。可切楼层、拖动进度，暂停后环顾。';
 cam.near=.022;cam.fov=innerWidth<700?92:76;cam.updateProjectionMatrix();routeForFloor();
 t=0;
 pos();play()
}
function init(){
 const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'default'});renderer=r;
 r.setClearColor(0,0);$('scene').replaceChildren(r.domElement);
 scene=new T.Scene;cam=new T.PerspectiveCamera(45,1,.08,2600);
 const sky=new T.HemisphereLight(0xf9fbff,0xc4c1ba,1.86);
 light=new T.DirectionalLight(0xfffbf4,2.68);light.position.set(-133,222,140);scene.add(sky,light);
 const canvas=r.domElement;
 canvas.addEventListener('click',()=>{
  panel();
  if(touring)return;
  if(mode==='walk'&&document.pointerLockElement!==canvas)canvas.requestPointerLock()
 });
 document.addEventListener('pointerlockchange',()=>{
  const on=document.pointerLockElement===canvas;
  document.body.classList.toggle('lock',on);sr.lock=on?'1':'0'
 });
 canvas.addEventListener('mousemove',e=>{
  if(touring&&glance){                      // 步行慢放时拖动环顾
   const k=cam.fov*.0174533/Math.max(innerHeight,320);
   yaw-=(e.clientX-glance.x)*k*-1;pitch=T.MathUtils.clamp(pitch-((e.clientY-glance.y)*k),-1.45,1.45);
   glance.x=e.clientX;glance.y=e.clientY;return
  }
  if(document.pointerLockElement===canvas&&mode==='walk')look(e.movementX,e.movementY)
 });
 canvas.addEventListener('pointerdown',e=>{
  panel();
  if(touring){if(playing)pause();canvas.setPointerCapture(e.pointerId);glance={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  if(mode==='god'){dragLook={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 });
 canvas.addEventListener('pointermove',e=>{
  if(dragLook&&e.pointerId===dragLook.id&&mode==='god'){
   look(e.clientX-dragLook.x,e.clientY-dragLook.y);dragLook.x=e.clientX;dragLook.y=e.clientY
  }
 });
 canvas.addEventListener('pointerup',()=>{dragLook=null});
 canvas.addEventListener('lostpointercapture',()=>{glance=null;dragLook=null});
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();
  if(touring)zoom(e.deltaY<0?1/1.1:1.1);
  else if(mode==='god')camPos.addScaledVector(dirOf(),e.deltaY<0?16:-16)
  else zoom(e.deltaY<0?1/1.09:1.09)
 },{passive:false});
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null;objects.splice(0);cache.clear();fallback(new Error('WebGL context lost'))});
 resize();cancelAnimationFrame(rafLoop);rafLoop=requestAnimationFrame(frame)
}
$('floor').onchange=()=>{if(inGarden!==($('floor').value==='6'))t=0;routeForFloor();pos()};
$('scrub').oninput=()=>{pause();t=+$('scrub').value/1000;pos()};
E('exit',()=>jump(1));E('play',()=>playing?pause():play());E('go',()=>startTour(false));E('garden',()=>startTour(true));E('mode',()=>{lite=!lite;jump(current)});
E('prev',()=>jump(current-1));E('next',()=>jump(current+1));E('plus',()=>zoom(.77));E('minus',()=>zoom(1/.77));
E('vmode',()=>setMode(mode==='walk'?'god':'walk'));
$('wfloor').onchange=(e)=>{if(mode!=='walk')setMode('walk');goFloor(+e.target.value)};
E('emblemShortcut',()=>jump(36));E('north',()=>jump(26));E('reset',()=>jump(current));E('layers',()=>panel('layers'));E('info',()=>panel('info'));
E('all',()=>{disabled.clear();document.querySelectorAll('#checks input').forEach(e=>e.checked=true);vis()});
document.querySelectorAll('.close').forEach(o=>o.onclick=()=>panel());
for(let [k,v] of Object.entries(layerNames)){let label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=true;input.id='l'+k;
 input.onchange=()=>{if(input.checked)disabled.delete(k);else disabled.add(k);vis()};label.append(input,v);$('checks').append(label)}
views.forEach(([n],j)=>{let o=document.createElement('button');o.id='v'+j;o.textContent=n;o.onclick=()=>jump(j);$('strip').append(o)});
$('strip').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('strip').scrollLeft+=e.deltaY}};
$('photos').onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.22:.82)};
$('photos').onpointerdown=e=>{panel();$('photos').setPointerCapture(e.pointerId);drag=[e.clientX-dx,e.clientY-dy]};
$('photos').onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];photo()}};
$('photos').onpointerup=$('photos').onpointercancel=()=>drag=null;
addEventListener('resize',resize);addEventListener('keydown',e=>{
 if(e.key==='Escape'){panel();document.body.classList.remove('quiet');if(touring)jump(1);return}
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.code==='Space')e.preventDefault();
 if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','Space'].includes(e.code)){
  held.add(e.code);if(e.code==='ShiftRight')held.add('ShiftLeft');return
 }
 if(e.code==='KeyV'&&!e.repeat){setMode(mode==='walk'?'god':'walk');return}
 if(e.code==='KeyF'&&!e.repeat&&mode==='walk'){document.pointerLockElement?document.exitPointerLock():document.querySelector('#scene canvas')?.requestPointerLock();return}
 if(e.key==='0')jump(0);if(e.key==='ArrowRight')jump(current+1);if(e.key==='ArrowLeft')jump(current-1);if(e.code==='KeyH')document.body.classList.toggle('quiet')
});
addEventListener('keyup',e=>{held.delete(e.code);if(e.code==='ShiftRight')held.delete('ShiftLeft')});
addEventListener('blur',()=>held.clear());
// 调试钩子（自动化测试用）
window.__zl={get mode(){return mode},get player(){return player},held,spawnAt,groundAt,wallAt,cellAt,solidAt,get grid(){return walkGrid()},stepWalk,stepGod,applyCam,
 get yaw(){return yaw},set yaw(v){yaw=v},get pitch(){return pitch},set pitch(v){pitch=v},
 get scene(){return scene}};
function openView(){
 const links={'#frontwest':45,'#fronteast':46,'#rear':47,'#links':48,'#inside':49,'#aerial':50,'#plaza':51,'#officeplan':52,'#libraryplan':53,'#culture':54,'#artwall':55,'#passage':56,'#corner':57,'#seats':58,'#cywing':59,'#canteen':60,'#dormroof':61,'#courtwing':62,'#smallwing':63,'#dorms':64,'#glass':65,'#doors':66,'#stairs':67,'#rearstairs':68};
 if(location.hash in links){jump(links[location.hash]);return}
 lite=location.hash==='#photos'||(!renderer&&sr.fallback==='true');
 if(location.hash==='#walk'||location.hash==='#garden')startTour(location.hash==='#garden');else jump(location.hash==='#route'?6:location.hash==='#poet'?12:({'#north':15,'#annex':37,'#title':34,'#tablet':40,'#fold':41,'#soffit':42,'#westgate':43,'#match':44,'#main':8,'#gate':22,'#emblem':36,'#office':27,'#library':28,'#gym':29,'#east':30}[location.hash]??0));

}
addEventListener('hashchange',openView);openView();

// 直接双击打开（没有 hash）时默认进第一视角：落在内院，正对主楼
if(!location.hash)setTimeout(()=>{if(renderer&&mode!=='walk')setMode('walk')},60);

