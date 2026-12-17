(function(){
"use strict";
document.documentElement.classList.add("learning-library");
const more=document.getElementById("more-learning");more.open=true;
const navSection=more.querySelector("#nav")?.parentElement;
const lesson=document.getElementById("lesson");
const terminal=more.querySelector('[aria-label="가상 리눅스 터미널"]');
const condition=more.querySelector('[aria-label="E8 E9 조건문 실습"]');
const bash=more.querySelector('[aria-label="Bash 조건문 직접 작성"]');

const practiceHub=document.createElement("section");
practiceHub.className="card linux-source-exercises";
practiceHub.setAttribute("aria-label","강의자료 원본 Linux 실습 세트");
const sets=[
 ["exercise1","기초 실습 세트 1","README + check.sh"],
 ["exercise2","기초 실습 세트 2","README + check.sh"],
 ["exercise3","기초 실습 세트 3","README 기반 문제"],
 ["exercise4","기초 실습 세트 4","README 기반 문제"],
 ["E5","권한 단원 실습","01~10 + check.sh"],
 ["E6","프로세스 단원 실습","01~10 + check.sh"],
 ["E7","패키지 단원 실습","01~05 + check.sh"],
 ["E8","Shell Script·Network 자료 실습","README + check.sh"],
 ["E9","Shell Script·Network 자료 실습","README + check.sh"],
 ["E10","Shell Script·Network 자료 실습","README + check.sh"]
];
practiceHub.innerHTML='<h2>원본 Exercise · E5~E10</h2><p class="sub">원본 자료는 그대로 보존하고, 필요한 세트만 펼쳐 확인해요.</p><div class="linux-source-list">'+sets.map(([id,title,meta],index)=>'<details class="linux-source-card"'+(index===0?' open':'')+'><summary><b>'+id+'</b> · '+title+'</summary><p><small>'+meta+'</small></p><em>원본 실습 세트</em></details>').join("")+'</div><p class="sub" style="margin-top:14px">가상 터미널·조건문·Bash 실습은 아래 심화 메뉴에서 선택할 수 있어요.</p>';

const modes={
 overview:["심화 학습","overview"],
 concept:["심화 학습","concept"],
 terminal:["가상 터미널 미션","terminal"],
 condition:["조건문 이해 실습","condition"],
 bash:["Bash 직접 작성","bash"],
 source:["원본 Exercise","source"]
};
const rawView=new URLSearchParams(location.search).get("view");
const requested=rawView==="practice"?"terminal":rawView;
const mode=Object.prototype.hasOwnProperty.call(modes,requested)?requested:"concept";

more.before(practiceHub);
const all=[navSection,lesson,terminal,condition,bash,practiceHub].filter(Boolean);
all.forEach(x=>x.hidden=true);
if(mode==="concept"){if(navSection)navSection.hidden=false;if(lesson)lesson.hidden=false;}
if(mode==="terminal"&&terminal)terminal.hidden=false;
if(mode==="condition"&&condition)condition.hidden=false;
if(mode==="bash"&&bash)bash.hidden=false;
if(mode==="source")practiceHub.hidden=false;
if(mode==="overview"){
 // The Deepen hub follows the saved Python language like the shared shell; the practice screens it opens are still Korean.
 const en=(()=>{try{return JSON.parse(localStorage.getItem("meowde-v410-state")||"{}").lang==="en"}catch{return false}})(),tr=(ko,english)=>en?english:ko;
 const entryEn={concept:"Concept lessons",terminal:"Virtual terminal missions",condition:"Conditional statements practice",bash:"Write Bash yourself",source:"Original exercises"};
 if(en)document.documentElement.lang="en";
 const panel=document.createElement("section");
 panel.className="md-subject-overview";
 panel.innerHTML=MeowdeSurface.deepen({title:tr("Linux 심화 학습","Linux Deepen"),copy:tr("개념부터 터미널·Bash 실습까지 내 속도로 학습해요.","Learn at your own pace, from concepts to terminal and Bash practice. Practice screens are in Korean for now."),resume:{title:tr("심화 학습 이어가기","Continue deepening"),copy:tr("기존 개념 학습 및 실습 기록을 그대로 사용해요.","Your existing concept and practice records carry over."),actions:[{label:tr("개념 학습 열기","Open concept lessons"),href:"/linux-crash-course.html?view=concept"}]},entries:Object.entries(modes).filter(([value])=>value!=="overview").map(([value,[title]])=>({title:en?entryEn[value]:title,href:"/linux-crash-course.html?view="+value}))});
 practiceHub.before(panel);
 more.hidden=true;
}

const picker=document.createElement("details");picker.className="practice-picker";
const summary=document.createElement("summary");summary.textContent="다른 Linux 심화 실습 보기";
const links=document.createElement("nav");links.setAttribute("aria-label","다른 Linux 심화 실습");
Object.entries(modes).forEach(([value,[title]])=>{if(value===mode)return;const link=document.createElement("a");link.href="/linux-crash-course.html?view="+value;link.textContent=title;links.append(link);});
picker.append(summary,links);more.after(picker);if(mode==="overview")picker.hidden=true;

const title=document.querySelector(".app>h1"),sub=document.querySelector(".app>p.sub");
if(title){title.textContent=modes[mode][0];if(mode==="overview")title.hidden=true;}
if(sub&&mode==="overview")sub.hidden=true;
if(sub)sub.textContent=mode==="concept"?"짧게 보고 바로 해본 뒤, 혼자 해결까지 이어가요.":mode==="source"?"원본 자료는 필요할 때만 펼쳐 확인해요.":"정식 학습에서 배운 개념을 실제 문제 형태로 적용해 봐요.";

window.MeowdeOpenPractice=function(value){if(!Object.prototype.hasOwnProperty.call(modes,value))return;location.href="/linux-crash-course.html?view="+value;};
})();
