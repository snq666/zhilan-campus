import { DatabaseSync } from 'node:sqlite';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { api } from './api.mjs';

export function localServer(path=':memory:'){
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
   if(!/^(localhost|127\.0\.0\.1):\d+$/.test(host)){res.writeHead(403).end();return}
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
 const port=Number(process.env.PORT||3000);
 localServer('.local/campus.sqlite').listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
}
