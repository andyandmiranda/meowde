'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('assets/ml-shell-view.js','utf8'),engine=fs.readFileSync('assets/ml-foundations.js','utf8'),surface=fs.readFileSync('assets/meowde-surface.js','utf8');
function run(url,done=[]){
 const api={};vm.runInNewContext(engine,{window:api,document:undefined});
 const links=Array.from({length:5},()=>({removeAttribute(){},setAttribute(){}})),classList=()=>({add(){}});
 const title={textContent:''},description={textContent:'',replaceChildren(){this.children=[]},append(el){(this.children||=[]).push(el)}};
 const nav={innerHTML:'',className:'',classList:classList(),hidden:false,before(el){this.progress=el}};
 const main={classList:classList(),querySelectorAll(){return []},querySelector(s){return s==='h1'?title:s==='h1+p'?description:null},innerHTML:''};
 const lesson={hidden:false},status={textContent:''};const dict={'main':main,'#lesson':lesson,'#storage-status':status,'#units':nav,'.meowde-shell-brand small':{textContent:''}};
 let writes=0;
 const doc={head:{append(){}},body:{classList:classList()},createElement(t){return {tag:t,className:'',textContent:'',href:''}},querySelector(s){return dict[s]||null},getElementById(id){return dict['#'+id]||null},querySelectorAll(s){return s==='.meowde-lab-tabbar a'?links:[]}};
 const location=new URL(url,'https://meowde.test'),root={MeowdeMLFoundations:api.MeowdeMLFoundations,MeowdeMLLocale:api.MeowdeMLLocale};vm.runInNewContext(surface,{window:root});
 vm.runInNewContext(source,{window:root,MeowdeSurface:root.MeowdeSurface,document:doc,location,URLSearchParams,localStorage:{getItem(k){assert.equal(k,'meowde-ml-foundations-v1');return JSON.stringify({done})},setItem(){writes++}}});
 return {nav,lesson,status,title,description,getWrites:()=>writes,units:api.MeowdeMLFoundations.units};
}
test('ML map renders four existing lesson IDs as links without writing records',()=>{
 const x=run('/ml-foundations.html?tab=learn',['linear']);
 assert.equal(x.lesson.hidden,true);assert.equal((x.nav.innerHTML.match(/class="md-path-stop"/g)||[]).length,4);assert.equal(x.nav.progress.textContent,'완료 1 / 4');assert.equal((x.nav.innerHTML.match(/data-md-state="done"/g)||[]).length,1);
 for(const u of x.units)assert.ok(x.nav.innerHTML.includes('href="/ml-foundations.html?tab=learn&amp;lang=ko&amp;unit='+u.id+'"'),u.id);
 assert.equal(x.getWrites(),0);
});
test('direct ML unit URL presents matching engine lesson with back navigation and no storage writes',()=>{
 for(const unit of ['linear','logistic','knn','bayes']){const x=run('/ml-foundations.html?tab=learn&unit='+unit);assert.equal(x.title.textContent,x.units.find(u=>u.id===unit).title);assert.equal(x.nav.hidden,true);assert.equal(x.lesson.hidden,false);assert.equal(x.description.children[0].href,'/ml-foundations.html?tab=learn&lang=ko');assert.equal(x.getWrites(),0);}
});
