// Writes short client error reports from assets/meowde-error-report.js to the
// Vercel runtime log. Only the fixed fields below are kept; everything is cut short.
const MAX_BODY=4096;
function clip(v,n){v=v==null?'':String(v);v=v.replace(/[\u0000-\u001f\u007f]+/g,' ');return v.length>n?v.slice(0,n):v}
function num(v){v=Number(v);return Number.isFinite(v)&&v>=0?Math.min(Math.floor(v),1e7):0}
function readBody(req){
  if(req.body!==undefined&&req.body!==null){
    if(typeof req.body==='string')return Promise.resolve(req.body);
    if(Buffer.isBuffer(req.body))return Promise.resolve(req.body.toString('utf8'));
    if(typeof req.body==='object')return Promise.resolve(JSON.stringify(req.body));
  }
  return new Promise((resolve)=>{
    let size=0;const parts=[];
    req.on('data',(c)=>{size+=c.length;if(size<=MAX_BODY)parts.push(c)});
    req.on('end',()=>resolve(Buffer.concat(parts).toString('utf8')));
    req.on('error',()=>resolve(''));
  });
}
module.exports=async function handler(req,res){
  res.setHeader('cache-control','no-store');
  if(req.method!=='POST'){res.setHeader('allow','POST');res.statusCode=405;return res.end()}
  const raw=await readBody(req);
  if(!raw||raw.length>MAX_BODY){res.statusCode=413;return res.end()}
  let d;
  try{d=JSON.parse(raw)}catch(e){res.statusCode=400;return res.end()}
  if(!d||typeof d!=='object'){res.statusCode=400;return res.end()}
  const entry={
    kind:d.kind==='rejection'?'rejection':'error',
    msg:clip(d.msg,200),
    src:clip(d.src,200),
    line:num(d.line),
    col:num(d.col),
    page:clip(d.page,120),
    lang:clip(d.lang,8),
    stack:clip(d.stack,900),
    build:clip(process.env.VERCEL_GIT_COMMIT_SHA,12)
  };
  if(!entry.msg){res.statusCode=400;return res.end()}
  console.error('[client-error] '+JSON.stringify(entry));
  res.statusCode=204;
  res.end();
};
