const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),handler=require('../api/client-error.js');
function call(method,body){
 return new Promise(resolve=>{
  const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(){resolve(this)}};
  handler({method,body},res);
 });
}
test('client error endpoint logs only the fixed, shortened fields',async()=>{
 const logged=[],orig=console.error;console.error=(...a)=>logged.push(a.join(' '));
 try{
  const res=await call('POST',JSON.stringify({kind:'error',msg:'x'.repeat(500),src:'/a.js',line:3,col:4,page:'/index.html',lang:'ko',stack:'s',secret:'do-not-log'}));
  assert.equal(res.statusCode,204);
  assert.equal(logged.length,1);
  assert.match(logged[0],/^\[client-error\] /);
  const entry=JSON.parse(logged[0].slice('[client-error] '.length));
  assert.equal(entry.msg.length,200);
  assert.equal(entry.secret,undefined);
 }finally{console.error=orig}
});
test('client error endpoint refuses other methods and bad bodies',async()=>{
 const orig=console.error;console.error=()=>{};
 try{
  assert.equal((await call('GET')).statusCode,405);
  assert.equal((await call('POST','not json')).statusCode,400);
  assert.equal((await call('POST','x'.repeat(5000))).statusCode,413);
 }finally{console.error=orig}
});
test('every page except the loader loads telemetry once, early in head',()=>{
 for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='v412.html')){
  const html=fs.readFileSync(path.join(root,f),'utf8'),tag='<script src="/assets/meowde-telemetry.js?v=1"></script>';
  assert.equal(html.split(tag).length-1,1,f);
  assert.ok(html.indexOf(tag)<html.indexOf('</head>'),f);
 }
 const js=fs.readFileSync(path.join(root,'assets/meowde-telemetry.js'),'utf8');
 assert.doesNotMatch(js,/localStorage|sessionStorage|\.value\b|document\.cookie/);
});
