function activityTop(mat){
 const {half:w,depth:d}=LT, y=2*H+courtRise;
 courtEntry(w);
 rect(tile,-w,w,BT-d,BT,y-.23-courtRise,.2+courtRise);
 rect(dayTile,-w,w,BT-d,BT,y-.03,.03);
 const roof90=material('lt-roof90',1536,1536,(g,W,H)=>{
  // Continuous blue-grey finish, pale perimeter and small central patch.
  g.fillStyle='#646989';g.fillRect(0,0,W,H);
  g.fillStyle='#747fa6';g.fillRect(95,86,W-190,H-172);
  let seed=904;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<760;i++){
   const x=rnd()*W,y=rnd()*H,r=20+rnd()*126;
   const wash=g.createRadialGradient(x,y,0,x,y,r);
   wash.addColorStop(0,i%2?'rgba(234,222,219,.051)':'rgba(36,41,58,.061)');
   wash.addColorStop(1,'transparent');g.fillStyle=wash;g.fillRect(x-r,y-r,r*2,r*2)
  }
  g.strokeStyle='#c2c7d3';g.lineWidth=14;g.strokeRect(95,86,W-190,H-172);
  g.fillStyle='#ba999e';g.fillRect(W/2-46,H/2-65,92,130);
  g.fillStyle='#d1b7b4';g.fillRect(W/2-41,H/2-60,82,120);
  for(let i=0;i<65000;i++){
   g.fillStyle=i%2?'#30334b2b':'#fff8ed26';
   g.fillRect(rnd()*W,rnd()*H,.6+rnd()*2,.6+rnd()*1.6)
  }
  noise(g,W,H,21)
 });
 put(planeGeo,roof90,0,y+.005,BT-d/2,2*w,d,1,0,-PI/2);
 solidRail(-w,BT-d,w,BT-d,y);
 // Cap the seam over the lower hall, below the upper rake.
 rect(tile,-w,w,BT-d,BT-d+.22,-.225,.235);
 rect(tile,-w,w,BT-.22,BT,-.225,.225);
 for(let s of [-1,1]){
  rect(tile,s*w,s*(w-.22),BT-d,BT,-.225,.235);
  solidRail(s*w,BT-d,s*w,BT,y);

  for(let j=0;j<3;j++){
   const z=BT-5.83-j*2.32;
   for(let a=0;a<4;a++)box(mat.desk,s*(w-.285-a*.127),y+.45,z,.112,.067,2.22);
   for(let k of [-1,1]){
    box(0x334951,s*(w-.48),y+.21,z+k*.81,.375,.424,.091);
    box(0x4c6772,s*(w-.48),y+.405,z+k*.81,.518,.052,.12)
   }
   put(planeGeo,contact,s*(w-.48),y+.009,z,.94,3.1,1,0,-PI/2)
  }
 }
 box(tile,0,3*H-.415,BT,2*w,.49,.31);
 box(teal,0,3*H-.563,BT,3.34,.454,.398);
 pane(way89('四楼 · 活动坪'),0,3*H-.563,BT+.202,3.19,.43);
 pane(way89('B 栋 · 四楼'),0,3*H-.563,BT-.202,3.19,.43,PI);
 box(tile,0,H-.114,BT+.027,2*w,.223,.14);
 box(blue,0,H+.47,BT+.036,2*w,.85,.072);
 box(white,0,H+.929,BT+.044,2*w,.068,.096)
}
function mapAnnex(g,draw,tag,fl){
 const {half:w,depth:d}=LT;
 draw(-w,w,BT-d,BT,fl===2?'#6cc5b1':fl===1?'#7c95a0':'#dbad73');
 if(fl<1){
  for(const [c,n] of LT.blocks)for(let j=0;j<LT.rows;j++){
   if(sideGap(fl,c,j))continue;
   const t=BT-fromScreen(fl,LT.first+j*LT.pitch+.7);
   draw(c-n*LT.seat/2,c+n*LT.seat/2,t-.64,t,'#895338')
  }
  if(fl===0)sideMap(g,draw);
  for(const s of [-1,1])draw(s*w-.43,s*w+.43,BT-LT.door-1,BT-LT.door+1,'white');
  const stage=BT-d+1;draw(-4,4,stage-.5,stage+.5,'#354955')
 }else if(fl===2){
  draw(-w,w,BT-.15,BT+.15,'#426992');for(const s of [-1,1])draw(s*courtGate-.5,s*courtGate+.5,BT-.28,BT+.28,'#ffdb84');
  g.strokeStyle='#def3e8';g.lineWidth=.27;g.strokeRect(-w+1.35,BT-d+1.35,2*w-2.7,d-2.7);
  g.beginPath();g.arc(0,BT-d/2,2,0,2*PI);g.stroke()
 }
 tag('B',0,BT-1.05)
}
const bayRise=.15,bayRun=.36;
const bayDepth=3.38;
function restBay(s){
 const {w,outer}=sidePlan(),cx=s*(w+outer)/2,depth=bayDepth,cz=BT-depth/2,inset=depth*Math.tan(5*PI/180);
 const poly=[[s*w,BT],[s*outer,BT],[s*(outer-inset),BT-depth],[s*(w+inset),BT-depth]];
 return {cx,cz,depth,inset,w,outer,poly,seats:[-1,1].map(k=>({x:cx+k*.98,z:cz,y:H+2*bayRise,look:-k*PI/2}))}
}
function inRestBay(X,Z){
 const t=BT-Z;if(t<0||t>bayDepth)return false;
 const {w,outer,inset,depth}=restBay(1),m=inset*t/depth+.1;
 return t<=depth-.1&&Math.abs(X)>=w+m&&Math.abs(X)<=outer-m
}
function buildRestBays(){
 const {plate,finish}=stairWorks(),round=new T.CylinderGeometry(.5,.5,1,40);
 for(const s of [-1,1]){
  const {cx,cz,poly,seats,inset,depth}=restBay(s);
  const deck=H+2*bayRise;
  const cut=bayRun*inset/depth;
  const p=[poly[0][0]+s*cut,BT-bayRun],q=[poly[1][0]-s*cut,BT-bayRun];
  plate(dayTile,[poly[0],poly[1],q,p],H+bayRise,.2+bayRise);
  plate(dayTile,[p,q,poly[2],poly[3]],deck,.2+2*bayRise);
  for(const [j,L,R] of [[0,poly[0],poly[1]],[1,p,q]]){
   const top=H+(j+1)*bayRise,w=Math.abs(R[0]-L[0])-.19;
   box(0xb5babc,cx,top-bayRise/2,L[1]+.002,w,bayRise,.009);
   box(j?0xb68b42:dark,cx,top+.002,L[1]-.045,w,.004,.033)
  }
  plate(0xe4e8e8,poly,2*H,.205);
  fixture(cx,cz,H);
  const glazing=glass.clone();glazing.opacity=.24;
  const head=H-.49,sill=.97+2*bayRise,bar=head-.47;
  for(let i=1;i<4;i++){
   const [a,b]=poly[i],[c,d]=poly[(i+1)%4];
   const len=Math.hypot(c-a,d-b),angle=-Math.atan2(d-b,c-a);
   const strip=(m,lo,hi,width,span=len,t=.5)=>put(boxGeo,m,a+(c-a)*t,H+(lo+hi)/2,b+(d-b)*t,span,hi-lo,width,angle);
   const mx=(a+c)/2,mz=(b+d)/2,sg=Math.sign((d-b)*(mx-cx)-(c-a)*(mz-cz));
   port68(mx,mz,sg*(d-b)/len,-sg*(c-a)/len,len/2-.14,deck,.99,'balcony');
   strip(tile,-.17,sill-.06,.184,len+.035);
   strip(blue,sill-.86,sill-.16,.191,len-.24);
   strip(white,sill-.06,sill,.224);
   strip(tile,head,H-.185,.184,len+.035);
   box(tile,a,H+(head+sill)/2,b,.205,head-sill,.205);
   if(i===3){
    // Mirrored inner edge against the lecture hall, no frame or glazing.
    strip(tile,sill,head,.184,len+.035);
    box(tile,c,H+(head+sill)/2,d,.205,head-sill,.205);
    continue
   }
   pane(glazing,(a+c)/2,H+(head+sill)/2,(b+d)/2,len-.14,head-sill,angle);
   for(const h of [sill+.035,bar,head-.035])strip(dark,h-.035,h+.035,.092,len-.15);
   const n=Math.max(2,Math.round(len/1.07));
   for(let j=0;j<=n;j++)strip(dark,sill,head,.092,.062,(.112+(len-.224)*j/n)/len);
  }
  const disc=(x,m,h,d,t)=>put(round,m,x,deck+h+t/2,cz,d,t,d);
  disc(cx,0x87959d,0,.52,.055);
  disc(cx,0xe0e0d7,.055,.21,.603);
  disc(cx,0x8496a3,.658,.63,.04);
  disc(cx,0xc1b9a9,.698,.94,.055);
  disc(cx,0xf4f0df,.753,.93,.018);
  for(const q of seats){
   disc(q.x,0x798996,0,.395,.045);
   disc(q.x,0xd3d9db,.045,.44,.32);
   disc(q.x,0x426995,.365,.445,.03);
   disc(q.x,0xf4f0df,.395,.46,.055)
  }
 }
 finish()
}

function standard(f){
 story=f;let y=f*H,n=f+2,A=cfg.A,B=cfg.B;
 const name=(b,j)=>b+n+'0'+j;
 if(f<5){
  // Extra circulation space at both B stairheads. Keep the centre hall at its original depth.
  hallway(-J,J,BT,BN,y);
  let xb=-I;
  for(let [w,t,k] of [[B,1,2],[B,1,3],[cfg.officeWidth,2,0],[B,1,4]]){room(xb,xb+w,BN,-1,y,t,t===1?name('B',k):'办公室');xb+=w}
  room(I-bWashWidth(),I,BT,1,y,3,'卫生间',5.5+BT-BB);
  westOffice(f,y);
  if(f===1)buildRestBays();else if(f>2)rail(-sidePlan().outer,BT,I-bWashWidth(),BT,y);else if(f===2){rail(-sidePlan().outer,BT,-LT.half,BT,y);rail(LT.half,BT,I-bWashWidth(),BT,y)}
  for(let s of [-1,1]){
   let rim=I;
   slab(s*rim,s*J,BB,BT,y);
   if(s<0)rect(tile,-I-.09,-I,BB,BT,y,H);
   // The WC side wall is now continuous to the stairhead.
   stairs(s*I,s*O,BB,-1,y,false,'B 栋楼梯');
   // J moves only the outboard wing, leaving the stair and bridge aligned.
   if(J>O)rect(tile,s*O,s*J,BB-.18,BB,y-.18,H+.18);
   let outer=J+cfg.officeWidth+B;
   if(f===4)terrace(s,outer,y);
   else{
    room(s*J,s*(J+cfg.officeWidth),BN,1,y,2,'办公室');
    room(s*(J+cfg.officeWidth),s*outer,BN,1,y,1,name('B',s<0?1:5));
    hallway(s*O,s*outer,BN,BN+U,y);
    // Both faces share an open corner; keep the classroom and bridge ends.
    rail(s*outer,BN,s*outer,BN+U,y,false,U,1);
    rail(s*O,BN+U,s*outer,BN+U,y,false,outer-O,s);
   }
   if(f===4){
    slab(s*I,s*O,BN,AN,y,true);
    parapet(s*I,BS,s*I,AZ,y);
    parapet(s*O,BN+U,s*O,AN-D,y);
   }else{
    hallway(s*I,s*O,BN,AN,y);
    rail(s*I,BS,s*I,AZ,y,true,3.8);
    rail(s*O,BN+U,s*O,AN-D,y,true,3.8);
   }
  }
 }
 for(let s of [-1,1]){
  if(f===5){
   rail(s*I,AN,s*I,AZ,y,false);
   rail(s*I,AN,s*O,AN,y,true);
  }
  let a=O+2*A+(s>0&&f<5?wcWidth:4.6);
  room(s*O,s*(O+A),AN,1,y,1,name('A',s<0?2:7));
  room(s*(O+A),s*(O+2*A),AN,1,y,1,name('A',s<0?1:8));
  room(s*(O+2*A),s*a,AN,1,y,3,'卫生间');
  hallway(s*I,s*a,AN,AZ,y);
  rail(s*a,AN,s*a,AZ,y,false);
  if(Math.abs(I-AL)>.26)rail(s*I,AZ,s*AL,AZ,y,false);
  rail(s*AT,AZ,s*a,AZ,y,false);
  hallway(s*AL,s*AB,AZ,AE,y);
  rail(s*AL,AZ,s*AL,AS,y,true);
  // Turn the side stairs around. Enter through the lateral vestibule beside the utility rooms.
  stairs(s*AB,s*AT,sideEntry,-1,y,false,'A 栋侧梯');
  const uw=Math.min(3.25,(AF-sideEntry-cfg.apron)/3),u0=AF-3*uw;
  rect(tile,s*(AB+storeDepth),s*AT,u0-.08,u0+.08,y,H);
  hallway(s*AB,s*AT,sideEntry,u0,y);
  if(f){
  rect(tile,s*(AT-.085),s*(AT+.085),sideEntry,u0,y,H);
  pane(way89('楼梯间'),s*(AT-.093),y+1.67,(sideEntry+u0)/2,1.11,.37,-s*PI/2);
  }else{
   addWing(s,u0);
  }
  box(teal,s*(AB-.11),y+H-.38,(sideEntry+u0)/2,.16,.41,1.35);
  pane(way89('楼梯  '+n+'F'),s*(AB-.2),y+H-.38,(sideEntry+u0)/2,1.31,.38,-s*PI/2);
  box(tile,s*AB,y+H-.17,(sideEntry+u0)/2,.16,.34,u0-sideEntry);
  for(let j=0;j<3;j++)makeStore(s,y,u0+uw*(j+.5),uw,j);
  room(s*3.6,s*(3.6+A),AE,1,y,1,name('A',s<0?4:5));
  room(s*(3.6+A),s*(3.6+2*A),AE,1,y,1,name('A',s<0?3:6));
  room(s*(3.6+2*A),s*AL,AE,1,y,2,'办公室');
 }
 hallway(-AB,AB,AE,AF,y);
 if(f)rail(-AB,AF,AB,AF,y,false,3.59);
 stairs(-3.6,3.6,AE,-1,y,true,'A 栋中央楼梯');
}
const grass=coat75(new T.MeshLambertMaterial({color:0x85a457}),'lawn'),hues=[0x50844a,0x3b7851,0x689849,0x739b4f,0x41765b];
const contact=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,128,g=>{let f=g.createRadialGradient(64,64,0,64,64,63);f.addColorStop(0,'#162e21a8');f.addColorStop(.62,'#162d204a');f.addColorStop(1,'#162e2100');g.fillStyle=f;g.fillRect(0,0,128,128)})});
function groundShade(x,z,w,d){put(planeGeo,contact,x,YG-.03,z,w,d,1,0,-PI/2)}
function tree(x,z,h){
 dapple75.stem(x,z,h,h*.032);
let y=YG-.085;groundShade(x,z,h*1.5,h*1.38);
 trunk77(0x66533d,V(x,y,z),V(x,y+h*.81,z),h*.07);
 let col=hues[Math.floor(rand()*hues.length)];
 for(let j=0;j<14;j++){
 if(h>5&&j>4)break;let a=j*2.399,d=h*.27*rand(),s=(.22+.28*rand())*h;
 
 const Q75=V(x+d*Math.sin(a),y+h*(.5+rand()*.38),z+d*Math.cos(a));
 branch75(0x564739,V(x,y+h*(.31+j%3*.09),z),Q75,h*.011);
 for(let t of [-1,1])branch75(0x564739,Q75.clone().lerp(V(x,y+h*(.31+j%3*.09),z),.32),Q75.clone().add(V(s*.23*t*Math.cos(a),s*.18,s*.23*t*Math.sin(a))),h*.005);
dapple75.crown(Q75.x,Q75.z,Q75.y-y,s);
 put(h>5?rockGeo:treeGeo,j%3?col:hues[j%5],Q75.x,Q75.y,Q75.z,s,s*1.04,s,a,.34)
 }
}
// A 栋前广场与二层平台。+Z 为广场方向，所有外梯共享同一组几何与通行参数。
const gapEdge=7.7,flagBase=6.15,flagTip=3.75,flagDepth=1.95;
let apronZ,edgeX,benchZ,leanOut=false,sitting=null;
function extPlan(){
 apronZ=AF;edgeX=AT+5.25;benchZ=AF-.63;
 sitting=null
}
// Local +u points outwards from the school's centreline. The lower run fans out
// towards the plaza; the second run is perpendicular and climbs back inwards.
// U increases away from the centre of the façade; t follows the lower flight.
// Its top edge cuts the landing at the same angle as the nosings at the entrance.
// Coordinates run from the corridor to the plaza. A common setting-out plan
// drives the two mirrored meshes, their walking surfaces and both maps.
function frontLayout(s){
 const hi=Math.round(2*N*.41),lo=2*N-hi,mid=-(H-.075)*hi/(2*N);
 const root=AB-5.6,a=root+hi*.365,back=AF+2.02,start=back+3.16;
 const angle=20*PI/180,c=Math.cos(angle),sn=Math.sin(angle);
 const neck=a+1.14,w=3.54,b=neck+w*c,len=lo*.351,inside=1.48,outside=3.48;
 return {front:true,s,root,a,b,neck,back,start,w,c,sn,mid,hi,lo,len,inside,outside,end:start+len*c+inside*sn}
}
function fanPoint(g,q,t){
 return [g.s*(g.neck+q*g.c+t*g.sn),g.start+t*g.c-q*g.sn]
}
function fanLocal(g,X,Z){
 const u=g.s*X-g.neck,d=Z-g.start;
 return [u*g.c-d*g.sn,u*g.sn+d*g.c]
}
function fanBand(g,t,T,inset=0){
 const edge=d=>[fanPoint(g,inset-g.inside*d/g.len,d),fanPoint(g,g.w-inset+g.outside*d/g.len,d)];
 return [...edge(t),...edge(T).reverse()]
}
function landing(g){
 return [[g.s*g.neck,g.back],[g.s*g.b,g.back],fanPoint(g,g.w,0),fanPoint(g,0,0)]
}
function frontHeight(g,X,Z,margin=0){
 const u=g.s*X;
 if(Z<g.back||Z>g.end)return null;
 const [q,t]=fanLocal(g,X,Z);
 if(t>=0&&Z>=g.start-g.sn*g.w){
  const k=t/g.len;
  return k<=1&&q>=margin-g.inside*k&&q<=g.w-margin+g.outside*k?g.mid+(first.y-g.mid)*k:null
 }
 if(Z>g.start||u<g.root-3.6+margin||u>g.b-margin)return null;
 if(Z<g.back+margin&&u>g.root-margin||Z>g.start-margin&&u<g.neck+margin)return null;
 return g.mid*clamp((u-g.root)/(g.a-g.root),0,1)
}
function sideHeight(g,t){
 if(t<=g.top)return g.mid*clamp(t/g.top,0,1);
 return g.mid+(first.y-g.mid)*clamp((t-g.turn)/(g.end-g.start-g.turn),0,1)
}
function frontMap(g,paint,polygon){
 const {root,s,a,back,start,hi,lo}=g;
 paint(s*(root-3.6),s*root,AF,start,'#fff1ce');
 paint(s*a,s*g.neck,back,start,'#ffd481');
 polygon(landing(g),'#ffd481');
 for(let j=0;j<hi;j++)paint(s*(root+(a-root)*j/hi),s*(root+(a-root)*(j+1)/hi),back,start,j%2?'#ffdb97':'#c29048');
 for(let j=0;j<lo;j++)polygon(fanBand(g,g.len*j/lo,g.len*(j+1)/lo),j%2?'#ffdb97':'#c29048')
}
// The outer edge of the gallery now flares diagonally up to the stair head.
function sideFill({s,start,b,outer,taperEnd}){
 return [[s*outer,b],[s*start,b],[s*outer,taperEnd]]
}
function onSideFill(g,X,Z){
 if(Z<g.b||Z>g.taperEnd)return false;
 const u=g.s*X;
 return u>=g.outer&&u<=g.outer+(g.start-g.outer)*(g.taperEnd-Z)/(g.taperEnd-g.b)+1e-6
}
function sideMap(g,paint){
 const {s,start,end,a,b,top,turn}=g;
 paint(s*(start+top),s*(start+turn),a,b,'#fff1ce');
 for(let [l,r,n] of [[start,start+top,g.hi],[start+turn,end,g.lo]]){
  for(let j=0;j<n;j++)paint(s*(l+(r-l)*j/n),s*(l+(r-l)*(j+1)/n),a,b,j%2?'#ffdb97':'#c29048')
 }
}
function mapFace(ctx,vertices,fill,scale=1,dx=0,dz=0){
 ctx.beginPath();
 for(let [x,z] of vertices)ctx.lineTo(dx+x*scale,dz+z*scale);
 ctx.closePath();ctx.fillStyle=fill;ctx.fill()
}

// Batch by finish instead of making a mesh per tread. All end cuts are plumb,
// including both ends of a skewed or tapered slab. Point format is [X,Z,elevation].
function stairWorks(){
 const bins=new Map();
 function plate(mat,poly,top,thickness){
  if(!bins.has(mat))bins.set(mat,[]);
  const out=bins.get(mat);
  let p=poly.map(([x,z],i)=>[x,Array.isArray(top)?top[i]:top,z]);
  let q=p.map(([x,y,z],i)=>[x,y-(Array.isArray(thickness)?thickness[i]:thickness),z]);
  if((p[1][0]-p[0][0])*(p[2][2]-p[0][2])>(p[1][2]-p[0][2])*(p[2][0]-p[0][0])){p.reverse();q.reverse()}
  const quad=(a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
  // Convex caps: stair sections use quads, the gallery infills use triangles.
  for(let i=1;i<p.length-1;i++){
   out.push(...p[0],...p[i],...p[i+1],...q[0],...q[i+1],...q[i])
  }
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length;quad(p[i],q[i],q[j],p[j])}
 }
 function finish(){
  for(const [mat,vertices] of bins){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
   geo.computeVertexNormals();geo.userData.stair=true;put(geo,mat,0,0,0,1,1,1)
  }
 }
 // The waist slab is continuous under the steps. Narrow nosings and dark
 // risers read as granite rather than floating strips of corridor tile.
 function flight(band,len,n,y,Y){
  const h=(y-Y)/n,d=len/n;
  plate(0xb4b9ba,band(0,len),[y-.115,y-.115,Y-.115,Y-.115],.222);
  for(let j=0;j<n;j++){
   const p=j*d,t=(j+1)*d,top=y-j*h;
   plate(0x858a8b,band(p,t),top-.031,.175);
   plate(stone,band(p,t),top,.038);
   plate(0x555e64,band(t-.061,t-.038,.114),top+.002,.003);
   plate(0xb1b5b4,band(t-.019,t,.098),top+.002,.003)
  }
 }
 // Adjacent segments intersect at one mitre. The tube, the stone coping and
 // the tiled cheek share these vertices, with no pitched box ends sticking out.
 function wall(points){
  const perp=points.slice(1).map(([x,z],i)=>{
   const dx=x-points[i][0],dz=z-points[i][1],l=Math.hypot(dx,dz);
   return [-dz/l,dx/l]
  });
  const joints=points.map((p,i)=>{
   const a=perp[i-1]||perp[i],b=perp[i]||a,k=1+a[0]*b[0]+a[1]*b[1];
   return [(a[0]+b[0])/k,(a[1]+b[1])/k]
  });
  const rim=(i,r)=>[points[i][0]+r*joints[i][0],points[i][1]+r*joints[i][1]];
  const steel=brushedRail;
  for(let i=0;i<perp.length;i++){
   const [x,z,y=0]=points[i],[X,Z,Y=0]=points[i+1];
   const strip=(m,r,lo,hi)=>plate(m,[rim(i,r),rim(i,-r),rim(i+1,-r),rim(i+1,r)],[y+hi,y+hi,Y+hi,Y+hi],hi-lo);
   strip(tile,.105,-.36,.865);
   strip(0xb9c0bf,.12,.863,.916);
   strip(0xf0f2ee,.116,.916,.934);
   const n=Math.ceil(Math.hypot(X-x,Z-z)/1.24);
   for(let j=0;j<n;j++){
    const k=j/n,u=x+(X-x)*k,v=z+(Z-z)*k,base=y+(Y-y)*k;
    tube(steel,u,base+.926,v,u,base+1.081,v,.021)
   }
   tube(steel,x,y+1.082,z,X,Y+1.082,Z,.037);
  }
  const [x,z,y=0]=points.at(-1);tube(steel,x,y+.926,z,x,y+1.081,z,.021)
 }
 return {plate,wall,flight,finish}
}
const stone=rep('floor',3.2,0xa0a5a5,1,3);
function frontStairs(g){
 const {s,root,a,b,back,start,w,mid,hi,lo,len}=g,Y=first.y;
 const {plate,wall,flight,finish}=stairWorks();
 const P=(u,z,h=0)=>[s*u,z,h];
 const upper=(t,T,l=0)=>[P(root+t,back+l),P(root+t,start-l),P(root+T,start-l),P(root+T,back+l)];
 flight(upper,a-root,hi,0,mid);
 plate(stone,upper(a-root,g.neck-root),mid,.338);
 plate(stone,landing(g),mid,.338);
 flight((t,T,l)=>fanBand(g,t,T,l),len,lo,mid,Y);
 const [lip,outer,toe,heel]=fanBand(g,0,len);
 wall([P(flagBase,AF),P(root-3.6,AF),P(root-3.6,start),P(root,start),P(a,start,mid),[...lip,mid],[...heel,Y]]);
 wall([[...toe,Y],[...outer,mid],P(b,back,mid)]);
 // The return gallery forms the high side of the turn; the inner handrail
 // descends on the tiled wall rather than hanging over a gap.
 const rear=[P(root,back),P(root,back+.145),P(a,back+.145),P(a,back)];
 plate(tile,rear,0,[.36,.36,.36-mid,.36-mid]);
 plate(tile,[P(a,back),P(a,back+.145),P(b,back+.145),P(b,back)],0,.36-mid);
 const steel=brushedRail,offset=back+.238;
 tube(steel,s*root,.955,offset,s*a,mid+.955,offset,.034);
 tube(steel,s*a,mid+.955,offset,s*(b-.08),mid+.955,offset,.034);
 for(let j=0;j<7;j++){
  const u=root+(b-.1-root)*j/6,h=.955+mid*Math.min(1,(u-root)/(a-root));
  tube(steel,s*u,h,back+.137,s*u,h,offset,.018)
 }
 const c=s*(g.neck+b)*.5;
 pane(sign('小心台阶','#f5cc54','#503912'),c,mid+.615,back+.151,.83,.28);
 pane(sign('上下楼梯靠右行','#28577c','#fafbfa'),c-s*1.11,mid+.615,back+.151,1.16,.28);
 pane(sign('请勿攀爬','#b3454a','#fff4da'),s*(a+.57),mid+.125,start+.107,.52,.22);
 // Bearings run up to the soffit, not through the walking surface.
 for(const [u,v,h] of [[root-.49,back-.62,0],[g.neck+.42,back+.53,mid]]){
  const x=s*u,top=h-(h===0?.215:.338);
  box(tile,x,(Y+top)/2,v,.5,top-Y,.52);
  box(0xa1aaad,x,Y+.087,v,.545,.174,.55);
  first.barriers.push([x-.25,x+.25,v-.26,v+.26]);
  put(planeGeo,contact,x,Y+.01,v,2.65,2.65,1,0,-PI/2)
 }
 const foot=fanPoint(g,w/2,len*.6);
 put(planeGeo,contact,foot[0],Y+.007,foot[1],13,10,1,s*20*PI/180,-PI/2);
 put(planeGeo,contact,s*a,Y+.006,back+1,12,10,1,0,-PI/2);
 finish()
}
function benchAt(X,Z){
 return Math.abs(Z-benchZ)<.392&&first.benches.some(q=>X>q.l-.14&&X<q.r+.14)
}
// One list of tread edges drives both the visible exit and the walking surface.
const entryRise=.66;
const brushedRail=new T.MeshMatcapMaterial({matcap:tex(256,256,(g,w,h)=>{
 const q=g.createLinearGradient(12,0,58,h);
 for(const [t,c] of [[0,'#657681'],[.17,'#d2dfe4'],[.29,'#fff'],[.34,'#9faeb8'],[.46,'#edf5ff'],[.49,'#687782'],[.53,'#39464f'],[.60,'#a8aaa5'],[.76,'#eef1ef'],[.85,'#87969d'],[1,'#526571']])q.addColorStop(t,c);
 g.fillStyle=q;g.fillRect(0,0,w,h)
})});
function entryGuard(mid,b,z,turn){
 const y=first.y,m=brushedRail,start=z-.055,knee=z-turn-.042,last=b-.065;
 const pipe=(x,h,t,X,H,T,r)=>tube(m,x,y+h,t,X,y+H,T,r);
 const joint=(x,h,t,r)=>put(ballGeo,m,x,y+h,t,2*r,2*r,2*r);
 const post=(x,h,t)=>{
  put(cylGeo,m,x,y+h+.014,t,.126,.028,.126);
  put(cylGeo,m,x,y+h+.05,t,.068,.058,.068);
  pipe(x,h+.04,t,x,h+.94,t,.022)
 };
 post(mid,entryRise/3,start);post(mid,entryRise,knee);
 const n=Math.ceil((last-mid)/1.08);
 for(let i=1;i<=n;i++)post(mid+(last-mid)*i/n,entryRise,knee);
 for(const h of [.192,.423,.654,.94]){
  const r=h===.94?.034:.012,hi=h+entryRise,lo=h+entryRise/3;
  pipe(mid,lo,start,mid,hi,knee,r);
  pipe(mid,hi,knee,last,hi,knee,r);
  joint(mid,hi,knee,r);
  if(h===.94){joint(mid,lo,start,r);joint(last,hi,knee,r)}
 }
 first.barriers.push([mid-.036,mid+.036,knee,start],[mid,b,knee-.043,knee+.043])
}
function buildExit(){
 // One through landing on each side. The last descent meets the lawn exactly.
 const {w,outer,door}=sidePlan(),down=door+1.46;
 first.exits=[-1,1].map(s=>{
  const a=s<0?-outer:w,b=s<0?-w:outer,z=BT,steps=[];
  for(let j=0;j<3;j++)steps.push({t:.34*j,rise:entryRise*(j+1)/3});
  for(let i=0;i<6;i++)steps.push({t:down+i*.34,rise:entryRise-(entryRise+.16)*(i+1)/6});
  const end=steps.at(-1).t,mid=(a+b)/2,turn=steps[2].t;
  rect(dayTile,mid,b,z-turn,z-.14,first.y-.18,.178);
  entryGuard(mid,b,z,turn);
  for(let j=0;j<8;j++){
   const c=steps[j],back=steps[j+1].t,top=first.y+c.rise;
   const limit=j<2?mid:b;
   rect(stone,a,limit,z-back,z-c.t,first.y-.17,c.rise+.133);
   rect(dayTile,a,limit,z-back,z-c.t,top-.037,.037);
   for(const edge of j===2?[c.t+.05,back-.07]:[j<2?c.t+.05:back-.07]){
    rect(j===0||j===2||j===7?0xbd8735:0x485967,a+.035,(edge<turn+.1?mid:b)-.035,z-edge-.017,z-edge+.017,top,.005)
   }
  }
  return {s,a,b,z,end,steps,down,mid,turn}
 });
 first.exit=first.exits[0]
}
function exitAt(X,Z){
 return first.exits?.find(e=>X>=e.a&&X<=e.b&&Z<=e.z&&Z>=e.z-e.end)
}
// Ground-storey ceiling under the real slabs. Keep open courtyards and
// the cut-outs used by stairs free of the limit.
function roof76(X,Z){
 if(!ground||y>first.y+.65)return false;
 const under=([a,b,c,d])=>X>=a-.14&&X<=b+.14&&Z>=c-.14&&Z<=d+.14;
 return layout.some(under)||plans[0].indoor.some(under)
}
// World-space undersides, indexed after room rotations. Rebuilt with the campus.
const overhead85=new Map();
function indexCeilings85(){
 overhead85.clear();
 for(const {geo,m,list} of groups.values()){
  if(geo!==boxGeo||m.transparent)continue;
  for(const tr of list){
   const e=tr.elements,h=Math.abs(e[5]);
   if(h>.75||Math.abs(e[1])+Math.abs(e[9])>.001)continue;
   const w=Math.abs(e[0])+Math.abs(e[8]),d=Math.abs(e[2])+Math.abs(e[10]);
   if(Math.max(w,d)<.76||Math.min(w,d)<.24)continue;
   const a=e[12]-w/2-.125,b=e[12]+w/2+.125,c=e[14]-d/2-.125,r=e[14]+d/2+.125;
   const slab=[a,b,c,r,e[13]-h/2];
   for(let i=Math.floor(a/3);i<=Math.floor(b/3);i++)for(let j=Math.floor(c/3);j<=Math.floor(r/3);j++){
    const k=i*4096+j;
    if(!overhead85.has(k))overhead85.set(k,[]);
    overhead85.get(k).push(slab)
   }
  }
 }
}
function overheadAt85(X,Z,base){
 const list=overhead85.get(Math.floor(X/3)*4096+Math.floor(Z/3));
 let limit=Infinity;
 if(list)for(const [a,b,c,d,h] of list){
  if(h>=base+1.81&&h-.19<limit&&X>=a&&X<=b&&Z>=c&&Z<=d)limit=h-.19
 }
 return limit
}
function ceiling85(){
 if(!flight&&ground&&Math.hypot(x,z-first.cz)<radius53-.5)return Infinity;
 if(flight)return Math.min(flight.ceiling,overheadAt85(x,z,Math.min(flight.base,y)));
 let lim=overheadAt85(x,z,y);
 if(auditorium())return Math.min(lim,ground?-.59:2*H-1.09);
 if(ground)return roof76(x,z)?Math.min(lim,-.465):lim;
 const f=level();
 // The stair opening follows the run, not the nearest storey at mid-flight.
 if(atStairs())return Math.min(lim,y+H-.55);
 if(f<5&&Math.abs(y-f*H)<.34&&!(f===4&&Math.abs(x)>J&&z<BN+U))
   lim=Math.min(lim,(f+1)*H-.51);
 return lim
}
function stopAtSlab76(){
 const cap=Math.max(0,ceiling85()-eye-y-onStage()-wcStep());
 if(dy>cap){dy=cap;v=Math.min(0,v)}
}
// 0 bank, 1 bridge/stone path, 2 shallow water; -1 rail, -2 solid island.
// 3: upper stone terrace. 4: the ledge around the statue.
function stone89(X,t){
 const u=Math.abs(X);
 if(u>5.3||t>lip54(X)+.02)return 0;
 if(t<rear54(X)+1.24||u>4.95&&t<-.9)return -2;
 if(u<1.235&&Math.abs(t+.178)<1.02){
  if(u<.68&&Math.abs(t+.17)<.61)return -2;
  return 4
 }
 return 3
}
function stoneHeight89(zone){return first.y-.16+sill54+(zone===4?2.184-.218:0)}
function pond76(X,Z){
 const t=Z-first.cz,u=Math.abs(X),d=Math.hypot(X,t);
 if(d>=radius53+.35)return 0;
 if(deck52(X,t,RAD+.04)||u<gate54-.24&&t>=radius53-.31)return 1;
 if(d>radius53-.36)return -1;
 if(t<rear54(X)-1.27)return 2;
 const island=stone89(X,t);if(island)return island;
 if(t<=lip54(X)+.22&&u<=5.3)return 1;
 if(t<lip54(X)+.22||u>5.55&&t<.58)return -2;
 if(t<arc54(X)+.21||u<gate54+.26)return -1;
 return 2
}
function pondVault76(dx,dz){
 if(!ground||Math.hypot(x,z-first.cz)>radius53+1.95)return;
 const src=pond76(x,z),len=Math.hypot(dx,dz);
 if(!len||src<0)return;
 dx/=len;dz/=len;
 let start=0,end=0,land;
 for(let j=1;j<=60;j++){
  const d=j*.05,X=x+dx*d,Z=z+dz*d,zone=pond76(X,Z);
  if(zone===-2)break;
  if(zone===src&&!start)continue;
  if(!start){
   if(d>1.55||zone!==-1)break;
   start=d
  }
  if(zone<0){if(land)break;continue}
  if(zone===src||zone!==2&&src!==2)break;
  if(!end)end=d;
  if(zone!==pond76(X+dx*.07,Z+dz*.07))break;
  land={X,Z,h:groundHeight(X,Z),low:true,pond:true,mid:(start+end)/(2*d)};
  if(d-end>.48)break
 }
 return land
}

