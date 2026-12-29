const respond=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function digest(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url);
 // Count successful document navigations only, not assets, previews or API calls.
 if((url.pathname==='/'||url.pathname==='/index.html')&&request.method==='GET'&&
    ['zhilan.bond','www.zhilan.bond','zhilan-ecs.pages.dev'].includes(url.hostname)&&
    request.headers.get('Sec-Fetch-Dest')==='document'&&
    !/prefetch/i.test(request.headers.get('Sec-Purpose')||request.headers.get('Purpose')||'')){
  const res=await env.ASSETS.fetch(request);
  if(res.status===200||res.status===304){
   const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
   ctx.waitUntil(env.DB.prepare('INSERT INTO visits91(day,pv) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET pv=pv+1').bind(day).run().catch(()=>console.warn('visit count failed')))
  }
  return res
 }
 if(url.pathname==='/api/photos'){
  try{return await album92(request,env.DB,url)}catch{return respond({error:'相册暂时不可用'},503)}
 }
 if(url.pathname!='/api/notes')return env.ASSETS.fetch(request);
 try{
 const db=env.DB,now=Math.floor(Date.now()/1000);
 const device=request.headers.get('X-Note-Device');
 const voter=device&&/^[0-9a-f-]{36}$/.test(device)?await digest('like:'+device):null;
 if(request.method==='GET'){
  const {results}=await db.prepare('SELECT n.id,n.body,n.ts,n.parent,(SELECT count(*) FROM likes89 WHERE note=n.id) AS likes,EXISTS(SELECT 1 FROM likes89 WHERE note=n.id AND voter=?) AS liked FROM notes n WHERE n.ts>? ORDER BY n.id DESC LIMIT 500').bind(voter,now-2592000).all();
  return respond(results)
 }
 if(request.method!=='POST')return respond({error:'不支持此操作'},405);
 if(request.headers.get('Origin')!==url.origin||request.headers.get('content-type')!=='application/json')return respond({error:'请从本站提交'},403);
 if(Number(request.headers.get('content-length')||9999)>2048)return respond({error:'内容过长'},413);
 const data=await request.json().catch(()=>null);
 if(!data||typeof data.key!=='string'||!/^[a-f0-9-]{36}$/.test(data.key))return respond({error:'格式有误'},400);
 if(data.like!==undefined){
  if(!voter||!Number.isSafeInteger(data.like)||typeof data.active!=='boolean')return respond({error:'参数错误'},400);
  const stmt=data.active?'INSERT OR IGNORE INTO likes89(note,voter) SELECT id,? FROM notes WHERE id=?':'DELETE FROM likes89 WHERE voter=? AND note=?';
  const [,res]=await db.batch([db.prepare(stmt).bind(voter,data.like),db.prepare('SELECT (SELECT COUNT(*) FROM likes89 WHERE note=n.id) likes, EXISTS(SELECT 1 FROM likes89 WHERE note=n.id AND voter=?) liked FROM notes n WHERE n.id=?').bind(voter,data.like)]);
  return res.results[0]?respond(res.results[0]):respond({error:'留言已撤回'},404)
 }
 const owner=await digest(data.key);
 if(data.remove){
  const r=await db.prepare('DELETE FROM notes WHERE id=? AND owner=?').bind(Number(data.remove),owner).run();
  return r.meta.changes?respond({ok:true}):respond({error:'无法撤回此条留言'},403)
 }
 const text=typeof data.body==='string'?data.body.normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim():'';
 if(!text||text.length>180||/https?:|www\./i.test(text))return respond({error:'请写 1–180 字，不要附带网址'},400);
 const salt=await db.prepare('SELECT salt FROM config WHERE id=1').first('salt');
 const tag=await digest(salt+Math.floor(now/86400)+':'+request.headers.get('CF-Connecting-IP'));

 const parent=data.parent??null;
 if(parent!==null&&(!Number.isSafeInteger(parent)||parent<1))return respond({error:'回复目标无效'},400);
 const row=await db.prepare('INSERT INTO notes(body,ts,owner,throttle,parent) SELECT ?,?,?,?,? WHERE (? IS NULL OR EXISTS(SELECT 1 FROM notes WHERE id=? AND ts>?)) AND NOT EXISTS (SELECT 1 FROM notes WHERE throttle=? AND ts>?) RETURNING id').bind(text,now,owner,tag,parent,parent,parent,now-2592000,tag,now-5).first();
 if(row)return respond(row,201);
 if(parent&&!await db.prepare('SELECT id FROM notes WHERE id=? AND ts>?').bind(parent,now-2592000).first())return respond({error:'原留言已撤回或过期'},404);
 return respond({error:'留言和回复请间隔 5 秒'},429)
 }catch{return respond({error:'留言服务暂时不可用'},503)}
}}
// Accept baseline JPEG from the canvas encoder, discard metadata and trailing bytes.
function jpeg92(raw){
 if(typeof raw!=='string'||raw.length>500000||!raw.startsWith('/9j/'))return;
 let a;try{a=Uint8Array.from(atob(raw),c=>c.charCodeAt(0))}catch{return}
 const word=i=>a[i]*256+a[i+1];let i=2,o=2,size=false;
 while(i+4<a.length){
  const start=i;if(a[i++]!==255)return;const type=a[i++],len=word(i);
  if(len<2||i+len>a.length)return;
  if(type===192){
   if(size||len<11||!word(i+3)||!word(i+5)||Math.max(word(i+3),word(i+5))>1600)return;
   size=true
  }
  i+=len;
  if(type>=224&&type<=239||type===254)continue;
  if(![192,196,219,221,218].includes(type))return;
  if(type===218){
   if(!size)return;
   while(i<a.length){
    if(a[i++]!==255)continue;
    const m=a[i++];if(m===217){a.copyWithin(o,start,i);return a.buffer.slice(0,o+i-start)}
    if(m!==0&&(m<208||m>215))return
   }
   return
  }
  a.copyWithin(o,start,i);o+=i-start
 }
}
async function album92(req,db,url){
 const fail=(error,status=400)=>respond({error},status);
 if(req.method==='GET'&&url.searchParams.has('id')){
  const id=Number(url.searchParams.get('id'));
  if(!Number.isSafeInteger(id)||id<1)return fail('照片不存在',404);
  const a=await db.prepare('SELECT photo FROM album92 WHERE id=? AND parent IS NULL').bind(id).first('photo');
  return a?new Response(new Uint8Array(a),{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cross-Origin-Resource-Policy':'same-origin'}}):fail('照片已撤回',404)
 }
 const device=req.headers.get('X-Note-Device'),voter=device&&/^[a-f0-9-]{36}$/.test(device)?await digest('album:'+device):null;
 if(req.method==='GET'){
  const q=await db.prepare('SELECT a.id,a.body,a.ts,a.parent,(SELECT COUNT(*) FROM hearts92 WHERE note=a.id) likes,EXISTS(SELECT 1 FROM hearts92 WHERE note=a.id AND voter=?) liked FROM album92 a ORDER BY a.id DESC').bind(voter).all();
  return respond(q.results)
 }
 if(req.method!=='POST')return fail('不支持此操作',405);
 if(req.headers.get('Origin')!==url.origin||req.headers.get('content-type')!=='application/json')return fail('请从本站提交',403);
 if(Number(req.headers.get('content-length')||Infinity)>504000)return fail('照片过大',413);
 const data=await req.json().catch(()=>null);
 if(!data||typeof data.key!=='string'||!/^[a-f0-9-]{36}$/.test(data.key))return fail('格式有误');
 if(data.like!==undefined){
  if(!voter||!Number.isSafeInteger(data.like)||typeof data.active!=='boolean')return fail('参数错误');
  const sql=data.active?'INSERT OR IGNORE INTO hearts92(note,voter) SELECT id,? FROM album92 WHERE id=?':'DELETE FROM hearts92 WHERE voter=? AND note=?';
  const [,r]=await db.batch([db.prepare(sql).bind(voter,data.like),db.prepare('SELECT (SELECT COUNT(*) FROM hearts92 WHERE note=a.id) likes,EXISTS(SELECT 1 FROM hearts92 WHERE note=a.id AND voter=?) liked FROM album92 a WHERE a.id=?').bind(voter,data.like)]);
  return r.results[0]?respond(r.results[0]):fail('内容已撤回',404)
 }
 const owner=await digest(data.key);
 if(Number.isSafeInteger(data.remove)){
  const r=await db.prepare('DELETE FROM album92 WHERE id=? AND owner=?').bind(data.remove,owner).run();
  return r.meta.changes?respond({ok:true}):fail('无法撤回',403)
 }
 const text=typeof data.body==='string'?data.body.normalize().replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim():'';
 const parent=data.parent??null;
 if(parent!==null&&(!Number.isSafeInteger(parent)||parent<1||!text))return fail('请填写回复');
 if(text.length>180||/https?:|www\./i.test(text))return fail('最多 180 字，请勿附带网址');
 const now=Math.floor(Date.now()/1000),salt=await db.prepare('SELECT salt FROM config WHERE id=1').first('salt');
 const tag=await digest(salt+'album'+Math.floor(now/86400)+':'+req.headers.get('CF-Connecting-IP'));
 const photo=parent?null:jpeg92(data.photo);
 if(!parent&&!photo)return fail('请重新选择照片');
 if(parent&&!await db.prepare('SELECT id FROM album92 WHERE id=?').bind(parent).first())return fail('原内容已撤回',404);
 const row=await db.prepare(`INSERT INTO album92(body,ts,owner,throttle,parent,photo)
 SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM album92 WHERE throttle=? AND ts>?)
 AND (SELECT count(*) FROM album92)<3000 AND (? IS NOT NULL OR
 ((SELECT count(*) FROM album92 WHERE parent IS NULL)<180 AND
 (SELECT count(*) FROM album92 WHERE throttle=? AND parent IS NULL)<12)) RETURNING id`).bind(text,now,owner,tag,parent,photo,tag,now-5,parent,tag).first();
 return row?respond(row,201):fail('请间隔 5 秒再试，或检查相册是否已满（每日每网络限 12 张）',429)
}
