const {test,expect}=require("playwright/test");
const base=process.env.MEOWDE_BASE_URL||"http://127.0.0.1:4173";

// Correct choice of the current linux-course question; positions vary per question.
async function courseCorrect(page){return page.evaluate(()=>U[state.unit][4][state.step-1][3]);}
test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
async function start(page,origin=base){await page.goto(origin+"/linux-start.html");await page.locator("#lesson-action").click();await page.locator("#lesson-action").click();}
async function submit(page,command){await page.locator("#lesson-input").fill(command);await page.locator("#lesson-action").click();}
test("a correct answer cannot make later wrong input pass",async({page})=>{
 await start(page);await submit(page,"mkdir training");await expect(page.locator("#lesson-action")).toContainText("새 문제");
 await submit(page,"pwd");await expect(page.locator("#lesson-action")).toHaveText("폴더 만들기");await expect(page.locator("#lesson-feedback")).not.toHaveClass(/success/);
 await page.reload();await expect(page.locator("#step-label")).toContainText("3 / 4");await expect(page.locator("#lesson-action")).toHaveText("폴더 만들기");
});
test("partial input, verified answer, transfer and completion survive return",async({page})=>{
 await start(page);await page.locator("#lesson-input").fill("mkdir trai");await page.reload();await expect(page.locator("#lesson-input")).toHaveValue("mkdir trai");
 await submit(page,"mkdir ./training");await page.reload();await expect(page.locator("#lesson-action")).toContainText("새 문제");await page.locator("#lesson-action").click();
 await page.locator("#lesson-input").fill("mkdir tra");await page.goto(base+"/linux-home.html");await expect(page.locator(".md-hero .md-action-primary")).toHaveAttribute("href","/linux-course.html?unit=1");
 // The guided lesson is now a preserved legacy route, not the Home primary CTA.
 await page.goto(base+"/linux-start.html");await expect(page.locator("#lesson-input")).toHaveValue("mkdir tra");
 await submit(page,"mkdir -p travel");await page.locator("#lesson-action").click();await page.reload();await expect(page.locator("#step-label")).toHaveText("레슨 완료");
});
test("transfer hints are reported without claiming independent mastery",async({page})=>{
 await start(page);await submit(page,"mkdir training");await page.locator("#lesson-action").click();await page.getByRole("button",{name:"조금 도와줘"}).click();
 await submit(page,"mkdir travel");await page.locator("#lesson-action").click();await expect(page.locator("#lesson-body")).toContainText("힌트를 사용했어요");
});
test("unreadable progress is preserved and storage denial is visible",async({page})=>{
 await page.goto(base+"/linux-home.html");await page.evaluate(()=>localStorage.setItem("meowde-linux-guided-v1","{broken"));await page.goto(base+"/linux-start.html");await expect(page.locator("#storage-status")).toContainText("원본은 보존");await page.locator("#lesson-action").click();
 expect(await page.evaluate(()=>localStorage.getItem("meowde-linux-guided-v1"))).toBe("{broken");
});
test("quota failure allows practice but warns that it is not saved",async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException("full","QuotaExceededError");};});
 await start(page);await expect(page.locator("#storage-status")).toContainText("저장하지 못했어요");await submit(page,"mkdir training");await expect(page.locator("#lesson-action")).toContainText("새 문제");
});
test("SecurityError on storage reads warns and does not overwrite existing progress",async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.getItem=function(){throw new DOMException("blocked","SecurityError");};});
 await page.goto(base+"/linux-start.html");
 await expect(page.locator("#storage-status")).toContainText("원본은 보존");
 await page.locator("#lesson-action").click();
 await expect(page.locator("#storage-status")).toContainText("저장되지 않아요");
});
test("SecurityError on storage writes warns without overwriting existing progress",async({page})=>{
 await page.goto(base+"/linux-home.html");
 const original='{"version":1,"step":0,"input":"","solutions":{},"hints":{"training":0,"travel":0}}';
 await page.evaluate(raw=>localStorage.setItem("meowde-linux-guided-v1",raw),original);
 await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError");};});
 await page.goto(base+"/linux-start.html");
 await page.locator("#lesson-action").click();
 await expect(page.locator("#storage-status")).toContainText("저장하지 못했어요");
 expect(await page.evaluate(()=>localStorage.getItem("meowde-linux-guided-v1"))).toBe(original);
});
test("invented completion flags cannot bypass both learning tasks",async({page})=>{
 await page.goto(base+"/linux-home.html");await page.evaluate(()=>localStorage.setItem("meowde-linux-guided-v1",JSON.stringify({version:1,step:4,input:"",solutions:{training:"pwd",travel:"mkdir travel"},hints:{}})));
 await page.goto(base+"/linux-start.html");await expect(page.locator("#step-label")).toContainText("3 / 4");await expect(page.locator("#lesson-action")).toHaveText("폴더 만들기");
});
test("Python subject navigation preserves an unfinished lesson and Linux records",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/");await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
 await expect(page.locator("[data-subject-navigation]")).toHaveCount(1);await page.getByRole("button",{name:/^(학습 시작하기|학습 이어하기|Start learning|Resume learning)$/}).first().click();
 await expect(page.locator(".lesson-top")).toBeVisible();
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem("meowde-v410-state")));
 const linux=await page.evaluate(()=>{const raw='{"version":1,"step":2,"input":"mkdir draft","solutions":{"training":"mkdir training"},"hints":{"training":0,"travel":0}}';localStorage.setItem("meowde-linux-guided-v1",raw);return raw;});
 await page.getByRole("combobox",{name:"학습 과목"}).selectOption("linux");await expect(page).toHaveURL(/linux-home.html/);
 const linuxEntry=page.locator(".md-hero .md-action-primary");await expect(linuxEntry).toHaveAttribute("href","/linux-course.html?unit=1");await linuxEntry.click();await expect(page).toHaveURL(/linux-course.html\?unit=1/);await expect(page.locator("#lesson-card")).toBeVisible();
 await page.goto(base+"/");await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem("meowde-v410-state")));
 expect(after.done).toEqual(before.done);expect(after.xp).toEqual(before.xp);expect(after.inProgress).toEqual(before.inProgress);
 // Existing Python bootstrap resumes the in-progress lesson automatically.
 await expect(page.locator(".lesson-top")).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem("meowde-linux-guided-v1"))).toBe(linux);
 // WebKit can emit a service-worker script fetch access-control warning as pageerror
 // on local loopback despite the learning bootstrap and saved state succeeding.
 // Ignore only that exact browser/environment warning; all other page errors fail.
 expect(errors.filter(message=>!(/\/127\.0\.0\.1:4173\/sw\.js due to access control checks\./.test(message)))).toEqual([]);
});
// WebKit's Playwright setOffline(true) rejects even SW literal/cache-only responses
// (upstream microsoft/playwright#42775). Use a real origin outage for WebKit
// while retaining context.setOffline(true) and reload assertions in Chromium.
async function launchDisposableOrigin(){
 const net=require("node:net"),{spawn}=require("node:child_process");
 const port=await new Promise((resolve,reject)=>{
  const socket=net.createServer();socket.once("error",reject);
  socket.listen(0,"127.0.0.1",()=>{const value=socket.address().port;socket.close(()=>resolve(value));});
 });
 const child=spawn(process.execPath,["tools/serve-preview.cjs"],{cwd:process.cwd(),env:{...process.env,PORT:String(port)},stdio:"ignore"});
 const origin="http://127.0.0.1:"+port;
 let stopped=false;
 const stop=async()=>{
  if(stopped)return;
  stopped=true;
  if(child.exitCode!==null||child.signalCode!==null)return;
  await new Promise(resolve=>{child.once("exit",resolve);if(!child.kill())resolve();});
 };
 let ready=false;
 for(let attempt=0;attempt<60;attempt++){
  if(child.exitCode!==null)break;
  try{const response=await fetch(origin+"/linux-start.html");if(response.ok){ready=true;break;}}catch{}
  await new Promise(resolve=>setTimeout(resolve,150));
 }
 if(!ready){await stop();throw Error("Disposable offline test origin did not start");}
 return {origin,stop};
}
test("root stays clean, old bootstrap works and offline Linux resumes",async({page,context})=>{
 const engine=page.context().browser().browserType().name();
 const disposable=engine==="webkit"?await launchDisposableOrigin():null;
 const origin=disposable?.origin||base;
 try{
  await page.goto(origin+"/");
  await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
  await expect(page).toHaveURL(origin+"/");
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await expect.poll(()=>page.evaluate(()=>navigator.serviceWorker.controller!==null)).toBe(true);
  await page.goto(origin+"/v412.html");
  await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
  await start(page,origin);
  await page.locator("#lesson-input").fill("mkdir train");
  const swState=await page.evaluate(async()=>({
   controlled:!!navigator.serviceWorker.controller,
   cacheNames:await caches.keys(),
   cachedLinux:!!(await caches.match("/linux-start.html")),
   cachedScript:!!(await caches.match("/assets/linux-guided-lesson.js"))
  }));
  console.log("Offline preflight:",JSON.stringify({engine,...swState}));
  expect(swState.controlled).toBe(true);
  expect(swState.cachedLinux).toBe(true);
  expect(swState.cachedScript).toBe(true);
  if(disposable){
   // Stop the actual origin: WebKit must reload from its service worker cache.
   await disposable.stop();
   await page.reload();
   await expect(page.locator("#lesson-input")).toHaveValue("mkdir train");
   await submit(page,"mkdir training");
   await expect(page.locator("#lesson-action")).toContainText("새 문제");
  }else{
   await context.setOffline(true);
   try{
    await page.reload();
    await expect(page.locator("#lesson-input")).toHaveValue("mkdir train");
    await submit(page,"mkdir training");
    await expect(page.locator("#lesson-action")).toContainText("새 문제");
   }finally{await context.setOffline(false);}
  }
 }finally{if(disposable)await disposable.stop();}
});
test("legacy records remain byte-identical after complete guided learning",async({page})=>{
 await page.goto(base+"/linux-home.html");const keys={"meowde-linux-robotics-v1":'{"done":{"0-0":true},"quiz":{"0-0":1}}',"meowde-linux-cram-v1":'{"index":2,"done":{"0":true}}',"meowde-v410-state":'{"xp":17,"done":[0]}'};
 await page.evaluate(keys=>Object.entries(keys).forEach(([k,v])=>localStorage.setItem(k,v)),keys);await start(page);await submit(page,"mkdir training");await page.locator("#lesson-action").click();await submit(page,"mkdir travel");await page.locator("#lesson-action").click();await page.reload();
 expect(await page.evaluate(keys=>Object.fromEntries(Object.keys(keys).map(k=>[k,localStorage.getItem(k)])),keys)).toEqual(keys);
});
for(const width of [320,375,390,768])test("Python navigation and editor fit viewport "+width,async({page})=>{
 await page.setViewportSize({width,height:844});await page.goto(base+"/");await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole("button",{name:"학습 시작하기"}).click();await expect(page.getByRole("combobox",{name:"학습 과목"})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test("keyboard-only Linux entry and task focus; review screenshots",async({page},testInfo)=>{
 await page.goto(base+"/linux-home.html");const entry=page.locator(".md-hero .md-action-primary");await entry.focus();await page.keyboard.press("Enter");await expect(page).toHaveURL(/linux-course.html\?unit=1/);await expect(page.locator("#lesson-card h2")).toContainText("Linux와 Ubuntu");
 await page.screenshot({path:testInfo.outputPath("linux-concept.png"),fullPage:true});
 await page.locator("#start-q").focus();await page.keyboard.press("Enter");const answer=page.locator('#lesson-card [data-answer="'+(await courseCorrect(page))+'"]');await answer.focus();await page.keyboard.press("Enter");const feedback=page.locator("#feedback");await expect(feedback).toContainText("정답");await expect.poll(async()=>{const fb=await feedback.boundingBox(),nav=await page.locator(".meowde-unified-tabs").boundingBox();return !!fb&&!!nav&&fb.y+fb.height<=nav.y;}).toBe(true);
 await page.screenshot({path:testInfo.outputPath("linux-answer.png"),fullPage:true});
});
test("Python first lesson reaches actual browser Python execution",async({page})=>{
 test.setTimeout(120000);
 await page.goto(base+"/");await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");await page.getByRole("button",{name:"학습 시작하기"}).click();
 // Fixed first-lesson fixtures exercise the real controls, never a mock Python engine.
 for(let i=0;i<8;i++){
  if(await page.locator("#code-editor").count())break;
  const type=await page.evaluate(()=>cur().type);
  if(type==="concept")await page.getByRole("button",{name:"알겠어요"}).click();
  else{
   if(type==="predict")await page.locator(".choice").nth(await page.evaluate(()=>cur().answer)).click();
   if(type==="fill")await page.getByRole("button",{name:"print",exact:true}).click();
   if(type==="bughunt")await page.locator(".linebtn").nth(1).click();
   if(!(await page.locator(".feedback.ok").count()))await page.locator(".lesson-foot .btn").click();await expect(page.locator(".feedback.ok")).toBeVisible();await page.locator(".feedback .btn").click();
  }
 }
 await expect(page.locator("#code-editor")).toBeVisible();await page.locator("#code-editor").fill('print("야옹")');await page.getByRole("button",{name:"코드 실행",exact:true}).click();await expect(page.locator(".feedback.ok")).toBeVisible({timeout:60000});await expect(page.locator(".console")).toContainText("야옹");
});

test("Python retry completion renders 80% and keeps Linux storage across reload",async({page})=>{
 await page.goto(base+"/");
 await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==="ordered");
 await page.evaluate(()=>localStorage.setItem("meowde-linux-guided-v1",'{"version":1,"step":0,"input":"","solutions":{},"hints":{"training":0,"travel":0}}'));
 const linuxBefore=await page.evaluate(()=>localStorage.getItem("meowde-linux-guided-v1"));
 await page.getByRole("button",{name:/^(학습 시작하기|학습 이어하기|Start learning|Resume learning)$/}).first().click();
 await page.evaluate(()=>{
  // Controlled persisted fixture: four first-attempt successes out of five,
  // with only the retry left. The browser still uses the shipped grader/UI.
  S.queue=[{id:"qa-first-accuracy",type:"predict",prompt:"What prints?",code:"print(1)",choices:["1","2"],answer:0,explain:"1",retry:true}];
  S.idx=0;S.firstTotal=5;S.firstCorrect=4;S.checked=false;S.correct=false;S.sel=null;
  save();
 });
 await page.reload();
 await expect(page.locator(".lesson-top")).toBeVisible();
 await page.locator(".choice").first().click();
 await expect(page.locator(".feedback.ok")).toBeVisible();
 await page.locator(".feedback .btn").click();
 await expect(page.locator(".reward-screen")).toContainText("80%");
 expect(await page.evaluate(()=>localStorage.getItem("meowde-linux-guided-v1"))).toBe(linuxBefore);
});
