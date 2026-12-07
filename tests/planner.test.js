import test from 'node:test';
import assert from 'node:assert/strict';
import {subjects,ranked,rank,papers,sum,marksFor} from '../src/data.js';
import {topics,topicsOf} from '../src/syllabus.js';
import {todayIST,fresh,metrics,estimate,rawMarks,buildPlan,changeProgress,captureBaseline,addDays,streak,remainingMinutes} from '../src/engine.js';
import {validate,readState,KEY} from '../src/storage.js';
const day='2026-12-07';
const setup=(days=60)=>{const state=fresh(day);state.prefs.exam=addDays(day,days);return state;};
const ids=id=>topicsOf(id).map(t=>t.id);
const sessions=p=>p.days.flatMap(d=>d.tasks);
const finish=(s,id,opts={})=>changeProgress(s,ids(id),'learn',true,{day,...opts});
for(const [i,paper] of papers.entries())test(paper+' totals 65 questions and 100 marks',()=>{
 assert.equal(sum(subjects.map(s=>s.marks[i])),100);assert.equal(sum(subjects.map(s=>s.questions[i])),65);
 for(const s of subjects){assert.ok(s.marks[i]>=s.questions[i]&&s.marks[i]<=2*s.questions[i]);}
});
test('rank ties, exact cumulative means and model outputs',()=>{
 assert.deepEqual(ranked.map(rank),[1,2,3,4,5,5,7,8,9,10,11]);
 assert.deepEqual(ranked.map((_,i)=>+marksFor(ranked.slice(0,i+1).map(s=>s.id)).toFixed(2)),[15,28.67,38.83,48,56,64,71.83,79.33,86.67,93.5,100]);
 assert.equal(estimate([],80),0);assert.equal(estimate(ranked.map(s=>s.id),80),80);
 assert.equal(estimate(ranked.slice(0,6).map(s=>s.id),80),51.2);
});
test('raw paper penalties, impossible marks, incomplete MSQ assumption',()=>{
 assert.equal(rawMarks([15,3,20,3,8,4]),64);assert.equal(rawMarks([0,3,0,3,0,0]),-3);
 for(const vals of [[31,0,0,0,0,0],[0,0,36,0,0,0],[0,1.5,0,0,0,0],[0,0,0,0,-2,0],[30,0,0,0,1,1],[0,0,0,0,70,31]])assert.equal(rawMarks(vals),null);
 assert.equal(rawMarks([30,0,35,0,0,0]),100);
});
test('unique stable topic IDs, zero defaults, one-topic weighted coverage',()=>{
 assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
 const s=setup(),t=topicsOf('db')[0];assert.equal(metrics(s).learn,0);
 changeProgress(s,[t.id],'learn',true,{day});assert.equal(metrics(s).learn,1);
 assert.equal(metrics(s).covered,7.5/ids('db').length);
});
test('hierarchical subject toggles preserve independent dimensions',()=>{
 const s=setup(),t=ids('db')[0];changeProgress(s,[t],'practice',true,{day});finish(s,'db');
 assert.deepEqual(metrics(s).completed,['db']);assert.equal(metrics(s).practice,1);assert.equal(metrics(s).revise,0);
 changeProgress(s,[t],'learn',false,{day});assert.deepEqual(metrics(s).completed,[]);
 assert.equal(s.finished.db,undefined);changeProgress(s,ids('db'),'learn',false,{day});assert.equal(metrics(s).practice,1);
});
for(const n of [60,45,30,1])test(n+'-day adaptive calendar stays within budget',()=>{
 const s=setup(n),p=buildPlan(s,day);assert.equal(p.days.length,n);
 assert.equal(p.days.at(-1).date,addDays(s.prefs.exam,-1));assert.deepEqual(p,buildPlan(s,day));
 for(const d of p.days){assert.ok(d.tasks.every(t=>t.minutes>0));assert.ok(sum(d.tasks.map(t=>t.minutes))<=480);}
 if(n<45)assert.ok(p.unscheduled>0);if(n===60)assert.equal(p.unscheduled,0);
});
test('five precompleted subjects produce no conceptual sessions, streak or awards',()=>{
 const s=setup(),done=['db','dl','pds','ga','math'];done.forEach(id=>finish(s,id,{prior:true}));
 assert.equal(streak(s,day),0);assert.equal(s.history.length,0);assert.equal(Object.keys(s.awards).length,0);
 assert.ok(sessions(buildPlan(s,day)).every(t=>t.phase!=='learn'||!done.includes(t.subject)));
});
test('early finish on day two against day three: one day saved once, baseline survives reload',()=>{
 const s=setup();s.prefs.effort.db=16;captureBaseline(s,day);assert.equal(s.baseline.deadline.db,addDays(day,2));
 const before=structuredClone(s.baseline),actual=addDays(day,1);const notices=finish(s,'db',{day:actual});
 assert.equal(s.finished.db.saved,1);assert.ok(notices.some(t=>t.includes('early')));assert.deepEqual(finish(s,'db',{day:actual}),[]);
 const restored=validate(JSON.parse(JSON.stringify(s)));assert.deepEqual(restored.baseline,before);assert.equal(restored.finished.db.saved,1);
 const p=buildPlan(restored,actual);assert.ok(!sessions(p).some(t=>t.phase==='learn'&&t.subject==='db'));assert.ok(p.days[0].tasks.some(t=>t.subject==='dl'));
});
test('late return forecasts new deadlines without rewriting baseline',()=>{
 const s=setup();captureBaseline(s,day);const old=s.baseline.deadline.db;
 const p=buildPlan(s,addDays(day,7));assert.equal(p.days.length,53);assert.ok(p.deadline.db>old);assert.equal(s.baseline.deadline.db,old);
 finish(s,'db',{day:addDays(old,2)});assert.equal(s.finished.db.saved,0);
});
test('halving hours, rest days, future start and past exam',()=>{
 const s=setup(),a=buildPlan(s,day);s.prefs.hours=4;const b=buildPlan(s,day);assert.equal(b.capacity,a.capacity/2);assert.ok(b.unscheduled>0);
 s.prefs.rest=[1];assert.deepEqual(buildPlan(s,day).days[0].tasks,[]);s.prefs.start=addDays(day,2);assert.equal(buildPlan(s,day).days[0].date,s.prefs.start);
 s.prefs.exam=day;assert.equal(buildPlan(s,day).days.length,0);
});
test('all concepts completed transitions to practice, revision and mocks',()=>{
 const s=setup();subjects.forEach(v=>finish(s,v.id,{prior:true}));const p=buildPlan(s,day),k=new Set(sessions(p).map(t=>t.phase));
 assert.deepEqual([...k].sort(),['mock','practice','revise']);assert.equal(metrics(s).covered,100);
});
test('partial sessions save minutes and daily budget without completing the concept',()=>{
 const s=setup(),t=buildPlan(s,day).days[0].tasks[0],topic=topics.find(x=>x.id===t.id);assert.ok(t.split);
 const before=remainingMinutes(s,topic,'learn');changeProgress(s,[t.id],'learn',true,{day,partial:true,minutes:t.minutes});
 assert.equal(metrics(s).learn,0);assert.equal(remainingMinutes(s,topic,'learn'),before-t.minutes);
 const today=buildPlan(s,day).days[0];assert.equal(sum(today.tasks.map(j=>j.minutes)),480-t.minutes);
 assert.ok(!today.tasks.some(j=>j.subject==='ga'));
});
test('rest day preserves streak, missed study day breaks it',()=>{
 const s=setup();s.prefs.rest=[6,0];for(const [i,d] of ['2026-12-04',day].entries())changeProgress(s,[topics[i].id],'learn',true,{day:d});
 assert.equal(streak(s,day),2);assert.equal(streak(s,addDays(day,2)),0);
});
test('IST date changes at 18:30 UTC, not at host midnight',()=>{
 assert.equal(todayIST(new Date('2026-12-07T18:29:59Z')),day);assert.equal(todayIST(new Date('2026-12-07T18:30:00Z')),addDays(day,1));
});
test('backup validation, malformed storage recovery and unavailable storage',()=>{
 const s=setup();captureBaseline(s,day);finish(s,'db');const next=validate(JSON.parse(JSON.stringify(s)));assert.deepEqual(next.progress,s.progress);
 assert.throws(()=>validate({...s,version:5}));assert.throws(()=>validate({...s,prefs:{...s.prefs,exam:'2027-02-31'}}));
 let copy;globalThis.localStorage={getItem:()=>'{bad',setItem:(k,v)=>{copy=[k,v];}};
 assert.match(readState().message,/recovery/);assert.deepEqual(copy,[KEY+'-recovery','{bad']);
 globalThis.localStorage={getItem:()=>{throw Error();}};assert.match(readState().message,/unavailable/);delete globalThis.localStorage;
});

