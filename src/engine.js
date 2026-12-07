import { subjects, byId, order, sum, marksFor, papers } from './data.js';
import { topics, topicsOf, topicById } from './syllabus.js';

export const DAY = 86400000;
export const todayIST = (now=new Date()) => new Date(+now+19800000).toISOString().slice(0,10);
export const dayDiff = (a,b) => Math.round((Date.parse(b)-Date.parse(a))/DAY);
export const addDays = (date,n) => new Date(Date.parse(date)+n*DAY).toISOString().slice(0,10);
export const weekday = day => new Date(day).getUTCDay();
export const phases = ['learn','practice','revise'];
export const phaseName = {learn:'Concept learning',practice:'PYQ practice',revise:'Revision',mock:'Exam readiness'};
export const count = (state,list,phase) => list.filter(t=>state.progress[t.id]?.[phase]).length;
export const fraction = (state,id,phase='learn') => count(state,topicsOf(id),phase)/topicsOf(id).length;
export function metrics(state) {
  const completed=subjects.filter(s=>fraction(state,s.id)===1).map(s=>s.id);
  return {completed,learn:count(state,topics,'learn'),practice:count(state,topics,'practice'),revise:count(state,topics,'revise'),
    covered:sum(subjects.map(s=>sum(s.marks)*fraction(state,s.id)))/papers.length};
}
export const estimate = (ids,rate) => marksFor(ids)*Math.min(100,Math.max(30,rate))/100;
export function rawMarks(values) {
  if(values.length!==6 || values.some(n=>!Number.isInteger(n)||n<0)) return null;
  const [right1,wrong1,right2,wrong2,msq,nat]=values;
  const one=right1+wrong1, two=right2+wrong2;
  // 65 questions and 100 marks imply exactly 30 one-mark and 35 two-mark items.
  if(one>30 || two>35 || one+2*two+msq+nat>100) return null;
  const oddSingles=(msq%2)+(nat%2);
  if(oddSingles>30-one || Math.max(oddSingles,msq+nat-2*(35-two))>30-one) return null;
  return right1+2*right2+msq+nat-(wrong1+2*wrong2)/3;
}
/** @returns {import('./types.js').PlannerState} */
export function fresh(day=todayIST()) {
  return {version:1,prefs:{name:'Samu',personal:true,theme:'light',exam:'2027-02-06',time:'09:30',start:day,hours:8,
    rest:[],target:70,mode:'full',effort:Object.fromEntries(subjects.map(s=>[s.id,s.hours]))},
    progress:{},baseline:null,history:[],finished:{},awards:{},adaptive:null};
}
const queuesBySubject = Object.fromEntries(subjects.map(s=>[s.id,topicsOf(s.id)]));
export function remainingMinutes(state,t,phase) {
  if(state.progress[t.id]?.[phase]) return 0;
  const base=60*state.prefs.effort[t.subject]/queuesBySubject[t.subject].length;
  const minutes=phase==='learn'?Math.max(5,Math.round(base)):phase==='practice'?30:15;
  return Math.max(1,minutes-(state.progress[t.id]?.partial?.[phase]||0));
}
/** @param {import('./types.js').PlannerState} state @returns {import('./types.js').Plan} */
export function buildPlan(state,day=todayIST()) {
  const p=state.prefs, start=day>p.start?day:p.start;
  const horizon=Math.max(0,dayDiff(start,p.exam)), daily=Math.round(p.hours*60);
  const dates=Array.from({length:horizon},(_,i)=>addDays(start,i));
  const work=dates.filter(d=>!p.rest.includes(weekday(d)));
  const spent=sum(state.history.filter(h=>h.date===day).map(h=>h.minutes));
  const capacity=work.length*daily-(work.includes(day)?Math.min(spent,daily):0);
  const remaining=sum(topics.map(t=>remainingMinutes(state,t,'learn')));
  const pressure=remaining>capacity*.86, deadline={}, days=[];
  const done=new Set(topics.filter(t=>state.progress[t.id]?.learn).map(t=>t.id));
  const phaseLists={};
  for(const phase of phases) phaseLists[phase]=Object.fromEntries(subjects.map(s=>[s.id,
    queuesBySubject[s.id].filter(t=>!state.progress[t.id]?.[phase]).map(t=>({t,left:remainingMinutes(state,t,phase)}))
    .sort((a,b)=>{
      if(s.id==='math' && phase==='learn'){
        const modules=['Discrete mathematics','Probability & statistics','Linear algebra','Calculus'];
        const group=modules.indexOf(a.t.group)-modules.indexOf(b.t.group);
        if(group)return group;
      }
      return a.t.priority-b.t.priority;
    })]));
  function nextSubject(ids) {
    const score=id=>{
      const queue=phaseLists.learn[id], s=byId[id];
      const prerequisites={algo:['pds','math'],coa:['dl'],toc:['math'],cd:['toc']}[id]||[];
      const open=prerequisites.some(key=>key==='math'?phaseLists.learn.math.some(j=>/graph-|propositional-logic/.test(j.t.id)):phaseLists.learn[key].length);
      const yieldPerHour=s.mean/(p.effort[id]||s.hours);
      return (pressure||p.mode==='weight'?6:1.1)*yieldPerHour+(11-order.indexOf(id))*(pressure?.18:.8)
        +(3-(queue[0]?.t.priority??3))*.35-(open?10:0);
    };
    return ids.filter(id=>phaseLists.learn[id].length).sort((a,b)=>score(b)-score(a))[0];
  }
  let workIndex=0;
  for(const date of dates){
    const tasks=[];
    const rest=p.rest.includes(weekday(date));
    const budget=rest?0:Math.max(0,daily-(date===day?spent:0));
    let left=budget;
    function allocate(id,phase,allowance){
      const queue=phaseLists[phase][id];
      let available=Math.min(left,Math.max(0,allowance));
      for(let i=0;i<queue.length && available>0;){
        const job=queue[i];
        if(phase!=='learn'&&!done.has(job.t.id)){i++;continue;}
        const minutes=Math.min(job.left,available);
        available-=minutes; left-=minutes; job.left-=minutes;
        tasks.push({subject:id,id:job.t.id,phase,minutes,split:job.left>0});
        if(job.left>0) break;
        queue.splice(i,1);
        if(phase==='learn'){done.add(job.t.id);if(!queue.length)deadline[id]=date;}
      }
    }
    const pending=done.size<topics.length;
    const buffer=work.length-workIndex<=Math.max(1,Math.floor(work.length*.08));
    if(!rest && budget){
      if(pending){
        for(const [id,minutes] of [['ga',30],['math',60]]) {
          const phase=phaseLists.learn[id].length?'learn':'practice';
          const logged=date===day?sum(state.history.filter(h=>h.date===date && topicById[h.id]?.subject===id).map(h=>h.minutes)):0;
          allocate(id,phase,Math.max(0,Math.min(minutes,Math.floor(daily*(id==='ga'?.13:.22)))-logged));
        }
        const reserve=Math.min(left,Math.round(budget*(buffer?.22:pressure?.02:done.size/topics.length*.10)));
        while(left>reserve){
          const core=nextSubject(order.slice(2))||nextSubject(['math','ga']);
          if(!core)break;
          allocate(core,'learn',left-reserve);
        }
      }
      if(!pending && left && (workIndex%5===0||buffer) && !(date===day && state.history.some(h=>h.date===day&&h.phase==='mock'))){
        const minutes=Math.min(left,180);
        tasks.push({id:minutes===180?'Timed full-length paper':'Timed mixed question set',phase:'mock',minutes,subject:null});left-=minutes;
      }
      const revisionBudget=Math.ceil(left*(buffer?.6:.3));
      let used=0;
      for(const id of order){const before=left;allocate(id,'revise',revisionBudget-used);used+=before-left;}
      for(const id of order)allocate(id,'practice',left);
      for(const id of order)allocate(id,'revise',left);
      while(left>0 && done.size<topics.length){const id=nextSubject(order);if(!id)break;allocate(id,'learn',left);}
      if(left>0){tasks.push({id:buffer?'Review formulas, weak topics and exam strategy':'Review errors and reattempt difficult PYQs',phase:'mock',minutes:left,subject:null});}
    }
    if(!rest)workIndex++;
    days.push({date,rest,tasks});
  }
  return {asOf:day,days,deadline,capacity,remaining,pressure,unscheduled:topics.length-done.size};
}
export function captureBaseline(state,day=todayIST()) {
  const plan=buildPlan(state,day);
  state.baseline={date:day,deadline:{...plan.deadline},hours:state.prefs.hours,rest:[...state.prefs.rest],days:plan.days.map(d=>({date:d.date,tasks:d.tasks.filter(t=>t.phase==='learn')}))};
}
export function savedWorkdays(state,actual,planned){
  let n=0;
  for(let d=addDays(actual,1);d<=planned;d=addDays(d,1))if(!state.baseline.rest.includes(weekday(d)))n++;
  return n;
}
export function changeProgress(state,ids,phase,on,{day=todayIST(),prior=false,minutes=0,partial=false}={}) {
  if(!phases.includes(phase))return [];
  const changed=new Set(), messages=[];
  const before=metrics(state);
  for(const id of ids){
    if(!topicById[id])continue;
    const record=state.progress[id]||{};
    if(Boolean(record[phase])===on)continue;
    changed.add(topicById[id].subject);
    if(on && partial){record.partial={...record.partial,[phase]:(record.partial?.[phase]||0)+minutes};}
    else if(on){record[phase]=prior?'prior':day;if(record.partial)delete record.partial[phase];}
    else{delete record[phase];if(record.partial)delete record.partial[phase];}
    state.progress[id]=record;
    if(on&&!prior)state.history.push({id,phase,date:day,minutes:ids.length===1?minutes:0});
  }
  for(const id of changed){
    if(phase!=='learn')continue;
    if(fraction(state,id)<1){delete state.finished[id];continue;}
    if(state.finished[id])continue;
    const due=state.baseline?.deadline[id],saved=!prior&&due&&day<due?savedWorkdays(state,day,due):0;
    state.finished[id]={date:prior?'prior':day,saved};
    if(saved && !state.awards['early-'+id]){state.awards['early-'+id]=day;messages.push(byId[id].short+' finished '+saved+' study day'+(saved===1?'':'s')+' early. Your remaining plan has been updated.');}
  }
  if(!prior && on && changed.size){
    const m=metrics(state), achievements=[['first-topic',before.learn===0&&m.learn>0,'First concept learned!'],['first-subject',before.completed.length===0&&m.completed.length>0,'First subject complete!'],
      ...[10,25,50,75,100].map(n=>['learn-'+n,before.learn*100/topics.length<n&&m.learn*100/topics.length>=n,n+'% conceptual coverage reached!']),
      ['first-practice',before.practice===0&&m.practice>0,'First PYQ practice recorded!'],['first-revision',before.revise===0&&m.revise>0,'First revision recorded!'],['streak-3',streak(state,day)>=3,'Three study days in a row!']];
    for(const [key,ok,msg] of achievements)if(ok&&!state.awards[key]){state.awards[key]=day;messages.push(msg);}
  }
  return messages;
}
export function streak(state,day=todayIST()){
 const active=new Set(state.history.map(h=>h.date));let n=0;
 if(!active.size)return 0;
 const first=[...active].sort()[0];
 for(let d=day;d>=first;d=addDays(d,-1)){
   if(active.has(d))n++;
   else if(d!==day && !state.prefs.rest.includes(weekday(d)))break;
 }
 return n;
}

