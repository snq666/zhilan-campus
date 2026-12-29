/* Independent performance monitor (PerfMonitor).
   Hooks existing animate()/step()/renderer.render; no second RAF loop, no quality/DPR changes. */
perfMonitor=(()=>{
 const qn={low:'省电',medium:'均衡',high:'高清'};
 const BENCH_WARMUP_MS=5000, BENCH_SAMPLE_MS=20000;
 const root=document.createElement('div'), toggle=document.createElement('button');
 root.id='perfHud';root.className='panel';root.hidden=true;
 root.innerHTML=`<div class="perf-head"><b>性能监视器</b><span><button id="perfHide" type="button">隐藏</button></span></div>
 <div id="perfStatus" class="perf-status">就绪</div>
 <div class="perf-grid">
  <span>FPS</span><b id="pmFps">—</b>
  <span>Frame Time</span><b id="pmFrame">—</b>
  <span>P95</span><b id="pmP95">—</b>
  <span>1% Low</span><b id="pmLow1">—</b>
  <span>CPU Step</span><b id="pmStep">—</b>
  <span>CPU Render</span><b id="pmRender">—</b>
  <span>GPU Time</span><b id="pmGpu">—</b>
  <span>Draw Calls</span><b id="pmDraw">—</b>
  <span>Triangles</span><b id="pmTris">—</b>
  <span>RAF / Step / Render 每秒</span><b id="pmRates">—</b>
  <span>画质档位</span><b id="pmQuality">—</b>
  <span>DPR</span><b id="pmDpr">—</b>
 </div>
 <div class="perf-actions"><button id="perfBench" type="button">开始基准测试</button><button id="perfExport" type="button" disabled>导出 JSON</button><button id="perfPower" type="button">关闭监控</button></div>
 <pre id="perfReport" hidden></pre>
 <details class="perf-help"><summary>口径与说明</summary><div>RAF 回调、step 逻辑、renderer.render 调用分别计数；CPU 为 performance.now 提交耗时，非 GPU 执行耗时。Draw Calls/Triangles 为最近一次有渲染的帧内全部 renderer.render 合计（含离屏/后处理 pass，renderer.info.autoReset=false，每帧开始手动 reset，避免重复统计）；空闲帧沿用上一帧。GPU Time 仅支持 EXT_disjoint_timer_query 异步查询且不调用 gl.finish/readPixels。基准=预热 5s + 采样 20s，完成后需手动点击导出 JSON。</div></details>`;
 toggle.id='perfToggle';toggle.className='panel';toggle.type='button';toggle.textContent='性能';toggle.title='打开/隐藏性能监视器';
 const host=$('hud')||document.body;host.append(toggle,root);
 const $p=id=>$('pm'+id);
 const statusEl=$('perfStatus'),reportEl=$('perfReport'),exportBtn=$('perfExport'),benchBtn=$('perfBench'),powerBtn=$('perfPower');
 let enabled=true,wrapped=false,failed=false;
 let samples=[],gpuSamples=[],lastStats={calls:0,triangles:0,geometries:0,textures:0};
 let inFrame=false,frameStart=0,lastFrameStart=null,frameRenderMs=0,frameStepMs=0,frameRenderCalls=0,frameStepCalls=0;
 let lastUi=0,bench=null,lastReport=null;
 let gl=null,gpuSupported=false,gpuApi=null,pendingQueries=[],activeQuery=null;
 // Device info is gathered once; no per-frame getParameter calls.
 const deviceBase=(()=>{
  let version='',maxTex=0,exts=[];
  try{const g=renderer.getContext();gl=g;version=g.getParameter(g.VERSION);maxTex=g.getParameter(g.MAX_TEXTURE_SIZE);exts=g.getSupportedExtensions()||[]}catch(e){}
  return {ua:navigator.userAgent||'',platform:navigator.platform||'',language:navigator.language||'',
   screen:{width:screen.width,height:screen.height},webglVersion:version,maxTextureSize:maxTex,
   extensions:{colorBufferFloat:exts.includes('EXT_color_buffer_float'),gpuTimer:exts.includes('EXT_disjoint_timer_query_webgl2')||exts.includes('EXT_disjoint_timer_query'),disjointTimer:exts.includes('EXT_disjoint_timer_query_webgl2'),disjointTimerWebGL1:exts.includes('EXT_disjoint_timer_query')},
   touch:!!(navigator.maxTouchPoints>0||'ontouchstart' in window||matchMedia('(pointer:coarse)').matches)};
 })();
 function collectDevice(){
  return {...deviceBase,browser:{userAgent:navigator.userAgent||'',appVersion:navigator.appVersion||'',platform:navigator.platform||''},
   viewport:{width:innerWidth,height:innerHeight},canvas:{width:canvas.width,height:canvas.height},
   dpr:window.devicePixelRatio||1,renderPixelRatio:renderer.getPixelRatio(),quality,qualityName:qn[quality]||quality};
 }
 function initGpu(){
  try{
   gl=gl||renderer.getContext();
   if(!gl)return;
   if(renderer.capabilities.isWebGL2){
    const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if(ext){gpuApi={kind:2,ext,create:()=>gl.createQuery(),begin:q=>gl.beginQuery(ext.TIME_ELAPSED_EXT,q),end:()=>gl.endQuery(ext.TIME_ELAPSED_EXT),available:q=>gl.getQueryParameter(q,0x8867),result:q=>gl.getQueryParameter(q,0x8866),del:q=>gl.deleteQuery(q),disjoint:()=>gl.getParameter(ext.GPU_DISJOINT_EXT)};gpuSupported=true;return}
   }
   const ext1=gl.getExtension('EXT_disjoint_timer_query');
   if(ext1){gpuApi={kind:1,ext:ext1,create:()=>ext1.createQueryEXT(),begin:q=>ext1.beginQueryEXT(ext1.TIME_ELAPSED_EXT,q),end:()=>ext1.endQueryEXT(ext1.TIME_ELAPSED_EXT),available:q=>ext1.getQueryObjectEXT(q,ext1.QUERY_RESULT_AVAILABLE_EXT),result:q=>ext1.getQueryObjectEXT(q,ext1.QUERY_RESULT_EXT),del:q=>ext1.deleteQueryEXT(q),disjoint:()=>gl.getParameter(ext1.GPU_DISJOINT_EXT)};gpuSupported=true}
  }catch(e){gpuSupported=false}
 }
 function disableGpu(){gpuSupported=false;try{for(const p of pendingQueries)gpuApi?.del(p.q);if(activeQuery)gpuApi?.del(activeQuery.q)}catch{}pendingQueries=[];activeQuery=null}
 function pollGpu(){
  if(!gpuSupported||!gpuApi)return;
  try{
   const disjoint=!!gpuApi.disjoint();
   for(let i=pendingQueries.length-1;i>=0;i--){
    const it=pendingQueries[i];let avail=false;
    try{avail=!!gpuApi.available(it.q)}catch{}
    if(!avail){if(performance.now()-it.time>8000){try{gpuApi.del(it.q)}catch{}pendingQueries.splice(i,1)}continue}
    pendingQueries.splice(i,1);let ns=NaN;try{ns=gpuApi.result(it.q)}catch{}try{gpuApi.del(it.q)}catch{}
    if(disjoint||!Number.isFinite(ns))continue;
    const ms=ns/1e6;if(!(ms>=0&&ms<10000))continue;
    gpuSamples.push(ms);if(gpuSamples.length>300)gpuSamples.shift();
    if(it.bench&&bench)bench.gpu.push(ms);
   }
  }catch(e){disableGpu()}
 }
 function startGpuQuery(){
  if(!gpuSupported||!gpuApi||activeQuery)return;
  try{
   pollGpu();
   if(pendingQueries.length>=2)return;
   const q=gpuApi.create();if(!q){disableGpu();return}
   activeQuery={q,time:performance.now(),bench:!!(bench&&bench.phase==='sample')};
   gpuApi.begin(activeQuery.q);
  }catch(e){disableGpu()}
 }
 function endGpuQuery(){
  if(!activeQuery||!gpuApi)return;
  try{gpuApi.end();pendingQueries.push(activeQuery)}catch{}
  activeQuery=null;
 }
 function wrapRender(){
  if(wrapped)return;
  origRender=renderer.render;
  renderer.render=function(a,b){
   const t0=performance.now();
   try{return origRender.call(renderer,a,b)}
   finally{try{if(enabled&&inFrame){frameRenderMs+=performance.now()-t0;frameRenderCalls++}}catch{}}
  };
  wrapped=true;
 }
 let origRender=null;
 function unwrapRender(){
  if(!wrapped||!origRender)return;
  try{renderer.render=origRender}catch{}
  wrapped=false;
 }
 function fail(e){if(failed)return;failed=true;try{console.warn('[PerfMonitor] disabled:',e&&e.message||e)}catch{}try{setEnabled(false)}catch{}}
 function setEnabled(v){
  v=!!v;if(v===enabled)return;enabled=v;
  if(enabled){
   renderer.info.autoReset=false;renderer.info.reset();samples=[];gpuSamples=[];lastFrameStart=null;inFrame=false;failed=false;
   initGpu();wrapRender();statusEl.textContent='就绪';
   try{root.hidden=true}catch{}
  }else{
   if(bench)abortBenchmark('监控已关闭，基准测试中止');
   unwrapRender();try{renderer.info.autoReset=true}catch{}inFrame=false;lastFrameStart=null;endGpuQuery();disableGpu();samples=[];gpuSamples=[];
   if(!root.hidden)renderLive(true);
  }
  powerBtn.textContent=enabled?'关闭监控':'开启监控';
  if(!root.hidden)renderLive(true);
 }
 function beginFrame(t){
  if(!enabled)return;
  try{
   if(document.hidden){inFrame=false;return}
   inFrame=true;const now=performance.now();frameStart=now;
   renderer.info.reset();frameRenderMs=0;frameRenderCalls=0;frameStepMs=0;frameStepCalls=0;
   pollGpu();startGpuQuery();
  }catch(e){fail(e)}
 }
 function endFrame(t){
  if(!enabled||!inFrame)return;
  try{
   inFrame=false;endGpuQuery();
   const now=performance.now();
   if(frameRenderCalls>0){const info=renderer.info;lastStats={calls:info.render.calls,triangles:info.render.triangles,geometries:info.memory.geometries,textures:info.memory.textures}}
   const interval=lastFrameStart!=null?frameStart-lastFrameStart:null;lastFrameStart=frameStart;
   const sample={interval,stepMs:frameStepMs,renderMs:frameRenderMs,renderCalls:frameRenderCalls,stepCalls:frameStepCalls,drawCalls:lastStats.calls,triangles:lastStats.triangles};
   if(interval!=null&&Number.isFinite(interval)&&interval>0&&interval<1000){samples.push(sample);if(samples.length>600)samples.shift()}
   if(bench){
    if(bench.phase==='warmup'){
     if(now-bench.start>=BENCH_WARMUP_MS){bench.phase='sample';bench.sampleStart=now;bench.prevStart=frameStart;bench.samples=[];bench.gpu=[];statusEl.textContent='采样中 20s…'}
    }else{
     if(bench.prevStart!=null){const iv=frameStart-bench.prevStart;if(Number.isFinite(iv)&&iv>0&&iv<1000)bench.samples.push({...sample,interval:iv})}
     bench.prevStart=frameStart;
     if(now-bench.sampleStart>=BENCH_SAMPLE_MS)finalizeBenchmark(now);
    }
   }
   if(!root.hidden&&now-lastUi>=500){lastUi=now;renderLive()}
  }catch(e){fail(e)}
 }
 function beginStep(){return performance.now()}
 function endStep(t0){
  if(!enabled||!inFrame||!Number.isFinite(t0))return;
  try{frameStepMs+=performance.now()-t0;frameStepCalls++}catch(e){fail(e)}
 }
 function percentile(sorted,p){if(!sorted.length)return NaN;const i=Math.min(sorted.length-1,Math.max(0,Math.ceil(p*sorted.length)-1));return sorted[i]}
 function calc(list){
  const dts=list.map(s=>s.interval).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
  const sum=dts.reduce((a,b)=>a+b,0),avg=dts.length?sum/dts.length:NaN;
  const p50=percentile(dts,.5),p95=percentile(dts,.95),max=dts.length?dts[dts.length-1]:NaN;
  const worstN=Math.max(1,Math.ceil(dts.length*.01));const low1=dts.length>=100?1000/(dts.slice(-worstN).reduce((a,b)=>a+b,0)/worstN):null;
  const mean=k=>list.length?list.reduce((a,b)=>a+(Number.isFinite(b[k])?b[k]:0),0)/list.length:0;
  const maxOf=k=>list.reduce((a,b)=>Math.max(a,Number.isFinite(b[k])?b[k]:0),0);
  const droppedThreshold=Number.isFinite(p50)?Math.max(25,p50*1.5):25;
  const dropped=dts.filter(v=>v>droppedThreshold).length;
  return {count:dts.length,avgFps:Number.isFinite(avg)&&avg>0?1000/avg:0,avgFrameMs:avg,p50FrameMs:p50,p95FrameMs:p95,maxFrameMs:max,onePercentLowFps:low1,
   stepAvgMs:mean('stepMs'),renderAvgMs:mean('renderMs'),drawCallsAvg:mean('drawCalls'),trianglesAvg:mean('triangles'),drawCallsMax:maxOf('drawCalls'),trianglesMax:maxOf('triangles'),
   stepCalls:list.reduce((a,b)=>a+(b.stepCalls||0),0),renderCalls:list.reduce((a,b)=>a+(b.renderCalls||0),0),droppedFrames:dropped,droppedThresholdMs:droppedThreshold};
 }
 function liveStats(){
  const s=calc(samples);const duration=samples.length>1&&samples[0].interval!=null
   ? samples.reduce((a,b)=>a+(b.interval||0),0):0;
  const sec=duration/1000;
  const rates={rafPerSec:sec>0?samples.length/sec:0,stepPerSec:sec>0?s.stepCalls/sec:0,renderPerSec:sec>0?s.renderCalls/sec:0};
  return {s,rates};
 }
 function fmt(v,d=1){return Number.isFinite(v)?v.toFixed(d):'—'}
 function renderLive(force=false){
  if(!force&&root.hidden)return;
  if(!enabled){
   $p('Fps').textContent='—';$p('Frame').textContent='—';$p('P95').textContent='—';$p('Low1').textContent='—';
   $p('Step').textContent='—';$p('Render').textContent='—';$p('Gpu').textContent='—';$p('Draw').textContent=lastStats.calls;
   $p('Tris').textContent=lastStats.triangles;$p('Rates').textContent='—';$p('Quality').textContent=qn[quality]||quality;$p('Dpr').textContent=(window.devicePixelRatio||1).toFixed(2);
   return;
  }
  const {s,rates}=liveStats();
  $p('Fps').textContent=fmt(s.avgFps,1);
  $p('Frame').textContent=fmt(s.avgFrameMs,1)+' ms';
  $p('P95').textContent=fmt(s.p95FrameMs,1)+' ms';
  $p('Low1').textContent=s.onePercentLowFps==null?'—':fmt(s.onePercentLowFps,1)+' FPS';
  $p('Step').textContent=fmt(s.stepAvgMs,2)+' ms';
  $p('Render').textContent=fmt(s.renderAvgMs,2)+' ms';
  $p('Gpu').textContent=!gpuSupported?'Unsupported':(gpuSamples.length?fmt(gpuSamples.reduce((a,b)=>a+b,0)/gpuSamples.length,2)+' ms':'等待查询…');
  $p('Draw').textContent=String(lastStats.calls);
  $p('Tris').textContent=String(lastStats.triangles);
  $p('Rates').textContent=(rates.rafPerSec||0).toFixed(1)+' / '+(rates.stepPerSec||0).toFixed(1)+' / '+(rates.renderPerSec||0).toFixed(1);
  $p('Quality').textContent=qn[quality]||quality;
  $p('Dpr').textContent=(window.devicePixelRatio||1).toFixed(2)+' (渲染 '+renderer.getPixelRatio().toFixed(2)+')';
 }
 function abortBenchmark(msg){
  if(!bench)return;
  bench=null;benchBtn.disabled=false;benchBtn.textContent='开始基准测试';statusEl.textContent=msg||'基准测试已中止';
 }
 function startBenchmark(){
  if(!enabled){statusEl.textContent='监控已关闭，先开启监控';return}
  if(bench)return;
  root.hidden=false;lastReport=null;reportEl.hidden=true;exportBtn.disabled=true;
  bench={phase:'warmup',start:performance.now(),sampleStart:0,prevStart:null,samples:[],gpu:[]};
  benchBtn.disabled=true;benchBtn.textContent='测试中…';statusEl.textContent='预热中 5s（保持移动/视角）…';
  renderLive(true);
 }
 function finalizeBenchmark(now){
  const b=bench;bench=null;
  const s=calc(b.samples);
  let gpuAvg=null;if(gpuSupported&&b.gpu.length){gpuAvg=b.gpu.reduce((a,x)=>a+x,0)/b.gpu.length}
  const durationMs=b.sampleStart?Math.round(now-b.sampleStart):0;
  const durationSec=durationMs/1000;
  const report={
   timestamp:new Date().toISOString(),durationMs,durationSec,
   warmupMs:BENCH_WARMUP_MS,sampleMs:BENCH_SAMPLE_MS,
   device:collectDevice(),browser:{userAgent:navigator.userAgent||'',platform:navigator.platform||'',language:navigator.language||''},
   quality,qualityName:qn[quality]||quality,dpr:window.devicePixelRatio||1,renderPixelRatio:renderer.getPixelRatio(),
   avgFps:s.avgFps,frameTimeMs:{avg:s.avgFrameMs,p50:s.p50FrameMs,p95:s.p95FrameMs,max:s.maxFrameMs},
   onePercentLowFps:s.onePercentLowFps,
   cpu:{stepAvgMs:s.stepAvgMs,renderAvgMs:s.renderAvgMs,
    rafPerSec:durationSec>0?s.count/durationSec:0,stepPerSec:durationSec>0?s.stepCalls/durationSec:0,rendererRenderCallsPerSec:durationSec>0?s.renderCalls/durationSec:0},
   gpu:{supported:gpuSupported,avgMs:gpuAvg,samples:b.gpu.length},
   three:{drawCallsAvg:s.drawCallsAvg,trianglesAvg:s.trianglesAvg,drawCallsMax:s.drawCallsMax,trianglesMax:s.trianglesMax,
    geometries:lastStats.geometries,textures:lastStats.textures,
    note:'per frame total of all renderer.render calls (scene+offscreen/post); autoReset=false, manually reset once per frame; idle frames keep last rendered stats'},
   droppedFrames:{count:s.droppedFrames,thresholdMs:s.droppedThresholdMs,dropped:s.droppedFrames>0},
   samples:s.count
  };
  lastReport=report;benchBtn.disabled=false;benchBtn.textContent='再次基准测试';statusEl.textContent='基准完成 · 可导出 JSON';
  reportEl.hidden=false;reportEl.textContent=JSON.stringify(report,null,2);exportBtn.disabled=false;
  renderLive(true);
 }
 function exportReport(){
  if(!lastReport)return;
  try{
   const blob=new Blob([JSON.stringify(lastReport,null,2)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='zhilan-perf-'+Date.now()+'.json';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }catch(e){statusEl.textContent='导出失败：'+(e.message||e)}
 }
 toggle.onclick=()=>{root.hidden=!root.hidden;if(!root.hidden){lastUi=0;renderLive(true)}};
 $('perfHide').onclick=()=>{root.hidden=true};
 benchBtn.onclick=startBenchmark;exportBtn.onclick=exportReport;
 powerBtn.onclick=()=>setEnabled(!enabled);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){lastFrameStart=null;if(bench)abortBenchmark('页面隐藏，基准测试已中断')}});
 addEventListener('blur',()=>{lastFrameStart=null;if(bench)abortBenchmark('窗口失焦，基准测试已中断')});
 // Start enabled: switch renderer.info.autoReset off and wrap renderer.render.
 renderer.info.autoReset=false;renderer.info.reset();initGpu();wrapRender();
 return {get enabled(){return enabled},beginFrame,endFrame,beginStep,endStep,setEnabled,dispose:()=>setEnabled(false),startBenchmark,abortBenchmark,exportReport,getReport:()=>lastReport,getDeviceInfo:collectDevice,calcStats:calc,percentile};
})();
