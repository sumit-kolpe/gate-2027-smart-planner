import {subjects,byId} from './data.js';
import {topicsOf,topicById} from './syllabus.js';
import {fresh,todayIST,buildPlan,captureBaseline,changeProgress,metrics,estimate,rawMarks,streak} from './engine.js';
import {KEY,readState,validate,isDate} from './storage.js';
import {esc,icon,fmt,dateText} from './ui.js';
import {dashboard} from './dashboard.js';
import {weight,trends,research,changes} from './analysis-views.js';
import {tracker,planner,calculator} from './study-views.js';
import {settings} from './settings.js';
const $=s=>document.querySelector(s);
const nav=[['dashboard','Dashboard'],['tracker','Syllabus tracker'],['plan','My study plan'],['weight','Subject weightage'],['trends','Previous year trends'],['calc','Score calculator'],['changes','Syllabus changes'],['research','Research & about'],['settings','Settings']];
let {state,message}=readState(),day=todayIST(),plan;
let view={search:'',filter:'all',subjects:new Set(),closed:new Set(),prior:false,date:day,selected:new Set(),rate:80,raw:[0,0,0,0,0,0],trend:'pds'};
let page='',mobile=false,collapsed=false,timer,storageWarning='';
function notify(text){clearTimeout(timer);$('#notice').textContent=text;$('#notice').hidden=false;timer=setTimeout(()=>$('#notice').hidden=true,6500);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageWarning='';}catch{storageWarning='Changes are only available in this tab. Export a backup in Settings.';}}
function rebuild(){
 if(!state.baseline)captureBaseline(state,day);
 plan=buildPlan(state,day);state.adaptive=plan;save();
}
function updateClock(){
 const root=$('#countdown');if(!root)return;
 const n=Math.max(0,Math.floor((Date.parse(state.prefs.exam+'T'+state.prefs.time+':00+05:30')-Date.now())/1000));
 const nums=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60];
 root.innerHTML=nums.map((v,i)=>'<span><b>'+String(v).padStart(2,'0')+'</b><small>'+['days','hours','min','sec'][i]+'</small></span>').join('');
}
function shell(){
 const link=([id,label])=>'<a href="#'+id+'" class="navlink '+(page===id?'active':'')+'" '+(page===id?'aria-current="page"':'')+' title="'+label+'">'+icon(id)+'<span>'+label+'</span></a>';
 $('#sidebar').innerHTML='<a class="brand" href="#dashboard"><i>'+icon('logo',27)+'</i><span>GATE<span class="brandthin">Planner</span><small>CS & IT · 2027</small></span></a><nav aria-label="Main navigation"><div class="navlabel">WORKSPACE</div>'+nav.slice(0,3).map(link).join('')+'<div class="navlabel">ANALYSIS</div>'+nav.slice(3,6).map(link).join('')+'<div class="navlabel">RESOURCES</div>'+nav.slice(6).map(link).join('')+'</nav><div class="sidebottom"><div class="avatar">'+esc((state.prefs.name.trim()||'S').slice(0,1).toUpperCase())+'</div><div><b>'+esc(state.prefs.name||'Student')+'</b><small>Personal workspace</small></div><a href="#settings" aria-label="Personalize profile">'+icon('settings',16)+'</a></div>';
 $('#topbar').innerHTML='<div class="topgroup"><button class="iconbtn" id="nav-toggle" aria-label="Toggle navigation" aria-expanded="'+(innerWidth<=850?mobile:!collapsed)+'">'+icon('panel')+'</button><span class="crumb">Workspace</span><span class="crumb">/</span><b>'+nav.find(n=>n[0]===page)[1]+'</b></div><div class="topgroup"><span class="topdate">'+icon('plan',15)+dateText(day,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'</span><button class="iconbtn" id="theme" aria-label="Switch to '+(state.prefs.theme==='dark'?'light':'dark')+' theme">'+icon(state.prefs.theme==='dark'?'sun':'moon')+'</button></div>';
 document.documentElement.dataset.theme=state.prefs.theme;
 $('#sidebar').inert=innerWidth<=850&&!mobile;
 document.body.classList.toggle('collapsed',collapsed);document.body.classList.toggle('mobile-open',mobile);$('#backdrop').hidden=!mobile;
}
function render(){
 const focus=document.activeElement, id=focus?.id, pos=focus?.type==='text'||focus?.type==='search'?focus.selectionStart:null;
 const focusAttrs=['data-topic','data-phase','data-bulk','data-score','data-task','data-date','data-select'];
 const selector=focusAttrs.filter(a=>focus?.hasAttribute(a)).map(a=>'['+a+'="'+CSS.escape(focus.getAttribute(a))+'"]').join('');
 const renderers={dashboard:()=>dashboard(state,plan,day),tracker:()=>tracker(state,view),plan:()=>planner(state,plan,day,view),weight,trends:()=>trends(view.trend),calc:()=>calculator(state,view),changes,research,settings:()=>settings(state)};
 shell();$('#main').innerHTML=(storageWarning?'<p class="notice">'+esc(storageWarning)+'</p>':'')+renderers[page]();updateClock();
 document.querySelectorAll('[data-mixed="true"]').forEach(el=>el.indeterminate=true);
 const next=id?document.getElementById(id):selector?$(selector):null;
 if(next&&next!==document.body){next.focus({preventScroll:true});if(pos!==null)next.setSelectionRange(pos,pos);}
}
function route(){
 const [key,subject]=location.hash.slice(1).split('/');
 if(key==='main'){document.getElementById('main').focus();return;}
 page=nav.some(n=>n[0]===key)?key:'dashboard';mobile=false;
 if(page==='tracker'&&Object.hasOwn(byId,subject)){view.subjects.add(subject);view.search='';view.filter='all';}
 document.title=nav.find(n=>n[0]===page)[1]+' · GATE 2027 Smart Planner';
 render();window.scrollTo(0,0);
 if(page==='tracker'&&Object.hasOwn(byId,subject))document.querySelector('[data-subject="'+subject+'"]')?.scrollIntoView({block:'start'});
}
function mark(ids,phase,on,opts={}){
 const messages=changeProgress(state,ids,phase,on,{day,...opts});
 if(opts.prior && !state.history.length)captureBaseline(state,day);
 rebuild();render();
 if(messages.length)notify((state.prefs.personal?state.prefs.name+', ':'')+messages.join(' '));
}
function calcUpdate(){
 const val=estimate([...view.selected],view.rate),gap=state.prefs.target-val;
 $('#estimated').innerHTML=fmt(val)+'<em> / 100</em>';$('#rate-label').textContent=view.rate+'%';$('#target-gap').textContent=gap>0?fmt(gap)+' marks below target':'Target covered by this scenario';
}
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset?.subject){if(d.open)view.subjects.add(d.dataset.subject);else view.subjects.delete(d.dataset.subject);}
 if(d.dataset?.group){if(d.open)view.closed.delete(d.dataset.group);else view.closed.add(d.dataset.group);}},true);
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='topic-search'){view.search=el.value;render();}
 if(el.id==='rate'){view.rate=Number(el.value);calcUpdate();}
 if(el.hasAttribute('data-raw')){view.raw[Number(el.dataset.raw)]=el.value===''?0:Number(el.value);const raw=rawMarks(view.raw);$('#raw-result').textContent=raw===null?'Check inputs against a 65-question, 100-mark paper.':'Raw marks · '+fmt(raw);}
});
document.addEventListener('change',async e=>{
 const el=e.target,d=el.dataset;
 if(d.topic){mark([d.topic],d.phase,el.checked,{prior:view.prior});}
 else if(d.bulk){if(!el.checked&&!confirm('Clear all learned concepts for '+byId[d.bulk].name+'? Practice and revision are tracked separately.')){render();return;}mark(topicsOf(d.bulk).map(t=>t.id),'learn',el.checked,{prior:view.prior});}
 else if(d.task){const minutes=Number(d.min);
   if(d.phase==='mock'){state.history.push({id:d.task,phase:'mock',date:day,minutes});rebuild();render();notify('Study session logged.');}
   else mark([d.task],d.phase,true,{minutes,partial:d.split==='true'});
 }else if(d.score){el.checked?view.selected.add(d.score):view.selected.delete(d.score);render();}
 else if(el.id==='prior'){view.prior=el.checked;render();}
 else if(el.id==='topic-filter'){view.filter=el.value;render();}
 else if(el.id==='trend-subject'){view.trend=el.value;render();}
 else if(el.id==='plan-date'&&isDate(el.value)){view.date=el.value;render();}
 else if(el.id==='score-target'){if(el.value!==''&&el.validity.valid){state.prefs.target=Number(el.value);save();calcUpdate();}else{el.value=state.prefs.target;notify('Choose a target between 0 and 100.');}}
 else if(el.id==='import'&&el.files.length){try{if(el.files[0].size>16000000)throw Error('This backup exceeds 16 MB.');const next=validate(JSON.parse(await el.files[0].text()));if(confirm('Replace this browser’s planner with the validated backup?')){state=next;rebuild();render();notify('Backup restored.');}}catch(err){notify(err.message||'Could not read backup.');}el.value='';}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a,[data-detail]');if(!el)return;
 if(el.classList.contains('skip')){e.preventDefault();$('#main').focus();return;}
 if(el.matches('.navlink,.brand')&&mobile){mobile=false;shell();}
 if(el.id==='nav-toggle'){if(innerWidth<=850)mobile=!mobile;else collapsed=!collapsed;shell();}
 if(el.id==='backdrop'){mobile=false;shell();}
 if(el.id==='theme'){state.prefs.theme=state.prefs.theme==='dark'?'light':'dark';save();shell();}
 if(el.dataset.date){view.date=el.dataset.date;render();}
 if(el.dataset.detail){notify(el.dataset.detail);}
 if(el.dataset.select){view.selected=new Set(el.dataset.select==='all'?subjects.map(s=>s.id):el.dataset.select==='import'?metrics(state).completed:[]);render();}
 if(el.id==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='gate-planner-'+day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 if(el.id==='clear-one'){const id=$('#clear-subject').value;if(!confirm('Clear all three progress dimensions and activity for '+byId[id].name+'?'))return;topicsOf(id).forEach(t=>delete state.progress[t.id]);delete state.finished[id];state.history=state.history.filter(h=>topicById[h.id]?.subject!==id);rebuild();render();notify('Subject progress cleared.');}
 if(el.id==='reset'&&confirm('Permanently reset all progress, history and preferences in this browser? Export a backup first if you need a copy.')){state=fresh(day);view.selected.clear();view.prior=false;rebuild();render();notify('Planner reset.');}
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='preferences')return;e.preventDefault();const form=e.target,data=new FormData(form);
 const start=data.get('start'),exam=data.get('exam');
 if(!isDate(start)||!isDate(exam)||start>=exam||dayDiffSafe(start,exam)>730){notify('Choose a study start before the target, within a two-year planning window.');return;}
 const p=state.prefs;for(const k of ['name','theme','mode','time','start','exam'])p[k]=String(data.get(k)).trim();
 p.hours=Number(data.get('hours'));p.target=Number(data.get('target'));p.personal=data.has('personal');p.rest=data.getAll('rest').map(Number);
 subjects.forEach(s=>p.effort[s.id]=Number(data.get('effort-'+s.id)));
 if(!state.history.length)captureBaseline(state,day);
 rebuild();render();notify('Preferences saved. Your study plan is up to date.');
});
function dayDiffSafe(a,b){return (Date.parse(b)-Date.parse(a))/86400000;}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile){mobile=false;shell();$('#nav-toggle').focus();}if([' ','Enter'].includes(e.key)&&e.target.matches('g[data-detail]')){e.preventDefault();notify(e.target.dataset.detail);}});
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{state=validate(JSON.parse(e.newValue));plan=buildPlan(state,day);render();}catch{/* Keep the last valid state. */}}});
window.addEventListener('resize',()=>{if(innerWidth>850&&mobile){mobile=false;shell();}$('#sidebar').inert=innerWidth<=850&&!mobile;});
setInterval(()=>{const now=todayIST();if(day!==now){day=now;view.date=day;rebuild();render();}else updateClock();},1000);
rebuild();route();if(message)notify(message);

