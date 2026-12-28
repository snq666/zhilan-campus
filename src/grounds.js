function groundHeight(X,Z){
 if(first.moat&&channel68(X,Z))return first.garden.y-.74;
 if(inAnnex(X,Z))return hallLevel(-1,X,Z);
 const y=first.y,e=exitAt(X,Z);
 if(e){
  if(X>e.mid&&e.z-Z<e.turn)return y;
  for(let i=e.steps.length-1;i>=0;i--)if(e.z-Z>=e.steps[i].t)return y+e.steps[i].rise
 }
 const U=Math.abs(X);
 const rh=riverLevel65(X,Z);if(rh!=null)return rh;
 if(Z>=AF+.65||(Z>=sideEntry&&U>=AT&&U<=first.moat.P||Z>=sideEntry+5.76&&U>=AB+storeDepth&&U<=first.moat.P||Z>=sideEntry-.25&&U>=edgeX&&U<=first.moat.P)||
    first.pads.some(([a,b,c,d])=>X>=a&&X<=b&&Z>=c&&Z<=d)||
    first.rooms.some(r=>X>=r.a&&X<=r.b&&Z>=r.lo&&Z<=r.hi)||
    first.cores.some(p=>X>=p.a&&X<=p.b&&Z<=p.z0&&Z>=p.z0-p.span)||
    toilets.some(r=>r.f===-1&&Math.abs(X-r.x)<2.3+r.padWC&&Z<=r.z&&Z>=r.z-r.d))return y;
 const north=northLevel64(X,Z);if(north!=null)return north;
 const garden=level63(X,Z);if(garden!==null)return garden;
 const d=Math.abs(Z-first.cz),r=Math.hypot(X,d);
 if(pond76(X,Z)===2)return y-.16+.124-.38;
 const zone89=pond76(X,Z);
 if(zone89>=3)return stoneHeight89(zone89);
 if(zone89===1&&Z-first.cz<=lip54(X)+.26)return y-.16+path54;
if(deck52(X,Z-first.cz))return y-.16+(Z-first.cz>arc54(X)?.1985:path54);
 if(r<=walk53)return y-.16+(r<=paving53?.083:.073);
 return y-.16+(U<I&&Z>BS&&Z<AS&&(U<1.45||d<1.5||Math.abs(d-10)<1)?.03:0)
}
// Stop at the former penultimate post, leaving the front stair head clear.
function storeReturn(){return Math.max(frontLayout(1).root+.38,gapEdge+.26+(AT-.64-gapEdge-.26)*2/3)}
// The two exterior stairheads share a narrow L-shaped gallery. Keep the
// opening to the classroom corridor and the return wall at store 03 separate.
function addWing(s,u0){
 const a=sideEntry+.11,b=a+5.65,start=edgeX,g=frontLayout(s);
 const end=storeReturn(),rear=AB+storeDepth,lip=b>=u0?rear:AT;
 slab(s*AT,s*start,sideEntry,b,0,true);
 rect(tile,s*end,s*rear,AF-.033,AF+.107,0,H-.19);
 rect(tile,s*AB,s*rear,AF-.094,AF-.033,0,H-.2);
 rect(0x60788d,s*end,s*AB,AF-.049,AF-.032,0,.126);
 plans[0].furniture.push([Math.min(s*end,s*rear),Math.max(s*end,s*rear),AF-.05,AF+.107]);
 if(b>u0)slab(s*rear,s*AT,u0,b,0,true);
 // Fill the re-entrant corner only. The stair head stays at its old position.
 const outer=AT+1.58,taperEnd=b+(start-outer);
 if(b<u0)slab(s*AT,s*outer,b,u0,0,true);
 slab(s*rear,s*outer,Math.max(u0,b),AF,0,true);
 slab(s*g.root,s*outer,AF,g.back,0,true);
 slab(s*(g.root-3.6),s*g.root,AF,g.start,0,true);
 // Guard the upper edge even when approaching from the lower run on a jump.
 plans[0].furniture.push([Math.min(s*g.root,s*outer),Math.max(s*g.root,s*outer),g.back-.105,g.back+.105]);
 const {hi,lo,mid}=g,top=hi*.324,turn=top+1.62;
 layoutsOutside.push({s,a,b,start,end:start+turn+lo*.324,front:false,u0,lip,outer,taperEnd,top,turn,hi,lo,mid},g)
}
function insideFlag(X,Z){
 let t=(Z-apronZ)/flagDepth;
 return t>=0&&t<=1&&Math.abs(X)<=flagBase+(flagTip-flagBase)*t
}
function stairXY(g,X,Z){return [g.s*X-g.start,Z]}
// Freestanding tiled parapet: only one stainless tube above the cap.
function solidRail(x,z,X,Z,y=0,Y=y){
 const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),rise=Y-y,A=-Math.atan2(dz,dx);
 if(L<.001)return;
 const slope=Math.atan2(rise,L),len=Math.hypot(L,rise);
 function strip(mat,h,width,mid){
  put(boxGeo,mat,(x+X)/2,(y+Y)/2+mid,(z+Z)/2,len+.028,h*Math.cos(slope),width,A,0,slope)
 }
 strip(tile,rise?1.235:1.07,.184,rise?.28:.365);
 strip(0xd1d7d7,.066,.224,.922);
 const n=Math.ceil(L/1.36),steel=brushedRail;
 for(let i=0;i<=n;i++){
  let u=i/n,xx=x+dx*u,zz=z+dz*u,h=y+rise*u;
  tube(steel,xx,h+.94,zz,xx,h+1.103,zz,.021);
 }
 tube(steel,x,y+1.104,z,X,Y+1.104,Z,.039)
}
// West wing, A201. Body, rolled rim and hinged lid share one rounded profile.
// One file along each edge, green near the pillar and black beyond it, facing the aisle.
function bins51(g){
 const mid=(g.a+g.b)/2,Y=first.y;
 const shell=(id,layers)=>{
  const key='wheelie/'+id;
  if(cache.has(key))return cache.get(key);
  const pos=[],idx=[],count=32;
  for(const [h,d,w,r] of layers){
   const base=pos.length/3;
   for(let k=0;k<4;k++){
    for(let j=0;j<8;j++){
     const a=(k+j/7)*PI/2;
     pos.push((k===0||k===3?1:-1)*(d/2-r)+r*Math.cos(a),h,(k<2?1:-1)*(w/2-r)+r*Math.sin(a));
    }
   }
   if(base)for(let j=0;j<count;j++){
    const a=base+j,b=base+(j+1)%count;
    idx.push(a-count,a,b,b,b-count,a-count)
   }
  }
  const last=pos.length/3-count;
  for(let j=1;j<count-1;j++)idx.push(0,j,j+1,last,last+j+1,last+j);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();cache.set(key,geo);return geo;
 };
 const body=shell('body',[[.087,.48,.435,.065],[.101,.512,.47,.055],[.15,.526,.488,.057],[.914,.636,.572,.064],[.956,.641,.575,.064]]);
 const lip=shell('lip',[[.913,.64,.582,.061],[.927,.69,.614,.046],[.961,.69,.614,.046],[.967,.671,.606,.042]]);
 const lid=shell('lid',[[.969,.696,.627,.05],[.986,.703,.627,.05],[1.011,.684,.62,.05],[1.028,.606,.557,.054],[1.04,.49,.476,.057],[1.04,.484,.47,.057]]);
 function label(food){
  const m=material('sorting51/'+food,512,512,c=>{
   c.fillStyle=c.strokeStyle='#f8faf6';c.lineWidth=14;c.lineJoin=c.lineCap='round';
   c.beginPath();c.roundRect(120,18,272,272,28);c.stroke();
   if(food){
    c.beginPath();c.moveTo(164,156);c.lineTo(208,121);c.lineTo(208,191);c.closePath();c.fill();
    c.beginPath();c.ellipse(279,156,69,43,0,0,2*PI);c.fill();
    c.clearRect(299,143,13,13);
    c.beginPath();c.moveTo(201,228);c.lineTo(317,228);c.moveTo(255,106);c.quadraticCurveTo(236,62,210,71);c.moveTo(255,106);c.quadraticCurveTo(266,63,302,66);c.stroke()
   }else{
    c.beginPath();c.moveTo(175,108);c.lineTo(337,108);c.moveTo(229,79);c.lineTo(283,79);
    c.moveTo(192,133);c.lineTo(201,239);c.lineTo(311,239);c.lineTo(320,133);
    for(let u of [235,277]){c.moveTo(u,149);c.lineTo(u,209)}c.stroke()
   }
   c.textAlign='center';c.font='bold 93px Microsoft YaHei,sans-serif';c.fillText(food?'厨余垃圾':'其他垃圾',256,402);
   c.font='bold 39px Arial';c.fillText(food?'FOOD WASTE':'OTHER WASTE',256,464)
  });
  m.alphaTest=.42;return m
 }
 for(const side of [-1,1])for(const food of [true,false]){
  const X=g.s*(g.start+(food?.19:.96)),z=mid+side*2.215,angle=side*PI/2;
  const tone=food?0x138451:0x272c32,edge=food?0x21965b:0x383e45;
  const part=(m,x,h,d,w,b,l)=>put(boxGeo,m,X+side*d,Y+h,z-side*x,w,b,l,angle);
  const rod=(m,x,h,d,e,r)=>tube(m,X+side*d,Y+h,z-side*x,X+side*e,Y+h,z-side*x,r);
  for(const [geo,m] of [[body,tone],[lip,edge],[lid,tone]])put(geo,m,X,Y,z,1,1,1,angle);
  // Back axle, rubber tyres, hubs, feet, hinge blocks and lid ribs.
  rod(0x41464b,-.25,.104,-.273,.273,.021);
  rod(edge,-.369,.975,-.263,.263,.027);
  for(const s of [-1,1]){
   rod(0x17191a,-.25,.104,s*.204,s*.275,.104);
   rod(0x606368,-.25,.104,s*.276,s*.279,.054);
   rod(0x303439,-.25,.104,s*.279,s*.285,.025);
   part(tone,.183,.053,s*.158,.116,.107,.076);
   part(tone,-.32,.94,s*.207,.126,.099,.053);
   part(edge,-.019,1.04,s*.153,.418,.023,.027);
   part(edge,.316,.897,s*.179,.027,.073,.039);
   put(boxGeo,tone,X+side*s*.202,Y+.566,z-side*.289,.019,.682,.021,angle,0,-.071)
  }
  part(0x17201e,.344,.965,0,.008,.009,.46);
  part(edge,.361,.991,0,.048,.026,.179);
  put(planeGeo,label(food),X,Y+.616,z-side*.3005,.346,.346,1,angle+PI/2,.072);
  put(planeGeo,contact,X,Y+.005,z,1.26,1.58,1,0,-PI/2);
  first.barriers.push([X-.315,X+.315,z-.397,z+.397]);
  first.bins.push({x:X,z,food})
 }
}


function makeOutside(g){
 if(g.front)return frontStairs(g);
 bins51(g);
 const {s,a,b,start,end,top,turn,hi,lo,mid,outer}=g,Y=first.y;
 const {plate,wall,flight,finish}=stairWorks();
 const P=(u,z,h=0)=>[s*u,z,h];
 const band=(t,T,l=0)=>[P(start+t,a+l),P(start+t,b-l),P(start+T,b-l),P(start+T,a+l)];
 flight(band,top,hi,0,mid);
 plate(stone,band(top,turn),mid,.338);
 flight((t,T,l)=>band(t+turn,T+turn,l),end-start-turn,lo,mid,Y);
 const {root,back}=frontLayout(s);
 const edge=z=>[P(end,z,Y),P(start+turn,z,mid),P(start+top,z,mid),P(start,z)];
 wall([...edge(a),P(AT,a)]);
 const infill=sideFill(g);
 plate(floorMat,infill,0,.185);
 plate(0xe2e6e5,infill,-.185,.03);
 wall([...edge(b),infill[2],P(outer,back),P(root,back)]);
 solidRail(s*flagBase,AF,s*flagTip,AF+flagDepth);
 // Set the piers back from the parapets to make the projecting slabs legible.
 for(let [u,z,w,d,h] of [[start-.52,a+.36,.54,.5,0],[start-.52,b-.36,.54,.5,0],
  [start+turn-.58,a+.27,.58,.46,mid],[start+turn-.58,b-.27,.58,.46,mid],[outer-.63,back-.66,.52,.52,0]]){
  const x=s*u;
  box(tile,x,(Y+h-.2)/2,z,w,h-Y-.2,d);
  box(0xa3acac,x,Y+.09,z,w+.035,.18,d+.035);
  put(planeGeo,contact,x,Y+.006,z,w*3.5,d*3.5,1,0,-PI/2);
  first.barriers.push([x-w/2,x+w/2,z-d/2,z+d/2])
 }
 put(planeGeo,contact,s*(start+turn),Y+.008,(a+b)/2,16,11,1,0,-PI/2);
 put(planeGeo,contact,s*(outer-1),Y+.006,AF-2,10,17,1,0,-PI/2);
 finish()
}
function flagCourt(){
 const shape=new T.Shape();
 shape.moveTo(-flagBase,0);shape.lineTo(flagBase,0);shape.lineTo(flagTip,-flagDepth);shape.lineTo(-flagTip,-flagDepth);shape.closePath();
 if(!cache.has('apron'))cache.set('apron',new T.ExtrudeGeometry(shape,{depth:.23,bevelEnabled:false}));
 put(cache.get('apron'),floorMat,0,-.23,apronZ,1,1,1,0,-PI/2);
 solidRail(-flagTip,apronZ+flagDepth,flagTip,apronZ+flagDepth);
 const z=apronZ+flagDepth/2,h=4.77*H;
 for(const [w,Y,H,m] of [[1.04,0,.12,0x808788],[.84,.12,.16,0xb4bbbc],[.55,.28,.46,0xd2d2cc],[.62,.74,.065,0x858f93]])box(m,0,Y+H/2,z,w,H,w);
 tube(0x8998a0,0,.8,z,0,h,z,.067);
 tube(0x667581,0,.8,z,0,1.65,z,.096);
 put(ballGeo,0xd4ae62,0,h+.074,z,.19,.19,.19);
 if(!cache.has('poleFlag')){
  const geom=new T.PlaneGeometry(2.92,1.945,40,6),p=geom.attributes.position;
  for(let i=0;i<p.count;i++){
   const u=(p.getX(i)+1.46)/2.92;
   p.setZ(i,u*.26*Math.sin(13*u+p.getY(i)*.41));
   p.setY(i,p.getY(i)-.35*u+.078*Math.sin(10*u))
  }
  geom.computeVertexNormals();cache.set('poleFlag',geom)
 }
 let flag=material('flag23',360,240,(g,w,h)=>{
  g.fillStyle='#d3101b';g.fillRect(0,0,w,h);g.fillStyle='#ffdd35';
  for(let [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   let p=r===3?-PI/2:Math.atan2(5-y,5-x);g.beginPath();
   for(let i=0;i<10;i++){let a=p+i*PI/5,q=r*(i%2?.382:1);g.lineTo((x+Math.cos(a)*q)*12,(y+Math.sin(a)*q)*12)}g.closePath();g.fill()
  }
 },false);flag.side=T.DoubleSide;
 put(cache.get('poleFlag'),flag,1.5,h-1.15,z,1,1,1);
 plans[0].furniture.push([-.54,.54,z-.54,z+.54]);
 box(tile,0,-.14,apronZ+flagDepth,flagTip*2,.29,.18);
 // Original white grid facade, six vertical school banners.
 let texts=['传沅澧正脉赋芷兰华章','精益求精赓续辉煌','精神抖擞育芷滋兰','精诚团结共担使命','精行俭德继往开来','携天地才情润湖湘气韵'];
 for(let i=0;i<6;i++){
  const q=[-1,-.646,-.294,.294,.646,1][i]*AB,w=i===0||i===5?2.76:1.94;
  box(tile,q,H*3.5,AF+.145,w+.39,H*5,.25);
  const cloth=material('banner'+i,256,1792,(g,W,H)=>{
   const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#b53152');gr.addColorStop(.44,'#cb4b66');gr.addColorStop(1,'#bd3a56');g.fillStyle=gr;g.fillRect(0,0,W,H);
   g.fillStyle='#fff6e8';g.font='bold 154px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';
   let word=texts[i];[...word].forEach((c,j)=>g.fillText(c,W/2,(j+1)*H/(word.length+1)))
  });
  pane(cloth,q,3.52*H,AF+.276,w,H*4.86)
 }
 // Shallow, continuous shade along the colonnade.
 const shade=material('eaveShade',8,128,(g,w,h)=>{
  let grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#14273a00');grad.addColorStop(.38,'#14273a35');grad.addColorStop(1,'#10283971');
  g.fillStyle=grad;g.fillRect(0,0,w,h)
 },false);
 shade.transparent=true;shade.depthWrite=false;
 put(planeGeo,shade,0,first.y+.01,AE+(apronZ-AE)/2,AT*2,apronZ-AE,1,PI,-PI/2);
 for(let s of [-1,1]){
  // The front of 2F is open between the two end walls.
  rect(tile,s*(flagBase+.04),s*(AB-9.22),apronZ+.066,apronZ+.358,-.34,.355);
  for(let j=0;j<49;j++){
   let cx=s*(flagBase+.45+j*(AB-flagBase-10.1)/48);
   box(0x786d5d,cx,.084,apronZ+.215,.782,.205,.29);
   for(let k=0;k<3;k++)put(treeGeo,hues[(j+k)%5],cx+.177*(k-1),.18-.185*k,apronZ+.38,.66,.25+rand()*.46,.42,k)
  }
 }
 pane(sign('新学期   新起点   新收获','#be2e40','#fff5cd'),0,.397,apronZ+flagDepth+.12,6.95,.91);
}
function plaza(){
 if(!cache.has('squareTile')){
  let M=rep('square',5.76,0xffffff,32,32);
  const map=tex(1024,1024,(g,w,h)=>{
   g.fillStyle='#69605b';g.fillRect(0,0,w,h);
   for(let j=0;j<32;j++)for(let k=0;k<32;k++){
    const i=Math.min(j,k,31-j,31-k);
    g.fillStyle=i===1||i===2?'#bd8b84':i===3?'#cbae85':i===4?'#e3cda7':'#ded7ca';
    g.fillRect(k*32+1,j*32+1,30,30);
    g.fillStyle='rgba(96,71,55,'+rand()*.1+')';g.fillRect(k*32+1,j*32+1,30,30)
   }
   noise(g,w,h,23)
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;M.map.dispose();M.map=map;cache.set('squareTile',M)
 }
 const m=cache.get('squareTile');
 const {P}=first.moat;
 rect(m,-P,P,AF+.65,90,YG-.10,.172);
 for(const s of [-1,1]){
  rect(m,s*edgeX,s*P,sideEntry-.25,AF+.65,YG-.10,.172);
  rect(dayTile,s*AT,s*edgeX,sideEntry,sideEntry+5.76,YG-.099,.171);
  rect(m,s*(AB+storeDepth),s*edgeX,sideEntry+5.76,AF+.65,YG-.10,.172)
 }
}
function addBench(x0,x1,z){
 const l=Math.min(x0,x1)+.195,r=Math.max(x0,x1)-.195,w=r-l,c=(r+l)/2,y=first.y;
 first.benches.push({l,r,z});
 // Seat top is a low, jumpable support, not a full-height wall.
 const oak=material('cedar',768,96,(g,w,h)=>{
  g.fillStyle='#b27745';g.fillRect(0,0,w,h);
  for(let i=0;i<190;i++){
   g.strokeStyle=i%2?'#81451e35':'#e7b77d57';g.beginPath();let q=rand()*h;
   for(let k=0;k<=w;k+=12)g.lineTo(k,q+Math.sin(i+k*.012)*2);
   g.stroke()
  }
 });
 for(let k=0;k<4;k++)box(oak,c,y+.438,z+(k-1.5)*.128,w,.066,.116);
 const n=Math.ceil(w/1.96);
 for(let i=0;i<=n;i++){
  let u=l+.12+(w-.24)*i/n;
  box(0x43525a,u,y+.361,z,.075,.09,.491);
  for(let t of [-.163,.163]){
   box(0x455356,u,y+.17,z+t,.073,.34,.061);
   put(cylGeo,0x70736e,u,y+.472,z+t,.019,.004,.019)
  }
 }
 box(0x4c575a,c,y+.311,z,w,.08,.048);
 put(planeGeo,contact,c,y+.01,z,w*1.39,1.37,1,0,-PI/2)
}
function officeSeat80(){
 const r=inOffice();if(!r||r.tucked)return;
 const p=r.stations.find(p=>rect68(x,z,p.hit)<(ground?.148:.162)**2);
 if(p)return {x:r.c+r.dir*p.side*r.dims.chair,z:r.front-r.dir*p.t,y:r.y,look:-r.dir*p.side*PI/2,office80:true}
}
function nearbySeat(){if(!v&&dy===.512)return officeSeat80();
 if(!ground&&!flight&&level()===1&&!dy&&!v&&inRestBay(x,z))return restBay(Math.sign(x)).seats.find(q=>Math.hypot(q.x-x,q.z-z)<1);
 if(auditorium())return hallSeat();
 if(!ground&&!flight&&level()===2&&inAnnex(x,z)&&!dy&&!v&&Math.abs(x)>LT.half-1.89&&BT-z>4.43&&BT-z<11.85){
  const s=Math.sign(x);
  return {x:s*(LT.half-.46),y:2*H+courtRise,z:BT-clamp(BT-z,4.89,11.45),look:-s*PI/2}
 }
 if(!ground||flight||dy||v)return;
 if(benchAt(x,z))return;
 return first.benches.find(q=>x>=q.l&&x<=q.r&&Math.abs(z-q.z)<1.24)
}
function toggleSeat(){
 if(sitting){let s=sitting;stop();x=s.x;z=s.z;if(s.y!==undefined)y=s.y;yaw=s.yaw;pitch=s.pitch;dy=s.dy80||0;sitting=null;dirty=true;return}
 const q=nearbySeat();if(!q)return;
 if(q.look!==undefined||auditorium()){stop();sitting={x,y,z,yaw,pitch,dy80:q.office80?dy:0};if(q.office80)dy=0;x=q.x;y=q.y;z=q.z;yaw=q.look??PI;pitch=-.07;dirty=true;return}
 stop();sitting={x,z,yaw,pitch};x=clamp(x,q.l+.24,q.r-.24);yaw=z>q.z?PI:0;z=q.z;pitch=-.08;dirty=true
}
function frontSector(){
 if(sitting&&ground)return '一楼 · 柱间木凳';
 if(ground){
  for(let g of first.outside){
   if(g.front){if(frontHeight(g,x,z)!=null&&y>first.y)return 'A 栋 · 正面转角梯 1–2F';continue}
   let [t,u]=stairXY(g,x,z);if(t>=0&&t<=g.end-g.start&&u>=g.a&&u<=g.b)return 'A 栋 · 侧面外梯 1–2F'}
  if(z>=AF+.65)return '一楼 · 楼前广场';
  if(z>AE-setback77&&Math.abs(x)<edgeX)return '一楼 · A 栋文化长廊'
 }else if(Math.abs(y)<.01){
  if(insideFlag(x,z))return '二楼 · 旗杆坪';
  if(Math.abs(x)>AB+storeDepth&&z>sideEntry+5.76||z>AF&&z<AF+2.02&&Math.abs(x)>AB-5.6)return '二楼 · 转角连廊';
  if(z>AF)return '二楼 · 正面梯口';
  if(Math.abs(x)>AT&&z>=sideEntry)return '二楼 · 侧梯平台'
 }
}
// 一楼每次跟随标准层的轴线重建，坐标单位为米。平面图上北下南。
let first=null,layoutsOutside=[];
const dayTile=rep('floor',3.2,0xdddcd2,4,4);
function labGlass67(){
 return resource55('etched67',()=>{
  const map=tex(768,384,(c,w,h)=>{
   const grad=c.createLinearGradient(0,0,0,h);
   ['#93a6b0','#c1d1d7','#cbdadd','#a1b4bd','#83959d'].forEach((v,i)=>grad.addColorStop([0,.18,.45,.9,1][i],v));
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(let i=0;i<8;i++){
    let x=(i+.5)*w/8,g=c.createLinearGradient(x-47,0,x+47,0);
    g.addColorStop(0,'#283f512b');g.addColorStop(.34,'#fffefa20');g.addColorStop(.65,'#fffefa1a');g.addColorStop(1,'#35445222');
    c.fillStyle=g;c.fillRect(x-48,0,96,h)
   }
   c.fillStyle='#ecfaff19';c.beginPath();c.moveTo(w*.25,0);c.lineTo(w*.52,0);c.lineTo(w*.32,h);c.lineTo(.05*w,h);c.fill();
   noise(c,w,h,22)
  });
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,opacity:.991,depthWrite:false})
 })
}
const setback77=.86;
// Illustrative, replaceable art; not a transcription of the school displays.
const art77=[
 ['沅水','海纳百川有容乃大','壁立千仞无欲则刚'],
 ['烟岚','书山有路勤为径','学海无涯苦作舟'],
 ['远浦','清风明月本无价','近水远山皆有情'],
 ['秋山','有山皆图画','无水不文章'],
 ['澧水','读书破万卷','下笔如有神'],
 ['晓霁','欲穷千里目','更上一层楼'],
 ['云峰','明月松间照','清泉石上流'],
 ['归帆','潮平两岸阔','风正一帆悬']
];
function scroll77(i,k){
 return material('scroll77:'+i+':'+k,k?224:896,1024,(g,w,h)=>{
 const R=seed56(873321+i*421+k),[title,a,b]=art77[i],dark=k&&i%2===0;
 g.fillStyle=dark?'#682e24':'#f6edd5';g.fillRect(0,0,w,h);
 const brush=(x,y,t,r,c)=>{g.fillStyle=c;g.font='bold '+r+'px KaiTi,STKaiti,FangSong,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
 const seal=(x,y,r)=>{g.fillStyle='#a33522';g.fillRect(x-r/2,y-r/2,r,r);brush(x,y+1,'兰',r*.87,'#ffe3b5')};
 if(k){
  let t=k===1?a:b;g.strokeStyle=dark?'#c09d68':'#a58959';g.lineWidth=3;g.strokeRect(12,12,w-24,h-24);
  [...t].forEach((c,j)=>brush(w/2,59+(j+.5)*875/t.length,c,Math.min(145,840/t.length),dark?'#ffe5a1':'#282523'));seal(w/2,955,38)
 }else{
 const autumn=i%3===0,ink=autumn?'73,56,40':'29,62,64',line=(x,y,u,v,r,c)=>{g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 g.save();g.beginPath();g.rect(39,39,w-78,h-78);g.clip();
 const sx=320+R()*435;
 g.fillStyle='#d57550';g.beginPath();g.arc(sx,210+R()*113,38,0,2*PI);g.fill();
 for(let l=0;l<6;l++){
  const p=R()*6,peak=R()*850,base=510+l*68;
  let wash=g.createLinearGradient(0,base-256,0,base);
  wash.addColorStop(0,'rgba('+ink+','+(.2+l*.102)+')');wash.addColorStop(1,'#f7efdc');
  let jitter=0;
  for(let u=36;u<w-35;u++){
   jitter=.94*jitter+(R()-.5)*10;
   let top=base-138-108*Math.cos(u*.007+p)-37*Math.sin(u*.021+p)-14*Math.cos(u*.062)+jitter-93*Math.exp(-((u-peak)**2)/14100);
   g.fillStyle=wash;g.fillRect(u,top,1,base-top);
   if(R()<.38)line(u,top,u-15,top+R()*113,1,'rgba('+ink+',.12)')
  }
 }
 for(let j=0;j<410;j++){let u=R()*w,y=801+R()*196;line(u,y,u+R()*90,y,1+R()*2,'rgba('+ink+',.16)')}
 for(let j=0;j<6;j++){let u=270+R()*255,y=207+R()*86;for(let s of [-1,1])line(u,y,u+s*11,y-6*R(),2,'#353532')}
 const boat=360+R()*187;line(boat,892,boat+78,892,6,'#353632');line(boat+37,891,boat+37,810,3,'#373330');
 g.beginPath();g.moveTo(boat+32,813);g.lineTo(boat+32,877);g.lineTo(boat+2,877);g.fillStyle='#fff8dc';g.fill();
 for(let s of [-1,1]){
 for(let n=0;n<125;n++){
 let u=R()*250,x=s<0?u:w-u,y=982-145*(1-u/250)-R()*30;
 line(x,y,x,1000,12,'rgba('+ink+',.4)');
 if(n%4)continue;
 let f=(1-u/280)*(80+R()*235),v=x+R()*32-16;
 line(x,y,v,y-f,4,'#34342a');
 for(let j=0;j<200;j++){let m=R();g.fillStyle=autumn&&n%3?'rgba(163,66,20,.47)':'rgba('+ink+',.51)';g.fillRect(v+(R()-.5)*(30+94*m),y-f+f*.55*m+R()*16,3+R()*10,3+R()*6)}
 }}
 g.restore();brush(122,138,title[0],78,'#272522');brush(122,224,title[1],78,'#272522');seal(123,295,38)
 }
 for(let n=0;n<w*62;n++){g.fillStyle=n%2?'#341d1114':'#fffad41c';g.fillRect(R()*w,R()*h,1+R()*2,1+R()*3)}
 })
}
function gallery77(s,front){
 const m=(gapEdge+AL)/2,y=first.y+2.08;
 for(let j=0;j<4;j++){
  const c=s*((j<2?gapEdge+.32:m+.94)+(m-gapEdge-1.26)*((j%2+.5)/2)),i=j+(s>0?4:0);
  for(let k=0;k<3;k++){
   let x=c+(k===0?0:k===1?1.29:-1.29),w=k?.36:1.58,h=1.81;
   box(0x39271e,x,y,front+.037,w+.135,h+.135,.074);
   box(0x764328,x,y,front+.076,w+.098,h+.098,.028);
   box(0xc19758,x,y,front+.09,w+.046,h+.046,.014);
   box(0x442b1d,x,y,front+.098,w+.019,h+.019,.009);
   pane(scroll77(i,k),x,y,front+.104,w,h)
  }
 }
}


function firstFit(){
 const _ft0=performance.now();
 const y=YG+.075,high=-y-.205,cz=(AS+BS)/2;
 first={moat:riverPlan65(),bins:[],rooms:[],barriers:[],pads:[],outside:layoutsOutside,benches:[],cores:steps.slice(),y,cz};
 const F=first; console.debug('[fit] river',Math.round(performance.now()-_ft0));
 const hit=(a,b,c,d)=>F.barriers.push([Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d)]);
 const pad=(a,b,c,d,m=dayTile)=>{
  F.pads.push([Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d)]);
  rect(m,a,b,c,d,y-.182,.18)
 };
 const column=(u,v)=>{
  box(tile,u,(y-.205)/2,v,.38,-y-.205,.38);
  box(blue,u,y+.44,v,.396,.88,.396);box(white,u,y+.91,v,.42,.075,.42);
  hit(u-.2,u+.2,v-.2,v+.2)
 };
 for(let [a,b,c,d] of layout){
  rect(0xe2e6e5,a,b,c,d,-.215,.026);
  const n=Math.ceil(Math.max(b-a,d-c)/5.6);
  for(let i=0;i<n;i++)fixture(b-a>d-c?a+(i+.5)*(b-a)/n:(a+b)/2,b-a>d-c?(c+d)/2:c+(i+.5)*(d-c)/n,YG,b-a>d-c?0:PI/2)
 }
 pad(-I,I,BT-.14,BN);pad(-I,I,AE,AF+.65);
 pad(-gapEdge,gapEdge,AS,AE);
 // Central landing extends to the courtyard facade.
 for(const s of [-1,1]){
  rect(0xe3e8e6,s*3.6,s*gapEdge,AS,AE,-.215,.026);
  for(let j=0;j<3;j++)fixture(s*(gapEdge+3.6)/2,AS+D*(j+.5)/3,YG);
 }
 for(let s of [-1,1]){
  const cap=O+2*cfg.A+(s<0?4.6:wcWidth);
  pad(s*(I-.73),s*(O+.73),BS,AN-D);pad(s*I,s*O,BB,BS);pad(s*I,s*O,AN-D,AZ);
  pad(s*O,s*(J+cfg.B+cfg.officeWidth),BN,BN+U+1.2);
  pad(s*I,s*J,BB,BN);
  pad(s*O,s*cap,AN,AZ+1.18);
  pad(s*I,s*AB,AZ,AS);
  pad(s*AL,s*AB,AS,AE);pad(s*AB,s*AT,sideEntry,sideEntry+5.76);
  pad(s*AB,s*(AB+storeDepth),sideEntry+5.76,AF+.65);

  pad(s*I,s*AB,AE,AF+.65);
  for(let j=0;j<6;j++)column(s*(I+.18),BS+.5+(AZ-BS-1)*j/5);
  const bays=Math.max(3,Math.round((AN-D-BN-U)/6.6));
  for(let j=0;j<=bays;j++)column(s*(O-.19),BN+U+.35+(AN-D-BN-U-.7)*j/bays);
  const posts=Array.from({length:6},(_,j)=>s*(gapEdge+.26+(AB+storeDepth-.26-gapEdge-.26)*j/5));
  for(let [i,u] of posts.entries()){column(u,benchZ);if(i)addBench(posts[i-1],u,benchZ)}
  column(s*3.4,benchZ);
  for(let u of [O+1,O+cfg.A,O+cfg.A*2-.38])column(s*u,AZ-.21);
  for(let u of [J+.46,J+(cfg.B+cfg.officeWidth)/2,J+cfg.B+cfg.officeWidth-.23])column(s*u,BN+U-.18);
  rect(0xe5e8e4,s*AB,s*(AB+storeDepth),AF-9.75,AF,-.26,.05)
 }
 console.debug('[fit] yardpads',Math.round(performance.now()-_ft0));
 // Northern teaching row shares both end walls with the connector grid.
 function hallRoom(a,b,front,dir,depth,name='',kind='blank'){
  if(a>b)[a,b]=[b,a];
  const width=b-a,c=(a+b)/2,back=front-dir*depth,dx=c,rot=dir>0?0:PI;
  const r={a,b,c,front,dir,back,y,name,kind,depth,dx,lo:Math.min(front,back),hi:Math.max(front,back),index:F.rooms.length+(F.rooms.length>=3?1:0)};
  r.locked=kind==="chem"||kind==="bio";
  F.rooms.push(r);
  function B(m,u,h,t,w,v,l){box(m,c+u,y+h,front-dir*t,w,v,l)}
  function solid(u,t,w,l){hit(c+u-w/2,c+u+w/2,front-dir*t-l/2,front-dir*t+l/2)}
  B(dayTile,0,-.08,depth/2,width,.16,depth);
  B(0xe9ebe7,0,high+.065,depth/2,width,.13,depth);
  for(let s of [-1,1]){
   B(0xf8f6ed,s*(width/2-.045),high/2,depth/2,.09,high,depth-.002);
   B(trim,s*(width/2-.09),.077,depth/2,.024,.154,depth-.14);
   solid(s*(width/2-.045),depth/2,.09,depth);
   let q=width/2-.56;
   B(tile,s*(.56+q/2),high/2,.073,q,high,.146);
   B(0xc2d6df,s*(.56+q/2),.534,-.015,q,1.066,.031);
   B(trim,s*(.56+q/2),.081,-.035,q,.162,.022);
   solid(s*(.56+q/2),.073,q,.146);
   B(steel56,s*.55,1.135,.066,.088,2.27,.192);
   soft(c+s*(.56+q/2),y,front+dir*.02,q,rot,.36)
  }
  B(tile,0,(high+3.02)/2,.073,1.12,high-3.02,.146);
  lightsOver56(dx,y,front,rot,1.12,.146,.77,r.locked);
  r.door=swingLeaf(r,dx,dir,1,front,-1,r.locked?'fixedLab':'first');
  if(r.locked){
   solid(0,.072,1.17,.18);
   // No proximity trigger, even if the player runs or jumps towards the door.
   hit(a+.04,b-.04,r.lo+.05,r.hi-.05);
   pane(labGlass67(),dx,y+2.626,front-dir*.111,1.02,.69);
   B(0x999b9a,.38,1.22,.003,.275,.063,.03);
   B(0x866d4a,.34,1.17,-.026,.064,.097,.042)
  }else swings.push(r.door);
  // Real rear glazing and tiled spandrels; leave an opaque centre pier.
  solid(0,depth-.08,width,.16);
  if(kind==="solidCourt86"){
   B(tile,0,high/2,depth-.08,width,high,.16);
   B(blue,0,.54,depth+.01,width-.54,.75,.042);
   for(const side of [-1,1])for(let j=0;j<3;j++)fixture(c+side*width*.25,front-dir*(1.37+j*(depth-2.74)/2),YG);
   return
  }
  B(tile,0,.52,depth-.08,width,1.04,.16);
  B(blue,0,.54,depth+.01,width-.54,.75,.042);
  B(tile,0,high-.182,depth-.08,width,.364,.16);
  B(white,0,1.04,depth-.09,width-.25,.053,.27);
  const wing=width/2;
  for(let side of [-1,1]){
   const solidMid=kind==='chem'?2.41:name?1.45:.33;
   const span=wing-.33-solidMid,u=side*(solidMid+span/2),h=high-1.404;
   if(solidMid>.33)B(tile,side*(solidMid-.33)/2,1.04+h/2,depth-.08,solidMid-.33,h,.16);
   for(let k of [-1,1])B(tile,u+k*(span/2+.165),1.04+h/2,depth-.08,.33,h,.16);
   const n=Math.ceil(span/1.14);
   for(let j=0;j<=n;j++)B(dark,u+span*(j/n-.5),1.04+h/2,depth-.08,.041,h,.098);
   B(dark,u,high-.84,depth-.08,span,.058,.094);
   if(!r.locked)port68(c+u,back,0,-dir,span/2-.11,y,1.09,'first');
   pane(r.locked?labGlass67():glass,c+u,y+1.04+h/2,back+dir*.08,span,h);
   for(let j=0;j<3;j++)fixture(c+u,front-dir*(1.37+j*(depth-2.74)/2),YG);
  }
  if(!name)return;
  const sea=0x347976,cream=0xd5dfdd,ink=0x374b53;
  if(kind==='chem'){
   // Paired bench islands separated by a wide centre aisle.
   for(const side of [-1,1]){
    for(let i=0;i<3;i++){
     let u=side*width*.235,t=2.47+i*(depth-5.28)/2,w=width*.319;
     B(cream,u,.403,t,w-.12,.805,1.07);B(ink,u,.852,t,w,.092,1.15);
     B(sea,u,.073,t,w-.1,.145,1.11);solid(u,t,w,1.15);
     for(let j=0;j<4;j++){
      let h=u+w*(j-1.5)/4;
      for(let face of [-1,1]){
       B(sea,h,.473,t+face*.542,w/4-.063,.59,.035);
       B(light,h,.674,t+face*.57,.24,.034,.027);
       put(cylGeo,ink,c+h,y+.462,front-dir*(t+face*.875),.44,.069,.44);
       B(alloy,h,.215,t+face*.875,.066,.43,.066);
       put(cylGeo,0x617783,c+h,y+.035,front-dir*(t+face*.875),.313,.05,.313);
      }
     }
     B(0xb8d1d2,u,.901,t,.61,.027,.42);B(0x233b46,u,.92,t,.52,.012,.33);
     B(alloy,u+.28,1.08,t,.038,.35,.041);B(alloy,u+.17,1.24,t,.24,.038,.04);
     B(alloy,u+.063,1.199,t,.032,.098,.033)
    }
   }
   B(ink,0,1.98,depth-.19,4.36,1.55,.07);B(0x204942,0,1.98,depth-.24,4.26,1.46,.039);
   B(0xb8c9c9,0,1.2,depth-.29,4.38,.055,.13)
  }else{
   for(let s of [-1,1])for(let i=0;i<5;i++){
    let u=s*(width/2-.44),t=1.31+i*(depth-2.62)/4;
    B(cream,u,1.15,t,.63,2.30,1.63);solid(u,t,.69,1.64);
    for(let k of [-1,1]){
     B(sea,u-s*.32,.416,t+k*.395,.033,.725,.761);
     B(light,u-s*.36,.56,t+k*.094,.04,.135,.032)
    }
    B(ink,u-s*.332,1.52,t,.025,1.39,1.53);
    for(let j=0;j<3;j++){
     B(cream,u-s*.38,.882+j*.445,t,.15,.037,1.55);
     for(let k=0;k<3;k++){
      let v=t+.465*(k-1);
      B([0x86babc,0x99a9ae,0xd8cdac,0x9aaf9a][(k+i+j+r.index)%4],u-s*.38,1.05+.445*j,v,.115,.273,.418);
      B(white,u-s*.444,1.06+.445*j,v,.016,.082,.174)
     }
    }
   }
  }
 }
 const cutA=-I+I*.55,cutB=-I+I*1.10;
 console.debug('[fit] hallrooms',Math.round(performance.now()-_ft0));
 hallRoom(-I,cutA,BN,-1,BD,'生物实验器材室 1','bio');
 hallRoom(cutA,cutB,BN,-1,BD,'生物实验器材室 2','bio');
 F.labDepth=BD*.91;
 hallRoom(cutB,I,BN,-1,F.labDepth,'化学实验室','chem');
 pad(cutB,I,BN+F.labDepth,BS);

 // Retain the east stair infill.
 const blankWall=(a,b,c,d)=>{
  rect(tile,a,b,c,d,y,-y-.18);
  rect(0x94abb9,a-.006,b+.006,c-.006,d+.006,y,.86);
  rect(trim,a-.012,b+.012,c-.012,d+.012,y,.114);
  hit(a,b,c,d)
 };
 // Bring the B stair cheek out to the adjacent office facade; do not intrude into the lobby.
 if(J>O){
  const zRear=BN-BD,top=4*H+cfg.rise+.96;
  for(const s of [-1,1]){
   const a=Math.min(s*O,s*J),b=Math.max(s*O,s*J);
   pad(a,b,zRear,BB);hit(a,b,zRear,BB);
   rect(tile,a,b,zRear,BB-.17,y-.19,top-y+.19);
   rect(tile,a,b,BB-.17,BB,y-.19,-y+.01);
   rect(white,a-.016,b+.016,zRear-.041,BB-.163,top,.075);
   for(let j=0;j<=4;j++)rect(tile,a,b,zRear-.018,zRear,j*H-.207,.142)
  }
 }else {rect(tile,-O-.085,-O+.085,BB-run,BB,YG,H);hit(-O-.085,-O+.085,BB-run,BB)}
 console.debug('[fit] labsstairs',Math.round(performance.now()-_ft0));
 display56(F,hit);console.debug('[fit] display',Math.round(performance.now()-_ft0));
 westOffice(-1,y);console.debug('[fit] west',Math.round(performance.now()-_ft0));
 console.debug('[fit] displaywest',Math.round(performance.now()-_ft0));
 halls=[];
 const _lecSeed=rng;
 let _lecFinish=null,_lecSeed2=0,_lecSeed3=0;
 pendingDetailTasks.push(()=>{
  const keepSeed=rng;rng=_lecSeed;
  _lecFinish=lectureFinish();lectureRoom(-1,_lecFinish);_lecSeed2=rng;rng=keepSeed;
 });
 pendingDetailTasks.push(()=>{
  const keepSeed=rng;rng=_lecSeed2;
  lectureRoom(0,_lecFinish);_lecSeed3=rng;rng=keepSeed;
 });
 pendingDetailTasks.push(()=>{
  const keepSeed=rng;rng=_lecSeed3;
  lectureAccess();activityTop(_lecFinish);rng=keepSeed;
 });
 pendingDetailTasks.push(()=>{
  const keepSeed=rng;
  for(const s of [-1,1]){
   let m=J+(cfg.B+cfg.officeWidth)/2;
   hallRoom(s*J,s*m,BN,1,BD);hallRoom(s*m,s*(J+cfg.B+cfg.officeWidth),BN,1,BD);
   let far=O+2*cfg.A+(s<0?4.6:0);
   hallRoom(s*O,s*((O+far)/2),AN,1,D);hallRoom(s*((O+far)/2),s*far,AN,1,D);
   hallRoom(s*gapEdge,s*AL,AE-setback77,1,D-setback77,"","solidCourt86");pad(s*gapEdge,s*AL,AE-setback77,AE);gallery77(s,AE-setback77)
  }
  rng=keepSeed;
 });
 console.debug('[fit] roomsloop',Math.round(performance.now()-_ft0));
 // Ground staircases share the same turning landings, tracks and walls as the flights above.
 story=-1;
 for(let p of F.cores){
  if(!p.triple)pad(p.a,p.b,p.z0-p.span,p.z0);
  stairs(p.a,p.b,p.z0,p.s,YG,p.triple,p.label)
 }
 story=5;
 for(let p of F.cores){
  box(teal,(p.a+p.b)/2,y+2.81,p.z0+.02,1.42,.35,.085);
  pane(way89('楼梯   ↑ 2F'),(p.a+p.b)/2,y+2.81,p.z0+.07,1.37,.335)
 }
 for(let g of layoutsOutside)makeOutside(g);
 flagCourt();plaza();buildExit();console.debug('[fit] end',Math.round(performance.now()-_ft0))
}

function lowerMove(X,Z){
 if(!ground&&Math.abs(y)>.01)return false;
 function set(h,low){
  if(Math.abs(y-h)<.25){x=X;z=Z;y=h;ground=low;dirty=true}
  return true
 }
 for(const g of first.outside){
  if(g.front){
   const old=frontHeight(g,x,z),h=frontHeight(g,X,Z,.25);
   const [,t]=fanLocal(g,X,Z),[,prevT]=fanLocal(g,x,z);
   if(ground&&y===first.y&&prevT<g.len&&t<g.len){
    // Walking under the gallery or the high end of the stair is not climbing it.
    const ceiling=frontHeight(g,X,Z);
    if(ceiling!=null&&ceiling-first.y<2.13)return true;
    continue
   }
   if(h!=null)return set(h,h<0);
   if(old!=null&&Math.abs(y-old)<.24){
    if(t>g.len&&prevT>g.len-.2)return set(first.y,true);
    if(Z>=g.back||ground)return true
   }
   continue
  }
  const [t,u]=stairXY(g,X,Z),[ot,ou]=stairXY(g,x,z),len=g.end-g.start;
  if(!(t>=0&&t<=len&&u>=g.a&&u<=g.b||ot>=0&&ot<=len&&ou>=g.a&&ou<=g.b))continue;
  if(ground&&y===first.y&&ot<len&&t<len){
   if(t>=0&&u>=g.a&&u<=g.b&&sideHeight(g,t)-first.y<2.13)return true;
   continue
  }
  if(u<g.a+.28||u>g.b-.28)return true;
  return set(sideHeight(g,t),t>0)
 }
 for(const {a,b,z0,cuts,triple,span,flightRun} of first.cores){
  const t=z0-Z,ot=z0-z,up=X<cuts[1]||triple&&X>cuts[2];
  if(!ground&&(up||t>.28))continue;
  if(!(X>=a&&X<=b&&t>=0&&t<=span||x>=a&&x<=b&&ot>=0&&ot<=span))continue;
  // The space under the returning run is open only at ground level.
  if(!triple&&ground&&Math.abs(y-first.y)<.17&&X>cuts[1]+.26&&x>cuts[1]+.26){
   if(t>flightRun-.56&&X<=b+.15)return true;
   return false
  }
  if(X<a+.31||X>b-.31||t<flightRun+.25&&cuts.some(m=>Math.abs(X-m)<.32)||t>span-.39)return true;
  const u=clamp(t/flightRun,0,1);
  return set(first.y*(up?1-u*.5:u*.5),t>0||up)
 }
 return false
}
function firstName(){
 if(ground&&pond76(x,z)===2)return '一楼 · 屈原池浅水区 · 朝栏杆跳出';
 if(ground&&channel68(x,z))return '一楼 · 浅水区 · 朝岸跳跃';
 const R=first.rear;
 if(first.moat){
  const {M,L,C,S,N,sides}=first.moat;
  if(Math.abs(x)>C)return '一楼 · 环校道';
  if(z>S-4.1&&z<S+.1&&Math.abs(x)>O+.6&&Math.abs(x)<L)return '一楼 · A 栋背面河湾';
  if(Math.abs(x)>=L&&z<S)return '一楼 · 沿河步道';
  if(Math.abs(x)>=M-.14&&sides.some(([k,h])=>Math.abs(k-z)<h))return '一楼 · 跨河石桥'
 }
 if(R&&z<R.wall-.03&&!inAnnex(x,z)&&!exitAt(x,z)){
  if(z<R.line-9)return '一楼 · 北侧路沿';
  if(z<R.line)return '一楼 · 楼后林荫道';
  if(Math.abs(x)>LT.half)return x<0?'一楼 · 楼后西庭':'一楼 · 楼后日晷'
 }
 if(inYard63(x,z))return x<0?"一楼 · 西坪木亭":"一楼 · 东坪石书";
 const e=exitAt(x,z);
 if(e)return '一楼 · '+(e.s<0?'左':'右')+(e.z-z<.68?'上三级':e.z-z<e.down?'侧通透平台':'下六级');
 const r=first.rooms.find(r=>x>r.a&&x<r.b&&z>=r.lo&&z<=r.hi);
 if(r)return '一楼 · '+(r.name||'空房 '+String(r.index+1).padStart(2,'0'));
 for(let p of first.cores)if(x>=p.a&&x<=p.b&&z<=p.z0&&z>=p.z0-p.span)return p.label+' · 1–2F';
 if(Math.abs(x)<I&&z>=BS&&z<=AS)return '一楼 · 屈原池';
 if(Math.abs(x)<gapEdge&&z>AS&&z<AE)return '一楼 · '+(x<0?'左':'右')+'通道';
 if(layout.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return '一楼 · 连廊';
 return '一楼 · 楼外'
}
