/* One six-subject selector across Meowde screens. No course/progress storage mutation. */
(function(root){
"use strict";
const choices=[
 ["python","Python",true],
 ["linux","Linux",true],
 ["ml","머신러닝",true],
 ["data","데이터 분석 · 준비 중",false],
 ["deep","딥러닝",true],
 ["robotics","AI 로보틱스 · 준비 중",false]
];
function params(){return new URLSearchParams(root.location.search);}
function currentSubject(){
 const p=root.location.pathname,q=params(),s=q.get("subject");
 if(p.endsWith("/together.html")&&["python","linux","ml"].includes(s))return s;
 if(/\/linux-/.test(p)||p.endsWith("/robotics.html"))return "linux";
 if(p.endsWith("/ml-foundations.html"))return "ml";
 if(p.endsWith("/deep-learning.html"))return "deep";
 return "python";
}
function currentTab(){
 const p=root.location.pathname,q=params(),tab=q.get("tab");
 // Root tabs render in place, so a stale entry query cannot identify the live tab.
 if((p==="/"||p.endsWith("/index.html")||p.endsWith("/v412.html"))&&typeof S!=="undefined"){
  if(["map","review","lesson"].includes(S.screen))return "learn";
  if(["room","my","profile","achievements"].includes(S.screen))return "my";
  if(S.screen==="home")return "home";
 }
 if(p.endsWith("/together.html"))return "together";
 if(p.endsWith("/python-lab.html")||p.endsWith("/linux-crash-course.html")||p.endsWith("/linux-review.html"))return "deepen";
 if(p.endsWith("/ml-foundations.html")&&!["home","learn","my"].includes(tab))return "deepen";
 if(p.endsWith("/deep-learning.html"))return ["home","learn","deepen","my"].includes(tab)?tab:q.has("unit")?"learn":"home";
 if(p.endsWith("/linux-home.html"))return ["home","learn","my"].includes(tab)?tab:"home";
 if(["home","learn","my"].includes(tab))return tab;
 if(p==="/"||p.endsWith("/index.html")||p.endsWith("/v412.html")){
  if(tab==="map")return "learn";
  if(tab==="my")return "my";
  return "home";
 }
 if(p.endsWith("/linux-start.html")||p.endsWith("/linux-course.html"))return "learn";
 return "home";
}
function routes(subject){
 if(subject==="deep")return {home:"/deep-learning.html?tab=home",learn:"/deep-learning.html?tab=learn",deepen:"/deep-learning.html?tab=deepen",together:"/together.html",my:"/deep-learning.html?tab=my"};
 if(subject==="linux")return {
  home:"/linux-home.html?tab=home",
  learn:"/linux-home.html?tab=learn",
  deepen:"/linux-crash-course.html?view=overview",
  together:"/together.html?subject=linux",
  my:"/linux-home.html?tab=my"
 };
 if(subject==="ml")return {
  home:"/ml-foundations.html?tab=home",
  learn:"/ml-foundations.html?tab=learn",
  deepen:"/ml-foundations.html?tab=deepen",
  together:"/together.html?subject=ml",
  my:"/ml-foundations.html?tab=my"
 };
 return {
  home:"/?tab=home",
  learn:"/?tab=map",
  deepen:"/python-lab.html?view=overview",
  together:"/together.html?subject=python",
  my:"/?tab=my"
 };
}
function routeFor(subject,tab=currentTab()){
 const target=routes(subject)[tab]||routes(subject).home;
 if(subject!=="ml")return target;
 const url=new URL(target,root.location.origin);url.searchParams.set("lang",currentSubject()==="ml"?mlLanguage():readLanguage());return url.pathname+url.search;
}
function canDepart(){
 if(currentSubject()!=="python"||typeof hasLessonProgress!=="function"||!hasLessonProgress())return true;
 try{if(typeof save==="function"&&save()===true)return true;}catch{}
 if(typeof toast==="function")toast(readLanguage()==="en"?"Could not save your lesson. Please retry.":"학습을 저장하지 못했어요. 다시 시도해 주세요.");return false;
}
function syncSubjects(){
 root.document.querySelectorAll("select[data-subject-navigation],select.meowde-root-subject,select.meowde-shell-subject,select.meowde-compact-subject").forEach(select=>{
  if(select.dataset.sharedSubjects!=="1"){
   select.dataset.sharedSubjects="1";select.removeAttribute("onchange");select.onchange=null;select.replaceChildren();
   choices.forEach(([id,label,enabled])=>{const option=root.document.createElement("option");option.value=id;option.textContent=isMLPage()&&mlLanguage()==="en"?({ml:"Machine learning",deep:"Deep learning",data:"Data analysis · Coming soon",robotics:"AI robotics · Coming soon"}[id]||label):label;option.disabled=!enabled;select.append(option);});
   select.addEventListener("change",()=>{const choice=choices.find(c=>c[0]===select.value);if(!choice||!choice[2])return;
    if(!canDepart()){select.value=currentSubject();return;}
    root.location.assign(choice[0]==="deep"&&currentTab()==="together"?routeFor("deep","learn"):routeFor(choice[0]));});
  }
  select.value=currentSubject();
 });
}
function readLanguage(){
 try{
  const raw=root.localStorage.getItem("meowde-v410-state");
  const parsed=raw&&JSON.parse(raw);
  return parsed&&parsed.lang==="en"?"en":"ko";
 }catch{return "ko";}
}
function isMLPage(){return root.location.pathname.endsWith("/ml-foundations.html");}
function mlLanguage(){const value=params().get("lang");return value==="en"||value==="ko"?value:readLanguage();}
function ensureTopActions(header){
 let actions=header.querySelector(":scope > .meowde-top-actions");
 if(!actions){actions=root.document.createElement("div");actions.className="meowde-top-actions";header.append(actions);}
 const subject=header.querySelector("select.meowde-shell-subject,select.meowde-compact-subject");
 if(subject&&subject.parentElement!==actions)actions.prepend(subject);
 if(!actions.querySelector(".lang,.meowde-shell-language")){
  const language=root.document.createElement("button");
  language.type="button";language.className="lang meowde-shell-language";language.textContent=readLanguage().toUpperCase();
  language.setAttribute("aria-label","표시 언어");
  if(isMLPage()){
   language.textContent=mlLanguage().toUpperCase();
   language.setAttribute("aria-label",mlLanguage()==="en"?"Change display language":"표시 언어 변경");
   language.addEventListener("click",()=>{const url=new URL(root.location.href);url.searchParams.set("lang",mlLanguage()==="en"?"ko":"en");root.location.assign(url.pathname+url.search+url.hash);});
  }else language.setAttribute("aria-disabled","true");
  language.title="이 화면의 영문 콘텐츠는 아직 준비 중이에요.";
  if(isMLPage())language.title=mlLanguage()==="en"?"Switch to Korean":"영어로 전환";
  actions.append(language);
 }
}
function syncTop(){
 root.document.querySelectorAll(".meowde-shell-header,body.linux-five-tabs .top").forEach(ensureTopActions);
}
function syncTabs(){
 const subject=currentSubject(),table=routes(subject);
 root.document.querySelectorAll(".meowde-lab-tabbar").forEach(nav=>{
  nav.querySelectorAll("a").forEach(a=>{
   const label=a.getAttribute("aria-label");
   const id=["홈","Home"].includes(label)?"home":["학습","Learn"].includes(label)?"learn":["심화","Practice"].includes(label)?"deepen":["함께","Together"].includes(label)?"together":["마이","My"].includes(label)?"my":null;
   if(!id)return;
   a.href=routeFor(subject,id);
   if(isMLPage()&&mlLanguage()==="en"){
    const names={home:"Home",learn:"Learn",deepen:"Practice",together:"Together",my:"My"};
    const labelNode=a.querySelector("span:last-child");
    if(labelNode&&labelNode.textContent!==names[id])labelNode.textContent=names[id];if(a.getAttribute("aria-label")!==names[id])a.setAttribute("aria-label",names[id]);
   }
   if(id===currentTab())a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  nav.dataset.subject=subject;
 });
}
function sync(){if(root.MeowdeUnifiedShell)return;syncSubjects();syncTop();syncTabs();}
sync();
if(root.MutationObserver){
 const observer=new root.MutationObserver(sync);
 observer.observe(root.document.body,{childList:true,subtree:true});
}
root.MeowdeSubjects=Object.freeze({sync,current:currentSubject,currentTab,routeFor,routes,canDepart,readLanguage,mlLanguage});
})(window);
