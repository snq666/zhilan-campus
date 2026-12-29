const NODE_MAJOR=Number(process.versions.node.split('.')[0]);
if(NODE_MAJOR<24){console.error('zhilan-campus 需要 Node.js 24 或更高版本（当前 '+process.version+'）。请升级 Node.js 后重试。');process.exit(1);}
const fs=require('fs'),T=require('../vendor/three.min.js'),geo=Function('T',fs.readFileSync('src/figure.js','utf8')+';return carve52(T)')(T);
const p=geo.attributes.position.array,n=geo.attributes.normal.array,id=geo.index.array,N=p.length/3;
console.log(N,id.length/3,geo.userData.parts);
const Q=Number(process.argv[2]||64),W=1536;
let X=new Float32Array(N),Y=X.slice(),Z=X.slice(),A=X.slice(),B=X.slice(),D=new Float32Array(W*W),rgb=new Float32Array(N*3);
for(let k=0;k<Q;k++){
 let a=k*2.39996323,h=(k+.5)/Q*2-1,r=Math.sqrt(1-h*h),s=Math.sin(a),c=Math.cos(a);
 D.fill(-999);
 for(let j=0;j<N;j++){
 let x=p[3*j],y=p[3*j+1]-2.88,z=p[3*j+2],b=x*s+z*c;
 X[j]=(x*c-z*s)*241+768;Y[j]=(y*r-b*h)*241+768;Z[j]=y*h+b*r
 }
 for(let i=0;i<id.length;i+=3){
 let u=id[i],v=id[i+1],w=id[i+2],x=X[u],y=Y[u],z=Z[u],a=X[v]-x,b=Y[v]-y,c=X[w]-x,d=Y[w]-y,m=Z[v]-z,l=Z[w]-z,f=a*d-b*c;
 if(Math.abs(f)<.00001)continue;
 let x0=Math.ceil(Math.min(x,X[v],X[w])),x1=Math.floor(Math.max(x,X[v],X[w])),y0=Math.ceil(Math.min(y,Y[v],Y[w])),y1=Math.floor(Math.max(y,Y[v],Y[w]));
 for(let q=y0;q<=y1;q++)for(let t=x0;t<=x1;t++){
 let g=((t-x)*d-(q-y)*c)/f,h=((q-y)*a-(t-x)*b)/f;if(g<0||h<0||g+h>1)continue;
 let j=q*W+t;D[j]=Math.max(D[j],z+g*m+h*l)
 }
 }
 for(let j=0;j<N;j++){
 let d=(n[3*j]*s+n[3*j+2]*c)*r+n[3*j+1]*h;
 if(d<=0)continue;let dz=D[Math.round(X[j])+W*Math.round(Y[j])]-Z[j];
 A[j]+=d*(dz<.0033/Math.max(.25,d)?1:.27*Math.min(1,dz*2.5));B[j]+=d
 }
}
let ao=Buffer.alloc(N);
for(let j=0;j<N;j++){
 let x=p[3*j],y=p[3*j+1],z=p[3*j+2],m=(.14+.86*Math.pow(A[j]/(B[j]||1),1.03))*(.942+.019*Math.sin(27*x+y*7+Math.cos(26*z+y*8)*2)+.023*Math.sin(97*x+118*y-z*121)+.016*Math.cos(x*373+z*151+y*231));
 ao[j]=Math.min(255,Math.round(255*m));
 rgb.set([.83,.795,.723].map(q=>q*ao[j]/255),j*3)
}
fs.writeFileSync('assets/ao.bin',ao);
// glTF 2.0: one named mesh with separate primitives sharing attributes
const gl={asset:{version:'2.0',generator:'Zhilan / Qu Yuan • 52'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'屈原像',mesh:0}],meshes:[{name:'Qu Yuan',primitives:[]}],accessors:[],bufferViews:[],buffers:[],materials:[{name:'Warm carved stone',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.86},doubleSided:true}]};
let blocks=[],off=0;
function attr(data,type,extra={}){
 let v=gl.bufferViews.length,b=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
 blocks.push(b);gl.bufferViews.push({buffer:0,byteOffset:off,byteLength:b.length,target:type==='SCALAR'?34963:34962});off+=b.length;
 return gl.accessors.push({bufferView:v,componentType:data instanceof Float32Array?5126:5125,count:data.length/(type==='VEC3'?3:1),type,...extra})-1
}
geo.computeBoundingBox();let bb=geo.boundingBox;
let attrs={POSITION:attr(p,'VEC3',{min:bb.min.toArray(),max:bb.max.toArray()}),NORMAL:attr(n,'VEC3'),COLOR_0:attr(rgb,'VEC3')};
geo.userData.parts.forEach(({name,start},i)=>gl.meshes[0].primitives.push({attributes:attrs,material:0,indices:attr(new Uint32Array(id.subarray(start,geo.userData.parts[i+1]?.start)),'SCALAR'),extras:{name}}))
gl.buffers.push({byteLength:off});let json=Buffer.from(JSON.stringify(gl));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
const ints=(...x)=>Buffer.from(new Uint32Array(x).buffer);
fs.writeFileSync('figure-preview.glb',Buffer.concat([ints(0x46546c67,2,28+json.length+off,json.length,0x4e4f534a),json,ints(off,0x004e4942),...blocks]));
console.log('AO',Q,bb,off)

