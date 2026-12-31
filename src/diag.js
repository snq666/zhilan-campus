/* Lightweight black-box diagnostics for mobile crash / reload investigation.
   No network calls. Every localStorage access is guarded (private mode may throw).
   Default is a tiny always-on ring buffer; a visible panel is opt-in via ?diag=1
   or window.__zlDiag.show(). Disable with ?diag=0 or localStorage ZL.diag='0'. */
(function(){
 if(window.__zlDiag)return;
 const KEY='ZL.diag.v1';
 const MAX_EVENTS=120;
 let enabled=true;
 try{
  const q=new URLSearchParams(location.search).get('diag');
  if(q==='0'||localStorage.getItem('ZL.diag')==='0')enabled=false;
 }catch(e){}
 const t0=performance.now();
 const state={enabled,events:[],renderer:null,canvas:null,lastSave:0,saveTimer:0,panel:null,timer:0,prev:null};
 function now(){return Math.round(performance.now()-t0)}
 function safeUrl(u){
  try{
   const x=new URL(u,location.href);
   const origin=x.origin&&x.origin!=='null'?x.origin:'';
   return origin+x.pathname;
  }catch(e){return ''}
 }
 function device(){
  const c=state.canvas,gl=state.renderer&&state.renderer.getContext?state.renderer.getContext():null;
  let ext=null;try{ext=gl&&gl.getExtension('WEBGL_debug_renderer_info')}catch(e){}
  return {
   ua:navigator.userAgent||'',platform:navigator.platform||'',screen:[screen.width,screen.height],
   dpr:devicePixelRatio||1,inner:[innerWidth,innerHeight],
   canvas:c?[c.width,c.height]:null,quality:document.documentElement.getAttribute('data-quality')||'',
   qualityPref:document.documentElement.getAttribute('data-quality-pref')||'',
   cores:navigator.hardwareConcurrency||0,mem:navigator.deviceMemory||0,
   webgl2:gl?(typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext):null,
   glRenderer:ext&&gl?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'',
   memory:state.renderer?state.renderer.info.memory:null,
   render:state.renderer?state.renderer.info.render:null
  };
 }
 function snapshot(){
  const d=device();
  return {t:now(),quality:d.quality,pref:d.qualityPref,canvas:d.canvas,dpr:d.dpr,
   geometries:d.memory?d.memory.geometries:0,textures:d.memory?d.memory.textures:0,
   calls:d.render?d.render.calls:0,triangles:d.render?d.render.triangles:0};
 }
 function save(force){
  if(!enabled)return;
  const doSave=function(){
   state.saveTimer=0;
   try{
    const rec={v:1,started:Date.now(),lastMark:state.events.length?state.events[state.events.length-1].name:'',lastStage:(window.__zlBoot&&window.__zlBoot.state&&window.__zlBoot.state.current)||'',
     unclean:true,url:safeUrl(location.href),device:device(),snapshot:snapshot(),events:state.events.slice(-MAX_EVENTS),prev:state.prev||null};
    localStorage.setItem(KEY,JSON.stringify(rec));
    state.lastSave=Date.now();
   }catch(e){}
  };
  if(force){try{if(state.saveTimer){clearTimeout(state.saveTimer);state.saveTimer=0}}catch(e){}doSave();return}
  if(state.saveTimer)return;
  const wait=Math.max(0,350-(Date.now()-state.lastSave));
  state.saveTimer=setTimeout(doSave,wait);
 }
 function mark(name,detail){
  if(!enabled)return;
  const ev={t:now(),name:String(name||''),detail:detail==null?'':String(detail)};
  state.events.push(ev);
  if(state.events.length>MAX_EVENTS)state.events.splice(0,state.events.length-MAX_EVENTS);
  const force=/context-|pagehide|beforeunload|build-done|floor-switch|details-done|enhance|error|webgl/i.test(ev.name);
  if(/build-done|floor-switch|details-done|enhance|error|context-/.test(ev.name)){ev.snap=snapshot()}
  save(force);
 }
 function loadPrev(){
  if(!enabled)return;
  try{
   const raw=localStorage.getItem(KEY);if(!raw)return;
   const prev=JSON.parse(raw);
   if(prev&&prev.unclean){
    state.prev={started:prev.started,lastMark:prev.lastMark,lastStage:prev.lastStage,url:safeUrl(prev.url||''),
     device:prev.device,events:(prev.events||[]).slice(-40),snapshot:prev.snapshot||null};
    state.events.push({t:0,name:'prev-unclean',detail:(prev.lastStage||'')+' / '+(prev.lastMark||'')});
   }
  }catch(e){}
 }
 function exportText(){
  const rec={v:1,started:Date.now(),url:safeUrl(location.href),
   storage:{localOnly:true,key:KEY,maxEvents:MAX_EVENTS,upload:false},
   device:device(),snapshot:snapshot(),
   events:state.events.slice(-MAX_EVENTS),prev:state.prev||null,
   boot:(window.__zlBoot&&window.__zlBoot.state)||null,perf:(typeof perfMonitor!=='undefined'&&perfMonitor&&perfMonitor.report)?perfMonitor.report():null};
  try{return JSON.stringify(rec,null,2)}catch(e){return '{}'}
 }
 function download(){
  try{
   const a=document.createElement('a'),b=new Blob([exportText()],{type:'application/json'});
   a.href=URL.createObjectURL(b);a.download='zhilan-diag-'+Date.now()+'.json';a.click();
   setTimeout(function(){try{URL.revokeObjectURL(a.href)}catch(e){}},1000);
  }catch(e){}
 }
 function copy(){
  const txt=exportText();
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt);else{
   const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();
  }}catch(e){}
 }
 function renderPanel(){
  if(!state.panel)return;
  const b=state.panel.firstElementChild;
  if(!b)return;
  const s=snapshot(),d=device();
  const tail=state.events.slice(-8).map(function(e){return e.t+'ms '+e.name+(e.detail?' '+e.detail:'')}).join('\n');
  b.textContent='设备诊断（仅保存在本机浏览器，不上传）\nUA: '+d.ua+'\n画质: '+d.quality+'/'+d.qualityPref+' DPR:'+d.dpr+' Canvas:'+(d.canvas?d.canvas.join('x'):'-')+
   '\n几何/纹理: '+s.geometries+' / '+s.textures+'\n本帧 Calls/Tris: '+s.calls+' / '+s.triangles+
   (state.prev?'\n上次会话未正常结束: '+state.prev.lastStage+' / '+state.prev.lastMark:'')+
   '\n最近事件:\n'+tail+
   '\n记录范围: 设备/浏览器、画质与渲染计数、最近 '+MAX_EVENTS+' 条事件；保存在 localStorage '+KEY+'。';
 }
 function startTimer(){
  if(state.timer)return;
  state.timer=setInterval(function(){if(state.panel&&!state.panel.hidden)renderPanel()},1000);
 }
 function stopTimer(){if(state.timer){try{clearInterval(state.timer)}catch(e){}state.timer=0}}
 function show(){
  if(state.panel){state.panel.hidden=false;renderPanel();startTimer();return}
  const p=document.createElement('div');p.id='zlDiagPanel';
  const noSelect='-webkit-user-select:none;user-select:none;-webkit-touch-callout:none';
  p.style.cssText='position:fixed;right:8px;top:48px;z-index:2147483000;max-width:92vw;max-height:52vh;overflow:auto;background:rgba(13,17,23,.93);color:#c9d1d9;border:1px solid #30363d;border-radius:8px;padding:8px;font:12px/1.45 ui-monospace,Consolas,monospace;box-shadow:0 6px 24px rgba(0,0,0,.35);'+noSelect;
  p.addEventListener('contextmenu',function(ev){if(ev.cancelable)ev.preventDefault()},{passive:false});
  p.addEventListener('selectstart',function(ev){if(ev.cancelable)ev.preventDefault()},{passive:false});
  const pre=document.createElement('pre');pre.style.cssText='margin:0 0 6px;white-space:pre-wrap;'+noSelect;
  const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
  const mk=function(text,fn){const x=document.createElement('button');x.textContent=text;x.style.cssText='padding:4px 8px;border-radius:6px;border:1px solid #444c56;background:#22272e;color:#c9d1d9;'+noSelect;x.onclick=fn;row.append(x)};
  mk('导出 JSON',download);mk('复制',copy);mk('刷新',renderPanel);mk('清除数据',clearAll);mk('关闭',hide);
  p.append(pre,row);document.body.append(p);
  state.panel=p;renderPanel();
  startTimer();
 }
 function hide(){if(state.panel)state.panel.hidden=true;stopTimer()}
 function toggle(){if(state.panel&&!state.panel.hidden)hide();else show()}
 function clearAll(){
  state.events=[];
  state.prev=null;
  try{if(state.saveTimer){clearTimeout(state.saveTimer);state.saveTimer=0}}catch(e){}
  try{localStorage.removeItem(KEY)}catch(e){}
  renderPanel();
 }
 function setEnabled(v){
  enabled=!!v;
  try{localStorage.setItem('ZL.diag',enabled?'1':'0')}catch(e){}
  if(!enabled){clearAll();hide()}
  else renderPanel();
 }
 function clearPrev(){state.prev=null;try{localStorage.removeItem(KEY)}catch(e){}renderPanel()}
 function bind(r){
  state.renderer=r||null;state.canvas=r&&r.domElement?r.domElement:null;
  if(state.canvas&&!state._bound){
   state._bound=true;
   try{state.canvas.addEventListener('webglcontextlost',function(){mark('context-lost')});}catch(e){}
   try{state.canvas.addEventListener('webglcontextrestored',function(){mark('context-restored')});}catch(e){}
  }
  save(true);
 }
 loadPrev();
 try{
  if(!window.__zlBoot)window.__zlBoot={};
  if(document.readyState==='loading'){
   document.addEventListener('DOMContentLoaded',function(){
    if(new URLSearchParams(location.search).get('diag')==='1')show();
   },{once:true});
  }else if(new URLSearchParams(location.search).get('diag')==='1')show();
  document.addEventListener('visibilitychange',function(){mark('visibility',document.hidden?'hidden':'visible')});
  window.addEventListener('pagehide',function(){
   if(!enabled)return;
   mark('pagehide','');
   try{if(state.saveTimer){clearTimeout(state.saveTimer);state.saveTimer=0}}catch(e){}
   try{localStorage.setItem(KEY,JSON.stringify({v:1,started:Date.now(),lastMark:'pagehide',lastStage:(window.__zlBoot&&window.__zlBoot.state&&window.__zlBoot.state.current)||'',unclean:false,url:safeUrl(location.href),device:device(),events:state.events.slice(-40),prev:state.prev||null}))}catch(e){}
   stopTimer();
  });
  window.addEventListener('pageshow',function(){mark('pageshow','');if(state.panel&&!state.panel.hidden)startTimer()});
  window.addEventListener('error',function(ev){mark('error',(ev&&ev.message)||'script')});
  window.addEventListener('unhandledrejection',function(ev){mark('error',(ev&&ev.reason&&(ev.reason.message||String(ev.reason)))||'rejection')});
 }catch(e){}
 window.__zlDiag={mark:mark,snapshot:snapshot,export:exportText,download:download,copy:copy,show:show,hide:hide,toggle:toggle,setEnabled:setEnabled,clearPrev:clearPrev,clear:clearAll,bind:bind,
  get enabled(){return enabled},get events(){return state.events.slice()},get prev(){return state.prev}};
})();
