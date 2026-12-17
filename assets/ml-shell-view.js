(function(){
'use strict';
const style=document.createElement('link');style.rel='stylesheet';style.href='/assets/ml-shell-view.css?v=1';document.head.append(style);
const {locale,tr,mlUrl}=window.MeowdeMLLocale;
const tab=new URLSearchParams(location.search).get('tab');
if(locale==='en'){
 document.documentElement.lang='en';document.title='ML Foundations · MEOWDE';
 const set=(selector,copy)=>{const node=document.querySelector(selector);if(node)node.textContent=copy;};
 set('main>h1','ML Foundations · Four core concepts');
 set('main>h1+p','Practice with independent introductory examples. These are not copies of course materials or answers; model training with scikit-learn and advanced mathematics are not yet available.');
 set('main>a[href="/python-lab.html"]','Return to NumPy, Pandas and EDA prerequisites →');
 set('main a[href="/subjects.html"]','Explore all subjects →');
 set('.meowde-shell-brand small','Practice · ML Foundations');
 document.getElementById('units')?.setAttribute('aria-label','ML learning units');
 document.querySelector('.meowde-shell-subject')?.setAttribute('aria-label','Learning subject');
}
if(!['home','learn','deepen','my'].includes(tab))return;
const main=document.querySelector('main'),lesson=document.getElementById('lesson'),status=document.getElementById('storage-status');
let done=0;try{const raw=localStorage.getItem('meowde-ml-foundations-v1'),saved=raw&&JSON.parse(raw);done=Array.isArray(saved?.done)?new Set(saved.done.filter(id=>['linear','logistic','knn','bayes'].includes(id))).size:0;}catch{}
const links=document.querySelectorAll('.meowde-lab-tabbar a');links.forEach(link=>link.removeAttribute('aria-current'));
const active=tab==='home'?0:tab==='learn'?1:tab==='deepen'?2:4;links[active]?.setAttribute('aria-current','page');
const subtitle=document.querySelector('.meowde-shell-brand small');if(subtitle)subtitle.textContent=tr('머신러닝 · ','Machine learning · ')+(tab==='home'?tr('홈','Home'):tab==='learn'?tr('학습','Learn'):tab==='deepen'?tr('심화','Practice'):tr('마이','My'));
if(tab==='home')main.innerHTML=MeowdeSurface.home({today:tr('오늘 학습','Today'),title:tr('머신러닝 첫걸음','ML Foundations'),copy:tr('Linear Regression부터 Naive Bayes까지 연습해요.','Practice from Linear Regression to Naive Bayes.'),primary:{label:tr('학습 시작하기 →','Start learning →'),href:mlUrl('learn')},map:{label:tr('지도 보기','Learning map'),href:mlUrl('learn')},course:{kicker:tr('현재 과정','Current course'),title:tr('ML 핵심 개념','ML core concepts'),copy:done+' / 4',progress:{done,total:4},actions:[{label:tr('학습 지도','Learning map'),href:mlUrl('learn')}]},practice:{kicker:tr('준비 중','Coming soon'),title:tr('심화 학습','Advanced practice'),copy:tr('실제 모델 학습과 수학 심화는 준비 중이에요.','Model training and advanced mathematics are coming soon.')}});
if(tab==='learn'){
 main.classList.add('ml-learn-page');
 const units=window.MeowdeMLFoundations?.units||[];
 const requested=new URLSearchParams(location.search).get('unit');
 const selected=units.find(unit=>unit.id===requested);
 const title=main.querySelector('h1'),description=main.querySelector('h1+p');
 const nav=document.getElementById('units');
 if(selected){
  document.body.classList.add('ml-lesson-only');
  // The existing ML engine already renders the selected unit and owns grading/storage.
  title.textContent=selected.title;
  description.replaceChildren();
  const back=document.createElement('a');back.href=mlUrl('learn');back.textContent=tr('← 머신러닝 학습 지도','← ML learning path');
  description.append(back);
  if(nav)nav.hidden=true;
  if(lesson)lesson.hidden=false;
 }else{
  document.body.classList.add('ml-map-only');
  title.textContent=tr('머신러닝 학습 지도','ML learning path');
  description.textContent=tr('전체 4개 단원을 선택해요.','Choose one of four introductory units.');
  if(lesson)lesson.hidden=true;
  if(nav){
   const progress=document.createElement('p');progress.className='ml-map-progress';progress.textContent=tr('완료 ','Completed ')+done+' / '+units.length;
   nav.before(progress);nav.className='md-path-host';
   const completed=new Set();
   try{const raw=localStorage.getItem('meowde-ml-foundations-v1');const saved=raw&&JSON.parse(raw);if(Array.isArray(saved?.done))saved.done.forEach(id=>completed.add(id));}catch{}
   let nextIndex=units.findIndex(unit=>!completed.has(unit.id));if(nextIndex<0)nextIndex=units.length-1;
   nav.innerHTML=MeowdeSurface.path(units.map((unit,index)=>({title:unit.title.replace(/^\d+\.\s*/,''),number:index+1,done:completed.has(unit.id),current:!completed.has(unit.id)&&index===nextIndex,href:mlUrl('learn')+'&unit='+encodeURIComponent(unit.id)})));
  }
 }
 // The engine owns status, including storage errors; do not replace it here.
}
if(tab==='deepen')main.innerHTML=MeowdeSurface.deepen({title:tr('머신러닝 심화','Advanced ML'),copy:tr('심화 콘텐츠는 준비 중이에요.','Advanced content is coming soon.'),resume:{title:tr('ML 핵심 개념','ML core concepts'),copy:tr('4개 입문 단원을 먼저 연습할 수 있어요.','Practice the four available introductory units first.'),actions:[{label:tr('학습 지도 보기','Open learning path'),href:mlUrl('learn')}]}});
if(tab==='my')main.innerHTML=MeowdeSurface.my({title:tr('마이','My'),copy:tr('머신러닝 학습 기록과 설정을 확인해요.','View ML progress and settings.'),progress:{title:tr('학습 진도','Learning progress'),copy:done+' / 4',progress:{done,total:4},actions:[{label:tr('학습 이어하기 →','Resume learning →'),href:mlUrl('learn')}]},extra:MeowdeSurface.card({title:tr('ML 첫걸음','ML Foundations'),copy:tr('4개 입문 개념을 제공해요. 심화 과정은 준비 중이에요.','Four introductory concepts are available; advanced lessons are coming soon.')})+'<a class="ml-settings" href="/?tab=my">'+tr('공통 프로필·설정','Shared profile and settings')+'</a>'});
if(locale==='en'&&(tab==='home'||tab==='my'||tab==='deepen')){
 const pairs=[
 ["머신러닝 심화","Advanced ML"],["심화 콘텐츠는 준비 중이에요.","Advanced content is coming soon."],["4단원 학습 지도로 돌아가기","Return to the four-unit learning path"],["오늘 학습","Today's lesson"],["머신러닝 첫걸음","ML Foundations"],["현재 과정 · "+done+" / 4 완료","Current course · "+done+" / 4 completed"],["ML 핵심 개념","ML core concepts"],["Linear Regression부터 Naive Bayes까지 연습해요.","Practice from Linear Regression to Naive Bayes."],["학습 시작하기 →","Start learning →"],["준비 중","Coming soon"],["심화 학습","Advanced practice"],["실제 모델 학습과 수학 심화는 준비 중이에요.","Model training and advanced mathematics are coming soon."],["마이","My"],["머신러닝 학습 기록과 설정을 확인해요.","View ML progress and settings."],["학습 진도","Learning progress"],[done+" / 4 단원 완료",done+" / 4 units completed"],["학습 이어하기 →","Resume learning →"],["제공 범위","Available content"],["ML 첫걸음","ML Foundations"],["4개 입문 개념을 제공해요. 심화 과정은 준비 중이에요.","Four introductory concepts are available; advanced lessons are coming soon."],["공통 프로필·설정","Shared profile and settings"]];
 const copy=new Map(pairs);for(const node of main.querySelectorAll('h1,h2,p,small,a')){if(copy.has(node.textContent))node.textContent=copy.get(node.textContent);}
 main.querySelector('progress')?.setAttribute('aria-label','ML unit completion');
}
for(const link of main.querySelectorAll('a[href="/ml-foundations.html?tab=learn"]'))link.href=mlUrl('learn');
})();
