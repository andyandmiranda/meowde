const {test,expect}=require("playwright/test");
const original=process.env.MEOWDE_PYTHON_BASELINE_URL||"https://meowde-j8fny7v2r-andyandmiranda.vercel.app";
const candidate=process.env.MEOWDE_BASE_URL||"http://127.0.0.1:4173";
const routes=[["home","/?tab=home",".phase1-hero"],["learn","/?tab=map",".trail[data-learn-path=canonical]"],["deepen","/python-lab.html?view=overview",".deepen-hub"],["my","/?tab=my",".my-progress-card"]];
for(const width of [320,375])for(const [name,path,selector] of routes)test("Python frozen visual "+width+" "+name,async({browser},testInfo)=>{
 const shots=[],metrics=[];for(const [label,base] of [["original",original],["candidate",candidate]]){
 const context=await browser.newContext({viewport:{width,height:740},deviceScaleFactor:1,locale:"ko-KR",reducedMotion:"reduce",serviceWorkers:"block"});
 try{const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));await page.goto(base+path);await expect(page.locator(selector).first()).toBeVisible();await page.evaluate(()=>document.fonts.ready);await expect(page.locator(".meowde-unified-top")).toHaveCount(1);await expect(page.locator(".meowde-unified-tabs")).toHaveCount(1);expect(errors).toEqual([]);metrics.push(label+" "+JSON.stringify(await page.evaluate(()=>{const s=document.querySelector("#app .screen>.scroll");return s?{scrollHeight:s.scrollHeight,clientHeight:s.clientHeight,scrollbar:s.offsetWidth-s.clientWidth,scrollTop:s.scrollTop}:null;})));shots.push(await page.screenshot({path:testInfo.outputPath(label+".png"),animations:"disabled",caret:"hide"}));}finally{await context.close();}
 }expect(shots[1].equals(shots[0]),"Frozen Python screenshot differs from eab31c4; inspect both images. Scroll metrics: "+metrics.join(" | ")).toBe(true);
});
