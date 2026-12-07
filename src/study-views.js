import {subjects,byId,ranked,rank,order,moduleMeans,priorityLabels,marksFor,sum,reasons} from './data.js';
import {topics,topicsOf,topicById} from './syllabus.js';
import {fraction,count,phases,metrics,remainingMinutes,estimate,rawMarks,addDays,dayDiff} from './engine.js';
import {esc,fmt,bar,tag,icon,link,dateText,duration,taskRow,pct} from './ui.js';
import {intro,table,cumulative,disclaimer} from './analysis-views.js';
const opt=(value,text,selected)=>'<option value="'+value+'" '+(selected===value?'selected':'')+'>'+text+'</option>';
export function tracker(state,view){
 const getShown=t=>{
   const r=state.progress[t.id]||{}, f=view.filter;
   return (t.label+' '+t.group+' '+byId[t.subject].name+' '+byId[t.subject].short).toLowerCase().includes(view.search.toLowerCase())&&
   (f==='all'||f==='completed'&&r.learn||f==='pending'&&!r.learn||f==='high'&&t.priority<2||f==='practice'&&!r.practice||f==='revise'&&!r.revise);
 };
 const cards=subjects.map(s=>{
   const list=topicsOf(s.id),shown=list.filter(getShown);
   if(!shown.length)return '';
   const n=count(state,list,'learn'),percent=pct(n,list.length),open=view.subjects.has(s.id)||!!view.search;
   const groups=[...new Set(shown.map(t=>t.group))];
   return '<details class="subject card" data-subject="'+s.id+'" '+(open?'open':'')+'><summary><span class="subjectcode">'+s.id.toUpperCase()+'</span><span class="subjecttitle"><b>'+s.name+'</b><small>Rank '+rank(s)+' · '+s.mean.toFixed(2)+' marks · '+state.prefs.effort[s.id]+'h estimate</small></span><span class="subjectpct">'+percent+'% '+icon('chevron',14)+'</span></summary><div class="subjectbody"><div class="bulk"><label><input type="checkbox" data-bulk="'+s.id+'" '+(n===list.length?'checked':'')+' data-mixed="'+(n>0&&n<list.length)+'"> All concepts learned</label><small>'+n+'/'+list.length+' concepts · '+pct(count(state,list,'practice'),list.length)+'% practice · '+pct(count(state,list,'revise'),list.length)+'% revised · Tier '+(rank(s)<=3?1:rank(s)<=6?2:rank(s)<=9?3:4)+'</small></div>'+bar(percent)+
   groups.map(g=>{const key=s.id+'/'+g;return '<details class="topicgroup" data-group="'+esc(key)+'" '+(!view.closed.has(key)||view.search?'open':'')+'><summary>'+esc(g)+(s.id==='math'?' <small>~'+fmt(moduleMeans[g])+' marks¹</small>':'')+'</summary><div class="topiclabels"><span>Topic & priority</span><span>Learned</span><span>PYQs</span><span>Revised</span></div>'+
   shown.filter(t=>t.group===g).map(t=>'<div class="topicrow"><span><b>'+esc(t.label)+'</b><small class="priority p'+t.priority+'">'+priorityLabels[t.priority]+'</small></span>'+phases.map(k=>'<label><input aria-label="'+esc(t.label)+' · '+k+'" type="checkbox" data-topic="'+t.id+'" data-phase="'+k+'" '+(state.progress[t.id]?.[k]?'checked':'')+'></label>').join('')+'</div>').join('')+'</details>';}).join('')+
   (s.id==='math'?'<small>¹ Separate Lemyte classification. These estimates use a different mathematics boundary.</small>':'')+'</div></details>';
 }).join('');
 return intro('Syllabus tracker','Track conceptual learning, previous-year questions and revision independently.')+
 '<div class="toolbar"><label class="searchbox">'+icon('search',17)+'<input id="topic-search" placeholder="Search subjects or topics" aria-label="Search subjects or topics" value="'+esc(view.search)+'"></label><select id="topic-filter" aria-label="Topic filter">'+[['all','All topics'],['completed','Completed concepts'],['pending','Pending concepts'],['high','High priority'],['practice','Practice pending'],['revise','Revision pending']].map(([k,t])=>opt(k,t,view.filter)).join('')+'</select></div>'+
 '<label class="priorbox"><input id="prior" type="checkbox" '+(view.prior?'checked':'')+'> Mark topics I completed before using this planner</label>'+
 (view.prior?'<p class="note">Prior progress counts toward coverage. It earns no streak or early-finish credit. Turn this off to resume normal tracking.</p>':'')+
 (cards||'<div class="card">No matching topics. Try a different search or filter.</div>')+'<p class="note">Priority labels guide preparation. Individual topic frequencies vary by paper.</p>';
}
export function planner(state,plan,day,view){
 const sel=plan.days.find(d=>d.date===view.date)||plan.days[0];
 const from=sel?Math.floor(plan.days.indexOf(sel)/7)*7:0;
 const week=plan.days.slice(from,from+7),m=metrics(state);
 const core=sel?.tasks.find(t=>t.subject&&!['ga','math'].includes(t.subject));
 const hist=state.history.filter(h=>h.date===sel?.date&&h.minutes>0);
 const timeline=order.map(id=>{
  const done=state.finished[id], b=state.baseline?.deadline[id], expected=plan.deadline[id];
  const finish=done?.date==='prior'?'Before tracking':done?dateText(done.date):'—';
  const delta=done?.date==='prior'?null:b?dayDiff(done?.date||day,b):null;
  const remaining=topicsOf(id).reduce((a,t)=>a+remainingMinutes(state,t,'learn'),0);
  return [byId[id].short,b?dateText(b):'Beyond baseline',done?'Complete':expected?dateText(expected):'Beyond target',finish,
   done?.saved?done.saved+' study days early · '+fmt(done.saved*state.baseline.hours)+' baseline hours freed':delta<0?(-delta)+' calendar days late':done?'Complete':duration(remaining)+' left'];
 });
 return intro('My study plan','A daily plan that adapts to your available time and completed topics.')+
 '<div class="planstats">'+[['Available time',duration(plan.capacity)],['Concept time needed',duration(plan.remaining)],['Daily budget',state.prefs.hours+'h']].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+
 (plan.unscheduled?'<p class="notice">'+plan.unscheduled+' conceptual topics extend beyond your current study budget. The plan favors higher-priority topics. Adjust available hours or estimates in Settings.</p>':'')+
 (Object.entries(state.baseline?.deadline||{}).some(([id,d])=>d<day&&fraction(state,id)<1)?'<p class="notice">Some original deadlines have passed. Unfinished concepts have been rescheduled from your next available study session.</p>':'')+
 '<section class="card"><header class="cardhead"><h2>Weekly calendar</h2>'+(sel?'<span class="weeknav"><button class="iconbtn" data-date="'+(plan.days[Math.max(0,from-7)]?.date||'')+'" '+(from===0?'disabled':'')+' aria-label="Previous week">‹</button><input type="date" id="plan-date" aria-label="Jump to study date" min="'+plan.days[0].date+'" max="'+plan.days.at(-1).date+'" value="'+sel.date+'"><button class="iconbtn" data-date="'+(plan.days[from+7]?.date||'')+'" '+(from+7>=plan.days.length?'disabled':'')+' aria-label="Next week">›</button></span>':'')+'</header>'+
 (sel?'<div class="week">'+week.map(d=>'<button class="'+(d===sel?'active':'')+'" data-date="'+d.date+'"><small>'+dateText(d.date,{weekday:'short'})+'</small><b>'+dateText(d.date,{day:'numeric'})+'</b><small>'+ (d.rest?'Rest':duration(sum(d.tasks.map(t=>t.minutes))))+'</small></button>').join('')+'</div><h3>'+dateText(sel.date,{weekday:'long',month:'long',day:'numeric'})+'</h3>'+
 (sel.rest?'<p>Rest day. No sessions scheduled.</p>':'')+(sel.date>day?'<p>Forecast sessions become available to log on their scheduled day. You can record any topic you finish early in the syllabus tracker.</p>':'')+
 hist.map(h=>taskRow({...h,subject:topicById[h.id]?.subject},false,true)).join('')+sel.tasks.map(t=>taskRow(t,sel.date===day)).join('')+
 (!sel.tasks.length&&!sel.rest?'<p>Today’s available study time is complete.</p>':''):'<p>Your examination target has arrived. Choose another target in Settings to build a new schedule.</p>')+'</section>'+
 '<details class="card expl"><summary>Why this plan?</summary><p>'+esc(core?reasons[core.subject]:'The daily budget follows your available hours and rest days.')+' The planner reserves short aptitude and mathematics blocks, then ranks pending core topics by learning sequence, prerequisites, priority and marks per estimated hour. Under time pressure, marks per hour carries more weight.</p><p>Only previously learned or forecast-learned topics enter PYQ and revision sessions. The final study days reserve more review time. Longer topics can span several sessions. Mark a partial session to save the minutes already studied.</p></details>'+
 '<section class="card"><h2>Subject roadmap</h2><p>Original deadlines stay fixed after study begins. The forecast updates with your preferences and activity. Saved hours use the original daily budget.</p>'+table(['Subject','Original finish','Current forecast','Actual finish','Schedule / effort'],timeline)+'</section>'+
 '<section class="card"><h2>Milestones</h2><p>'+m.completed.length+' of 11 subjects complete.</p>'+ (Object.keys(state.awards).length?Object.entries(state.awards).map(([k,d])=>'<span class="award">'+icon('flag',14)+' '+esc(k.replace('learn-','Coverage ').replace(/(Coverage \d+)/,'$1%').replaceAll('-',' '))+' · '+dateText(d)+'</span>').join(''):'<p>Your first logged concept, practice session or revision earns a milestone.</p>')+'</section>';
}
export function calculator(state,view){
 const ids=[...view.selected],coverage=marksFor(ids),score=estimate(ids,view.rate),gap=state.prefs.target-score;
 return intro('Score calculator','Explore how subject selection and scoring accuracy affect your estimated raw marks.')+
 '<div class="dashgrid"><section class="card"><h2>Subject selection</h2><div class="toolbar">'+[['all','Select all'],['none','Clear'],['import','Use completed subjects']].map(([v,l])=>'<button class="btn secondary" data-select="'+v+'">'+l+'</button>').join('')+'</div>'+ranked.map(s=>'<label class="calcrow"><input type="checkbox" data-score="'+s.id+'" '+(view.selected.has(s.id)?'checked':'')+'><span>'+s.name+'</span><b>'+s.mean.toFixed(2)+'</b></label>').join('')+'</section>'+
 '<section class="card estimate"><span class="smallcaps">ESTIMATED NET MARKS</span><div class="bigvalue" id="estimated">'+fmt(score)+'<em> / 100</em></div><label for="rate">Effective scoring rate <b id="rate-label">'+view.rate+'%</b></label><input type="range" id="rate" min="30" max="100" value="'+view.rate+'"><p>Assume a net rate after errors, unanswered questions and penalties.</p><div class="minirow"><span>Historical coverage</span><b>'+fmt(coverage)+' marks</b></div><div class="minirow"><span>Remaining coverage</span><b>'+fmt(100-coverage)+' marks</b></div><label class="minirow">Target marks <input id="score-target" type="number" min="0" max="100" value="'+state.prefs.target+'"></label><p id="target-gap">'+(gap>0?fmt(gap)+' marks below target':'Target covered by this scenario')+'</p></section></div>'+
 '<section class="card"><h2>Practice-paper marking</h2><p>Enter counts for MCQs and total earned marks for fully correct MSQs and NATs. Wrong MCQs deduct one-third of their value. MSQ and NAT have zero negative marking. MSQs earn no partial credit.</p><div class="formgrid">'+['Correct 1-mark MCQs','Wrong 1-mark MCQs','Correct 2-mark MCQs','Wrong 2-mark MCQs','Earned MSQ marks','Earned NAT marks'].map((l,i)=>'<label>'+l+'<input type="number" data-raw="'+i+'" min="0" max="100" step="1" value="'+esc(view.raw[i])+'"></label>').join('')+'</div><h3 id="raw-result">Raw marks · '+fmt(rawMarks(view.raw)??0)+'</h3></section>'+cumulative()+'<p class="note">'+disclaimer+'</p>';
}

