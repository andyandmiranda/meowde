const test=require("node:test");
const assert=require("node:assert/strict");
const {spawnSync}=require("node:child_process");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.join(__dirname,"..");

test("correct answers are not parked in one position",()=>{
 const run=spawnSync("python3",[path.join(root,"tools/balance-answer-positions.py"),"--check"],{encoding:"utf8"});
 assert.equal(run.status,0,run.stdout+run.stderr);
});

test("Python lessons: first option is correct for at most a third of questions",()=>{
 for(const [file,name] of [["assets/lessons-ko.js","MEOWDE_LESSONS_KO"],["assets/lessons-en.js","MEOWDE_LESSONS_EN"]]){
  const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox);
  const items=sandbox.window[name].flatMap(lesson=>lesson.exercises).filter(ex=>Array.isArray(ex.choices)&&Number.isInteger(ex.answer));
  assert.ok(items.length>=40,file);
  for(const ex of items){assert.ok(ex.answer>=0&&ex.answer<ex.choices.length,ex.id);}
  const first=items.filter(ex=>ex.answer===0).length;
  assert.ok(first<=Math.ceil(items.length/3),file+": "+first+" of "+items.length+" answers are first");
 }
});

test("Korean and English lessons put each answer in the same position",()=>{
 const load=(file,name)=>{const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox);return new Map(sandbox.window[name].flatMap(l=>l.exercises).filter(ex=>Array.isArray(ex.choices)).map(ex=>[ex.id,ex.answer]));};
 const ko=load("assets/lessons-ko.js","MEOWDE_LESSONS_KO"),en=load("assets/lessons-en.js","MEOWDE_LESSONS_EN");
 for(const [id,answer] of ko)if(en.has(id))assert.equal(en.get(id),answer,id);
});
