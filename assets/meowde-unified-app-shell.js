/* MEOWDE single presentation shell. This module never reads or writes learner storage.
 * Course engines retain exclusive ownership of progress, grading, XP and rewards.
 * Tab links are canonical deep links: no duplicate learning state or grading flows. */
(function (root) {
  'use strict';
  const subjectLabels={python:'Python',linux:'Linux',ml:'머신러닝',deep:'딥러닝'};
  const subjects=[['python','Python',true],['linux','Linux',true],['ml','머신러닝',true],['deep','딥러닝',true],['data','데이터 분석 · 준비 중',false],['robotics','AI 로보틱스 · 준비 중',false]];
  const tabs=[['home','홈','⌂'],['learn','학습','▤'],['deepen','심화','⌘'],['together','함께','✧'],['my','마이','♧']];
  const routeTable={
    python:{home:'/?tab=home',learn:'/?tab=map',deepen:'/python-lab.html?view=overview',together:'/together.html?subject=python',my:'/?tab=my'},
    linux:{home:'/linux-home.html?tab=home',learn:'/linux-home.html?tab=learn',deepen:'/linux-crash-course.html?view=overview',together:'/together.html?subject=linux',my:'/linux-home.html?tab=my'},
    ml:{home:'/ml-foundations.html?tab=home',learn:'/ml-foundations.html?tab=learn',deepen:'/ml-foundations.html?tab=deepen',together:'/together.html?subject=ml',my:'/ml-foundations.html?tab=my'},
    deep:{home:'/deep-learning.html?tab=home',learn:'/deep-learning.html?tab=learn',deepen:'/deep-learning.html?tab=deepen',together:'/together.html',my:'/deep-learning.html?tab=my'}
  };
  function subject(){
    const p=root.location.pathname,q=new URLSearchParams(root.location.search),s=q.get('subject');
    if(p.endsWith('/together.html')&&['python','linux','ml'].includes(s))return s;
    if(p.endsWith('/learning-path.html')&&['python','linux'].includes(s))return s;
    if(p.includes('/linux-')||p.endsWith('/robotics.html'))return 'linux';
    if(p.includes('/ml-foundations.html'))return 'ml';
    if(p.includes('/deep-learning.html'))return 'deep';
    return 'python';
  }
  function tab(){
    const p=root.location.pathname,q=new URLSearchParams(root.location.search),t=q.get('tab');
    if(p.endsWith('/together.html'))return 'together';
    if(p.endsWith('/linux-crash-course.html')||p.endsWith('/linux-review.html')||p.endsWith('/python-lab.html'))return 'deepen';
    if(p.endsWith('/learning-path.html')||p.endsWith('/linux-start.html')||p.endsWith('/linux-course.html'))return 'learn';
    if(p==='/'||p.endsWith('/index.html')||p.endsWith('/v412.html')){
      if(typeof root.MeowdeSubjects?.currentTab==='function')return root.MeowdeSubjects.currentTab();
      if(q.get('tab')==='map')return 'learn';
    }
    if(['home','learn','deepen','my'].includes(t))return t;
    if(p.endsWith('/ml-foundations.html'))return 'deepen';
    if(p.endsWith('/deep-learning.html'))return q.has('unit')?'learn':'home';
    return p.endsWith('/linux-home.html')||subject()==='python'?'home':'learn';
  }
  const iconPaths={"홈":"M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5z","학습":"M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3zM9 3v15M15 6v15","심화":"M8 9l-4 3 4 3M16 9l4 3-4 3M14 5l-4 14","함께":"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75","마이":"M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10"};
  function language(s){
    if(s==='ml'&&subject()==='ml'){const value=new URLSearchParams(root.location.search).get('lang');if(value==='ko'||value==='en')return value;}
    if(s==='python'&&typeof S!=='undefined'&&S.lang)return S.lang==='en'?'en':'ko';
    // Linux and deep learning follow the language saved in Python settings, so the shared top bar and tabs match their English tab screens.
    try{return JSON.parse(root.localStorage.getItem('meowde-v410-state')||'{}').lang==='en'?'en':'ko';}catch{return 'ko';}
  }
  function route(s,t){
    if(root.MeowdeSubjects?.routeFor)return root.MeowdeSubjects.routeFor(s,t);
    const target=routeTable[s][t];if(s!=='ml')return target;
    const u=new URL(target,root.location.origin);u.searchParams.set('lang',language('ml'));return u.pathname+u.search;
  }
  function canDepart(){
    if(root.MeowdeSubjects?.canDepart)return root.MeowdeSubjects.canDepart();
    return subject()!=='python'||typeof hasLessonProgress!=='function'||!hasLessonProgress();
  }
  function switchSubject(next,current,t){
    if(!subjectLabels[next]||next===current||!canDepart())return false;
    root.location.assign(route(next,next==='deep'&&t==='together'?'learn':t));return true;
  }
  const tabEn={home:'Home',learn:'Learn',deepen:'Practice',together:'Together',my:'My'};
  // The subject select is 112-126px wide, so the selected English label stays short.
  const subjectOptionEn={ml:'ML'};
  const subjectEn={ml:'Machine learning',deep:'Deep learning',data:'Data analysis · Coming soon',robotics:'AI robotics · Coming soon'};
  function headerMarkup(s,t){
    const en=language(s)==='en',currentLang=en?'EN':'KO';
    const label=en?(subjectEn[s]||subjectLabels[s]):subjectLabels[s];
    const options=subjects.map(([id,name,enabled])=>`<option value="${id}"${enabled?'':' disabled'}${id===s?' selected':''}>${en?(subjectOptionEn[id]||subjectEn[id]||name):name}</option>`).join('');
    const languageIsActionable=(s==='python'&&['home','my'].includes(t)&&typeof root.langSheet==='function')||(s==='ml'&&root.location.pathname.endsWith('/ml-foundations.html'));
    return `<a class="meowde-unified-brand" href="${route(s,'home')}" aria-label="MEOWDE ${label}"><img src="/assets/meowde-approved-base.svg?v=450" width="42" height="42" alt=""><span><strong>Meowde</strong><small>${label} · ${en?tabEn[t]:tabs.find(x=>x[0]===t)?.[1]||'학습'}</small></span></a><div class="meowde-unified-actions"><label class="meowde-unified-select-label"><span class="sr-only">${en?'Learning subject':'과목 선택'}</span><select class="meowde-unified-subject" data-subject-navigation data-shared-subjects="1" aria-label="${en?'Learning subject':'과목 선택'}">${options}</select></label><button class="meowde-unified-ko" type="button"${languageIsActionable?'':' disabled'} aria-label="${en?'Display language':'표시 언어'}">${currentLang}</button></div>`;
  }
  function tabMarkup(s,t){
    const en=language(s)==='en';return tabs.map(([id,ko])=>{
      const label=en?tabEn[id]:ko;
      const svg=`<svg class="meowde-tab-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPaths[ko]}"/></svg>`;
      // DL invitations are not implemented by the existing Together engine. Do not route to a mislabeled Python invitation.
      if(s==='deep'&&id==='together')return `<span class="meowde-unified-tab meowde-unified-disabled" aria-disabled="true" aria-label="${label} · ${en?'Coming soon':'준비 중'}">${svg}<span>${label}</span></span>`;
      return `<a class="meowde-unified-tab" href="${route(s,id)}" data-tab="${id}" aria-label="${label}"${id===t?' aria-current="page"':''}>${svg}<span>${label}</span></a>`;
    }).join('');
  }
  function enhance(){
    if(!root.document.body)return;
    const s=subject(),t=tab();
    const host=root.document.getElementById('app')||root.document.querySelector('main')||root.document.body;
    // Focused Python screens (lesson, result) render without a tab bar and own the whole viewport.
    // Adding the shell there would cover the lesson's own footer button.
    if(s==='python'&&host.id==='app'&&!host.querySelector('.tabbar,.meowde-unified-tabs')){
      root.document.querySelectorAll('body > .meowde-unified-tabs').forEach(n=>n.remove());
      root.document.body.classList.remove('meowde-unified-shell');
      return;
    }
    const oldHeader=root.document.querySelector('body > .meowde-unified-top, body > .meowde-shell-header')||host.querySelector('.meowde-unified-top')||host.querySelector('.top, .meowde-shell-header, .meowde-canonical-top');
    let header=oldHeader;
    if(!header){
      header=root.document.createElement('header');
      host.prepend(header);
    }
    const key=s+':'+t+':'+language(s);
    if(header.dataset.meowdeUnifiedHeader!==key||!header.querySelector('.meowde-unified-subject')){
      if(s==='python')header.classList.add('meowde-unified-top');else header.className='meowde-unified-top';
      header.setAttribute('aria-label','공통 상단 메뉴');
      header.innerHTML=headerMarkup(s,t);
      header.dataset.meowdeUnifiedHeader=key;
      header.querySelector('.meowde-unified-subject')?.addEventListener('change',e=>{
        const next=e.target.value;
        if(!switchSubject(next,s,t))e.target.value=s;
      });
      header.querySelector('.meowde-unified-ko:not(:disabled)')?.addEventListener('click',()=>{
        if(s==='ml'){const u=new URL(root.location.href);u.searchParams.set('lang',language(s)==='en'?'ko':'en');root.location.assign(u.pathname+u.search+u.hash);}
        else if(typeof root.langSheet==='function'&&canDepart())root.langSheet();
      });
      header.querySelector('.meowde-unified-brand')?.addEventListener('click',e=>{if(!canDepart())e.preventDefault();});
    }
    // Standalone headers live above the course body, not inside its padding.
    if(host.id!=='app'&&header.parentElement!==root.document.body)root.document.body.prepend(header);
    const content=host.id==='app'?host.querySelector('.screen>.scroll'):root.document.querySelector('main');
    if(s!=='python'||t==='together'){
      root.MeowdeSurface?.frame(content,t);
      if(content)content.classList.toggle('md-overview-host',!!content.querySelector('[data-md-layout="home"],[data-md-layout="my"]'));
    }
    let nav=host.id==='app'?host.querySelector('.meowde-unified-tabs,.tabbar'):root.document.querySelector('.meowde-unified-tabs');
    if(!nav){
      nav=root.document.querySelector('.meowde-lab-tabbar,.linux-tabbar,.tabbar,.meowde-tabbar');
      if(!nav){nav=root.document.createElement('nav');root.document.body.append(nav);}
    }
    if(nav.dataset.meowdeUnifiedTabs!==key||!nav.querySelector('.meowde-unified-tab')){
      if(s==='python')nav.classList.add('meowde-unified-tabs');else nav.className='meowde-unified-tabs';
      nav.setAttribute('role','navigation');
      nav.setAttribute('aria-label','메인 메뉴');
      nav.innerHTML=tabMarkup(s,t);
      nav.dataset.meowdeUnifiedTabs=key;
      nav.querySelectorAll('a[data-tab]').forEach(a=>a.addEventListener('click',e=>{
        if(!canDepart()){e.preventDefault();return;}
        // Preserve native in-place Python navigation, including its screen state and renderer.
        const p=root.location.pathname;
        if(s==='python'&&(p==='/'||p.endsWith('/index.html')||p.endsWith('/v412.html'))){
          const fn={home:root.renderHome,learn:root.renderMap,my:root.renderProfile||root.renderRoom}[a.dataset.tab];if(typeof fn==='function'){e.preventDefault();fn();}
        }
      }));
    }
    // Legacy extra tabbars, if any, are duplicates; don't touch unrelated navigations.
    root.document.querySelectorAll('.meowde-lab-tabbar,.linux-tabbar,.tabbar,.meowde-tabbar').forEach(other=>{
      if(other!==nav&&!other.hidden)other.hidden=true;
    });
    root.document.body.classList.add('meowde-unified-shell');
  }
  let scheduled=false;
  function schedule(){if(scheduled)return;scheduled=true;Promise.resolve().then(()=>{scheduled=false;enhance()});}
  root.MeowdeUnifiedShell=Object.freeze({enhance,subject,tab,routes:routeTable,route,language,switchSubject,canDepart});
  if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',enhance,{once:true});
  else enhance();
  // Python root recreates its entire screen when the user switches modes.
  const app=root.document.getElementById('app');
  if(app&&root.MutationObserver)new root.MutationObserver(schedule).observe(app,{childList:true});
})(window);
