// node --test native/tests/build-native-web.test.cjs
// Checks the iOS web bundle transforms without downloading Python wheels.
const test=require('node:test');
const assert=require('node:assert');
const fs=require('node:fs');
const path=require('node:path');
const {build,labPackageClosure,OUT,APP_SHELL,SHELL_SCRIPT}=require('../../tools/native/build-native-web.cjs');
const ROOT=path.resolve(__dirname,'..','..');
const read=name=>fs.readFileSync(path.join(OUT,name),'utf8');

test('native-web bundle keeps the web app and adapts only the iOS entry points',async()=>{
 const result=await build({withWheels:false});
 assert.ok(result.cdnRewrites>=3);
 // "/" is the bootstrap; it loads the full app document from app-shell.html.
 assert.match(read('index.html'),/fetch\("\/app-shell\.html\?v=443"/);
 assert.ok(!read('index.html').includes(SHELL_SCRIPT),'bootstrap must not load the shell twice');
 assert.strictEqual(read(APP_SHELL).replace(SHELL_SCRIPT,''),fs.readFileSync(path.join(ROOT,'index.html'),'utf8').split('https://cdn.jsdelivr.net/pyodide/v0.28.0/full/').join('/pyodide/'));
 // Every other page loads the native shell; Python uses the bundled runtime.
 for(const page of ['linux-home.html','python-lab.html','together.html','subjects.html'])assert.ok(read(page).includes(SHELL_SCRIPT),page);
 assert.ok(read('v412-hotfix.js').includes("indexURL:'/pyodide/'"));
 assert.ok(read('assets/python-lab-worker.js').includes('const CDN="/pyodide/"'));
 for(const file of ['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'])assert.ok(fs.existsSync(path.join(OUT,'pyodide',file)),file);
 assert.strictEqual(read('assets/native-shell.js'),fs.readFileSync(path.join(ROOT,'native','native-shell.js'),'utf8'));
 // The repository copy of the build stamp stays untouched.
 assert.match(fs.readFileSync(path.join(ROOT,'assets/tester-report.js'),'utf8'),/"buildSHA":"LOCAL"/);
 assert.match(read('assets/tester-report.js'),/"platform":"ios"/);
 // Test, tool and document folders are not shipped in the app.
 for(const name of ['tests','tools','docs','ios','node_modules','package.json'])assert.ok(!fs.existsSync(path.join(OUT,name)),name);
});

test('Python Lab package list covers every import in the lab content',()=>{
 const lock=JSON.parse(fs.readFileSync(path.join(ROOT,'node_modules/pyodide/pyodide-lock.json'),'utf8'));
 const names=new Set(labPackageClosure(lock).map(entry=>entry.name));
 const content=fs.readFileSync(path.join(ROOT,'assets/python-lab-content.json'),'utf8');
 const imports=new Set([...content.matchAll(/(?:^|\\n|\s)(?:import|from) ([a-zA-Z_]+)/g)].map(m=>m[1]));
 for(const name of imports){
  if(lock.packages[name]||lock.packages[name.toLowerCase()])assert.ok(names.has(name.toLowerCase()),`${name} is imported by Python Lab but not bundled`);
 }
 for(const name of ['numpy','pandas','matplotlib'])assert.ok(names.has(name));
});

test('native shell does nothing on the web',()=>{
 const source=fs.readFileSync(path.join(ROOT,'native','native-shell.js'),'utf8');
 const vm=require('node:vm');
 const window={};
 vm.runInNewContext(source,{window,document:{},localStorage:{}});
 assert.strictEqual(window.__meowdeNativeShell,undefined);
 assert.strictEqual(window.MEOWDE_PUBLIC_ORIGIN,undefined);
});
