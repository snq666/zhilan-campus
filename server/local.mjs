import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { networkInterfaces } from 'node:os';
import { api } from './api.mjs';

export const MIN_NODE_MAJOR=24;
export function nodeVersionOk(version=process.version){
 const m=/^v?(\d+)/.exec(String(version||''));
 return !!m&&Number(m[1])>=MIN_NODE_MAJOR;
}
const NODE_OK=nodeVersionOk();
if(!NODE_OK){
 const msg=`zhilan-campus 需要 Node.js ${MIN_NODE_MAJOR} 或更高版本（当前 ${process.version}）。请升级 Node.js 后重试。`;
 if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){console.error(msg);process.exit(1);}
 throw new Error(msg);
}
const require=createRequire(import.meta.url);

function isIPv4(host){
 const parts=host.split('.');
 return parts.length===4&&parts.every(p=>/^\d{1,3}$/.test(p)&&+p>=0&&+p<=255);
}

// Host header validation: loopback names + IP literals (LAN phones use the PC's LAN IP).
// Host names are rejected (no DNS-rebinding broad allowance), and no extra paths/APIs are exposed.
export function allowedHost(host){
 const m=/^(\[[0-9a-fA-F:]+\]|localhost|(?:\d{1,3}\.){3}\d{1,3}):(\d+)$/.exec(host||'');
 if(!m)return false;
 const port=Number(m[2]);
 if(!Number.isInteger(port)||port<1||port>65535)return false;
 if(m[1]==='localhost'||m[1]==='[::1]')return true;
 return isIPv4(m[1]);
}

export function lanIPv4s(){
 const out=[];
 for(const list of Object.values(networkInterfaces())){
  for(const a of list||[]){
   if(a.family==='IPv4'&&!a.internal&&!/^169\.254\./.test(a.address))out.push(a.address);
  }
 }
 return [...new Set(out)];
}

export function parseServerArgs(argv, env=process.env){
 const out={host:env.HOST||'127.0.0.1',port:Number(env.PORT||3000)};
 for(let i=0;i<argv.length;i++){
  const a=argv[i];
  if(a==='--host')out.host=argv[++i]??out.host;
  else if(a.startsWith('--host='))out.host=a.slice(7)||out.host;
  else if(a==='--port')out.port=Number(argv[++i]);
  else if(a.startsWith('--port='))out.port=Number(a.slice(7));
 }
 if(!Number.isInteger(out.port)||out.port<0||out.port>65535)throw new Error('PORT 必须是 0–65535 的整数');
 return out;
}

export function localServer(path=':memory:'){
 const { DatabaseSync }=require('node:sqlite');
 const db=new DatabaseSync(path);
 db.exec('PRAGMA foreign_keys=ON;');
 db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 const DB={
  prepare(sql){
   const stmt=db.prepare(sql);
   return {first(k){return this.bind().first(k)},bind(...args){
    const values=args.map(a=>a instanceof ArrayBuffer?new Uint8Array(a):a);
    return {
     all:()=>({results:stmt.all(...values)}),
     first(k){const row=stmt.get(...values);return (k?row?.[k]:row)??null},
     run:()=>({meta:stmt.run(...values)})
    }
   }}
  },
  batch(list){
   db.exec('BEGIN');
   try{const result=list.map(q=>q.all());db.exec('COMMIT');return result}
   catch(err){db.exec('ROLLBACK');throw err}
  }
 };
 const server=createServer(async(req,res)=>{
  try{
   const host=req.headers.host;
   if(!allowedHost(host)){res.writeHead(403).end();return}
   const url=new URL('http://'+host+req.url);
   if(req.method==='GET'&&['/','/index.html'].includes(url.pathname)){
    res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'});
    res.end(readFileSync(new URL('../index.html',import.meta.url)));return
   }
   if(!['/api/notes','/api/photos'].includes(url.pathname)){res.writeHead(404).end();return}
   if(!['GET','POST'].includes(req.method)){res.writeHead(405).end();return}
   const headers=new Headers(req.headers);
   let body;
   if(req.method==='POST'){
    let size=0;const chunks=[];
    for await(const chunk of req){
     size+=chunk.length;if(size>504000){res.writeHead(413).end();return}
     chunks.push(chunk)
    }
    body=Buffer.concat(chunks);headers.set('content-length',String(size))
   }
   const response=await api(new Request(url,{headers,body,method:req.method}),{DB,address:req.socket.remoteAddress});
   res.writeHead(response.status,Object.fromEntries(response.headers));
   res.end(Buffer.from(await response.arrayBuffer()))
  }catch(err){console.error(err.message);res.writeHead(500).end()}
 });
 server.on('close',()=>db.close());
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 mkdirSync('.local',{recursive:true});
 const opts=parseServerArgs(process.argv.slice(2));
 const server=localServer('.local/campus.sqlite');
 server.listen(opts.port,opts.host,()=>{
  const port=server.address().port;
  const wild=opts.host==='0.0.0.0'||opts.host==='::';
  const local=wild?'127.0.0.1':opts.host;
  const fmt=h=>'http://'+(h.includes(':')?'['+h+']':h)+':'+port;
  console.log('Listening on '+opts.host+':'+port);
  console.log('Local:   '+fmt(local)+'/');
  if(wild){
   console.log('警告：正在监听所有网卡('+opts.host+')，同一局域网内的设备可尝试连接；请勿在不可信网络使用。');
   const ips=lanIPv4s();
   if(ips.length){for(const ip of ips)console.log('LAN:     '+fmt(ip)+'/')}
   else console.log('LAN:     未检测到本机局域网 IPv4，请用系统网络设置查询电脑 IP 后访问 http://<电脑IP>:'+port+'/');
   console.log('手机/平板需与电脑连接同一局域网；Windows 防火墙首次提示时请允许“专用网络”。');
  }else{
   console.log('仅监听 '+opts.host+'：仅该地址可达（本机模拟器可用 adb reverse 等转发）。');
  }
 });
}
