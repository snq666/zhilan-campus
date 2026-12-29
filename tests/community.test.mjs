import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localServer} from '../server/local.mjs';
test('local community',async t=>{
 const s=localServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));t.after(()=>s.close());
 const origin='http://127.0.0.1:'+s.address().port;
 const key=crypto.randomUUID(),headers={origin,'Content-Type':'application/json','X-Note-Device':crypto.randomUUID()};
 const post=(route,data)=>fetch(origin+'/api/'+route,{method:'POST',headers,body:JSON.stringify({key,...data})});
 assert.equal((await fetch(origin+'/')).status,200);
 assert.equal((await fetch(origin+'/server/api.mjs')).status,404);
 const {id}=await (await post('notes',{body:'测试'})).json();assert.ok(id);
 assert.equal((await post('notes',{body:'测试',parent:id})).status,429);
 assert.equal((await (await post('notes',{like:id,active:true})).json()).likes,1);
 assert.equal((await post('notes',{remove:id,key:crypto.randomUUID()})).status,403);
 assert.equal((await post('notes',{remove:id})).status,200);
 assert.equal((await post('photos',{photo:'invalid'})).status,400);
 const photo=readFileSync('assets/covers/01.jpg').toString('base64');
 const upload=await post('photos',{photo});assert.equal(upload.status,201);
 const image=(await upload.json()).id;
 const view=()=>fetch(origin+'/api/photos?id='+image);
 assert.equal((await view()).headers.get('content-type'),'image/jpeg');
 assert.equal((await (await post('photos',{like:image,active:true})).json()).likes,1);
 await new Promise(r=>setTimeout(r,5100));
 assert.equal((await post('photos',{parent:image,body:'回复'})).status,201);
 assert.equal((await post('photos',{remove:image})).status,200);
 assert.equal((await view()).status,404);
 assert.deepEqual(await (await fetch(origin+'/api/photos')).json(),[])
})
