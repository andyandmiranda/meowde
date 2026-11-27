const {test,expect}=require("playwright/test");
const base=process.env.MEOWDE_BASE_URL||"http://127.0.0.1:4173";
const routes={
 python:{home:"/?tab=home",learn:"/?tab=map",deepen:"/python-lab.html?view=overview",together:"/together.html?subject=python",my:"/?tab=my"},
 linux:{home:"/linux-home.html?tab=home",learn:"/linux-home.html?tab=learn",deepen:"/linux-crash-course.html?view=overview",together:"/together.html?subject=linux",my:"/linux-home.html?tab=my"},
 ml:{home:"/ml-foundations.html?tab=home&lang=ko",learn:"/ml-foundations.html?tab=learn&lang=ko",deepen:"/ml-foundations.html?tab=deepen&lang=ko",together:"/together.html?subject=ml&lang=ko",my:"/ml-foundations.html?tab=my&lang=ko"},
 deep:{home:"/deep-learning.html?tab=home",learn:"/deep-learning.html?tab=learn",deepen:"/deep-learning.html?tab=deepen",my:"/deep-learning.html?tab=my"}
};
const bodySelectors={home:".md-home .md-hero",learn:".md-path",deepen:".md-deepen .md-heading",together:"main[data-md-layout=together]",my:".md-my .md-card"};
const pythonSelectors={home:".phase1-hero",learn:".trail[data-learn-path=canonical]",deepen:".deepen-hub",together:"main[data-md-layout=together]",my:".my-progress-card"};
for(const width of [320,375])test("shared mobile surface geometry "+width,async({page},testInfo)=>{
 test.setTimeout(180000);
 await page.setViewportSize({width,height:740});const reference={};let shellReference;
 for(const [subject,tabs] of Object.entries(routes))for(const [tab,path] of Object.entries(tabs)){
  const errors=[];const handler=e=>errors.push(String(e));page.on("pageerror",handler);
  await page.goto(base+path);
  await expect(page.locator(".meowde-unified-top")).toHaveCount(1);
  await expect(page.locator(".meowde-unified-tabs")).toHaveCount(1);
  await expect(page.locator(".meowde-unified-tabs [aria-current=page]")).toHaveAttribute("data-tab",tab);
  const selector=subject==="python"?pythonSelectors[tab]:bodySelectors[tab];
  await expect(page.locator(selector).first()).toBeVisible();
  const value=await page.evaluate(selector=>{const q=s=>document.querySelector(s),rect=s=>{const r=q(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)},style=s=>{const c=getComputedStyle(q(s));return [c.fontSize,c.fontWeight,c.borderRadius,c.backgroundColor]},body=q(selector).getBoundingClientRect();return {header:rect(".meowde-unified-top"),brand:style(".meowde-unified-brand strong"),logo:rect(".meowde-unified-brand img"),select:rect(".meowde-unified-subject"),language:rect(".meowde-unified-ko"),nav:rect(".meowde-unified-tabs"),tab:style(".meowde-unified-tab>span"),icon:rect(".meowde-unified-tab>svg").slice(2),body:[Math.round(body.x),Math.round(body.width)],nodes:q(".md-path-ball")?Array.from(document.querySelectorAll(".md-path-ball")).slice(0,2).map(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return [Math.round(r.x-body.x),Math.round(r.width),Math.round(r.height),c.borderRadius,c.fontSize]}):null,overflow:document.documentElement.scrollWidth>innerWidth}},selector);
  expect(value.overflow,subject+" "+tab+" overflow").toBe(false);
  await page.screenshot({path:testInfo.outputPath(subject+"-"+tab+".png")});
  if(!shellReference)shellReference=value;
  else for(const k of ["header","brand","logo","select","language","nav","tab","icon"])expect.soft(value[k],subject+" "+tab+" shared "+k).toEqual(shellReference[k]);
  if(subject!=="python"){if(!reference[tab])reference[tab]=value;
  else for(const k of ["body","nodes"])expect.soft(value[k],subject+" "+tab+" "+k).toEqual(reference[tab][k]);}
  await expect(page.locator('.meowde-unified-subject')).toBeVisible();
  await expect(page.locator('.meowde-unified-tab')).toHaveCount(5);
  if(tab==="learn"&&subject!=="python"){await expect(page.locator(".md-path-stop").first()).toBeVisible();await expect(page.locator(".md-path-connector").first()).toBeVisible();await expect(page.locator(".meowde-node-grid,.linux-python-trail")).toHaveCount(0);}
  expect(errors,subject+" "+tab+" JS errors").toEqual([]);page.off("pageerror",handler);
 }
});
