'use strict';
/* Shared quality selection helpers (concatenated into the single-file build).
   Keep this module dependency-free so tests can evaluate it in a VM and the
   build can keep its existing concatenation order. */
const QUALITY=['auto','low','medium','high'],TIERS=['low','medium','high'];
function qualityCaps(){
 let coarse=false;
 try{coarse=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)}catch(e){}
 const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
 const uad=typeof navigator!=='undefined'&&navigator.userAgentData?navigator.userAgentData.mobile:undefined;
 coarse=coarse||uad===true||/Android|iPhone|iPad|iPod|Mobile/i.test(ua);
 const mem=(typeof navigator!=='undefined'&&Number(navigator.deviceMemory))||0;
 const cores=(typeof navigator!=='undefined'&&Number(navigator.hardwareConcurrency))||0;
 return {coarse:coarse,mem:mem,cores:cores};
}
function resolveQuality(pref,caps){
 if(pref!=='auto')return QUALITY.includes(pref)?pref:'auto';
 const c=caps||qualityCaps();
 if(!c.coarse)return 'high';
 const mem=Number(c.mem)||0,cores=Number(c.cores)||0;
 // Only downgrade on evidence of constrained hardware. Missing capability
 // values (common on iOS Safari/Edge) default to medium, never forced low.
 if(mem>0&&mem<=4)return 'low';
 if(cores>0&&cores<=2)return 'low';
 if(mem>0&&mem<=6&&cores>0&&cores<=4)return 'low';
 return 'medium';
}
