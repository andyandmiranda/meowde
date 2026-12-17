(function(){
"use strict";
const params=new URLSearchParams(location.search);
if(params.get("tab")&&params.get("tab")!=="home")return;
const main=document.querySelector("main.shell");if(!main)return;
const header=main.querySelector("header.top");
// English follows the language saved in Python settings, the same rule the shared shell uses for its labels.
const en=(()=>{try{return JSON.parse(localStorage.getItem('meowde-v410-state')||'{}').lang==='en'}catch{return false}})(),tr=(ko,english)=>en?english:ko;
const units=en?["Linux and Ubuntu","Paths and directories","Managing files and folders","Reading and editing files","Search","Pipes and redirection","Users, groups and permissions","Processes","Packages","Shell scripts and variables","Conditions and loops","Networking and automation"]:["Linux와 Ubuntu","경로와 디렉터리","파일과 폴더 관리","파일 읽기와 편집","검색","파이프와 리디렉션","사용자·그룹·권한","프로세스","패키지","Shell Script와 변수","조건문과 반복문","Network와 자동화"];
let course={done:{},unit:0,step:0},practice={done:{}};
try{const raw=localStorage.getItem("meowde-linux-course-v1");if(raw){const p=JSON.parse(raw);if(p&&p.version===1)course={...course,...p,done:p.done&&typeof p.done==="object"?p.done:{}}}}catch{}
try{const raw=localStorage.getItem("meowde-linux-cram-v1");if(raw){const p=JSON.parse(raw);if(p&&typeof p==="object")practice={...practice,...p,done:p.done&&typeof p.done==="object"?p.done:{}}}}catch{}
const courseDone=Object.keys(course.done||{}).filter(k=>course.done[k]===true).length;
const oldDone=Object.keys(practice.done||{}).filter(k=>practice.done[k]===true).length;
const next=units.findIndex((_,i)=>!course.done[i]);
const nextIndex=next>=0?next:Math.min(units.length-1,Number(course.unit)||0);
const section=document.createElement("section");section.className="linux-home-dashboard";
if(en)document.documentElement.lang='en';
section.innerHTML=MeowdeSurface.home({today:tr('오늘 학습','Today'),title:units[nextIndex],copy:tr(units[nextIndex]+'부터 이어서 학습해요.','Pick up from '+units[nextIndex]+'.'),
 primary:{label:courseDone||course.step?tr('이어하기 →','Resume →'):tr('시작하기 →','Start →'),href:'/linux-course.html?unit='+(nextIndex+1)},map:{label:tr('지도 보기','View map'),href:'/linux-home.html?tab=learn'},
 course:{kicker:tr('현재 과정','Current course'),title:tr('Linux 기초','Linux Basics'),copy:tr(courseDone+' / 12단원 완료',courseDone+' / 12 units done'),progress:{done:courseDone,total:12},actions:[{label:tr('학습 지도','Learning map'),href:'/linux-home.html?tab=learn'}]},
 practice:{kicker:tr('기록 '+oldDone+'개 보존',oldDone+' records kept'),title:tr('심화 학습','Deepen learning'),copy:tr('Exercise와 터미널·Bash 실습을 이어가요.','Continue the exercises and terminal and Bash practice.'),actions:[{label:tr('심화 열기 →','Open Deepen →'),href:'/linux-crash-course.html?view=overview'}]},extra:'<p class="md-home-links"><a class="md-action md-action-secondary" href="/learning-path.html?subject=linux">'+tr('전체 Linux 학습 지도','Full Linux learning map')+'</a></p><a class="legal" href="/content-notice.html">'+tr('학습 콘텐츠 안내','About the learning content')+'</a>'+(en?'<p class="md-home-links" role="note">Lessons and practice are in Korean for now.</p>':'')});
main.replaceChildren(header,section);
})();
