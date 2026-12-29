/*@@figure@@*/







const qu52=carve52(T),tone52=Uint8Array.from(atob('@@ao.bin@@'),c=>c.charCodeAt(0));
if(tone52.length!==qu52.attributes.position.count)throw Error('AO mismatch');
qu52.setAttribute('color',new T.Float32BufferAttribute(Float32Array.from({length:tone52.length*3},(_,i)=>[.83,.795,.723][i%3]*tone52[Math.floor(i/3)]/255),3));
const ivory52=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:18,specular:0x161611});
ivory52.customProgramCacheKey=()=> 'Limestone52';
ivory52.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 stoneP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n stoneP=position;');
 shader.fragmentShader='varying vec3 stoneP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=stoneP;
 float v=sin(28.*p.x+7.*p.y+12.*p.z+1.6*sin(9.*p.y+21.*p.z)+.44*cos(55.*p.x+18.*p.y));
 vec3 q=fract(floor(p*710.)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);
 float grain=fract((q.x+q.y)*q.z)-.5;
 diffuseColor.rgb*=1.-.043*pow(abs(v),16.)+.095*grain*(1.-smoothstep(.0005,.003,length(fwidth(p))));`)
};
// Courtyard return light: use the stone surface normal, not the camera.
if(typeof pool52==='function'){
 const regular=ivory52.onBeforeCompile;
 ivory52.onBeforeCompile=s=>{
  regular(s);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 wn52=inverseTransformDirection(normal,viewMatrix);
   outgoingLight+=diffuseColor.rgb*(vec3(.106,.116,.13)+vec3(.75,.76,.8)*max(dot(wn52,normalize(vec3(-.79,.55,.62))),0.));
   #include <opaque_fragment>`)
 }
}

// The causeway and lookout share the same local coordinates as the walking solver.
const radius53=7.40, rim53=radius53+.155, water53=radius53-.08,
 paving53=radius53+2.005, walk53=paving53+.16, posts53=30;
// Local t points toward the entrance. Both arcs end at the rockery.
const lip54=u=>1.22-.073*u*u, arc54=u=>3.42-.096*u*u, rear54=u=>-5.45+.107*u*u;
const sill54=.70, path54=.26, gate54=.756, join54=arc54(gate54);
function deck52(x,t,r=0){
 const u=Math.abs(x);
 return (u<=gate54-r&&t>=arc54(0)-.52&&t<rim53)||
        (u<5.53-r&&t>lip54(u)+r*Math.hypot(1,.146*u)&&t<arc54(u)-.06-r*Math.hypot(1,.192*u))
}
function pondPlan54(g){
 function band(extent,a,b,color){
  g.beginPath();
  for(let i=-32;i<=32;i++){let x=extent*i/32;g.lineTo(x,a(x))}
  for(let i=32;i>=-32;i--){let x=extent*i/32;g.lineTo(x,b(x))}
  g.closePath();g.fillStyle=color;g.fill()
 }
 g.fillStyle='#985648';g.fillRect(-gate54,join54,2*gate54,rim53-join54);
 band(6.44,rear54,arc54,'#873d32');band(6.34,rear54,x=>arc54(x)-.18,'#c7c6c2');
 band(5.8,rear54,lip54,'#f6f4ec');band(6.33,x=>rear54(x)-.58,x=>rear54(x)+.64,'#758066');
 g.fillStyle='#b5aca0';g.fillRect(-1.25,-1.22,2.5,2.09)
}

function pool52(y,z,disk){
 const {sin,cos,abs,hypot}=Math,prev=rng;rng=38051;
 let B=(m,x,h,t,w,d,l,a=0)=>put(boxGeo,m,x,y+h,z+t,w,d,l,a),
 P=(m,x,h,t,w,d,a=0)=>pane(m,x,y+h,z+t,w,d,a);
 function asset(key,fn){key='water52'+key;if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function stone(key,color,k,rough){
  return asset(key,()=>{
   let m=new T.MeshPhongMaterial({color,specular:0x1e1e1e,shininess:22});
   m.customProgramCacheKey=()=>key+'52';
   m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 xyz52;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     xyz52=(instanceMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader=`varying vec3 xyz52;
    float grit52(vec3 p){p=fract(p*vec3(.1123,.1341,.1031));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z)-.5;}
    `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 q=xyz52;
     float v=length(fwidth(q));
     float sp=(grit52(floor(q*278.))+.6*grit52(floor(q*146.)))*(1.-smoothstep(.002,.014,v))+.24*grit52(floor(q*63.))*(1.-smoothstep(.01,.045,v));
     float wave=sin(q.x*6.+q.z*14.+q.y*2.+2.8*sin(7.*q.z+4.*q.x+5.*q.y)+.32*sin(38.*q.y+42.*q.z));
     diffuseColor.rgb*=(1.+${rough.toFixed(3)}*sp-${k.toFixed(3)}*pow(abs(wave),14.)+.045*wave);
    `)
   };return m
  })
 }
 const granite=stone('grey',0x999898,.07,.58),cap=stone('silver',0xbbb9b6,.06,.49),base=stone('vein',0xeee9e1,.11,.13),red=stone('lacquer',0x813839,.029,.09),wood=stone('deck',0xb06350,.04,.16);
 disk(0xd4c7b6,0,z,walk53,y,.073,144);disk(yardMat,0,z,paving53,y,.083,144);
 disk(cap,0,z,rim53,y,.114,144);disk(0x374c5b,0,z,water53-.02,y,.12,144);
 let water=asset('water',()=>{
  let m=new T.MeshPhongMaterial({color:0x356866,specular:0x6a797e,shininess:94});
  m.customProgramCacheKey=()=> 'poolSurface';
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 surf52;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surf52=position.xz*'+(2*water53).toFixed(4)+';');
   s.fragmentShader='varying vec2 surf52;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 w=surf52;float d=length(vec2(abs(w.x)-6.28,w.y-.96));
   float rip=.5*sin(w.x*8.+16.*w.y+1.47*sin(w.x*17.+3.*w.y))+.27*sin(57.*w.y+7.*w.x+sin(30.*w.x))+.23*sin(21.*w.y+13.*w.x);
   float ring=sin(d*41.+.84*rip)*exp(-1.45*d);
   float light=smoothstep(1.92,2.83,max(abs(w.x),w.y))*(1.-smoothstep(${(water53-.625).toFixed(4)},${(water53+.035).toFixed(4)},length(w)))*smoothstep(-1.,1.4,w.y);
   diffuseColor.rgb*=.24+light*(.65+.27*rip)+.4*ring;
   diffuseColor.rgb+=vec3(.42,.58,.74)*light*(.08+.22*abs(rip)+.34*pow(max(0.,rip),6.))+.55*smoothstep(.45,.9,ring+.33*rip);`)
  };return m
 });
 disk(water,0,z,water53,y,.124,144);
 // Carved lotus, orchid and bamboo cartouches: matched normal relief and stippled stone.
 function panel(j){
  return asset('motif'+j,()=>{
   let map=tex(768,256,(g,w,h)=>{
    g.fillStyle='#a19f9d';g.fillRect(0,0,w,h);g.beginPath();g.roundRect(9,8,w-18,h-16,31);g.fillStyle='#c0bcb7';g.fill();g.clip();
    const leaf=(x,y,X,Y,l,c)=>{
     let a=Math.atan2(Y-y,X-x);g.save();g.translate(x,y);g.rotate(a);let d=hypot(X-x,Y-y);
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.3*d,-l,d*.55,-1.4*l,d,0);g.quadraticCurveTo(d*.6,.21*l,0,0);g.fillStyle=c;g.fill();g.strokeStyle='#c8c4bc';g.lineWidth=1.7;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(d*.59,-l*.65,d,0);g.stroke();g.restore()
    };
    if(j===0){
     g.textAlign='center';g.font='bold 158px KaiTi, STKaiti, serif';g.shadowOffsetY=5;g.shadowBlur=4;g.shadowColor='#423723';g.fillStyle='#e5bc65';g.fillText('离  骚',w/2,185)
    }else{
     for(let i=0;i<20;i++){let x=80+rand()*620;leaf(x,275,x+(rand()-.53)*490,55+rand()*143,16+rand()*52,i%2?'#898780':'#a5a398')}
     for(let l=0;l<j;l++){let x=(l+1)*w/(j+1),y=94+rand()*66;leaf(x,256,x+5,y,7,'#686861');
      for(let i=-3;i<=3;i++){let a=i*.47;leaf(x,y,x+91*sin(a),y-95*cos(a),38,i%2?'#807f7a':'#979389')}}
    }
    noise(g,w,h,48)
   });return new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.008,shininess:12})
  })
 }
 const scroll=asset('cloud',()=>{
  let pts=[];for(let i=0;i<45;i++){let a=i*.204,r=.078*(1-i/56);pts.push(V(sin(a)*r,cos(a)*r,0))}
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts),46,.011,7,false)
 });
 const N=posts53,da=2*PI/N,R=radius53,L=2*R*sin(da/2),D=R*cos(da/2);
 for(let i=0;i<N;i++){
  let a=(i+.5)*da,u=R*sin(a),v=R*cos(a);
  B(granite,u,.624,v,.155,1.032,.167,a);B(cap,u,1.127,v,.173,.043,.18,a);B(granite,u,1.283,v,.162,.284,.168,a);B(cap,u,1.431,v,.169,.021,.177,a);
  for(let b of [a,a+PI/2,a-PI/2,a+PI])for(let k of [-1,1])put(scroll,cap,u+.087*sin(b),y+1.282+k*.061,z+v+.087*cos(b),.91,.88,1,b,0,k*2.52);
  if(!i)continue;
  let c=i*da,S=sin(c),C=cos(c);
  function bar(m,h,w,ht,d,a=0){B(m,D*S+a*C,h,D*C-a*S,w,ht,d,c)}
  bar(granite,.46,L-.08,.493,.103);bar(granite,.703,L-.09,.054,.12);
  bar(cap,1.021,L-.108,.108,.147);bar(granite,.84,.125,.235,.106);
  for(let k of [-1,1])bar(granite,.84+k*.1,.17,.044,.106);
  P(panel(i===N-1?0:1+i%3),(D+.0526)*S,.46,(D+.0526)*C,L-.218,.418,c)
 }
 // Two stone levels, not a timber deck surrounding the pedestal.
 function bed(id,m,extent,edge,lo,hi,offset=0){
  const geometry=asset('bed54'+id,()=>{
   const shape=new T.Shape(),n=96;
   shape.moveTo(-extent,-rear54(-extent));
   for(let i=1;i<=n;i++){let u=extent*(2*i/n-1);shape.lineTo(u,-rear54(u))}
   for(let i=n;i>=0;i--){let u=extent*(2*i/n-1);shape.lineTo(u,-edge(u)-offset)}
   shape.closePath();
   return new T.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false,steps:1}).rotateX(-PI/2)
  });
  put(geometry,m,0,y+lo,z,1,1,1)
 }
 // Fine joint lines have a screen-space fade to avoid moire from upper floors.
 function masonry(key,color){
  let m=stone(key,color,.043,.19);
  if(!m.userData.joints54){
   let fn=m.onBeforeCompile;m.userData.joints54=true;
   m.onBeforeCompile=sh=>{
    fn(sh);
    sh.fragmentShader=sh.fragmentShader.replace('vec3 q=xyz52;',`vec3 q=xyz52;
     vec2 uv54=mix(vec2(q.x+.006*q.x*q.x*q.x,q.y),q.xz,step(.65,abs(normalize(cross(dFdx(q),dFdy(q))).y)));
     vec2 width54=max(vec2(.0001),fwidth(uv54));
     vec2 grid54=abs(fract(uv54/.152+.5)-.5)*.152;
     vec2 line54=(1.-smoothstep(vec2(.0009),.0016+width54*.58,grid54))*min(vec2(1.),.006/width54);
     diffuseColor.rgb*=1.-.27*max(line54.x,line54.y);
     diffuseColor.rgb*=1.+.033*grit52(vec3(floor(uv54/.152),0.));`)
   }
  }
  return m
 }
 const paving=masonry('pearl54',0xfaf9f6),path=masonry('ash54',0xc3c4c3);
 bed('toe',0x52565a,6.46,arc54,.083,.187,-.04);
 bed('path',path,6.46,arc54,.185,path54);
 bed('plinth',cap,5.82,lip54,path54-.01,path54+.065);
 bed('wall',paving,5.82,lip54,path54+.063,sill54-.071,-.033);
 bed('joint',granite,5.82,lip54,sill54-.072,sill54-.056,-.016);
 bed('coping',paving,5.82,lip54,sill54-.057,sill54,.014);
 const length54=rim53-join54,planks=Math.round(length54/.126),pitch54=length54/planks;
 for(let i=0;i<planks;i++)B(i%4?wood:0xad604c,0,.164,join54+(i+.5)*pitch54,1.565,.069,pitch54-.004);
 function rail(x,t,X,Z,n,level,includeStart){
  let a=Math.atan2(t-Z,X-x),w=hypot(X-x,Z-t)/n;
  let part=(u,h,b,H,d,r=0)=>put(boxGeo,red,x+u*cos(a),y+level+h,z+t-u*sin(a),b,H,d,a,0,r);
  for(let i=0;i<=n;i++){
   if(i||includeStart){
    part(i*w,.464,.077,1.16,.078);part(i*w,1.04,.093,.052,.094)
   }
   if(i===n)break;
   for(let j of [.121,.446,.77,.976])part((i+.5)*w,j,w,.046,.052);
   part((i+.5)*w,.445,.036,.635,.045);
   for(let s of [-1,1])for(let k of [-1,1])part((i+.5+.25*s)*w,.446+.16*k,hypot(.5*w,.32),.037,.041,-s*k*Math.atan2(.32,w*.5))
  }
 }
 for(let s of [-1,1]){
  let x=s*gate54,t=join54-.10;
  rail(.756*s,D-.024,x,t,5,.20,true);
  B(0x533730,s*.67,.12,join54+length54/2,.115,.085,length54-.025);
  // One continuous front balustrade per side, with no return behind the figure.
  for(let i=1;i<=9;i++){
   let f=i/9,X=s*(gate54+(6.30-gate54)*f*(1+.22*(1-f))),Z=arc54(X)-.10;
   rail(x,t,X,Z,1,path54,false);x=X;t=Z
  }
 }
 const lift54=sill54-.218;
 y+=lift54;


 // Slab joints are shallow and independent of the dedication.
 B(granite,0,.278,-.178,2.506,.12,2.086);
 B(0x858077,0,1.211,-.178,2.35,1.78,1.91);
 for(let s of [-1,1])for(let i=0;i<2;i++)B(base,.59*s,.787+i*.894,-.178,1.175,.89,1.921);
 B(base,0,2.141,-.178,2.385,.086,1.943);
 let ink=asset('name',()=>new T.MeshLambertMaterial({transparent:true,depthWrite:false,map:tex(1024,512,(g,w,h)=>{
  g.textAlign='center';g.fillStyle='#302e30';g.font='bold 251px KaiTi, STKaiti, serif';g.transform(1,0,-.12,1,32,0);g.fillText('屈  原',512,286);
  g.setTransform(1,0,0,1,0,0);g.font='48px SimSun, serif';g.fillText('（前340年—前278年）',512,407)
 })}));
 P(ink,0,1.43,.786,1.794,.89);
 put(qu52,ivory52,0,y+2.178,z-.165,1,1,1);
 y-=lift54;
 // Rear rockery and lateral cascades close the ends of the walk.
 const weather=asset('cliff',()=>{
 let m=new T.MeshLambertMaterial({vertexColors:true,color:0xb5a693});
 m.customProgramCacheKey=()=> 'weather52';
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 qp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 qp=(instanceMatrix*vec4(position,1.)).xyz;`);
 s.fragmentShader=`varying vec3 qp;
 float gh(vec3 t){vec3 c=fract(t*vec3(.1231,.1139,.1378));c+=dot(c,c.yzx+33.33);return fract((c.x+c.y)*c.z);}
 float gn(vec3 t){vec3 u=floor(t),v=fract(t);v=v*v*(3.-2.*v);vec3 i=vec3(1.,0.,0.),j=i.yxy,k=i.yyx;
 return mix(mix(mix(gh(u),gh(u+i),v.x),mix(gh(u+j),gh(u+j+i),v.x),v.y),mix(mix(gh(u+k),gh(u+i+k),v.x),mix(gh(u+j+k),gh(u+i+j+k),v.x),v.y),v.z);}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 b=qp*vec3(3.4,2.1,4.);
 float detail=gn(b*23.)+.55*gn(b*49.);
 float q=gn(b)+.58*gn(b*2.6)+.31*gn(b*7.4)+.22*detail;
 float cracks=1.-smoothstep(.008,.067,abs(q-.903));
 diffuseColor.rgb*=mix(vec3(.32,.27,.24),vec3(1.84,1.71,1.49),smoothstep(.45,1.59,q))*(1.-.45*cracks)*(.71+.45*detail);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.71,.39),smoothstep(1.,1.45,q)*smoothstep(-2.8,-.55,qp.y));
 `)
 };return m
 });
 for(let i=0;i<38;i++){
  let a=(i/37-.5)*PI,u=6.34*sin(a),v=rear54(u)-.11,h=2.25+.87*rand()+.58*cos(a);
  put(cliff50,weather,u,y+.475*h,z+v,1.29+rand()*.61,h,1.64,i*.84,(rand()-.5)*.21);
  put(cliff50,weather,u*.99,y+.405,z+v+.23,1.28,1.04,1.33,i*2.4);
  for(let j=0;j<7;j++){
   let l=.3+rand()*.6;
   put(cliff50,weather,u+.85*(rand()-.5),y+h*(.25+rand()*.65),z+v+.53,l,l*(.71+rand()*.86),l*.88,rand()*6,rand())
  }
  if(i>3&&i<34){
   for(let j=0;j<3;j++){
    let q=u+rand()-.5,t=v+rand()-.5;
    put(treeGeo,hues[(i+j)%5],q,y+h-.18+rand()*.24,z+t,.88+rand()*.75,.53+rand()*.59,.82+rand()*.46,i+j)
   }
  }
 }



















 for(let s of [-1,1]){
  // Broken filaments of the spillway and a fan of droplets.
  put(cliff50,weather,s*6.28,y+2.29,z-1.12,1.38,.56,1.46,s*.14);
  const droplet=asset("spray",()=>new T.IcosahedronGeometry(.5,0));const fall=asset('fall',()=>new T.MeshPhongMaterial({color:0xdceff4,emissive:0x768787,transparent:true,opacity:.34,depthWrite:false,shininess:70}));
  for(let k=0;k<2600;k++){
   let p=rand(),l=.006+rand()*.012,dx=(rand()-.5)*(.18+.32*p),t=-.52+p*1.61+dx;
   put(droplet,fall,s*(6.045+rand()*.47+dx),y+.133+2.39*(1-p*p),z+t,l,l*2.4,l,0,-.39)
  }
  for(let i=0;i<86;i++){
   let x=s*(6.075+rand()*.41),h=2.32+rand()*.12,t=-.63+rand()*.14;
   for(let j=0;j<14;j++){
    let p=j/14,q=p+1/14,X=x+(rand()-.5)*.028;
    tube(fall,x,y+.134+h*(1-p*p),z+t+1.58*p,X,y+.134+h*(1-q*q),z+t+1.58*q,.0015+rand()*.009);x=X
   }
   for(let k=0;k<24;k++){let p=rand();put(droplet,fall,x+(rand()-.5)*.41,y+.132+.43*p*p,z+1.03+rand()*.54-.4*p,.019,.026+rand()*.035,.018)}
  }
 }
 const pad=asset('pad',()=>new T.CylinderGeometry(.5,.5,1,26,1,false,.2,2*PI-.34));
 for(let j=0;j<39;j++){
  let a=(rand()-.5)*3.12,r=4.04+rand()*(water53-4.33);
  for(let k=0;k<8;k++){
   let u=sin(a)*r+.7*(rand()-.5),v=cos(a)*r+.65*(rand()-.5),l=.11+rand()*.18;
   if(hypot(u,v)>water53-.17||abs(u)<1.07||v<Math.max(.22,arc54(u)+.18)||hypot(abs(u)-6.28,v-.96)<.69)continue;
   put(pad,[0x799345,0x547435,0x90a450,0xa6a953][k%4],u,y+.134+.007*rand(),z+v,l,.009,l*.94,rand()*6,.059);
  }
 }
 for(let j=0;j<18;j++){
  let a=2*PI*j/18,px=(walk53+.68)*sin(a),pz=z+(walk53+.68)*cos(a);
  if(abs(px)<2.0||abs(pz-z)<2.0||abs(abs(pz-z)-10)<1.67)continue;
  groundShade(px,pz,1.7,1.7);put(treeGeo,hues[j%5],px,y+.46,pz,1.14,.98,1.04,j)
 }
 rng=prev;for(let i=0;i<76*3+44*6;i++)rand()
}


// Two side gardens. u measures distance away from the outer gallery, t along it.

// Symmetric building lines, different garden layouts. T increases toward the classrooms.
const retreat86=.85;
function eastAxis64(u){
 const ramp=(t)=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 return 1.76-3.22*ramp(u/5)+3.22*ramp((u-11.6)/8)-lead67(u)
}
function eastWalk64(u,t){
 return Math.abs(t-eastAxis64(u))<1.31||(Math.max(0,Math.abs(u-8.62)-4.7)**2+Math.max(0,Math.abs(t+2.9+retreat86)-1.15)**2)<5.3
}
// Garden footbridges. q is horizontal chord fraction from garden to sidewalk.
const shift67=1.17,archStart67=.55,archEnd67=.42;
function lead67(u){const a=clamp((u-13.2)/6.42,0,1);return shift67*a*a*(3-2*a)}
function arc67(q){
 const len=first.moat.width+archStart67+archEnd67,h=.447,r=len*len/(8*h)+h*.5;
 return .083+.077*q+h+Math.sqrt(r*r-len*len*(q-.5)**2)-r
}
// B wall controls the setback; A rear wall controls the two inward returns.
function riverPlan65(){
 const width=2.54,N=BT-LT.depth-4.97,S=AN-D-.94-.72,end=O+2.32;
 const wall=J+cfg.B+cfg.officeWidth,wing=O+2*cfg.A+wcWidth;
 const oldBank=Math.max(edgeX+7.85,wing+1.63,wall+1.9);
 const M=(oldBank+wall)/2,L=M+width,bend=(wall+M)/2;
 const P=Math.max(L,wing+.16),C=P+3.37,E=C+7.24;
 const center=(AN-D+BN+U+1.2)/2;
 const sides=[[BN+U*.5,1.52],[center+1.76-shift67,1.16]];
 return {width,N,S,M,L,C,E,P,bend,end,sides,back:16.45,
  spans:[[-L,L,N,N+width],[-L,-M,N+width,S-width],[M,L,N+width,S-width],[-L,-end,S-width,S],[end,L,S-width,S]]}
}
function riverHit65(X,Z){
 const {M,L,N,S,width:w,sides,back,end}=first.moat,a=Math.abs(X),d=.267;
 if(a>L+d||Z<N-d||Z>S+d)return false;
 if(Z<=N+w+d)return a>back-d;
 if(Z>=S-w-d)return a>end-d;
 if(a>=M-archStart67-d&&a<=L+archEnd67+d&&Math.abs(Math.abs(Z-sides[1][0])-sides[1][1])<d)return true;
 if(a<M-d)return false;
 return !sides.some(([k,h])=>Math.abs(Z-k)<h-d)
}
function pathB66(Z){
 const {bend,sides}=first.moat;
 return bend+.32*Math.sin(.35*(Z-sides[0][0]))
}
function riverLevel65(X,Z){
 const {M,L,C,E,N,S,width:w,sides,bend,P,back}=first.moat,a=Math.abs(X),Y=first.garden.y;
 if(Z<N)return null;
 if(a>=M-archStart67&&a<=L+archEnd67&&Math.abs(Z-sides[1][0])<=sides[1][1])return Y+arc67((a-M+archStart67)/(w+archStart67+archEnd67));
 if(a>=C&&a<=E)return Y+.045;
 if(a>=(Z>S?P:L)&&a<C)return Y+.16;
 if(Z>=S)return null;
 if(Z<N+w+.05&&a<=back)return Y+.155;
 for(const [k,h] of sides)if(a>=M-.15&&a<=L&&Math.abs(Z-k)<=h)return Y+.16+.132*Math.sin(PI*clamp((a-M)/w,0,1));
 if(a>=M)return null;
 if(a>O+19.35&&Math.abs(Z-sides[1][0])<1.28)return Y+.083;
 if(a>=J+cfg.B+cfg.officeWidth&&Math.abs(Z-sides[0][0])<=sides[0][1])return first.y;
 if(Z>=first.rear.path(bend)&&Z<sides[0][0]&&Math.abs(a-pathB66(Z))<1.32)return Y+.08;
 return null
}
function map65(c){
 const {L,M,C,E,N,S,width:w,P,bend,back,sides,spans}=first.moat;
 const fill=(a,b,t,v,k)=>{c.fillStyle=k;c.fillRect(a,t,b-a,v-t)};
 const walk='#ddc9a6',rd='#717b80',wet='#2199b8';
 fill(-E,E,N-8.93,N-2.93,rd);fill(-C,C,N-2.93,N,walk);
 fill(-16.46,16.46,N+w,N+5,walk);
 for(const s of [-1,1]){
  fill(s*L,s*C,N,S,walk);fill(s*P,s*C,S,80,walk);fill(s*C,s*E,N-2.93,80,rd);
  fill(s*edgeX,s*P,sideEntry,AF+.65,walk);
  for(const [k,h] of sides)fill(s*(k===sides[1][0]?O+19.63:J+cfg.B+cfg.officeWidth),s*M,k-h,k+h,k===sides[1][0]?'#b57761':walk);
  c.beginPath();for(let x=15;x<bend;x+=.25)c.lineTo(s*x,first.rear.path(x));
  for(let z=first.rear.path(bend);z<sides[0][0];z+=.24)c.lineTo(s*pathB66(z),z);
  c.lineWidth=2.57;c.strokeStyle='#be8068';c.stroke();
  for(let x=17.8;x<L;x+=5.94){c.fillStyle='#477950';c.beginPath();c.arc(s*x,N-1.42,.72,0,6.29);c.fill()}
 }
 for(const [x,z] of [[first.rear.sx,first.rear.sz],[-first.rear.px,first.rear.pz]]){c.beginPath();c.arc(x,z,2.68,0,2*PI);c.fillStyle='#876452';c.fill()}
 for(const [a,b,t,v] of spans)fill(a,b,t,v,wet);
 c.save();c.globalAlpha=.83;fill(-back,back,N,N+w,'#d8d1bd');c.restore();
 c.setLineDash([.54,.47]);c.lineWidth=.154;c.strokeStyle='#24758a';c.beginPath();c.moveTo(-back,N+w/2);c.lineTo(back,N+w/2);c.stroke();c.setLineDash([]);
 for(const s of [-1,1])for(const [k,h] of sides){
  const a=s*(k===sides[1][0]?M-archStart67:M),b=s*(k===sides[1][0]?L+archEnd67:L);
  fill(a,b,k-h,k+h,'#eee6ce');
  for(let j of [-1,1])fill(a,b,k+j*h-.09,k+j*h+.09,'#465c62')
 }
}
function northLevel64(X,Z){
 const r=first?.rear;if(!r)return null;
 const A=Math.abs(X),t=Z-r.line;
 if(t< -8.8)return r.y+.136;
 if(t< -2.8)return r.y+.045;
 if(t<.13)return r.y+.16;
 if(A>=first.moat.M)return null;
 if(Z>r.wall+.06)return null;
 if(A<16.45&&t>2.65)return r.y+.074;
 if(t<2.24)return r.y+.026;
 if(Math.abs(Z-r.path(A))<=1.31||((X-r.sx)/3.47)**2+((Z-r.sz+.85)/3.22)**2<1||
 ((X+r.px)/3.85)**2+((Z-r.pz)/3.42)**2<1)return r.y+.078;
 return r.y
}
function northStop64(X,Z){
 const r=first?.rear;if(!r)return false;
 return r.blocks.some(([a,b,w,d])=>Math.abs(X-a)<w&&Math.abs(Z-b)<d)
}
function plan64(c){c.save();map65(c);c.restore()}
function inYard63(X,Z){
 const g=first?.garden,u=Math.abs(X)-O;return g&&u>.6&&u<first.moat.M-O&&Math.abs(Z-g.z)<g.half
}
function path63(u){
 const a=clamp((u-.7)/19.3,0,1);
 return 1.76+1.37*Math.sin(2*PI*a)*Math.sin(PI*a)+.38*Math.sin(PI*a)-lead67(u)
}
function deck63(X,t){
 const a=X+O+7.55,b=t+1.22,s=Math.sin(.74),c=Math.cos(.74);
 return [Math.abs(c*a-s*b),Math.abs(s*a+c*b)]
}
function level63(X,Z){
 const g=first?.garden;if(!g)return null;
 const u=Math.abs(X)-O,t=Z-g.z,Y=g.y;
 if(u<.65||Math.abs(t)>g.half)return null;
 if(X<0){
  const [a,b]=deck63(X,t);
  if(a<1.94&&b<1.94)return Y+.56;
  if(b<1.04&&a<2.62)return Y+(a<2.28?.4:.24)
 }
 if(X>0&&u<20)return eastWalk64(u,t)?Y+.084:null;
 if(u<=20&&Math.abs(t-path63(u))<1.13||Math.hypot(u-8.4,t+.32)<4.86)return Y+.084;
 return null
}
function block63(X,Z){
 const g=first?.garden;if(!g)return false;
 const u=Math.abs(X)-O,t=Z-g.z;
 if(u<.64||Math.abs(t)>g.half+1)return false;
 if(X<0){
  const [a,b]=deck63(X,t);
  if(a<1.83&&b>1.03&&b<1.89)return true;
 }else{
  const a=u-8.42,b=t+2.93+retreat86;
  if(Math.abs(a*Math.cos(.37)-b*Math.sin(.37))<3.11&&Math.abs(a*Math.sin(.37)+b*Math.cos(.37))<1.26)return true
 }
 return g.stops.some(([s,a,b,w,d])=>s*X>0&&Math.abs(u-a)<w&&Math.abs(t-b)<d)
}
function plan63(c){
 plan64(c);
 const G=first.garden;
 for(const s of [-1,1]){
  c.save();c.translate(s*O,G.z);c.scale(s,1);

  if(s>0){
   c.fillStyle='#b57761';c.fillRect(1.2,-6.2-retreat86,15,6.8);
   c.beginPath();for(let i=0;i<=40;i++){let u=.7+.53*i;c.lineTo(u,eastAxis64(u))}c.lineWidth=2.43;c.strokeStyle='#b57761';c.stroke();
   c.translate(8.42,-2.93-retreat86);c.rotate(-.37);c.fillStyle='#eee7da';c.fillRect(-2.91,-1,5.82,2);c.restore();continue
  }
  c.fillStyle='#b97559';c.beginPath();c.arc(8.4,-.32,4.86,0,2*PI);c.fill();
  c.strokeStyle='#be826b';c.lineWidth=2.2;c.beginPath();
  for(let i=0;i<=64;i++){let u=.7+i*.34;c.lineTo(u,path63(u))}c.stroke();
  c.translate(7.55,-1.22);
  c.rotate(.74);c.fillStyle='#623a34';c.fillRect(-2.65,-2.65,5.3,5.3);
  c.restore()
 }
}
function garden63(y,disk){
 const z=(AN-D+BN+U+1.2)/2,half=AN-D-z,G=first.garden={y,z,half,stops:[]};
 const grey=cache.get('water52grey'),cap=cache.get('water52silver'),both=[-1,1];
 const granite=resource55('bank63',()=>new T.MeshLambertMaterial({color:0xc7c3b1,vertexColors:true}));
 const rep=(key,paint)=>resource55('side63'+key,()=>{
  const map=tex(768,768,paint);map.wrapS=map.wrapT=T.RepeatWrapping;
  const m75=new T.MeshLambertMaterial({map,side:T.DoubleSide});return ['walk','clay','road'].includes(key)?coat75(m75,key==='road'?'asphalt':'paving'):m75
 });
 const pavers=(key,colors,n)=>rep(key,(c,w,h)=>{
  c.fillStyle='#71675e';c.fillRect(0,0,w,h);
  const b=w/n,r=b/2;
  for(let j=0;j<n*2;j++)for(let i=-1;i<n;i++){
   let x=(i+(j%2)/2)*b,Y=j*r;
   c.fillStyle=colors[Math.floor(rand()*colors.length)];c.fillRect(x+1.2,Y+1.2,b-2.4,r-2.4);
   c.fillStyle='#ffe8ca55';c.fillRect(x+2,Y+2,b-4,1.3);c.fillRect(x+2,Y+2,1,r-4);
   c.fillStyle='#4d392851';c.fillRect(x+1,Y+r-3,b-3,1.5);
  }noise(c,w,h,42)
 });
 const brick=pavers('clay',['#b0705d','#bf8171','#aa6557','#b67867','#a86f60','#ad7465','#be8676'],9),
 walk=pavers('walk',['#b6a489','#b8aa95','#ae9983','#c2b29b','#c5b399'],10),
 road=rep('road',(c,w,h)=>{c.fillStyle='#77746f';c.fillRect(0,0,w,h);noise(c,w,h,53)}),
 roof=rep('hip',(c,w,h)=>{
  c.fillStyle='#3c3334';c.fillRect(0,0,w,h);
  for(let j=-1;j<=12;j++)for(let i=-1;i<=6;i++){
   let a=128*i+(j%2)*64,b=64*j;
   c.beginPath();c.moveTo(a-63,b);c.lineTo(a,b-63);c.lineTo(a+63,b);c.lineTo(a,b+63);c.closePath();
   let grad=c.createLinearGradient(0,b-63,0,b+63),red=rand()<.56;
   grad.addColorStop(0,red?'#683739':'#4b4a56');grad.addColorStop(.94,red?(rand()<.5?'#a15855':'#934747'):(rand()<.5?'#787a86':'#676b7a'));grad.addColorStop(1,red?'#c88276':'#969ba6');
   c.fillStyle=grad;c.fill();c.strokeStyle='#382628';c.lineWidth=2;c.stroke()
  }noise(c,w,h,38)
 });
 const timber=rep('grain',(c,w,h)=>{
  c.fillStyle='#613c2d';c.fillRect(0,0,w,h);
  for(let i=0;i<1400;i++){
   let x=rand()*w,Y=rand()*h;c.beginPath();c.moveTo(x,Y);c.bezierCurveTo(x+rand()*12,Y+76,x-rand()*16,Y+120,x,Y+rand()*490);
   c.lineWidth=rand()*3;c.strokeStyle=rand()<.52?'#1f130d30':'#dbab731e';c.stroke()
  }noise(c,w,h,18)
 });
 function mesh(mat,P,uv){
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.userData.stair=true;put(geo,mat,0,0,0,1,1,1)
 }
 function flatwork(mat,s,h,draw,span=2.16){
  let p=[],uv=[];
  draw((...points)=>{for(let [u,t] of points){p.push(s*(O+u),y+h,z+t);uv.push(u/span,t/span)}});
  mesh(mat,p,uv)
 }
 function paving(s){
  if(s>0)eastPave64();else{
  const sides=[],sideUV=[];
  function trim(a,b,c,d,h){
   for(let [u,t,H] of [[a,b,0],[c,d,0],[c,d,h],[a,b,0],[c,d,h],[a,b,h]]){
    sides.push(s*(O+u),y+H,z+t);sideUV.push((u+t)/2,H/2)
   }
  }
  for(let j=0;j<96;j++){
   const u=.69+j*18.99/96,v=u+18.99/96;
   for(let sign of both)trim(u,path63(u)+sign*1.14,v,path63(v)+sign*1.14,.08);
   const a=j*PI/48,b=a+PI/48;
   trim(8.4+4.87*Math.cos(a),-.32+4.87*Math.sin(a),8.4+4.87*Math.cos(b),-.32+4.87*Math.sin(b),.085)
  }

  mesh(walk,sides,sideUV);
  const polar=(a,r)=>[8.4+Math.cos(a)*r,-.32+Math.sin(a)*r];
  flatwork(brick,s,.086,tri=>{
   for(let i=0;i<96;i++)tri([8.4,-.32],polar(i*PI/48,4.76),polar((i+1)*PI/48,4.76))
  });
  flatwork(walk,s,.085,tri=>{
   for(let i=0;i<96;i++){
    let a=i*PI/48,b=(i+1)*PI/48;
    tri(polar(a,4.75),polar(a,4.87),polar(b,4.87),polar(a,4.75),polar(b,4.87),polar(b,4.75))
   }
  });
  for(let [mat,w,h] of [[walk,1.14,.08],[brick,1.04,.083]]){
   flatwork(mat,s,h,tri=>{
    for(let i=0;i<96;i++){
     let a=.69+i*18.99/96,b=a+18.99/96,c=path63(a),d=path63(b);
     tri([a,c-w],[b,d-w],[b,d+w],[a,c-w],[b,d+w],[a,c+w])
    }
   })
  }
  }
 }
 function pavilion(){
  const cx=-O-7.55,cz=z-1.22,theta=.74,oak=0x553022,ebony=0x352626,edge=0x814735;
  const pt=(a,h,b,r=theta)=>[cx+a*Math.cos(r)+b*Math.sin(r),y+h,cz-a*Math.sin(r)+b*Math.cos(r)];
  const B=(m,a,h,b,w,H,d,r=theta,rx=0,rz=0)=>put(boxGeo,m,...pt(a,h,b,r),w,H,d,r,rx,rz);
  const L=(m,r,a,h,b,A,H,C,R)=>tube(m,...pt(a,h,b,r),...pt(A,H,C,r),R);
  put(planeGeo,contact,cx,y+.092,cz,7.1,7.1,1,theta,-PI/2);
  B(grey,0,.29,0,3.8,.42,3.8);B(cap,0,.131,0,3.91,.1,3.91);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)B(cap,i*.776,.522,j*.776,.772,.076,.772);
  for(const s of both){
   for(let i=0;i<2;i++){
    let a=s*(2.45-i*.34),h=.24+i*.16;
    B(grey,a,h/2,0,.34,h,2.02);
    for(let k=-1;k<=1;k++)B(cap,a,h-.025,k*.69,.356,.05,.685)
   }
   for(const t of both){
    const a=s*1.56,b=t*1.56;
    B(grey,a,.633,b,.34,.146,.34);B(cap,a,.735,b,.3,.06,.3);
    B(timber,a,1.93,b,.201,2.36,.201);
    for(const h of [.802,2.835,2.92])B(ebony,a,h,b,.22,.044,.22);
    for(let j=0;j<3;j++)B(j%2?edge:oak,a,2.975+j*.074,b,.276+j*.095,.073,.276+j*.095)
   }
   for(let j=0;j<4;j++)B(edge,0,1.006,s*(1.145+j*.119),3.02,.069,.113);
   for(let j=-1;j<=1;j++){
    B(timber,j*1.14,.78,s*1.36,.11,.424,.32);B(oak,j*1.14,.947,s*1.35,.124,.075,.5)
   }
   B(oak,0,1.502,s*1.711,3.24,.093,.115);
   B(ebony,0,1.07,s*1.496,3.02,.062,.07);
   for(let j=-9;j<=9;j++){
    B(timber,j*.148,1.216,s*1.59,.05,.353,.048,theta,s*.59);
    B(timber,j*.148,1.4,s*1.696,.05,.163,.048,theta,s*.12)
   }
  }
  const P=[],uv=[],R=2.63;
  const height=(a,b)=>4.56-1.36*b/R+.119*(a/R)**4;
  for(let k=0;k<4;k++){
   const r=theta+k*PI/2;
   B(ebony,0,3.138,1.56,4.08,.15,.213,r);B(edge,0,3.052,1.56,3.95,.043,.253,r);
   B(oak,0,2.937,1.56,3.09,.062,.094,r);
   for(let j=-10;j<=10;j++)B(timber,j*.137,2.995,1.56,.032,.111,.046,r);
   for(const s of both){
    L(oak,r,1.56*s,2.59,1.56,.999*s,2.98,1.56,.054);
    for(let j=0;j<3;j++)B(oak,(1.43-j*.11)*s,2.815+j*.043,1.56,.05,.174-.04*j,.064,r);
    for(let j=0;j<3;j++)B(timber,1.56*s,3.045+j*.066,1.87,.135,.075,.5+.25*j,r)
   }
   for(let j=-10;j<=10;j++){
    let a=j*.238;
    L(ebony,r,a,height(a,Math.abs(a))-.095,Math.abs(a),a,height(a,2.61)-.095,2.61,.044)
   }
   for(let j=0;j<32;j++){
    let a=R*(j/16-1),b=a+R/16,ha=height(a,R),hb=height(b,R);
    B(oak,(a+b)/2,(ha+hb)/2-.093,R-.035,b-a+.003,.14,.1,r,0,Math.atan2(hb-ha,b-a));
    L(ebony,r,a,ha,R,b,hb,R,.035);
    for(let [u,v] of [[0,0],[a,R],[b,R]]){
     P.push(...pt(u,height(u,v),v,r));uv.push(u/1.48,1-v/1.32)
    }
    const v=j*R/32,V=v+R/32;
    L(ebony,r,v,height(v,v)+.016,v,V,height(V,V)+.016,V,.044);
   }
   L(ebony,r,R-.12,height(R-.12,R-.12),R-.12,R+.078,height(R,R)+.074,R+.078,.037)
  }
  mesh(roof,P,uv);mesh(timber,P.map((q,i)=>i%3===1?q-.046:q),uv);
  for(const [h,d,H] of [[4.56,.48,.095],[4.637,.303,.072],[4.802,.248,.308],[4.96,.29,.043]])B(h>4.7?timber:ebony,0,h,0,d,H,d);
  B(oak,0,3.19,0,.19,.185,3.22);B(oak,0,3.19,0,3.22,.185,.19);B(timber,0,3.821,0,.174,1.218,.174)
 }
 // White scroll on the lawn facing the open corridor. The pavement widens behind it, not a second gazebo pad.
 const marble=cache.get('water52vein'),darkStone=0x969693;
 function surface64(mat,h,draw){
  const p=[],uv=[];
  draw((...points)=>{for(let [x,z] of points){p.push(x,y+h,z);uv.push(x/2.16,z/2.16)}});
  mesh(mat,p,uv)
 }
 function ribbon64(mat,a,b,fn,w,h){
  surface64(mat,h,tri=>{
   for(let i=0;i<72;i++){
    let x=a+(b-a)*i/72,X=a+(b-a)*(i+1)/72,f=fn(x),F=fn(X);
    tri([x,f-w],[X,F-w],[X,F+w],[x,f-w],[X,F+w],[x,f+w])
   }
  })
 }
 function eastPave64(){
  for(let [m,w,h,d] of [[walk,1.345,.078,2.33],[brick,1.23,.08,2.2]]){
   ribbon64(m,O+.68,O+19.69,u=>z+eastAxis64(u-O),w,h);
   const center=[O+8.62,z-2.9-retreat86];
   function pt(a){return [center[0]+4.7*Math.sign(Math.cos(a))+d*Math.cos(a),center[1]+1.15*Math.sign(Math.sin(a))+d*Math.sin(a)]}
   surface64(m,h+.003,tri=>{for(let j=0;j<96;j++)tri(center,pt((j+.5)*PI/48),pt((j+1.5)*PI/48))})
  }
 }
 function book64(){
  const a=.37,x=O+8.42,Z=z-2.93-retreat86;
  const at=(i,h,k)=>[x+1.24*i*Math.cos(a)+k*Math.sin(a),y+h,Z+k*Math.cos(a)-1.24*i*Math.sin(a)];
  const block=(m,h,w,H,d)=>put(boxGeo,m,x,y+h,Z,w*1.24,H,d,a);
  put(planeGeo,contact,x,y+.091,Z,9.51,4.45,1,a,-PI/2);
  block(grey,.149,4.57,.14,1.91);block(cap,.246,4.455,.082,1.8);
  block(0xd1cfbf,.62,4.314,.682,1.683);block(marble,.99,4.49,.098,1.79);
  block(darkStone,1.052,4.53,.046,1.827);
  const vein=rep('paperstone',(g,w,h)=>{
   g.fillStyle='#f3eee2';g.fillRect(0,0,w,h);
   for(let i=0;i<220;i++){let v=rand()*h;g.strokeStyle='#a9947812';g.beginPath();g.moveTo(0,v);g.bezierCurveTo(120,v-15,384,v-80,790,v-37);g.lineWidth=1+rand()*6;g.stroke()}noise(g,w,h,13)
  });
  const P=[],UV=[];
  const tri=(...pts)=>{for(let [u,v,h] of pts){P.push(...at(u,h,v));UV.push(u*.43,v*.55)}};
  const quad=(l,r,b,t)=>tri(l,r,b,l,b,t);
  for(const s of both){
   function leaf(i,v,layer=1){
    const q=i/40;
    return [s*(.015+2.168*q+.079*layer*q),v*(.905+.058*layer),
      1.227+.53*(1-v)+.169*layer+.15*Math.sin(q*PI)+.042*q+Math.pow(q,8)*(s===1?.179:.061)+.085*Math.sin(q*PI)*layer]
   }
   for(let j=0;j<40;j++){
    let p=leaf(j,1),q=leaf(j+1,1),r=leaf(j+1,-1),t=leaf(j,-1);
    quad(p,q,r,t);
    for(const v of both){
     const l=leaf(j,v,0),m=leaf(j+1,v,0);
     quad(leaf(j,v),leaf(j+1,v),m,l);
     quad(l,m,[m[0],v*.892,1.06],[l[0],v*.892,1.06]);
     for(let k of [.19,.42,.68,.85]){
      let A=leaf(j,v,k),B=leaf(j+1,v,k);
      tube(0xbab6a9,...at(A[0],A[2],A[1]),...at(B[0],B[2],B[1]),.007)
     }
    }
   }
   quad(leaf(40,-1),leaf(40,1),[s*2.168,.895,1.061],[s*2.168,-.895,1.061]);
   quad(leaf(0,-1),leaf(0,1),[0,.892,1.063],[0,-.892,1.063])
  }
  mesh(vein,P,UV);
  tube(0xbab5a6,...at(0,1.36,.946),...at(0,2.422,-.946),.028);
  tube(marble,...at(2.176,1.49,1.011),...at(2.176,2.56,-1.011),.155);
  tube(cap,...at(2.176,1.478,1.029),...at(2.176,1.49,1.01),.097)
 }
 function sundial64(x,Z){
  // Stone drum, separately modelled gnomon, engraved divisions. Lettering is illustrative.
  const a=-2.69,b=-.596,Y=y+2.028;
  const cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const xyz=(i,h,d)=>[x+i*cs+(h*sb+d*cb)*sn,Y+h*cb-d*sb,Z-i*sn+(h*sb+d*cb)*cs];
  const drum=resource55('dialShell64',()=>new T.CylinderGeometry(.5,.5,1,96));
  put(drum,cap,x,Y,Z,2.49,.431,2.49,a,b+PI/2);
  put(drum,marble,...xyz(0,0,.225),2.485,.046,2.485,a,b+PI/2);
  const face=material('carve64',1024,1024,(c,w,h)=>{
   c.fillStyle='#e3e0d5';c.fillRect(0,0,w,h);noise(c,w,h,26);
   c.translate(512,512);c.textAlign='center';c.textBaseline='middle';c.fillStyle=c.strokeStyle='#504d47';
   for(let r of [56,155,163,247,336,347,419,426,494,501]){
    c.lineWidth=r===347?6:2.4;c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke()
   }
   const ring=(names,r,sz,offset=0)=>{
    c.font='bold '+sz+'px KaiTi,STKaiti,serif';
    names.forEach((name,i)=>{c.save();c.rotate(2*PI*(i+offset)/names.length);c.fillText(name,0,-r);c.restore()})
   };
   ring('冬至 小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪'.split(' '),461,35);
   ring([...'子丑寅卯辰巳午未申酉戌亥'],292,58);
   ring(Array.from({length:24},(_,i)=>String(i)),202,29);
   for(let i=0;i<144;i++){
    c.rotate(PI/72);c.lineWidth=i%6?1.6:3.7;c.beginPath();c.moveTo(0,-417);c.lineTo(0,i%6?i%3?-391:-372:-345);c.stroke();
    if(i%6===3){c.beginPath();c.moveTo(0,-348);c.lineTo(0,i%12===3?-246:-162);c.stroke()}
   }
  });
  const dialGeo=resource55('circle64',()=>new T.CircleGeometry(.5,96));
  put(dialGeo,face,...xyz(0,0,.251),2.438,2.438,1,a,b);
  for(let [start,end,r,m] of [[.25,.306,.113,0x695637],[.3,1.451,.023,0x3c3530],[1.43,1.514,.014,0x594836]])tube(m,...xyz(0,0,start),...xyz(0,0,end),r);
  const rock=resource55('dialStone64',()=>{
   const g=new T.IcosahedronGeometry(1,Q_LOW?6:Q_MED?9:13),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),w=.027*Math.sin(37*X+54*Y)*Math.cos(Z*52);
    p.setXYZ(i,Math.sign(X)*Math.abs(X)**.49*(1-.14*Y+w),clamp(1.36*Y,-.83,.75)+w,Math.sign(Z)*Math.abs(Z)**.58*(1-.17*Y+w))
   }g.computeVertexNormals();return g
  });
  put(rock,marble,x,y+.634,Z,1.55,.713,.91,a);
  const title=resource55('sunCaption64',()=>new T.MeshLambertMaterial({map:tex(384,148,(g,w,h)=>{
   g.font='bold 121px KaiTi,STKaiti,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#c49731';g.shadowBlur=3;g.shadowColor='#71572a';g.fillText('日 晷',192,78)
  }),transparent:true,alphaTest:.34}));
  pane(title,x+sn*.982,y+.527,Z+cs*.982,1.018,.394,a);
  put(planeGeo,contact,x,y+.094,Z,5.67,3.94,1,a,-PI/2)
 }
 function westStone64(x,Z){
  const A=.205,pt=(i,h,d)=>[x+i*Math.cos(A)+d*Math.sin(A),y+h,Z-i*Math.sin(A)+d*Math.cos(A)];
  put(planeGeo,contact,x,y+.095,Z,6.5,5.23,1,A,-PI/2);
  put(boxGeo,cap,x,y+.14,Z,4.2,.126,2.92,A);
  put(boxGeo,marble,x,y+.216,Z,4.09,.045,2.82,A);
  const cyl=resource55('stand64',()=>new T.CylinderGeometry(.5,.5,1,52));
  const [X,,W]=pt(.806,0,-.385);
  for(let [h,r,H,m] of [[.36,1.94,.352,cap],[.558,2,.073,marble],[.602,1.76,.027,0x999c95],[.651,.92,.079,marble],[.78,.786,.224,cap],[1.925,.524,2.176,marble],[3.019,.541,.05,cap]]){
   put(cyl,m,X,y+h,W,r,H,r)
  }
  tube(marble,...pt(-1.936,.482,.82),...pt(.557,.69,.32),.257);
  tube(cap,...pt(-1.952,.482,.82),...pt(-1.936,.482,.82),.205)
 }
 function moat65(tree,bush,avenue78){
  const R=first.moat,{M,L,C,E,N,S,width:w,end,back,sides,bend,P}=R;
  const Y=y-.255,wall=0x77756b;
  // A continuous inner and outer contour share the corner vertices. The deck soffits stay above the water.
  const water=resource55('moat65',()=>{
   const map=tex(768,768,(c,W,H)=>{
    c.fillStyle='#426962';c.fillRect(0,0,W,H);
    for(let j=0;j<170;j++){
     let x=rand()*W,z=rand()*H,r=14+rand()*136,g=c.createRadialGradient(x,z,0,x,z,r);
     g.addColorStop(0,j%2?'#759a981f':'#1a403e35');g.addColorStop(1,'#44656200');
     c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
    }
    for(let i=0;i<7200;i++){
     const a=rand()*W,b=rand()*H,d=rand()*25+3;
     c.strokeStyle=i%5===0?'#a3cfd032':i%2?'#2d514e37':'#78979038';
     c.lineWidth=rand()*1.7+.36;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+d*.56,b+rand()*5-2.5,a+d,b+rand()*3-1.5);c.stroke()
    }
    noise(c,W,H,6)
   });
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
   return new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,specular:0x6c8786,shininess:35})
  });
  const pos=[],uv=[],col=[],ix=[];
  const corners=t=>[[-end,S-t],[-L+t,S-t],[-L+t,N+t],[L-t,N+t],[L-t,S-t],[end,S-t]];
  for(const [j,t] of [0,.33,1.19,w-.35,w].entries()){
   for(const [x,Z] of corners(t)){pos.push(x,Y,Z);uv.push(x/4.4,Z/4.4);const c=[.35,.8,1,.75,.34][j];col.push(c,c,c)}
   if(j)for(let i=0;i<5;i++){const a=(j-1)*6+i,b=a+1;ix.push(a,a+6,b,b,a+6,b+6)}
  }
  const geo=new T.BufferGeometry();
  for(const [name,data,n] of [['position',pos,3],['uv',uv,2],['color',col,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
  geo.setIndex(ix);geo.computeVertexNormals();geo.userData.stair=true;R.water=geo;
  put(geo,water,0,0,0,1,1,1);
  // Local X follows the parapet. Clip each run at the bridge openings rather than hiding it below paving.
  function rail(x1,z1,x2,z2,base=.16,arches=false){
   const len=Math.hypot(x2-x1,z2-z1),ux=(x2-x1)/len,uz=(z2-z1)/len,n=Math.ceil(len/2.38),a=Math.atan2(-uz,ux);
   const pt=(u,h,v=0)=>[x1+ux*u-uz*v,y+base+h,z1+uz*u+ux*v];
   const B=(m,u,h,l,H,d)=>put(boxGeo,m,...pt(u,h),l,H,d,a);
   const rise=u=>arches?.132*Math.sin(PI*u/len):0;
   for(let j=0;j<=n;j++){
    const u=j*len/n,f=rise(u);
    B(grey,u,.407+f,.178,.867,.178);B(cap,u,.799+f,.207,.058,.205);
    B(grey,u,.885+f,.154,.137,.154);B(cap,u,.967+f,.138,.033,.138);
    if(!j)continue;
    const d=len/n,k=u-d*.5,dy=rise(k);
    B(grey,k,.095+dy,d,.19,.143);B(grey,k,.311+dy,d,.316,.103);
    B(cap,k,.688+dy,d,.092,.128);
    for(const side of both){
     B(grey,k+side*d*.261,.546+dy,.117,.21,.096);
     pane(cache.get('water52motif'+(j%3+1)),...pt(k,.312+dy,side*.053),d-.191,.284,a+(side<0?PI:0))
    }
   }
  }
  function footing(x1,z1,x2,z2,high){
   const u=Math.abs(x1-x2),d=Math.abs(z1-z2);
   box(wall,(x1+x2)/2,y+(high-.56)*.5,(z1+z2)/2,u+.115,high+.56,d+.115);
   box(cap,(x1+x2)/2,y+high-.04,(z1+z2)/2,u+.196,.08,d+.196)
  }
  // Open stone-lined corners, no transverse end walls in the channel.
  for(const [outer,t] of [[true,0],[false,w]]){
   const p=corners(t);for(let i=0;i<5;i++)footing(...p[i],...p[i+1],outer?.16:.069)
  }

  function paving(m,a,b,c,d,h){
   rect(wall,a,b,c,d,y-.064,h+.061);
   surface64(m,h,tri=>tri([a,c],[b,c],[b,d],[a,c],[b,d],[a,d]))
  }
  paving(walk,-back,back,N,N+w,.155);
  for(const s of both){
   layoutSeed75("end"+s);
rail(s*back,N,s*back,N+w,.155);
   rail(s*back,N,s*L,N);
   // Only the two blind ends need transverse stonework. Leave the bends open.
   footing(s*end,S,s*end,S-w,.082);
   // Low coping only against A. No parapet or terminal fence on this bank.
   for(let i=0;i<(M-end-.46)/.55;i++)bank(s*(end+.46+i*.55),S-w-.205+rand()*.23,i,false)
  }
  function stoneArch67(s,k,h){
   const len=w+archStart67+archEnd67,start=M-archStart67;
   const X=q=>s*(start+len*q),Y=q=>y+arc67(q);
   // All voussoirs and their coping stones follow tangents to the same circular section.
   function band(m,a,b,dy,Z,H,D){
    const dx=(b-a)*len,dY=Y(b)-Y(a),angle=s*Math.atan2(dY,dx);
    put(boxGeo,m,X((a+b)*.5),(Y(a)+Y(b))*.5+dy,Z,Math.hypot(dx,dY)+.003,H,D,0,0,angle)
   }
   const ash=resource55('stone67',()=>new T.MeshLambertMaterial({map:tex(384,256,(c,W,H)=>{
    c.fillStyle='#aeada6';c.fillRect(0,0,W,H);noise(c,W,H,31);
    c.strokeStyle='#797872';c.lineWidth=3;c.strokeRect(0,0,W,H);
    c.strokeStyle='#d8d5cc';c.lineWidth=1;c.strokeRect(2,2,W-4,H-4)
   })}));
   for(let j=0;j<24;j++){
    const a=j/24,b=(j+1)/24;
    band(grey,a,b,-.132,k,.192,2*h+.11);
    band(ash,a,b,-.027,k,.054,2*h-.166);
    for(let sign of both){
     let Z=k+sign*h;
     band(cap,a,b,-.023,Z,.071,.221);
     band(grey,a,b,.066,Z,.125,.169);
     band(cap,a,b,.706,Z,.083,.119);
     band(grey,a,b,.643,Z,.059,.085);
     if(j%2===1){
      const u=a;
      box(grey,X(u),Y(u)+.371,Z,.063,.508,.068)
     }
    }
   }
   for(let sign of both)for(let j=0;j<=4;j++){
    const q=j*.25,u=X(q),v=Y(q),Z=k+sign*h;
    box(grey,u,v+.402,Z,.145,.855,.145);
    box(cap,u,v+.802,Z,.19,.058,.19);
    box(grey,u,v+.878,Z,.142,.107,.142);
    box(cap,u,v+.944,Z,.123,.036,.123)
   }
  }
  function bank(x,Z,i,along){
   const scale=.41+rand()*.54,angle=i*2.4;
   put(cliff50,i%5?granite:mineral50,x,y-.068,Z,along?scale:.76+rand()*.53,.55+rand()*.57,along?.76+rand()*.53:scale,angle,.24);
   if(i%4===0){
    put(sprig50,foliage50,x,y+.217,Z,.77,.57,.73,angle);
    for(let j=0;j<6;j++)put(ballGeo,0x689143,x+.15*Math.sin(j*2.4),y+.28,Z+.15*Math.cos(j*2.4),.087,.56+rand()*.31,.046,2.4*j,.65)
   }
  }
  for(const s of both){
   let prev=N;
   for(const [k,h] of sides){
    rail(s*L,prev,s*L,k-h);prev=k+h;
    if(k===sides[1][0]){stoneArch67(s,k,h);continue}
    const steps=19;
    for(let j=0;j<steps;j++){
     const d=w/steps,q=(j+.5)/steps,g=.132*Math.sin(q*PI);
     const slope=-s*Math.atan(.132*PI/w*Math.cos(PI*q));
     put(boxGeo,j%2?cap:grey,s*(M+q*w),y+.091+g,k,d+.006,.139,h*2,0,0,-slope)
    }
    for(let j of both)rail(s*M,k+j*h,s*L,k+j*h,.161,true)
   }
   layoutSeed75("bank"+s);
rail(s*L,prev,s*L,S);
   for(let i=0;i<(S-N-2*w)/.53;i++){
    const Z=N+w+i*.53;
    if(sides.some(([k,h])=>Math.abs(Z-k)<h+.75))continue;
    if(Z>S-w-.26)continue;
    bank(s*(M-.23+rand()*.26),Z,i,true)
   }

   for(let i=0;i<(M-back-.48)/.52;i++)bank(s*(back+.43+i*.52),N+w+.18-rand()*.26,i,false);
   // Both ends of each lane join the existing approach, beyond even the widest WC bay.
   if(s<0)avenue78();else paving(road,s*C,s*E,N-2.93,90,.045);
   paving(walk,s*L,s*C,N,S,.16);
   paving(walk,s*P,s*C,S,90,.16);
   footing(s*C,N,s*C,90,.163);
   if(s>0)for(let Z=N-1.16;Z<89;Z+=4.1)box(0xe6c977,s*(C+E)/2,y+.05,Z,.111,.005,2.09);
   for(let Z=N+2.48;Z<AF+38;Z+=7.7){
    box(0x444944,s*(C-.32),y+.164,Z,.343,.015,.62);
    for(let j=-5;j<=5;j++)box(0x888680,s*(C-.32),y+.172,Z+j*.052,.32,.013,.021)
   }
   for(let Z=N+2.45;Z<AF+38;Z+=6.16){
    if(!sides.some(([k,h])=>Math.abs(Z-k)<h+1.52)&&Math.abs(Z-S)>2.95){if(s>0)tree(s*((Z<S?L:P)+1.79),Z,6.91+1.27*rand());else for(let r=0;r<16;r++)rand()}
   }
   if(s>0)for(let Z=N+1;Z<88;Z+=2.04)put(treeGeo,hues[2],s*(E+1.49),y+.64,Z,2.33,1.55,2.84,Z);
   // Extend courtyard paving up to the new bridge rather than across the water.
   {
    const [k,h]=sides[0],begin=J+cfg.B+cfg.officeWidth;
    paving(walk,s*begin,s*M,k-h,k+h,.156)
   }
   const at=pathB66;
   for(const [m,h,d] of [[walk,.077,1.32],[brick,.081,1.193]]){
    surface64(m,h,tri=>{
     for(let j=0;j<55;j++){
      const pt=(i,offset)=>{const v=first.rear.path(bend)+(sides[0][0]-first.rear.path(bend))*i/55;return [s*(at(v)+offset),v]};
      tri(pt(j,-d),pt(j,d),pt(j+1,d),pt(j,-d),pt(j+1,d),pt(j+1,-d))
     }
    })
   }
   const k=sides[1][0];
   paving(walk,s*(O+19.63),s*(M-archStart67+.03),k-1.15,k+1.15,.077);
   paving(brick,s*(O+19.65),s*(M-archStart67+.03),k-1.06,k+1.06,.083);
   for(let u=O+20.85;u<M-1.09;u+=1.42)for(const sign of both)bush(s*u,k+sign*2.3,.48+rand()*.26,u%3<1)
   for(let Z of [BN-4,BN+U+2.1,S-w-1.22])bush(s*(M-1.09),Z,.68,true);
   for(let j=0;j<3;j++)bush(s*(M-.66),BN-5.24-j*2.55,.52+.06*j);
   for(let u=O+21;u<M-.92;u+=2.75)bush(s*u,N+w+1.51,.68+rand()*.34,true)
  }
 }
 function rear64(){
  const wall=BN-BD,line=BT-LT.depth-5.1,join=z-27,{L,C,E,M}=first.moat;
  const sx=J+2.97,sz=wall-1.69,px=J+7.04,pz=wall-4.36;
  const path=u=>wall-6.79-.68*Math.cos((u-20)*.23)+.93*Math.sin((u-14)*.19);
  const r=first.rear={y,wall,line,join,sx,sz,px,pz,path,blocks:[]};
  const stop=(x,Z,w,d)=>r.blocks.push([x,Z,w+.19,d+.19]);
  const quad=(m,a,b,c,d,h)=>surface64(m,h,tri=>tri([a,c],[b,c],[b,d],[a,c],[b,d],[a,d]));
  const oval=(m,x,Z,a,b,h)=>surface64(m,h,tri=>{
   const P=t=>[x+a*Math.cos(t),Z+b*Math.sin(t)];
   for(let i=0;i<72;i++)tri([x,Z],P(i*PI/36),P((i+1)*PI/36))
  });
  const shade=(x,Z,w,d,h=.036)=>put(planeGeo,contact,x,y+h,Z,w,d,1,0,-PI/2);
  const bark=rep('bark',(c,w,h)=>{
   c.fillStyle='#635647';c.fillRect(0,0,w,h);
   for(let i=0;i<4500;i++){
    let u=rand()*w,v=rand()*h;c.lineWidth=1+rand()*10;c.strokeStyle=i%2?'#33281947':'#b1a48556';
    c.beginPath();c.moveTo(u,v);c.lineTo(u-5+rand()*10,v+rand()*164);c.stroke()
   }noise(c,w,h,44)
  });
  function tree64(x,Z,h){
   const m=0x4d453a;
   flare75(x,y,Z);dapple75.stem(x,Z,h,.206);
stop(x,Z,.346,.346);
   box(cap,x,y+.154,Z,1.48,.066,1.51);box(soilBed75,x,y+.188,Z,1.32,.02,1.36);
   shade(x,Z,5.9,5.5,.202);
   const q=x+.28*rand()-.14;
   trunk77(bark,V(x,y+.12,Z),V(q,y+h*.65,Z-.13),.396);
   const f=1.016/(h*.65-.12);
   trunk77(lime75,V(x,y+.12,Z),V(x+(q-x)*f,y+1.136,Z-.13*f),.396,true);
   for(let j=0;j<7;j++){
    const a=2.4*j+x*.3,u=x+(j?.32:0)*j*Math.cos(a),v=Z+j*.344*Math.sin(a),Y=y+h-j*.447+rand()*.41;
    
    let spread75=1.02+.13*Math.sin(x*.85+Z*.4+j);
    const P=V(q,y+h*(.312+.036*(j%3)),Z-.085),Q=V(x+(u-x)*spread75,Y+.25*Math.sin(x+j),Z+(v-Z)*spread75);
    const knee75=P.clone().lerp(Q,.47);knee75.x+=.32*Math.sin(a);knee75.z+=.23*Math.cos(a*3);
    branch75(m,P,knee75,j?.102:.139);branch75(m,knee75,Q,j?.059:.084);
    for(let t of [-1,1]){
     const bud75=Q.clone().lerp(knee75,.32);bud75.x+=.71*t*Math.sin(a+.8);bud75.z+=.82*t*Math.cos(a+.8);
     branch75(m,knee75,bud75,.034);for(let u of [-1,1])branch75(m,bud75,bud75.clone().add(V(u*.45*Math.cos(a),.73+.25*t,.44*u*Math.sin(a))),.018)
    }
    dapple75.crown(Q.x,Q.z,Q.y-y,3.99);
    put(treeGeo,hues[j%5],Q.x,Q.y,Q.z,3.61+rand(),3.55+.55*Math.sin(x+Z*2+j),4.1,a+Z*.23,.21)
   }
  }
  const wine=resource55('wine63',()=>foliage50);
  function bush(x,Z,r,dark=false){
   const Y=y+r*.828;shade(x,Z,3.65*r,3.55*r);
   tube(0x595038,x,y,Z,x,Y,Z,.058*r);
   for(let j=0;j<5;j++){
    const a=2.4*j,b=j?.5*r:0,X=x+b*Math.cos(a),W=Z+b*Math.sin(a);
    tube(0x604236,x,y+.1,Z,X,Y,W,.024);
    put(sprig50,dark?wine:foliage50,X,Y-(j?.14:0),W,1.13*r,.827*r,1.14*r,a);
    put(crownCore75,dark?0x492932:inner75,X,Y-(j?.14:0),W,1.04*r,.78*r,1.04*r,a)
   }
   stop(x,Z,.344*r,.34*r)
  }
  function bench(x,Z){
   shade(x,Z,4.6,1.7,.095);stop(x,Z,1.03,.35);
   for(let j=-2;j<=2;j++)box(j%2?0x9d3c23:0xbd5236,x,y+.523,Z+j*.09,2.06,.042,.081);
   for(let j=0;j<4;j++)put(boxGeo,j%2?0xa5422c:0xc25b3c,x,y+.665+j*.119,Z-.21-j*.024,2.06,.102,.042,0,.19);
   for(let s of both){
    const u=x+s*.922,m=0x302e2b;
    for(let a of both)tube(m,u,y+.04,Z+a*.29,u,y+.491,Z+a*.134,.04);
    tube(m,u,y+.481,Z-.24,u,y+.481,Z+.25,.042);
    tube(m,u,y+.474,Z-.199,u,y+1.075,Z-.327,.024);
    for(let i=0;i<12;i++){
     const pt=t=>[u,y+.49+.258*Math.sin(t),Z+.254*Math.cos(t)];
     tube(m,...pt(i*PI/12),...pt((i+1)*PI/12),.029)
    }
   }
  }
  function bin(x,Z){
   disk(0x373b34,x,Z,.215,y+.078,.83,24);
   for(let j=0;j<20;j++){let a=j*PI/10;put(boxGeo,j%2?0xa74726:0xc46736,x+.217*Math.sin(a),y+.475,Z+.217*Math.cos(a),.058,.706,.024,a)}
   disk(0x3b403b,x,Z,.239,y+.855,.064,24);disk(0x171b1a,x,Z,.162,y+.918,.005,24);stop(x,Z,.24,.24)
  }
  function post(x,Z){
   box(grey,x,y+.595,Z,.167,.91,.167);
   for(const [h,w,H] of [[.234,.207,.084],[.924,.194,.038],[1.063,.151,.044],[1.101,.115,.035]])box(cap,x,y+h,Z,w,H,w)
  }

  layoutSeed75("rear");
// Continuous roadway, pavement and the wider hardstanding at the two stair feet.
  quad(road,-E,E,line-8.8,line-2.8,.045);
  quad(walk,-C,C,line-2.801,line+.13,.16);
  quad(walk,-16.47,16.47,line+2.67,line+5.106,.074);
  for(let x=-C+.5;x<C;x++)box(cap,x,y+.097,line-2.79,.993,.146,.174);
  for(let j=-12;j<=12;j++)box(0xdfceb1,j*4,y+.049,line-5.8,2.07,.006,.115);
  for(let x of [-39,-23,21,37]){
   box(0x373d39,x,y+.168,line-2.453,.725,.024,.36);
   for(let j=0;j<14;j++)box(0x8b8b82,x-.338+j*.052,y+.184,line-2.453,.026,.013,.36);
  }
  for(const s of both){

   quad(walk,s*LT.half,s*16.46,line+5.094,BT-9.082,.072);

   for(let u of [17.8,23.74,29.68,35.62,41.56,47.5])tree64(s*u,line-1.29,7.43+rand()*2.14);
   for(let u of [4.66,12.7])tree64(s*u,line-1.29,7.31+rand());
   for(let [m,w,h] of [[walk,1.34,.077],[brick,1.232,.08]])ribbon64(m,s*15.5,s*(first.moat.bend+1.225),X=>path(Math.abs(X)),w,h);
   for(let u of [21.77,27.29,38.26,44.34])bush(s*u,line+3.95+.32*Math.sin(u),.79+.28*rand(),true);
   for(let u of [24,40.61])bush(s*u,wall-1.45,.79,false);
   for(let u of [19.88,40.27]){
    let Z=path(u)-1.535;
    quad(brick,s*(u-1.34),s*(u+1.34),Z-.626,Z+.62,.082);
    box(0xaf9582,s*u,y+.032,Z-.003,2.68,.098,1.246);
    bench(s*u,Z)
   }
   bin(s*15.173,line+2.492);
   // Extend the first-floor fan brackets and downspouts to the backs of both wings.
   for(let u of [J+.25,J+(cfg.B+cfg.officeWidth)*.5,J+cfg.B+cfg.officeWidth-.26]){
    tube(0xbcbfc1,s*u,y+.28,wall-.125,s*u,y+H+.14,wall-.125,.060);
    tube(cap,s*u,y+.28,wall-.125,s*u,y+.134,wall-.357,.062);
    for(let h of [.42,1.51,3.11])tube(0x787c7a,s*u,y+h,wall-.125,s*u,y+h+.036,wall-.125,.078)
   }
  }
  for(let [x,Z,w,d] of [[sx,sz-.85,3.58,3.15],[-px,pz,3.87,3.43]]){
   oval(walk,x,Z,w,d,.083);oval(brick,x,Z,w-.14,d-.14,.085)
  }
  sundial64(sx,sz);stop(sx,sz,1.654,1.263);westStone64(-px,pz);stop(-px,pz,2.32,1.643);
  function avenue78(){
   const {N,sides,S}=first.moat,R=seed56(84723),a=-E,b=-C,F=y+.045;
   const asphalt=rep('mulberry78',(g,w,h)=>{
    g.fillStyle='#986e68';g.fillRect(0,0,w,h);
    const k=seed56(8761);
    for(let j=0;j<145000;j++){g.fillStyle=j%2?'#3f283b44':'#ffe7ca36';g.fillRect(k()*w,k()*h,k()*2.6,k()*2.5)}
   });
   quad(asphalt,a,b,N-2.93,90,.045);
   quad(road,a-3.25,a,N,85,.043);
   for(let x of [a+.11,b-.12])box(0xede6d5,x,F+.004,(N+86)/2,.086,.006,86-N);
   for(let Z=N+1;Z<86;Z+=4.16)box(0xf4cb8e,(a+b)/2,F+.005,Z,.155,.007,1.81);
   const iron=0x302c2b,stone=0xb1aaa0;
   const urn=resource55('urn78',()=>new T.LatheGeometry([[.001,0],[.17,0],[.17,.038],[.123,.064],[.117,.104],[.161,.18],[.168,.216],[.156,.26],[.113,.337],[.156,.35],[.156,.397],[.001,.397]].map(([u,v])=>new T.Vector2(u,v)),28));
   function seat(x,z){
    stop(x,z,.315,.96);shade(x,z,1.64,2.87,.055);
    for(let j=0;j<5;j++)box(j%2?0x9e4828:0xad562d,x-.2+j*.1,F+.447,z,.091,.047,1.84);
    for(let j=0;j<4;j++)put(boxGeo,j%2?0x874124:0xae512c,x-.233-j*.024,F+.555+j*.102,z,.047,.092,1.84,0,0,.228);
    for(let s of [-1,1]){
     let u=z+s*.71;
     for(let k of [-1,1]){
      let prev;
      for(let j=0;j<=8;j++){
       let q=V(x+k*(.269-.21*Math.sin(j*PI/8)),F+.016+j*.051,u);
       if(prev)tube(iron,...prev.toArray(),...q.toArray(),.024);prev=q
      }
      box(iron,x+k*.266,F+.023,u,.135,.042,.085)
     }
     tube(iron,x-.19,F+.39,u,x-.325,F+.932,u,.023);
     tube(iron,x-.27,F+.407,u,x+.24,F+.407,u,.026);
     tube(iron,x-.24,F+.635,u,x+.158,F+.635,u,.019);
     tube(iron,x+.158,F+.635,u,x+.195,F+.45,u,.019)
    }
   }
   const leaves=resource55('canopy78',()=>[0xffde70,0xeecd69,0xadb575,0x8e9961].map(c=>leaves75(c)));
   const shadow=resource55('trail78',()=>{
    let map=tex(512,128,(g,w,h)=>{
     for(let i=0;i<w;i++){let t=i/w,r=19-10*t,gr=g.createLinearGradient(0,64-r-10,0,64+r+10);
      for(let [l,c] of [[0,0],[.24,.63],[.76,.63],[1,0]])gr.addColorStop(l,'rgba(24,15,39,'+c*Math.min(1,4*(1-t))+')');
      g.fillStyle=gr;g.fillRect(i,0,1,h)}
    });return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
   });
   
   const wood78=resource55('darkbark78',()=>new T.MeshLambertMaterial({map:bark.map,color:0xb59989}));
   const seg78=resource55('limbs78',()=>new T.CylinderGeometry(.42,.51,1,9));
   function limb(pts,r,n){
    const cr=new T.CatmullRomCurve3(pts),path=cr.getPoints(n);
    for(let j=1;j<=n;j++){
     const p=path[j-1],q=path[j],axis=q.clone().sub(p),c=p.clone().lerp(q,.5),d=2*r*(1-.81*(j-1)/n);
     let e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.clone().normalize()),'YXZ');
     put(seg78,wood78,c.x,c.y,c.z,d,axis.length()+d*.25,d,e.y,e.x,e.z)
    }
   }
   const grass=resource55('bed78',()=>new T.ConeGeometry(.5,1,3));
   function avenueTree(x,z,dir){
    const outside=dir===1,base=outside?F:y+.16;
    stop(x,z,.29,.29);shade(x,z,2.4,2.24,base-y+.03);
    box(0x888275,x,base+.006,z,1.59,.036,1.67);
    box(0x696038,x,base+.022,z,1.51,.024,1.59);
    const p=V(x,base,z),t=V(x+.19*R()-.08,base+3.1+R()*1.32,z+.28*R()-.14),d=.39+R()*.13;
    trunk77(wood78,p,t,d);
    for(let j=0;j<7;j++)branch75(wood78,V(x,base+.42,z),V(x+.43*Math.cos(j*.898),base+.024,z+.43*Math.sin(j*.898)),.099);
    const tuft=seed56(12041+Math.floor(z*123));
    for(let j=0;j<222;j++){
     let u=tuft()*1.45-.725,v=tuft()*1.49-.745;
     put(grass,j%3?0x9e994e:0x707a39,x+u,base+.058,z+v,.024,.035+.11*tuft(),.024,tuft()*6,.45,.25)
    }dapple75.stem(x,z,9,.21);
    if(outside)put(planeGeo,shadow,a+3.54,F+.014,z-.714,7.24,1.39,1,.158,-PI/2);
    const leader=t.clone().add(V(dir*.68,4.58+R()*1.85,.55-R()));
    limb([t.clone().lerp(p,.032),t.clone().lerp(leader,.44).add(V(.22*Math.sin(z),0,.13)),leader],d*.18+.056,9);
    for(let i=0;i<8;i++){
     const A=i*2.4+R()*1.5+z*.7,rad=2.92+R()*1.92;
     let u=t.clone().lerp(leader,i*.098);u.x+=.22*Math.sin(z)*Math.sin(PI*i*.098);u.z+=.13*Math.sin(PI*i*.098);let dummy=0,q=u.clone().add(V(Math.cos(A)*rad+dir*1.14,2.12+R()*1.82,Math.sin(A)*rad*.86));
     let v=u.clone().lerp(q,.42);v.y-=.51+R()*.66;v.z+=R()-.5;
     let m=v.clone().lerp(q,.58);m.x+=.57*R()-.29;m.y-=.3;
     limb([u,u.clone().lerp(v,.42).add(V(.08,.16,-.12)),v,m,q],.115-i*.006,12);
     const split=m.clone().add(V(1.42*Math.sin(A),.63,-1.47*Math.cos(A)));
     limb([v,m.clone().lerp(split,.46),split],.046,6);
     put(sprig50,leaves[i%3],split.x,split.y,split.z,2.24,1.37,2.37,A,.33);
     for(let k of [-1,1])branch75(wood78,split,split.clone().add(V(.53*k,.42,.61)),.018);
     for(let j=-1;j<=1;j++){
      const bud=q.clone().add(V(-j*1.34*Math.sin(A),R()*1.32-.34,j*1.29*Math.cos(A)));
      branch75(bark,j?m:q,bud,.026);
      for(let k of [-1,1])branch75(bark,bud,bud.clone().add(V(k*.74,.36+R()*.5,.65*k*Math.sin(A))),.013);
      const size=2.05+R()*1.24;
      put(tall77,leaves[Math.floor(R()*3)+(outside?0:1)],bud.x,bud.y+.29,bud.z,size,size*.66,size*.95,A,.3*R(),.12);
      if(j===0)dapple75.crown(bud.x,z+Math.sin(A)*rad,bud.y-base,size*1.15,.5)
     }
    }
   }
   for(let j=-9;j<=13;j++){
    let Z=22.06-j*5.52;
    avenueTree(a-.83,Z,1);
    if(!sides.some(([k,h])=>Math.abs(Z-k)<h+1.64)&&Math.abs(Z-S)>2.94)avenueTree(b+1.16,Z,-1);
    if(Math.abs(j%2)===1)seat(a-.87,Z+2.62);
    else{
     let u=a-.52;put(urn,stone,u,F,Z+2.95,1,1,1);stop(u,Z+2.95,.155,.155);shade(u,Z+2.95,.86,.86,.054)
    }
   }
   const litter=resource55('leaf78',()=>new T.OctahedronGeometry(.5));
   for(let i=0;i<2600;i++){
    const u=R(),x=R()<.5?a+u*u*3.6:b-u*u*3.6,z=N+R()*(85-N),l=.041+.084*R();
    put(litter,[0xb56431,0xe3aa56,0xd7bc78,0x913b22,0x998346][i%5],x,F+.017,z,l,.012,l*.48,R()*PI,.21,.12)
   }
  }

  moat65(tree64,bush,avenue78);
  northVerge67(line,quad,tree64);
  // Beyond the ends of the north drive, a second belt screens the distant block proxies.
  for(const s of [-1,1]){
   for(let i=0;i<8;i++){
    let Z=line+15-4.43*i;
    tree64(s*(E+4+rand()*1.1),Z,6.3+rand()*3.9);
    bush(s*(E+2.5),Z,1.08+rand()*.4)
   }
   for(let i=0;i<7;i++)tree64(s*(E+10+rand()*2.3),line+12-4.91*i,8.9+rand()*3.4)
  }
 }
 function northVerge67(R,quad,tree64){
  quad(walk,-first.moat.E,first.moat.E,R-10.7,R-8.799,.136);
  box(cap,0,y+.089,R-8.81,2*first.moat.E,.142,.148);
  for(let j=0;j<=23;j+=6)tree64(-50+j*1.77,R-9.685,6.38);
  quad(road,-8.65,1.08,R-46,R-8.8,.04);

  for(const i of [2.88,9.1,14.22,33.14,39.5,44.13])tree64(i,R-10.392,7.51);
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)tree64(-55-i*3.7,R-13-j*5.77,8.67)
 }
 function outskirts(s){
  const X=u=>s*(O+u),B=(m,u,h,t,w,H,d)=>box(m,X(u),y+h,z+t,w,H,d),stop=(u,t,w,d)=>G.stops.push([s,u,t,w,d]);
  const shade=(u,t,w,d,h=.058)=>put(planeGeo,contact,X(u),y+h,z+t,w,d,1,0,-PI/2);
  const wine=resource55('wine63',()=>leaves75(0x9b5361));
  const shrub=(u,t,r,k=0)=>{
   if(!k)put(treeGeo,hues[3],X(u),y+r*.4,z+t,r*1.74,r*.98,r*1.62,u);
   else{
    tube(0x665040,X(u),y,z+t,X(u),y+r*.65,z+t,r*.045);
    for(let i=0;i<10;i++){
     let a=i*2.4,d=i*.064*r;
     const A=X(u+d*Math.cos(a)),Z=z+t+d*Math.sin(a),Y=y+r*(.88-i*.028);
     put(crownCore75,0x452432,A,Y,Z,r*.74,r*.63,r*.77,a);
     put(sprig50,wine,A,Y,Z,r*.84,r*.71,r*.85,a)
    }
   }
   shade(u,t,3.5*r,3.4*r)
  };
  for(let [u,t] of (s<0?[[8.25,3.72],[10.76,3.33]]:[[3.73,-.43-retreat86]])){
   const a=s>0?Math.PI+.048:u<9?.025:.41;
   const seat=(m,i,h,j,w,H,d,rx=0)=>put(boxGeo,m,X(u+i*Math.cos(a)+j*Math.sin(a)),y+h,z+t-i*Math.sin(a)+j*Math.cos(a),w,H,d,s*a,rx);
   for(let j=0;j<5;j++)seat(j%2?0xb7502d:0xc5683b,0,.531,j*.098-.196,1.92,.045,.087);
   for(let j=0;j<3;j++)seat(0xbd522d,0,.702+j*.127,.23+j*.031,1.92,.111,.039,-.235);
   for(let i of [-.73,.73]){
    seat(0x393934,i,.469,0,.084,.081,.539);seat(0x393934,i,.715,.273,.047,.511,.053,-.235);
    for(let j of [-1,1])seat(0x393934,i,.276,.2*j,.072,.463,.072,j*.14)
   }
   shade(u,t,3.9,1.37,.093);stop(u,t,1.089,a>.15?.765:.476)
  }

  for(let [u,t,r] of s>0?[[3.15,-.74*half,.81],[14.61,-.76*half,.94],[17.78,.46*half,.94],[5,.48*half,.85]]:[[4.67,-.685*half,1.015],[14.65,-.531*half,1.116],[17.71,.47*half,.78],[3.42,.475*half,.85]]){
   shrub(u,t,r,1);stop(u,t,.55,.55);
   for(let j=-1;j<=1;j++)shrub(u+j*.889,t-.75,.592)
  }
  if(s>0){
   // Small deciduous tree and clipped crown between the book and the bridge.
   const u=7.15,t=3.44,q=X(u),v=z+t;
   shade(u,t,3.46,2.75);stop(u,t,.29,.29);
   tube(timber,q,y,v,q-.05,y+1.83,v,.054);
   for(let j=0;j<14;j++){
    const a=j*2.4,d=.17+.49*Math.sin(j*.77)**2,h=y+1.34+j*.092;
    const w=q+Math.cos(a)*d,b=v+Math.sin(a)*d;
    tube(timber,q-.03,y+.61+j*.053,v,w,h,b,.021);
    put(sprig50,foliage50,w,h,b,.63,.846,.68,a,.2)
   }
   shrub(11.76,4.08,1.22,1);stop(11.76,4.08,.56,.56)
  }
  disk(grey,s*(first.moat.C+1.46),z-1.62,.357,y+.045,.013,32);disk(0x504e4d,s*(first.moat.C+1.46),z-1.62,.315,y+.057,.007,32);
  // Lower-storey window security grilles and pairs of condensers on the lawn side.
  let w=(cfg.A*2+(s<0?4.6:0))*.5;
  for(let i=0;i<2;i++){
   const u=(i+.5)*w;
   for(let k of both){
    const a=u+k*w*.25,d=w*.5-.673,n=Math.ceil(d/.145);
    for(let j=0;j<=n;j++)B(0x9eaaa9,a-d/2+j*d/n,H*.5+.306,half-.087,.014,H-1.814,.014);
    for(let j of [1.39,H-.94])B(0x9eaaa9,a,j,half-.086,d,.036,.031);
    const q=u+k*.531;
    for(let j of both){
     B(0x727878,q+j*.33,.339,half-.3,.035,.042,.55);
     tube(0x727878,X(q+j*.33),y+.147,z+half-.06,X(q+j*.33),y+.341,z+half-.52,.021)
    }
    B(0x6c7775,q,.349,half-.303,.941,.065,.486);B(0xd9dbd6,q,.671,half-.303,.881,.568,.376);
    pane(ac,X(q),y+.677,z+half-.494,.878,.549,PI);
    stop(q,half-.302,.626,.384)
   }
  }
 }
 for(let s of both){paving(s);outskirts(s)}
 pavilion();book64();rear64()
}

const plantingSeeds75=new Map();
function layoutSeed75(stage){
 if(!plantingSeeds75.has(stage))plantingSeeds75.set(stage,rng);
 rng=plantingSeeds75.get(stage)
}
// Blades in reusable tufts. One instance attribute packs position, height and azimuth.
// Anchored to the map, not the eye; fade the tips into the lawn before tile culling.
const turf76=[],tuft76=(()=>{
 const R=seed56(760021),p=[],idx=[],normal=[],rgb=[];
 for(let j=0;j<9;j++){
  const a=j*2.4+.41*R(),s=Math.sin(a),c=Math.cos(a),h=.05+.047*R();
  const r=.006+.046*R(),bend=.018+.054*R(),k=p.length/3,w=.0038+.0046*R();
  const tone=.68+.52*R(),straw=R()<.085;
  for(const [q,edge] of [[0,-1],[0,1],[.58,-.74],[.58,.74],[1,0]]){
   const d=r+bend*q*q,b=w*edge;
   p.push(d*c-s*b,h*q-.005,d*s+c*b);
   normal.push(.43*c,.89,.43*s);
   const f=tone*(.49+q*.93);
   rgb.push((straw?.293:.159)*f,(straw?.253:.222)*f,(straw?.112:.091)*f)
  }
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 const g=new T.BufferGeometry();
 for(const [key,list] of [['position',p],['normal',normal],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(list,3));
 g.setIndex(idx);return g
})();
const turfMat76=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
turfMat76.onBeforeCompile=sh=>{
 sh.vertexShader='attribute vec4 root76;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',`
 #include <beginnormal_vertex>
 float a76=root76.w;
 mat2 rot76=mat2(cos(a76),sin(a76),-sin(a76),cos(a76));
 objectNormal.xz=rot76*objectNormal.xz;
 `).replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float fade76=1.-smoothstep(5.,12.,distance(cameraPosition,modelMatrix[3].xyz+vec3(root76.x,0.,root76.y)));
 transformed.xz=root76.xy+rot76*position.xz+vec2(.016,.006)*position.y*9.*sin(1.2*a76);
 transformed.y=position.y*root76.z*fade76-.002;
 vColor.rgb*=mix(vec3(.92,.96,1.04),vec3(1.22,1.04,.93),fract(a76*24.83));
 `);
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;')
};
function sod76(X,Z){
 const u=Math.abs(X),t=Math.abs(Z-first.cz);
 if(u<I-.81&&Z>BS+.1&&Z<AS-.1){
  return u>1.52&&t>1.56&&Math.abs(t-10)>1.055&&Math.hypot(X,t)>walk53+.06
 }
 if(u>O+.82&&u<first.moat.M-.22&&inYard63(X,Z))return level63(X,Z)==null&&!block63(X,Z)&&!riverHit65(X,Z)&&!first.pads.some(([a,b,c,d])=>X>a&&X<b&&Z>c&&Z<d);
 if(Z<first.rear.wall-.15&&Z>first.rear.line+.1&&u<first.moat.M-.2)return northLevel64(X,Z)===first.garden.y&&!inAnnex(X,Z)&&!northStop64(X,Z);
 if(u>I&&u<first.moat.M-.2&&Z>AN-D&&Z<AF&&u>AB&&Z<sideEntry)
  return Math.abs(groundHeight(X,Z)-first.garden.y)<.001&&!riverHit65(X,Z);
 return false
}
function plant76(){
 for(const o of turf76)o.geometry.dispose();turf76.length=0;
 const n=matchMedia('(pointer:coarse)').matches?28:39;
 for(let i=-Math.ceil(first.moat.M/4);i<Math.ceil(first.moat.M/4);i++)for(let j=Math.floor(first.rear.line/4);j<=Math.ceil(AF/4);j++){
  const R=seed56(2763+7919*i+10103*j),roots=[];
  for(let l=0;l<n;l++)for(let m=0;m<n;m++){
   const u=(l+R())*4/n,w=(m+R())*4/n,X=i*4+u,Z=j*4+w;
   if(!sod76(X,Z))continue;
   let h=.64+.49*R()+.163*Math.sin(X*3.78+Z)*Math.cos(Z*2.69)+.087*Math.cos(12*Z+X*5);
   roots.push(u,w,h,6.283*R())
  }
  if(!roots.length)continue;
  const g=new T.InstancedBufferGeometry();
  for(const [key,a] of Object.entries(tuft76.attributes))g.setAttribute(key,a);
  g.setIndex(tuft76.index);g.setAttribute('root76',new T.InstancedBufferAttribute(new Float32Array(roots),4));g.instanceCount=roots.length/4;
  g.boundingSphere=new T.Sphere(V(2,.08,2),3.08);
  const mesh=new T.Mesh(g,turfMat76);mesh.position.set(i*4,first.garden.y,j*4);
  mesh.visible=false;mesh.receiveShadow=true;world.add(mesh);turf76.push(mesh)
 }
}
function updateTurf76(){
 for(const m of turf76)m.visible=(camera.position.x-m.position.x-2)**2+(camera.position.z-m.position.z-2)**2+(camera.position.y-m.position.y)**2<15.2**2
}


function disk(mat,x,z,rad,y,h,n=80){let key='disk'+n;if(!cache.has(key))cache.set(key,new T.CylinderGeometry(.5,.5,1,n));put(cache.get(key),mat,x,y+h/2,z,rad*2,h,rad*2)}
function yardBase(){
 let x=0,z=(BS+AS)/2,y=YG-.085; const _yt0=performance.now();
 firstFit();layoutSeed75("court");
 console.debug('[yard] fit',Math.round(performance.now()-_yt0));
 if(!first.rear){const wall=BN-BD,line=BT-LT.depth-5.1,join=z-27,{L,C,E,M}=first.moat;
  const sx=J+2.97,sz=wall-1.69,px=J+7.04,pz=wall-4.36;
  const path=u=>wall-6.79-.68*Math.cos((u-20)*.23)+.93*Math.sin((u-14)*.19);
  first.rear={y,wall,line,join,sx,sz,px,pz,path,blocks:[]}}
 if(!first.garden){const gz=(AN-D+BN+U+1.2)/2;first.garden={y,z:gz,half:AN-D-gz,stops:[]}}
 {
  const {L,M,S,N,width,end}=first.moat;
  for(const [a,b,c,d] of [[-140,140,-135,N],[-140,140,S,135],[-140,-L,N,S],[L,140,N,S],[-M,M,N+width,S-width],[-end,end,S-width,S]])
   rect(grass,a,b,c,d,y-.38,.38)
 }
 console.debug('[yard] moat',Math.round(performance.now()-_yt0));
 for(let s of [-1,1]){
  // Exposed riser on both sides of the raised walk.
  for(let u of [I-.73,O+.73])rect(0x999b98,s*(u-.01),s*(u+.01),BS,AN-D,y,.126);
  rect(0x999b98,s*3.6,s*gapEdge,AS-.01,AS+.01,y,.126);
  rect(0xb9b7ad,s*3.6,s*gapEdge,AS-.021,AS+.132,first.y-.032,.032);
  rect(0x63717a,s*3.6,s*gapEdge,AS+.045,AS+.07,first.y,.002);
  for(let u of [I-.73,O+.73]){
   rect(0xb9b7ad,s*(u-.063),s*(u+.063),BS,AN-D,first.y-.035,.035);
   rect(0x747d80,s*(u-.012),s*(u+.012),BS,AN-D,first.y,.002)
  }
  rect(yardMat,-I,I,z+s*9,z+s*11,y,.032);
  for(let j=0;j<18;j++){
   let px=s*(I-1.42),pz=BS+1+j*(AS-BS-2)/17;
   if(Math.abs(pz-z)<1.8||Math.abs(Math.abs(pz-z)-10)<1.65)continue;
   put(ballGeo,hues[j%4],px,y+.51,pz,1.5,1.06,1.9)
  }
  for(let a of [-1,1]){
   foundations.push([s*10.4-.22,s*10.4+.22,z+6.25*a-.22,z+6.25*a+.22]);
  }
 }
 console.debug('[yard] loop1',Math.round(performance.now()-_yt0));
 rect(yardMat,-I,I,z-1.5,z+1.5,y,.028);
 rect(yardMat,-1.45,1.45,BS,AS,y,.03);
 {const _rngPool=rng;pool52(y,z,disk);rng=_rngPool;}

console.debug('[yard] end',Math.round(performance.now()-_yt0));
}
function yardGarden(){
 let z=(BS+AS)/2,y=YG-.085;
 for(let s of [-1,1])for(let a of [-1,1]){
  tree(s*10.4,z+6.25*a,4.4+rand()*1.5);
  for(let j=0;j<14;j++){let q=j*.46;put(treeGeo,hues[j%5],s*10.4+2.3*Math.cos(q),y+.4,z+6.25*a+1.66*Math.sin(q),1.14,.89,1.1,q)}
 }
 for(let s of [-1,1]){
 let X=s*(I-1.1);
 for(let j=0;j<8;j++){let zz=BS+1+(AZ-BS)*j/8;groundShade(X,zz,4.7,6)}
 if(s>0)continue;for(let row of [BS+.82,AS-.85]){
  for(let k=0;k<20;k++){let x0=-13+k*1.36;if(row>z&&Math.abs(x0)<8.8)continue;
   put(treeGeo,hues[k%4],x0,y+.68,row,2,1.49,1.35,k);
   groundShade(x0,row,3.7,3.2)
  }
 }
 for(let xx of [-10.8,-6,6,10.8])for(let zz of [z-10.95,z+10.95]){
   for(let j=0;j<7;j++){let a=j*.94;put(rockGeo,hues[j%3],xx+Math.sin(a)*.56,y+.45,zz+Math.cos(a)*.44,.73,.88,.64,a)}
   groundShade(xx,zz,3,2.5)
 }
}
 for(let i=0;i<76*3+44*6;i++)rand();
 layoutSeed75("outer");
const gardenSeed=rng;garden63(y,disk);rng=gardenSeed;
 for(let i=0;i<40;i++){
  const u=(rand()-.5)*91,v=(i%2?81:-48)+(rand()-.5)*5;
  tree(u,v<0?v-54:v,5+rand()*8)
 }
 
}
function yardTrees(){
 let z=(BS+AS)/2,y=YG-.085;
 const grove75=seed56(3304);
 for(const side of [-1,1]){
  for(let v=-80;v<83;v+=2.38+1.51*grove75()){
   const size=2.03+3.4*grove75(),u=side*(first.moat.E+(side<0?24:0)+4.91+1.88*grove75());
   put(treeGeo,hues[2],u,y+size*.33,v,4+grove75(),size,5.5,grove75()*3,.07);
  }
  for(let q=-69;q<73;q+=3.4){
   const size=2.48+grove75()*2.1;
   put(treeGeo,hues[1],q,y+size*.32,side*(86.4+grove75()*2.8),5.5,size,4.9,grove75()*2.1,.08);
  }
 }
for(let i=0;i<48;i++)tree((i%2?1:-1)*(first.moat.E+(i%2?4:25)+rand()*6),(rand()-.5)*112,6+rand()*6);
}
function yard(){yardBase();yardGarden();yardTrees();}
const sky=new T.Mesh(new T.SphereGeometry(236,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;
float h50(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n50(vec2 u){vec2 f=fract(u),i=floor(u);f=f*f*(3.-2.*f);return mix(mix(h50(i),h50(i+vec2(1.,0.)),f.x),mix(h50(i+vec2(0.,1.)),h50(i+1.),f.x),f.y);}
void main(){vec3 d=normalize(v);vec3 c=mix(vec3(1.09,1.26,1.49),vec3(.30,.54,1.02),pow(clamp(d.y*1.07,0.,1.),.55));
 vec2 pos=d.xz*2.34/(max(0.,d.y)+.16);
 float cover=0.,amp=.57;
 for(int i=0;i<7;i++){cover+=amp*n50(pos);pos=mat2(1.93,.89,-.89,1.93)*pos; amp*=.52;}
 float cloud=smoothstep(.415,.8,cover);
 float sunDist=max(dot(d,normalize(vec3(-60.,102.,28.))),0.);
 c=mix(c,vec3(1.51,1.56,1.67),cloud*.83);
 c+=vec3(1.,.91,.78)*(.54*pow(sunDist,9.)+3.8*pow(sunDist,150.));
 gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
scene.add(sky);
function autumn(){
 let seed=10473;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),tau=2*Math.PI,V=T.Vector3;
 const g=first.outside.find(q=>!q.front&&q.s<0),X=-g.start+.59,Z=(g.a+AZ+1.18)/2,Y=first.y;
 first.barriers.push([X-.18,X+.18,Z-.18,Z+.18]);
 const root=new T.Group();root.position.set(X,Y,Z);world.add(root);
 // Pleated fans, shallow central notch, petiole, amber base and backlit margins.
 const d=new T.Object3D(),up=new V(0,1,0);
 function batch(geo,mat,n,parent=root){
  const mesh=new T.InstancedMesh(geo,mat,n);mesh.count=0;mesh.castShadow=parent===root;mesh.receiveShadow=true;parent.add(mesh);
  return c=>{if(mesh.count>=n)throw Error('instance budget');d.updateMatrix();mesh.setMatrixAt(mesh.count,d.matrix);mesh.setColorAt(mesh.count++,new T.Color(c))}
 }
 const leaf=new T.BufferGeometry(),lp=[-.014,0,0,.014,0,0,0,.32,0],lc=[.45,.27,.12,.53,.32,.12,.72,.47,.16],li=[0,1,2];
 for(let i=-6;i<=6;i++){
  let a=i*.166,L=i===0?.52:.71-.015*Math.abs(i)+.025*Math.sin(i*4);
  lp.push(Math.sin(a)*L,.32+Math.cos(a)*L,.14*Math.abs(a)+.048*Math.cos(i*2.9));
  lc.push(1.09,1.03+.12*Math.cos(i*2.7),.94);
  if(i>-6)li.push(2,i+9,i+8)
 }
 lp[6]=.001;lp[8]=.018;
 function geom(g,p,c,t){g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(t);g.computeVertexNormals();return g}
 geom(leaf,lp,lc,li);
 const blade=batch(leaf,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),Q_LOW?32000:Q_MED?48000:87500);
 const radial=(a,l,h)=>new V(Math.cos(a)*l,h,Math.sin(a)*l),bp=[],bc=[],bi=[];
 // Join successive rings without the repeated thick cylinder joints.
 function limb(path,base,tip,N=5){
  let axis=new V(1,0,0),ix=bp.length/3;
  for(let j=0;j<path.length;j++){
   const t=j/(path.length-1),dir=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(0,j-1)]).normalize();
   axis.addScaledVector(dir,-axis.dot(dir)).normalize();
   let cross=dir.clone().cross(axis),radius=tip+(base-tip)*Math.pow(1-t,.86);
   for(let i=0;i<N;i++){
    const a=tau*i/N,v=.82+.14*Math.cos(13*a+t*3)+.08*Math.sin(23*a-t*6);
    const P=path[j].clone().addScaledVector(axis,radius*Math.cos(a)*(.9+.12*v)).addScaledVector(cross,radius*Math.sin(a)*(.9+.12*v));
    bp.push(P.x,P.y,P.z);bc.push(.19*v,.096*v,.047*v);
    if(j){let k=ix+j*N+i,l=ix+j*N+(i+1)%N;bi.push(k-N,l-N,k,l-N,l,k)}
   }
  }
 }
 const stem=h=>new V(0,h,0);
 limb(Array.from({length:72},(_,i)=>stem(i*.198)),.171,.007,38);
 for(let j=0;j<7;j++)limb([stem(.68),radial(j*.9,.14,.095),radial(j*.9,.56,.002)],.088,.006,10);
 function spray(p,angle,b,n){
  n=Q_LOW?Math.max(1,Math.round(n/3)):Q_MED?Math.max(1,Math.round(n/2)):n;
  const tint=.099+.029*b+.014*r();
  for(let k=0;k<n;k++){
   let a=angle+k*2.4+.32*r(),size=.053+r()*.039,bright=.51+.58*b+.14*r();
   d.position.copy(p);d.rotation.set(.18+r()*.79,a,-.48-r()*1.7,'YXZ');d.scale.set(size*(.9+.26*r()),size,size);
   blade(new T.Color().setHSL(tint+.018*(r()-.5),.89+.1*r(),.37+.18*b+.07*r()).multiplyScalar(bright))
  }
 }
 for(let i=0;i<51;i++){
  let f=i/51,h=2.27+f*11.37+.29*r(),a=i*2.399+.42*r(),L=(2.96+.34*Math.sin(6*f)-2.51*f**4)*(.67+.46*r()),bend=(r()-.5)*.78;
  let drop=.22+r()*.47-f*.41,rise=.28+f*.54+.4*r(),path=[stem(h)];
  for(let j=1;j<=14;j++){
   let t=j/14,w=radial(a+bend*t,L*t,L*(rise*t-drop*Math.sin(2.58*t))+.05*Math.sin(12*t));
   w.z=1.46*Math.tanh(w.z/1.46);path.push(w.add(stem(h)));
  }
  for(const k of [6,10,14]){const p=path[k];dapple75.crown(X+p.x,Z+p.z,p.y,1.23,.42)}
limb(path,.036-.019*f,.0025,9);
  for(let j=3;j<=14;j++)for(let side of [-1,1]){
   if(r()<.12)continue;
   let t=j/14,ang=a+bend*t+side*(.44+.92*r()),len=(.35+.71*r())*(1.28-.78*t)*(1-.36*f),q=path[j],branch=[q],tilt=.84*r()-.54+.43*f;
   let b=.07+.44*t+.12*f+.21*r()-.075*q.x;
   for(let k=1;k<=7;k++){
    let u=k/7,w=q.clone().add(radial(ang+.32*u,len*u,len*u*(tilt+.4*u)+.027*Math.sin(9*u)));
    branch.push(w);spray(w,ang,b+.07*u,5);
    if(k===2||k===4||k===6){
     let A=ang+side*(k===4?-1:1)*(.75+.67*r()),twig=[w],l=.11+.25*r(),slope=r()-.53;
     for(let m=1;m<=3;m++){
      let v=m/3,p=w.clone().add(radial(A,l*v,l*v*(slope+.61*v)));twig.push(p);spray(p,A,b+.1*v,4)
     }
     limb(twig,.0032,.0008,3)
    }
   }
   limb(branch,.0085,.0011,4)
  }
 }
 const bark=new T.Mesh(geom(new T.BufferGeometry(),bp,bc,bi),new T.MeshLambertMaterial({vertexColors:true}));
 bark.castShadow=bark.receiveShadow=true;root.add(bark);
 for(let k=0;k<310;k++){let p=radial(r()*tau,r()**.68*2.27,.02+r()*.012);if(Math.abs(p.z)>1.72)continue;d.position.copy(p);d.rotation.set(-Math.PI/2,0,tau*r());d.scale.setScalar(.054+r()*.041);blade(0xe2a129)}
 root.userData.autumn=true;
}
// Traversal uses actual facade extents, not just a pair of initially open leaves.
const byStorey68=new Map();
function port68(x,z,nx,nz,half,y,sill,kind,extra={}){
 if(half>.06)openings.push({x,z,nx,nz,half,y,sill,kind,...extra})
}
function index68(){
 byStorey68.clear();
 for(const r of classes){
  port68(r.c,r.back,0,-r.dir,r.width*.5-.28,r.y,1.08,'class',{r});
  if(r.isA||r.fl!==1)port68(r.c,r.front,0,r.dir,r.width*.5-1.76,r.y,1.2,'inside',{r,two:true})
 }
 for(const r of offices){
  if(r.sealed)continue;
  port68(r.c,r.back,0,-r.dir,r.w*.5-.3,r.y,1.06,'office',{office:r});
  if(r.win)port68(r.mid,r.front,0,r.dir,.89,r.y,1.18,'inside',{sash:r.win,two:true,office:r})
 }
 for(const w of windows3d)port68(w.mid,w.z,0,-1,w.hole/2-.09,w.bottom,1.03,'stairs',{sash:w});
 for(const w of washWindows)port68(w.mid,w.z,0,-1,w.hole/2-.09,w.bottom,1.24,'wash',{sash:w});
 for(const p of openings){
  const k=Math.round(p.y/H);
  for(let j=k-1;j<=k+1;j++){
   if(!byStorey68.has(j))byStorey68.set(j,[]);
   byStorey68.get(j).push(p)
  }
 }
 // Index static and sliding obstacles by X. Moving chairs and storage doors remain live references.
 for(const plan of [...plans,first]){
  const bins=new Map();
  for(const a of (plan.furniture||plan.barriers)){
   for(let i=Math.floor((a[0]-1.55)/3);i<=Math.floor((a[1]+1.55)/3);i++){
    if(!bins.has(i))bins.set(i,[]);bins.get(i).push(a)
   }
  }
  plan.bins68=bins
 }
}
function rect68(X,Z,a){
 const u=Math.max(a[0]-X,0,X-a[1]),w=Math.max(a[2]-Z,0,Z-a[3]);
 return u*u+w*w
}
function blocked68(plan,X,Z,m,escape=true){
 const list=plan.bins68.get(Math.floor(X/3));if(!list)return false;
 for(const a of list){
  if(Z<a[2]-m||Z>a[3]+m||X<a[0]-m||X>a[1]+m)continue;
  const d=rect68(X,Z,a);
  if(d>=m*m)continue;
  if(escape&&a.top83!=null&&clear83(a,X,Z))continue;
  if(a.chair80&&!a.chair80.tucked&&escape&&dy>=.51){
    const side=Math.sign(a[0]+a[1]-2*a.chair80.c);
    if((X-(a[0]+a[1])*.5)*side<.16&& (dy>=.67||rect68(x,z,a)<m*m))continue;
  }
  if(escape&&d>rect68(x,z,a)+1e-9)continue;
  return true
 }
 return false
}
function aim68(dx,dz){
 const mag=Math.hypot(dx,dz);if(mag<.00001)return;
 dx/=mag;dz/=mag;
 let best,cost=Infinity;
 for(const p of byStorey68.get(Math.round(y/H))||[]){
  if(Math.abs(p.y-y)>(p.kind==='lecture'?1.36:p.kind==='stairs'?.24:p.kind==='court'?.54:.44))continue;
  const dot=p.nx*dx+p.nz*dz,sign=p.two&&dot<0?-1:1;
  if(dot*sign<.57)continue;
  const nx=p.nx*sign,nz=p.nz*sign,d=(p.x-x)*nx+(p.z-z)*nz;
  const max=p.kind==='inside'&&p.office?1.77:p.r&&!p.r.isA?1.2+(p.r.depth-2.06)/(2*(Math.round(cfg.seats)-1)):p.kind==='class'||p.kind==='inside'?1.46:p.kind==='wash'||p.kind==='lecture'?1.82:1.19;
  if(d<.04||d>max)continue;
  const cross=(x-p.x)*nz-(z-p.z)*nx;
  if(Math.abs(cross)>p.half+.095)continue;
  const weight=d+.56*(1-dot*sign);
  if(weight<cost){cost=weight;best={p,nx,nz,d,cross:clamp(cross,-p.half,p.half)}}
 }
 return best
}
function upperSpot68(X,Z,h){
 const f=clamp(Math.round(h/H),0,5);
 if(hallBlocked(X,Z,f)||wcHit(X,Z,f)||swingHit(X,Z,f)||trackHit(X,Z,f)||blocked68(plans[f],X,Z,.164,false))return;
 const t=support(X,Z,h);if(!Number.isFinite(t))return;
 for(const [a,b] of [[.19,0],[-.19,0],[0,.19],[0,-.19]])if(!Number.isFinite(support(X+a,Z+b,t)))return;
 return {X,Z,h:t,low:false}
}
function yardSpot68(X,Z){
 if(!groundOK(X,Z,true)||trackHit(X,Z,-1)||benchAt(X,Z))return;
 for(const r of first.rooms)if(r.locked&&X>r.a&&X<r.b&&Z>r.lo&&Z<r.hi)return;
 for(const g of first.outside){
  if(!g.front){
   const [u,b]=stairXY(g,X,Z);
   if(u>=0&&u<=g.end-g.start&&b>=g.a&&b<=g.b)return {X,Z,h:sideHeight(g,u),low:u>0}
  }else{
   const h=frontHeight(g,X,Z,.25);if(h!=null)return {X,Z,h,low:h<0}
  }
 }
 return {X,Z,h:groundHeight(X,Z),low:true}
}
function landing68({p,nx,nz,cross}){
 const inner=p.two||p.kind==='stairs'&&p.sash.label.includes('侧梯');
 // First prefer the adjoining room/corridor, a terrace or a landing; never drop through it.
 const high=p.y>-.4*H,aisle=p.r?.isA?.1515+.548+aDim().clear*.5:p.r?1.03+classDim().pitch/2:.93;
 for(let pass=0;pass<=1;pass++){
  if(pass&&inner&&high)break;
  if(!pass&&!high)continue;
  for(const side of [0,.24,-.24,.48,-.48,.78,-.78,1.12,-1.12,1.54,-1.54]){
   let q=clamp(cross+side,-p.half,p.half);
   for(const a of [.76,aisle,1.04,.52,1.33,1.68,2.03,2.41]){
    let X=p.x+nx*a+nz*q,Z=p.z+nz*a-nx*q;
    if(!pass){
     if(p.kind==='lecture'&&p.y>-.1&&onApproach(X,Z)){
      const h=sidePlan().height(BT-Z);if(Number.isFinite(h))return {X,Z,h,low:false}
     }
     if(p.kind==='stairs'&&inner){const s=upperSpot68(X,Z,Math.floor(p.y/H)*H);if(s)return s}
     if(p.kind==='inside'||p.kind==='court'||p.kind==='rail'||p.kind==='balcony'){
      const s=upperSpot68(X,Z,Math.round(p.y/H)*H);if(s)return s
     }
     if(inAnnex(X,Z)&&p.y>=2*H-.3){let s=upperSpot68(X,Z,2*H+courtRise);if(s)return s}
     if(p.nz===1&&p.z===AF&&insideFlag(X,Z)){const s=upperSpot68(X,Z,0);if(s)return s}
    }else{
     const s=yardSpot68(X,Z);if(s)return s
    }
   }
  }
 }
}
// Rails are barriers on foot. A jump prefers the other bank; jumping along
// the channel (for instance off a bridge) can end in shallow water instead.
function channel68(X,Z){
 const {M,L,N,S,width:w,back,end,sides}=first.moat,a=Math.abs(X),m=.21;
 if(a>L-m||Z<N+m||Z>S-m)return false;
 if(Z<N+w-m&&a>back+m||Z>S-w+m&&a>end+m)return true;
 return a>M+m&&!sides.some(([k,h])=>Math.abs(Z-k)<h+m)
}
function riverVault68(dx,dz){
 if(!ground||Math.abs(y-first.y)>1.2)return;
 const m=Math.hypot(dx,dz);if(!m)return;
 dx/=m;dz/=m;
 const {M,N,S,width:w}=first.moat;
 if(Math.abs(x)<M-1.8&&z>N+w+1.7&&z<S-w-1.7)return;
 const wet=channel68(x,z);let hit=wet,water;
 for(let i=1;i<=54;i++){
  const t=i*.1,X=x+dx*t,Z=z+dz*t;
  if(riverHit65(X,Z)){
   if(!hit&&t>1.6)return;
   hit=true;
   if(!wet&&t>=1.65&&t<=2.51&&channel68(X,Z))water={X,Z,h:first.garden.y-.74,low:true};
   continue
  }
  if(!hit)continue;
  const b=yardSpot68(X+dx*.21,Z+dz*.21);
  if(b&&Math.abs(b.h-y)<(wet?1.49:.93))return b;
  if(t>4.9)break
 }
 return water
}
function startVault68(dx,dz){
 if(!jumpsUsed||flight||sitting||v<-.85||dy<.19)return false;
 const aim=ground&&channel68(x,z)?null:aim68(dx,dz);
 const dest=aim?landing68(aim):pondVault76(dx,dz)||riverVault68(dx,dz);
 if(!dest)return false;
 const p=aim?.p,w=p?.sash;
 if(w){
  const hand=x<w.mid?0:1;
  if(w.wc){w.leaves[hand].target=1;w.leaves[1-hand].target=0}
  else {if(!w.open)w.hand=hand;w.target=1}
 }
 if(p?.r&&p.kind==='class'){p.r.closed=false;p.r.pulls=[.06,.06,.06,.06];fitDrape(p.r)}
 const dist=Math.hypot(dest.X-x,dest.Z-z);
 const crest=Math.max(dest.pond?YG-.085+1.78-y:0,dy+.07,(p?p.y-y+p.sill+.16:channel68(x,z)?2.11:1.43),dest.h-y+.29);
 const riseTime=Math.max(.27,Math.min(.56,dist*.126)),fallTime=Math.sqrt((y+crest-dest.h)/7.9);
 const at=dest.pond?dest.mid:aim?clamp(aim.d/Math.max(.01,aim.d+(dest.X-p.x)*aim.nx+(dest.Z-p.z)*aim.nz),.17,.79):.5;
 flight={...dest,x,z,ceiling:ceiling85(),base:y,initial:dy,crest,riseTime,fallTime,at,time:0,limit:p?.kind==='inside'?2.44:p?.kind==='stairs'?2.62:2.89,remaining:1,river:!p};
 keys.delete('vault');lowView=false;bob=dy=v=0;dirty=true;return true
}
function airStep(dt){
 const f=flight;
 f.time+=dt;
 const t=Math.min(1,f.time/f.riseTime),q=clamp((f.time-f.riseTime)/f.fallTime,0,1);
 const a=t*f.at+(1-f.at)*(1-(1-q)**(1+Math.min(3,f.fallTime*1.5)));
 x=f.x+(f.X-f.x)*a;z=f.z+(f.Z-f.z)*a;
 y=f.base+f.crest-(f.crest-f.initial)*(1-t)**2-(f.base+f.crest-f.h)*q*q;
 y=Math.min(y,f.ceiling-eye);
 f.remaining=f.river?0:clamp(1-Math.abs(a-f.at)*2.6,0,1)*.45;
 if(q>=1){
  x=f.X;z=f.Z;y=f.h;ground=f.low;flight=null;v=dy=bob=jumpsUsed=0;
 }
 dirty=true
}
