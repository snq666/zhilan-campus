function uuid92(){
 try{if(typeof crypto!=='undefined'&&crypto.randomUUID)return crypto.randomUUID()}catch(e){}
 try{if(typeof crypto!=='undefined'&&crypto.getRandomValues){
  const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
  const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
  return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)
 }}catch(e){}
 return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)})
}
const clean92=on=>{
 stop();$('hud').hidden=on;document.body.classList.toggle('clean92',on);
 if(on){$('editor').hidden=$('tour').hidden=true;canvas.focus()}
};
$('clean92').onclick=()=>clean92(true);
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&document.body.classList.contains('clean92'))clean92(false)});
let tap92=0;
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!$('hud').hidden)return;
 const now=Date.now();if(now-tap92<350)clean92(false);tap92=now
});
const viewer92=$('viewer92');
viewer92.onclick=()=>viewer92.close();
viewer92.onclose=()=>viewer92.querySelector('img').removeAttribute('src');
async function encode92(file){
 if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20971520)throw Error('请选择 20 MB 以内的 JPG、PNG 或 WebP');
 const pic=await createImageBitmap(file).catch(()=>null);if(!pic)throw Error('无法读取照片');
 try{
  const c=document.createElement('canvas');
  for(const limit of [1440,1152,880,660]){
   const scale=Math.min(1,limit/Math.max(pic.width,pic.height));
   c.width=Math.max(1,Math.round(pic.width*scale));c.height=Math.max(1,Math.round(pic.height*scale));
   const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(pic,0,0,c.width,c.height);
   const data=c.toDataURL('image/jpeg',.82).split(',')[1];
   if(data&&data.length<=500000)return data
  }
  throw Error('照片过大，请更换')
 }finally{pic.close()}
}
function board92(album){
 const pick=$('pick92'),file=$('file92'),thumb=$('thumb92');
 let photo='',reading=false,revision=0;
 function clearPhoto(){revision++;reading=false;photo='';file.value='';thumb.hidden=true;thumb.removeAttribute('src');$('choose92').textContent='＋ 选择照片'}
 if(album)file.onchange=async()=>{
  if(!file.files.length)return;
  const id=++revision;reading=true;tick();info('正在处理…');
  try{const result=await encode92(file.files[0]);if(id!==revision)return;
   photo=result;thumb.src='data:image/jpeg;base64,'+photo;thumb.hidden=false;$('choose92').textContent='更换照片';info()
  }catch(e){if(id===revision){clearPhoto();info(e.message)}}finally{if(id===revision){reading=false;tick()}}
 };
 const dlg=$(album?'album92':'notes87'),feed=$(album?'albumFeed':'feed87'),form=$(album?'albumForm':'post87'),input=form.querySelector('textarea'),send=form.querySelector('button'),hint=$(album?'albumHint':'hint87');
 const mine=new Map(),opened=new Set(),idKey=id=>(album?'zl:photo:':'zhilan:own:')+id;
 let timer,seq=0,target=null,items=[],device,cool=0,busy=false;
 try{device=localStorage.getItem('zl:device')||uuid92();localStorage.setItem('zl:device',device)}catch{device=uuid92()}
 function key(id){try{return localStorage.getItem(idKey(id))||mine.get(id)}catch{return mine.get(id)}}
 const info=t=>hint.textContent=t||'';
 function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
 function button(txt,fn){const b=el('button','',txt);b.type='button';b.onclick=fn;return b}
 const quote=el('div','replyTo89'),who=el('span');quote.hidden=true;
 quote.append(who,button('取消回复',()=>reply(null)));form.prepend(quote);
 function reply(n){
  if(album){pick.hidden=!!n;input.required=!!n}target=n;quote.hidden=!n;who.textContent=n?'回复：'+(n.body||'照片'):'';
  input.placeholder=n?'写下你的回复…':album?'写下照片背后的故事（选填）':'写下你想说的话…';tick();if(n)input.focus()
 }
 function tick(){
  const left=Math.ceil((cool-Date.now())/1000);
  if(album)file.disabled=busy;send.disabled=busy||left>0||album&&!target&&(reading||!photo);send.textContent=busy?'发送中':left>0?left+' 秒':target?'回复':'发布'
 }
 async function api(data){
  const headers={'X-Note-Device':device};
  if(data)headers['Content-Type']='application/json';
  const res=await fetch(album?'/api/photos':'/api/notes',{method:data?'POST':'GET',headers,cache:'no-store',body:data?JSON.stringify(data):undefined});
  const json=await res.json();if(!res.ok)throw Error(json.error||'请稍后重试');return json
 }
 function draw(focus){
  const scroll=feed.scrollTop,byId=new Map(items.map(n=>[n.id,{...n,children:[]}]));
  const roots=[];for(const n of byId.values()){
   const p=byId.get(n.parent);if(p&&p.id<n.id)p.children.unshift(n);else roots.push(n)
  }
  function card(n,depth){
   const item=el('article'),bar=el('div','flex'),actions=el('div','actions89');
   item.dataset.note=n.id;
   bar.append(el('time','','匿名 · '+new Date(n.ts*1000).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})));
   if(key(n.id)){
    const undo=button('撤回',async()=>{
     undo.disabled=true;
     try{await api({remove:n.id,key:key(n.id)});if(target?.id===n.id)reply(null);info('已撤回');await load()}catch(e){info(e.message);undo.disabled=false}
    });bar.append(undo)
   }
   const like=button('',async()=>{
    like.disabled=true;
    try{
     const result=await api({like:n.id,active:!n.liked,key:device});
     seq++;Object.assign(items.find(i=>i.id===n.id)||{},result);draw()
    }catch(e){info(e.message);like.disabled=false}
   });
   like.setAttribute('aria-pressed',String(!!n.liked));like.setAttribute('aria-label',n.liked?'取消点赞':'点赞');
   like.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="'+(n.liked?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8"><path d="M12 21 3.5 12.5C-2 6 6 0 12 6.2 18 0 26 6 20.5 12.5Z"/></svg>';
   like.append(String(n.likes||'赞'));actions.append(like,button('回复',()=>reply(n)));
   item.append(bar);
   if(album&&!n.parent){
    const img=el('img');img.alt=n.body||'芷兰校园照片';img.loading='lazy';img.src='/api/photos?id='+n.id;
    img.tabIndex=0;img.onclick=()=>{viewer92.querySelector('img').src=img.src;viewer92.showModal()};
    img.onkeydown=e=>{if(e.key==='Enter')img.click()};item.append(img)
   }
   if(n.body)item.append(el('div','body89',n.body));item.append(actions);
   if(n.children.length){
    const shown=opened.has(n.id);
    const toggle=button(shown?'收起回复':'展开 '+n.children.length+' 条回复',()=>{if(shown)opened.delete(n.id);else opened.add(n.id);draw()});
    toggle.setAttribute('aria-expanded',String(shown));actions.append(toggle);
    if(shown){const sub=el('div',depth<3?'reply89':'');for(const c of n.children)sub.append(card(c,depth+1));item.append(sub)}
   }
   return item
  }
  feed.replaceChildren(...(roots.length?roots.map(n=>card(n,0)):[album?'还没有照片，分享第一张芷兰记忆吧。':'还没有留言，来写第一条吧。']));
  feed.scrollTop=scroll;
  if(focus)feed.querySelector('[data-note="'+focus+'"]')?.scrollIntoView({block:'nearest'})
 }
 async function load(focus){
  const version=++seq;
  try{const data=await api();if(version!==seq)return;items=data;draw(focus)}
  catch{if(version===seq)info(album?'照片加载失败，请稍后重试':'留言加载失败，请稍后重试')}
 }
 form.onsubmit=async e=>{
  e.preventDefault();if(send.disabled||(!album||target)&&!input.value.trim())return;
  const parent=target?.id||null;busy=true;input.readOnly=true;tick();
  try{
   const token=uuid92(),n=await api({body:input.value.trim(),key:token,parent,photo:album&&!parent?photo:undefined});
   mine.set(n.id,token);try{localStorage.setItem(idKey(n.id),token)}catch{}
   cool=Date.now()+5000;
   if(parent)opened.add(parent);else feed.scrollTop=0;
   if(album&&!parent)clearPhoto();input.value='';reply(null);info(parent?'已回复':'已发布');await load(n.id)
  }catch(e){info(e.message)}finally{busy=false;input.readOnly=false;tick();if(cool>Date.now()){const t=setInterval(()=>{tick();if(Date.now()>=cool)clearInterval(t)},100)}}
 };
 $(album?'albumOpen':'notesOpen').onclick=()=>{
  document.exitPointerLock?.();keys.clear();ax=az=0;dlg.showModal();if(album&&!busy)reply(null);info();tick();
  if(location.protocol==='file:'){feed.textContent=album?'请通过 npm start 打开本地社区功能。':'请通过 npm start 打开本地社区功能。';form.hidden=true;return}
  opened.clear();feed.replaceChildren('加载中…');load();timer=setInterval(()=>{if(!document.hidden&&!busy&&!album)load()},20000)
 };
 $(album?'albumClose':'noteClose').onclick=()=>dlg.close();
 dlg.onclose=()=>{clearInterval(timer);seq++;if(!busy)reply(null);canvas.focus()};
}
board92(false);board92(true);
