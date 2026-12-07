import { subjects, byId, ranked, reasons } from './data.js';
import { topics, topicsOf } from './syllabus.js';
import { metrics, fraction, dayDiff, streak } from './engine.js';
import {icon,esc,pct,fmt,bar,tag,link,duration,taskRow,dateText} from './ui.js';
const quotes=['Focus on what you can complete today.','Consistency matters more than motivation.','Every concept you master brings you one step closer to your goal.','Small progress every day creates extraordinary results.','Your future is being built one concept at a time.'];
function terrain(){
 const pos=(x,y)=>{
   const peak=(cx,cy,wx,wy,h)=>h*Math.exp(-((x-cx)**2/wx+(y-cy)**2/wy));
   const height=peak(15,8,22,42,77)+peak(7,12,14,26,46)+peak(21,16,15,21,40);
   return [(x*12+y*8-80).toFixed(1),(122+y*3-x*.9-height).toFixed(1)].join(',');
 };
 const lines=[];
 for(let y=0;y<=20;y++)lines.push(Array.from({length:31},(_,x)=>pos(x,y)).join(' '));
 for(let x=0;x<=30;x++)lines.push(Array.from({length:21},(_,y)=>pos(x,y)).join(' '));
 return '<svg class="terrain" aria-hidden="true" viewBox="0 0 440 200" preserveAspectRatio="xMidYMid slice">'+lines.map(l=>'<polyline points="'+l+'"/>').join('')+'</svg>';
}
const landscape=terrain();
function metric(title,val,caption,glyph,color,progress,href){
 return '<a class="metric" href="'+href+'"><span class="metric-top"><span class="iconbox '+color+'">'+icon(glyph)+'</span><span>'+title+'</span></span><strong>'+val+'</strong><small>'+caption+'</small>'+bar(progress,color)+'</a>';
}
export function scheduleStatus(state,plan,day){
 if(day>=state.prefs.exam)return 'Target reached';
 if(day<state.prefs.start)return 'Upcoming';
 const overdue=Object.entries(state.baseline?.deadline||{}).filter(([id,d])=>d<day&&fraction(state,id)<1);
 if(plan.unscheduled||overdue.some(([,d])=>dayDiff(d,day)>2))return 'Needs attention';
 if(overdue.length)return 'Slightly behind';
 if(Object.values(state.finished).some(r=>r.saved>0))return 'Ahead of schedule';
 return 'On track';
}
export function dashboard(state,plan,day){
 const m=metrics(state),n=topics.length,learn=pct(m.learn,n),status=scheduleStatus(state,plan,day);
 const today=plan.days.find(d=>d.date===day), all=today?.tasks||[];
 const focus=all.find(t=>t.phase==='learn'&&!['ga','math'].includes(t.subject))||all.find(t=>t.phase==='learn')||all[0];
 const recommended=plan.days.flatMap(d=>d.tasks).find(t=>t.phase==='learn'&&!['ga','math'].includes(t.subject));
 const relevant=focus?[...all.filter(t=>t.subject===focus.subject&&t.phase===focus.phase),...all.filter(t=>t.subject!==focus.subject||t.phase!==focus.phase)]:[];
 const hist=state.history.filter(h=>h.date===day&&h.minutes>0);
 const days=Math.max(0,dayDiff(day,state.prefs.exam));
 return '<div class="pageintro"><div><h1>Preparation dashboard</h1><p>Your progress, priorities and study plan in one place.</p></div>'+link('#settings',icon('settings',16)+' Quick setup','btn secondary')+'</div>'+
 '<section class="hero">'+landscape+'<div class="herocopy"><span class="eyebrow"><i></i> GATE CS · 2027</span><h2>Your GATE 2027 journey<br>starts here!</h2><p>'+quotes[Math.abs(Math.floor(Date.parse(day)/86400000))%quotes.length]+'</p></div><div class="countbox"><div class="counttitle">'+icon('clock',15)+' Exam countdown</div><div id="countdown"></div><a href="#settings">'+dateText(state.prefs.exam,{day:'numeric',month:'short',year:'numeric'})+' · '+state.prefs.time+' IST · '+(state.prefs.exam==='2027-02-06'?'Provisional':'Personal target')+'</a></div></section>'+
 '<div class="overviewhead"><h2>Preparation overview</h2><span class="status"><i></i>'+status+'</span></div>'+
 '<div class="metrics">'+metric('Syllabus completion',learn+'<em>%</em>','Concepts learned','book','blue',learn,'#tracker')+
 metric('Subjects completed',m.completed.length+'<em> / 11</em>','Fully covered subjects','layers','violet',pct(m.completed.length,11),'#tracker')+
 metric('Topics completed',m.learn+'<em> / '+n+'</em>','Across the CS syllabus','list','teal',learn,'#tracker')+
 metric('Historical coverage',fmt(m.covered)+'<em> / 100</em>','Estimated marks covered','target','amber',m.covered,'#calc')+'</div>'+
 '<div class="dashgrid"><section class="card mission"><header class="cardhead"><div class="headline"><span class="iconbox blue">'+icon('plan')+'</span><h2>Today’s study plan</h2></div>'+link('#plan','View plan')+'</header>'+
 (focus?'<div class="focus"><span class="smallcaps">CURRENT FOCUS</span><strong>'+esc(focus.subject?byId[focus.subject].name:'Exam readiness')+'</strong><small>'+icon('clock',14)+' '+duration(all.reduce((a,t)=>a+t.minutes,0))+' remaining today</small></div>':
 '<p class="empty">'+(today?.rest?'Rest day. Your next sessions are in the study plan.':day>=state.prefs.exam?'Your exam target has arrived. Your preparation record is available below.':day<state.prefs.start?'Your plan begins on '+dateText(state.prefs.start)+'.':'Today’s scheduled time is complete.')+'</p>')+
 relevant.slice(0,4).map(t=>taskRow(t)).join('')+(all.length>4?link('#plan','See all '+all.length+' sessions','footlink'):'')+
 (hist.length?'<small class="historynote">'+hist.length+' session'+(hist.length>1?'s':'')+' logged today</small>':'')+'</section>'+
 '<section class="card"><header class="cardhead"><div class="headline"><span class="iconbox violet">'+icon('weight')+'</span><h2>Subject weightage</h2></div></header><p class="cardhint">Average marks across six recent papers</p><div class="rankbars">'+ranked.slice(0,5).map(s=>'<a href="#weight"><span>'+esc(s.short)+'</span><b>'+s.mean.toFixed(2)+'</b>'+bar(s.mean/15*100)+'</a>').join('')+'</div>'+link('#weight','Explore weightage analysis','footlink')+'</section></div>'+
 '<div class="dashgrid"><section class="card"><header class="cardhead"><h2>Next recommended subject</h2>'+icon('compass')+'</header>'+(recommended?'<h3>'+byId[recommended.subject].name+'</h3><p>'+reasons[recommended.subject]+'</p><p>'+fmt(byId[recommended.subject].mean)+' historical marks · '+fmt(state.prefs.effort[recommended.subject]*(1-fraction(state,recommended.subject)))+' estimated hours left</p><p>'+topicsOf(recommended.subject).filter(t=>!state.progress[t.id]?.learn).sort((a,b)=>a.priority-b.priority).slice(0,3).map(t=>esc(t.label)).join(' · ')+'</p>'+link('#tracker/'+recommended.subject,'Open subject'):'<p>'+(!days?'Your target date has arrived.':m.learn===n?'Conceptual syllabus complete. Continue with PYQs, mocks and revision.':'See the calendar for available study time.')+'</p>')+'</section>'+
 '<section class="card"><h2>Practice & revision</h2>'+[['practice','PYQs practiced'],['revise','Topics revised']].map(([k,l])=>'<div class="minirow"><span>'+l+'</span><b>'+pct(m[k],n)+'%</b></div>'+bar(pct(m[k],n),k==='revise'?'violet':'teal')).join('')+'<div class="minirow"><span>'+icon('fire',15)+' Study streak</span><b>'+streak(state,day)+' days</b></div><small>'+days+' calendar days to your target</small></section></div>'+
 (state.prefs.personal?'<p class="dedication">'+icon('heart',15)+' Specially designed for Samu, with love from Sumit 🩷</p>':'')+
 '<p class="tagline">Study Smarter. Stay Consistent. Score Higher.</p>';
}

