(function install(root){
 "use strict";
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const positions=[50,26,50,74];
 function action(a,kind="primary"){if(!a)return "";const cls="md-action md-action-"+kind;return a.href!==undefined?`<a class="${cls}" href="${esc(a.href)}">${esc(a.label)}</a>`:`<button class="${cls}" type="button" onclick="${esc(a.onclick)}">${esc(a.label)}</button>`}
 function path(items){
  return `<div class="md-path" data-learn-path="canonical" data-md-component="path">${items.map((item,i)=>{
   const x=positions[i%4],next=positions[(i+1)%4],state=item.locked?"locked":item.done?"done":item.current?"current":"available",marker=item.done?"✓":item.locked?"🔒":String(item.number??i+1).padStart(2,"0"),tag=item.href!==undefined?"a":"button",control=item.href!==undefined?`href="${esc(item.href)}"`:`type="button" onclick="${esc(item.onclick)}"`;
   return `<div class="md-path-row" style="--md-x:${x}%">${i<items.length-1?`<svg class="md-path-connector" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${x} 0 Q${x} 50 ${next} 100" vector-effect="non-scaling-stroke"/></svg>`:""}<${tag} class="md-path-stop" ${control} data-md-state="${state}"${item.index!==undefined?` data-lesson-index="${esc(item.index)}"`:""}${item.current?' aria-current="step"':""} aria-label="${esc(item.ariaLabel||item.title)}"><span class="md-path-ball" aria-hidden="true">${esc(marker)}</span><span class="md-path-label">${esc(item.title)}</span></${tag}></div>`;
  }).join("")}</div>`;
 }
 function card({kicker="",title="",copy="",actions=[],progress,extra=""}){
  const bar=progress&&Number.isFinite(progress.total)&&progress.total>0?`<progress class="md-progress" value="${esc(Math.max(0,Math.min(progress.done,progress.total)))}" max="${esc(progress.total)}" aria-label="${esc(progress.label||title)}"></progress>`:"";
  return `<section class="md-card" data-md-component="card">${kicker?`<p class="md-kicker">${esc(kicker)}</p>`:""}<h2>${esc(title)}</h2>${copy?`<p>${esc(copy)}</p>`:""}${bar}${extra}${actions.length?`<div class="md-actions">${actions.map((a,i)=>action(a,i?"secondary":"primary")).join("")}</div>`:""}</section>`;
 }
 function home({today,title,copy,primary,map,course,practice,extra=""}){return `<div class="md-home" data-md-layout="home"><p class="md-kicker">${esc(today)}</p><section class="md-hero" data-md-component="hero"><img src="/assets/meowde-approved-headphones.svg?v=450" alt="" width="84" height="84"><div><h2>${esc(title)}</h2><p>${esc(copy)}</p></div><div class="md-actions">${action(primary)}${action(map,"secondary")}</div></section>${card(course)}${card(practice)}${extra}</div>`}
 function my({title,copy,progress,extra=""}){return `<div class="md-my" data-md-layout="my"><div class="md-heading"><h2>${esc(title)}</h2><p>${esc(copy)}</p></div>${card(progress)}${extra}</div>`}
 function deepen({title,copy,resume,entries=[],extra="",headingId=""}){return `<div class="md-deepen" data-md-layout="deepen"><div class="md-heading"><h2${headingId?' id="'+esc(headingId)+'" tabindex="-1"':''}>${esc(title)}</h2><p>${esc(copy)}</p></div>${resume?card(resume):""}${entries.length?`<nav class="md-practice-list" aria-label="${esc(title)}">${entries.map((entry,i)=>`<section class="md-practice-row"><span aria-hidden="true">${String(i+1).padStart(2,"0")}</span><div><strong>${esc(entry.title)}</strong>${entry.description?`<small>${esc(entry.description)}</small>`:""}</div>${action({label:entry.label||"→",href:entry.href},"secondary")}</section>`).join("")}</nav>`:""}${extra}</div>`}
 function frame(node,tab){if(node&&["home","learn","deepen","together","my"].includes(tab)){node.classList.add("md-page");node.dataset.mdSurface=tab;if(tab==="together")node.dataset.mdLayout="together"}}
 root.MeowdeSurface=Object.freeze({path,card,home,my,deepen,frame});
})(window);
