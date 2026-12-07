import { fresh, phases } from './engine.js';
import { subjects, byId } from './data.js';
import { topicById } from './syllabus.js';
export const KEY='gate2027-preparation-planner-v1';
const object = x => !!x && typeof x==='object' && !Array.isArray(x);
const number = (n,min,max) => Number.isFinite(n)&&n>=min&&n<=max;
export const isDate = s => typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
export const isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const dateOrPrior = d=>d==='prior'||isDate(d);
const known = id=>Object.hasOwn(topicById,id);
const knownSubject = id=>Object.hasOwn(byId,id);
export function validate(raw){
  if(!object(raw)||raw.version!==1||!object(raw.prefs)||!object(raw.progress)) throw Error('This file is not a supported version 1 planner backup.');
  const out=fresh(), p=raw.prefs;
  for(const k of ['exam','start'])if(!isDate(p[k]))throw Error('Invalid date in backup.');
  if(!number(p.hours,.5,16)||!number(p.target,0,100)||!isTime(p.time??'09:30'))throw Error('Invalid planning preferences.');
  if(!Array.isArray(p.rest)||p.rest.some(n=>!Number.isInteger(n)||!number(n,0,6)))throw Error('Invalid rest days.');
  Object.assign(out.prefs,{exam:p.exam,start:p.start,time:p.time??'09:30',name:String(p.name??'Samu').slice(0,40),hours:p.hours,target:p.target,
    rest:[...new Set(p.rest)],theme:p.theme==='dark'?'dark':'light',personal:p.personal!==false,mode:p.mode==='weight'?'weight':'full'});
  for(const s of subjects)if(number(p.effort?.[s.id],1,250))out.prefs.effort[s.id]=p.effort[s.id];
  for(const [id,rec] of Object.entries(raw.progress)){
    if(!known(id))continue;
    if(!object(rec))throw Error('Invalid topic record.');
    out.progress[id]={};
    for(const phase of phases){
      if(rec[phase]!==undefined && !dateOrPrior(rec[phase]))throw Error('Invalid topic completion date.');
      if(rec[phase])out.progress[id][phase]=rec[phase];
      if(number(rec.partial?.[phase],1,15000))(out.progress[id].partial??={})[phase]=rec.partial[phase];
    }
  }
  if(raw.history!==undefined&&!Array.isArray(raw.history))throw Error('Invalid activity history.');
  out.history=(raw.history||[]).filter(h=>object(h)&&isDate(h.date)&&number(h.minutes,0,15000)&&
    ((known(h.id)&&phases.includes(h.phase))||(h.phase==='mock'&&typeof h.id==='string'&&h.id.length<100)))
    .map(({date,id,phase,minutes})=>({date,id,phase,minutes}));
  for(const [id,v] of Object.entries(raw.finished||{}))if(knownSubject(id)&&dateOrPrior(v?.date)&&number(v.saved,0,36525))out.finished[id]={date:v.date,saved:v.saved};
  for(const [id,v] of Object.entries(raw.awards||{}))if(/^(first-(topic|subject|practice|revision)|learn-(10|25|50|75|100)|early-[a-z]+|streak-3)$/.test(id)&&isDate(v))out.awards[id]=v;
  const b=raw.baseline;
  if(b && isDate(b.date)&&object(b.deadline)&&Array.isArray(b.days)&&number(b.hours,.5,16)){
    out.baseline={date:b.date,hours:b.hours,rest:(Array.isArray(b.rest)?b.rest:[]).filter(n=>Number.isInteger(n)&&number(n,0,6)),
      deadline:Object.fromEntries(Object.entries(b.deadline).filter(([id,d])=>knownSubject(id)&&isDate(d))),
      days:b.days.filter(d=>isDate(d?.date)&&Array.isArray(d.tasks)).map(d=>({date:d.date,tasks:d.tasks.filter(t=>t?.phase==='learn'&&known(t.id)&&number(t.minutes,1,15000)).map(t=>({id:t.id,subject:topicById[t.id].subject,phase:'learn',minutes:t.minutes,split:!!t.split}))}))};
  }
  // Adaptive plans are derived. Rebuild on load to handle new dates and syllabus releases.
  return out;
}
export function readState(){
 try{
   const raw=localStorage.getItem(KEY);
   if(!raw)return {state:fresh(),message:''};
   try{return {state:validate(JSON.parse(raw)),message:''};}
   catch{localStorage.setItem(KEY+'-recovery',raw);return {state:fresh(),message:'The previous save could not be read. A recovery copy was preserved in this browser.'};}
 }catch{return {state:fresh(),message:'Browser storage is unavailable. Export a backup before closing this page.'};}
}

