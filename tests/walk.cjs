const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL});try{
const p=await b.newPage({offline:true});p.on('pageerror',e=>console.log(e.message));await p.goto(require('url').pathToFileURL('index.html').href);
const stats=await p.evaluate(()=>{
visit(0);ground=false;let out=[];
for(const s of [-1,1])for(const offset of [0,.27,-.27,.49]){
x=s*(courtGate+offset);z=BT+1.99;y=2*H;
const walk=d=>{for(let j=0;j<85;j++){proximity(.016);move(x,z+d*.04)}};
walk(-1);let a=[s,offset,z-BT,y-2*H];walk(1);a.push(z-BT,y-2*H);out.push(a);
}
for(const s of [-1,1]){
x=s*(courtGate+1.42);z=BT+.67;y=2*H;for(let i=0;i<40;i++){proximity(.016);if(Math.abs(x)>courtGate+.02)move(x-s*.04,z)}
out.push(['side',s,Math.abs(x)-courtGate]);}
x=0;z=BT+1;y=2*H;for(let j=0;j<80;j++)move(x,z-.04);out.push(['wall',z-BT]);return out});console.log(stats);if(stats.slice(0,8).some(([s,o,z,y,r,h])=>z>-.9||Math.abs(y-.48)>.001||r<1||h!==0)||stats.slice(8,10).some(a=>Math.abs(a[2])>.04)||stats[10][1]<0)process.exitCode=1
}finally{await b.close()}})()
