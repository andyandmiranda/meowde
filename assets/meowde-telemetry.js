/* Meowde telemetry.
   1) Loads Vercel Web Analytics (page views, no cookies) on the deployed site only.
   2) Sends a short note about uncaught browser errors to /api/client-error,
      which writes it to the Vercel runtime log. It never sends what the learner
      typed, saved progress, storage contents, IDs or the full address query. */
(function(){
  if(window.__meowdeTelemetry)return;
  window.__meowdeTelemetry=true;
  var host=location.hostname,local=!host||host==='localhost'||host==='127.0.0.1'||host==='[::1]'||location.protocol==='file:';
  if(!local&&!document.querySelector('script[src="/_vercel/insights/script.js"]')){
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
    var va=document.createElement('script');va.defer=true;va.src='/_vercel/insights/script.js';
    (document.head||document.documentElement).appendChild(va);
  }
  var MAX=5,sent=0,seen={};
  function clip(v,n){v=v==null?'':String(v);return v.length>n?v.slice(0,n):v}
  function cleanUrl(u){
    if(!u)return '';
    try{var x=new URL(String(u),location.href);return x.origin===location.origin?x.pathname:x.origin+x.pathname}catch(e){return clip(String(u).split(/[?#]/)[0],200)}
  }
  function cleanStack(s){
    if(!s)return '';
    return clip(String(s).replace(/(https?:\/\/[^\s)]+)/g,function(m){return cleanUrl(m.replace(/:\d+:\d+$/,''))+(m.match(/:\d+:\d+$/)||[''])[0]}),900);
  }
  function send(kind,msg,src,line,col,stack){
    if(sent>=MAX)return;
    msg=clip(msg,200);
    if(!msg||(/^Script error\.?$/.test(msg)&&!src))return;
    var key=kind+'|'+msg+'|'+src+'|'+line;
    if(seen[key])return;
    seen[key]=1;sent++;
    var body=JSON.stringify({kind:kind,msg:msg,src:cleanUrl(src),line:line|0,col:col|0,stack:cleanStack(stack),page:location.pathname,lang:clip(document.documentElement.lang,8)});
    try{
      if(navigator.sendBeacon&&navigator.sendBeacon('/api/client-error',new Blob([body],{type:'text/plain'})))return;
    }catch(e){}
    try{fetch('/api/client-error',{method:'POST',body:body,keepalive:true,headers:{'content-type':'text/plain'}}).catch(function(){})}catch(e){}
  }
  window.addEventListener('error',function(ev){
    if(!ev||ev.target&&ev.target!==window&&ev.target.tagName)return; // resource load errors carry no message
    var err=ev.error;
    send('error',ev.message||(err&&err.message),ev.filename,ev.lineno,ev.colno,err&&err.stack);
  });
  window.addEventListener('unhandledrejection',function(ev){
    var r=ev&&ev.reason,msg=r&&r.message?r.message:(typeof r==='string'?r:(r&&r.name)||'Unhandled rejection');
    send('rejection',msg,'',0,0,r&&r.stack);
  });
})();
