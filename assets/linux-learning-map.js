(()=>{'use strict';
const map=document.getElementById('linux-learning-map');if(!map)return;
document.body.classList.add('linux-map-page');
const learn=new URLSearchParams(location.search).get('tab')==='learn';map.style.display=learn?'block':'none';if(!learn)return;
const hero=document.querySelector('.hero'),first=document.querySelector('.first-action');if(hero)hero.style.display='none';if(first)first.style.display='none';
const list=document.getElementById('linux-map-list');list.classList.add('md-path-host');
const units=['Linux와 Ubuntu','경로와 디렉터리','파일과 폴더 관리','파일 읽기와 편집','검색','파이프와 리디렉션','사용자·그룹·권한','프로세스','패키지','Shell Script와 변수','조건문과 반복문','Network와 자동화'];
let state={version:1,unit:0,step:0,done:{}};try{const raw=localStorage.getItem('meowde-linux-course-v1');if(raw){const p=JSON.parse(raw);if(p&&p.version===1)state={...state,...p,done:p.done&&typeof p.done==='object'?p.done:{}}}}catch{}
const next=units.findIndex((_,i)=>!state.done[i]);const resumeIndex=next>=0?next:Math.min(units.length-1,Number(state.unit)||0);
map.classList.remove('lesson-card');
map.querySelector('h2').textContent='학습 지도';
map.querySelector('.linux-map-hint')?.remove();
const description=map.querySelector('h2 + .muted');if(description)description.textContent='전체 Linux 레슨을 한 지도에서 이어서 학습해요.';
list.innerHTML=MeowdeSurface.path(units.map((title,idx)=>({title,number:idx+1,done:!!state.done[idx],current:!state.done[idx]&&idx===resumeIndex,href:'/linux-course.html?unit='+(idx+1)})));
})();
