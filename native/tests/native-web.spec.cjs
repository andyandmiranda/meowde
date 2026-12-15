const fs=require('node:fs');
const path=require('node:path');
const {test,expect}=require('playwright/test');

// Stand-in for the Capacitor bridge so native-shell.js runs in a desktop browser.
function nativeBridgeStub(){
 window.__native={haptics:[],scheduled:null,cancelled:0,shared:null,statusBar:null};
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{
  StatusBar:{setStyle:async o=>{window.__native.statusBar=o.style}},
  Haptics:{notification:async o=>{window.__native.haptics.push(o.type)}},
  LocalNotifications:{requestPermissions:async()=>({display:'granted'}),checkPermissions:async()=>({display:'granted'}),schedule:async o=>{window.__native.scheduled=o},cancel:async()=>{window.__native.cancelled++}},
  Share:{share:async o=>{window.__native.shared=o}}
 }};
}

// The app must work with no network at all: allow only the local server.
// Store screenshots may load the web font the installed app also loads when online.
async function offline(page,allow=[]){
 const blocked=[];
 await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname==='127.0.0.1'||allow.includes(url.hostname))return route.continue();blocked.push(url.href);return route.abort();});
 return blocked;
}

async function openApp(page,lang){
 if(lang)await page.addInitScript(lang=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('meowde-v410-state',JSON.stringify({lang,done:[],next:0,xp:0}));sessionStorage.setItem('seeded','1')}},lang);
 await page.goto('/');
 await page.waitForFunction(()=>document.documentElement.dataset.enhancementLoader==='ordered');
}

async function answerUntilWrite(page){
 await page.getByRole('button',{name:/학습 시작하기|Start learning/}).first().click();
 for(let step=0;step<12;step++){
  const ex=await page.evaluate(()=>({type:cur().type,answer:cur().answer,buggy:cur().buggy,tokens:cur().tokens}));
  if(ex.type==='write')return;
  if(ex.type==='concept'){await page.locator('.lesson-foot .btn').click();continue;}
  if(ex.type==='predict')await page.locator('.choice').nth(ex.answer).click();
  if(ex.type==='fill')await page.locator('.tokens .token').nth(ex.tokens.indexOf(ex.answer)).click();
  if(ex.type==='bughunt')await page.locator('.linebtn').nth(ex.buggy).click();
  if(!(await page.locator('.feedback.ok').count()))await page.locator('.lesson-foot .btn').click();
  await expect(page.locator('.feedback.ok')).toBeVisible();
  await page.locator('.feedback .btn').click();
 }
 throw new Error('No write exercise reached');
}

test.describe('bundled iOS content',()=>{
 test.skip(!!process.env.MEOWDE_STORE_SCREENSHOTS,'Screenshot run only.');

 test('first lesson runs real Python offline from the bundled runtime',async({page})=>{
  await page.addInitScript(nativeBridgeStub);
  const blocked=await offline(page);
  await openApp(page);
  expect(await page.evaluate(()=>location.pathname)).toBe('/');
  await expect(page.locator('.tabbar')).toBeVisible();
  await answerUntilWrite(page);
  expect((await page.evaluate(()=>window.__native.haptics)).length).toBeGreaterThan(0);
  await page.locator('#code-editor').fill('print("야옹")');
  await page.locator('.lesson-foot .btn').click();
  await expect(page.locator('.feedback.ok')).toBeVisible({timeout:90000});
  // Fonts may fall back offline; the Python runtime must never come from the network.
  expect(blocked.filter(url=>url.includes('pyodide'))).toEqual([]);
 });

 test('Python Lab packages load offline',async({page})=>{
  test.skip(!process.env.MEOWDE_NATIVE_WHEELS,'Needs the full build with wheels.');
  await offline(page);
  await openApp(page);
  const versions=await page.evaluate(async()=>{
   if(typeof ensurePyodideLoader==='function')await ensurePyodideLoader();
   const py=await loadPyodide({indexURL:'/pyodide/'});
   await py.loadPackage(['numpy','pandas','matplotlib']);
   return py.runPython('import numpy, pandas, matplotlib\nf"{numpy.__version__} {pandas.__version__} {matplotlib.__version__}"');
  });
  expect(versions).toMatch(/^\d+\.\d+.*\s\d+\.\d+.*\s\d+\.\d+/);
 });

 test('native shell: reminder, device wording, invite link and no web install prompt',async({page})=>{
  await page.addInitScript(nativeBridgeStub);
  await offline(page);
  await openApp(page);
  expect(await page.evaluate(()=>window.__native.statusBar)).toBe('LIGHT');
  await page.evaluate(()=>renderProfile());
  await page.locator('details.my-settings summary').click();
  const reminder=page.locator('[data-native-reminder] input[type=checkbox]');
  await expect(reminder).toBeVisible();
  await reminder.check();
  await expect(page.locator('.native-reminder-status')).toContainText('20:00');
  const scheduled=await page.evaluate(()=>window.__native.scheduled.notifications[0]);
  expect(scheduled.schedule.on).toEqual({hour:20,minute:0});
  await expect(page.locator('.my-local-note').first()).toHaveText('기록은 이 기기에 저장돼요.');
  await expect(page.locator('.meowde-pwa-banner')).toHaveCount(0);
  await page.goto('/together.html');
  await expect(page.locator('#link')).toHaveValue('https://meowde.vercel.app/together.html?invite=1');
  await page.locator('#share').click();
  expect(await page.evaluate(()=>window.__native.shared.url)).toBe('https://meowde.vercel.app/together.html?invite=1');
 });

 test('unfinished subjects are hidden in the app',async({page})=>{
  await page.addInitScript(nativeBridgeStub);
  await offline(page);
  await openApp(page);
  await expect(page.locator('.meowde-root-subject option')).not.toHaveCount(0);
  await expect(page.locator('select option',{hasText:'준비 중'})).toHaveCount(0);
  await page.goto('/subjects.html');
  await expect(page.locator('.course').first()).toBeVisible();
  await expect(page.locator('.course.pending')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('준비 중');
  await page.goto('/python-lab.html');
  await expect(page.locator('.meowde-shell-subject option')).not.toHaveCount(0);
  await expect(page.locator('select option',{hasText:'준비 중'})).toHaveCount(0);
 });
});

// App Store screenshots: 6.9-inch iPhone portrait, 1320 x 2868 pixels.
test.describe('App Store screenshots',()=>{
 test.skip(!process.env.MEOWDE_STORE_SCREENSHOTS,'Set MEOWDE_STORE_SCREENSHOTS=1 to capture.');
 test.use({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const out=path.resolve(__dirname,'..','..','artifacts','app-store-screenshots');
 for(const lang of ['ko','en'])test('screens '+lang,async({page})=>{
  test.setTimeout(240000);
  fs.mkdirSync(out,{recursive:true});
  const shot=name=>page.screenshot({path:path.join(out,`${lang}-${name}.png`)});
  await page.addInitScript(nativeBridgeStub);
  await offline(page,['fonts.googleapis.com','fonts.gstatic.com']);
  await openApp(page,lang);
  await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(800);await shot('01-home');
  await page.evaluate(()=>renderMap());await page.waitForTimeout(500);await shot('02-learning-path');
  await page.evaluate(()=>renderHome());
  await page.getByRole('button',{name:/학습 시작하기|Start learning/}).first().click();
  for(let step=0;step<12;step++){
   const ex=await page.evaluate(()=>({type:cur().type,answer:cur().answer,buggy:cur().buggy,tokens:cur().tokens}));
   if(ex.type==='write')break;
   if(ex.type==='concept'){if(step===0){await page.waitForTimeout(300);await shot('03-concept')}await page.locator('.lesson-foot .btn').click();continue;}
   if(ex.type==='predict')await page.locator('.choice').nth(ex.answer).click();
   if(ex.type==='fill')await page.locator('.tokens .token').nth(ex.tokens.indexOf(ex.answer)).click();
   if(ex.type==='bughunt')await page.locator('.linebtn').nth(ex.buggy).click();
   if(!(await page.locator('.feedback.ok').count()))await page.locator('.lesson-foot .btn').click();
   await expect(page.locator('.feedback.ok')).toBeVisible();
   if(!fs.existsSync(path.join(out,`${lang}-04-correct.png`))){await page.waitForTimeout(300);await shot('04-correct')}
   await page.locator('.feedback .btn').click();
  }
  await page.locator('#code-editor').fill(lang==='ko'?'print("야옹")':'print("Meow")');
  await page.locator('.lesson-foot .btn').click();
  await page.locator('.feedback').waitFor({timeout:90000});
  await page.waitForTimeout(400);await shot('05-run-python');
  await page.goto('/linux-start.html');
  await page.locator('#lesson-action').click();await page.locator('#lesson-action').click();
  await page.locator('#lesson-input').fill('mkdir treats');
  await page.waitForTimeout(400);await shot('06-linux');
 });
});
