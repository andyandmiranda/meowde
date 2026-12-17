/* Invitation sharing only. No account fields, progress reads or persistent writes. */
(function(){
'use strict';
const params=new URLSearchParams(location.search);
const subject=['linux','ml'].includes(params.get('subject'))?params.get('subject'):'python';
// Same language rule as the shared shell: ML pages carry ?lang, the others follow the saved Python setting.
const en=(()=>{const q=params.get('lang');if(subject==='ml'&&(q==='ko'||q==='en'))return q==='en';try{return JSON.parse(localStorage.getItem('meowde-v410-state')||'{}').lang==='en';}catch{return false;}})();
const tr=(ko,english)=>en?english:ko;
const linux=subject==='linux',ml=subject==='ml',course=linux?tr('Linux 기초','Linux Basics'):ml?tr('ML 첫걸음','ML Foundations'):tr('Python 기초','Python Basics');
if(en){
 document.documentElement.lang='en';document.title='Study together · Meowde';
 const text=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
 const label=(selector,value)=>{const node=document.querySelector(selector);if(node)node.setAttribute('aria-label',value);};
 text('.meowde-shell-brand small','Together · Study invite');
 text('.together-main h1','Together');
 text('.together-main h1+p','Send a course to a friend, and start right away from an invite you receive.');
 text('.together-main p.notice[role=note]','Available now: course links, QR invites and join links. Live study rooms and sharing progress with friends are still being prepared.');
 text('#received h2','Study invite received');
 text('#received a','Start learning');
 text('.together-course>span','Course to share');
 text('#share span','Copy link');label('#share','Copy invite link');
 text('#show-qr span','Show QR');label('#show-qr','Show invite QR code');
 text('label[for=link]','Invite link');label('#link','Invite link');
 label('#qr-image','QR code for the Meowde invite link');
 text('#invite-qr figcaption','Scan it with a camera to open the study invite.');
 text('.together-main>p.notice:last-child','An invite link only takes someone to the course. You can\'t see whether they joined, and your answers, progress and learning records are not shared with each other.');
 label('.invite-actions','Invite a friend');
}
const status=document.getElementById('status'),link=document.getElementById('link');
const inviteURL=new URL('/together.html',location.origin);
inviteURL.searchParams.set('invite','1');
if(subject!=='python')inviteURL.searchParams.set('subject',subject);
document.querySelector('.meowde-shell-subject').value=subject;
document.getElementById('course-label').textContent=course;
const destination=linux?'/linux-home.html?tab=learn':ml?'/ml-foundations.html':'/?tab=map';
document.querySelector('#received a').href=destination;
if(linux||ml){
 const tabs=document.querySelectorAll('.meowde-lab-tabbar a');
 tabs[1].href=destination;tabs[3].href='/together.html?subject='+subject;tabs[2].href=linux?'/linux-crash-course.html?view=concept':'/ml-foundations.html';
 if(linux){document.querySelector('.meowde-shell-brand a').href='/linux-home.html?tab=home';tabs[0].href='/linux-home.html?tab=home';tabs[4].href='/linux-home.html?tab=my';}
}
link.value=inviteURL.href;
// Old invitation links remain readable; new links include no names or free text.
if(params.get('invite')==='1'||params.get('topic')){
 document.getElementById('received').hidden=false;
 document.getElementById('received-name').textContent=tr('같은 학습 공간에서 시작해요.','Start in the same learning space.');
 document.getElementById('received-topic').textContent=(params.get('topic')||course).trim().slice(0,70);
}
document.getElementById('share').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(inviteURL.href);status.textContent=tr('초대 링크를 복사했어요.','Invite link copied.');}
 catch(error){document.getElementById('copy-fallback').hidden=false;link.focus();link.select();status.textContent=tr('아래 링크를 복사해 주세요.','Please copy the link below.');}
});
document.getElementById('show-qr').addEventListener('click',()=>{
 const panel=document.getElementById('invite-qr'),button=document.getElementById('show-qr');
 if(!panel.hidden){panel.hidden=true;button.setAttribute('aria-expanded','false');return;}
 try{
  const code=qrcode(0,'M');code.addData(inviteURL.href);code.make();
  document.getElementById('qr-image').innerHTML=code.createSvgTag({cellSize:6,margin:24,scalable:true});
  panel.hidden=false;button.setAttribute('aria-expanded','true');
 }catch(error){status.textContent=tr('QR 코드를 만들지 못했어요. 링크 복사를 이용해 주세요.','Couldn\'t make the QR code. Please use Copy link instead.');}
});
})();
