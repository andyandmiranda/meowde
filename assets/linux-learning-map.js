(()=>{'use strict';
const map=document.getElementById('linux-learning-map');if(!map)return;
document.body.classList.add('linux-map-page');
const learn=new URLSearchParams(location.search).get('tab')==='learn';map.style.display=learn?'block':'none';if(!learn)return;
const hero=document.querySelector('.hero'),first=document.querySelector('.first-action');if(hero)hero.style.display='none';if(first)first.style.display='none';
// English follows the saved Python language, like the shared shell.
const en=(()=>{try{return JSON.parse(localStorage.getItem('meowde-v410-state')||'{}').lang==='en'}catch{return false}})(),tr=(ko,english)=>en?english:ko;
if(en)document.documentElement.lang='en';
const list=document.getElementById('linux-map-list');list.classList.add('md-path-host');
const units=en?["Linux and Ubuntu","Paths and directories","Managing files and folders","Reading and editing files","Search","Pipes and redirection","Users, groups and permissions","Processes","Packages","Shell scripts and variables","Conditions and loops","Networking and automation"]:['Linux와 Ubuntu','경로와 디렉터리','파일과 폴더 관리','파일 읽기와 편집','검색','파이프와 리디렉션','사용자·그룹·권한','프로세스','패키지','Shell Script와 변수','조건문과 반복문','Network와 자동화'];
let state={version:1,unit:0,step:0,done:{}};try{const raw=localStorage.getItem('meowde-linux-course-v1');if(raw){const p=JSON.parse(raw);if(p&&p.version===1)state={...state,...p,done:p.done&&typeof p.done==='object'?p.done:{}}}}catch{}
const next=units.findIndex((_,i)=>!state.done[i]);const resumeIndex=next>=0?next:Math.min(units.length-1,Number(state.unit)||0);
map.classList.remove('lesson-card');
map.querySelector('h2').textContent=tr('학습 지도','Learning map');
map.querySelector('.linux-map-hint')?.remove();
const description=map.querySelector('h2 + .muted');if(description)description.textContent=tr('전체 Linux 레슨을 한 지도에서 이어서 학습해요.','Continue every Linux lesson from one map. Lessons are in Korean for now.');
if(en){const bc=map.querySelector('.linux-map-breadcrumb');if(bc)bc.innerHTML='Subject · Linux <span aria-hidden="true">›</span> Unit <span aria-hidden="true">›</span> Lesson';map.setAttribute('aria-label','Full Linux learning map');const more=document.querySelector('details.more-links');if(more){const names={'/linux-crash-course.html':'E1–E9 step-by-step lessons','/linux-loops-intro.html':'Extra practice: for loops','/learning-path.html?subject=linux':'Full learning map','/linux-review.html':'Focused review','/robotics.html':'Earlier learning records'};const sm=more.querySelector('summary');if(sm)sm.textContent='More Linux learning';more.querySelectorAll('a').forEach(a=>{const t=names[a.getAttribute('href')];if(t)a.textContent=t})}const legal=document.querySelector('a.legal');if(legal)legal.textContent='About the learning content';const note=document.querySelector('.data-note');if(note)note.textContent='Your progress is saved in this browser.'}
list.innerHTML=MeowdeSurface.path(units.map((title,idx)=>({title,number:idx+1,done:!!state.done[idx],current:!state.done[idx]&&idx===resumeIndex,href:'/linux-course.html?unit='+(idx+1)})));
})();
