import {byId} from './data.js';
import {topicById} from './syllabus.js';
import {phaseName} from './engine.js';
export const esc = x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 logo:'M2 17 9 5h5L7 17zm9 0 7-12h4l-7 12z',dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',tracker:'M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4z M12 6v15',
 plan:'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M7 14h3 M13 14h3',weight:'M4 20V9h3v11z M11 20V4h3v16z M18 20v-8h3v8z',trends:'M3 17l6-6 4 3 8-10 M16 4h5v5',
 calc:'M5 2h14v20H5z M8 6h8 M8 11h1 M14 11h1 M8 15h1 M14 15h1 M8 18h1 M14 18h1',changes:'M5 3h9l5 5v13H5z M14 3v5h5 M8 13h8 M8 17h5',research:'M3 7l9-4 9 4-9 4z M6 9v7c4 4 8 4 12 0V9 M21 7v8',settings:'M4 7h7 M15 7h5 M4 17h2 M10 17h10 M13 4v6 M8 14v6',arrow:'M5 12h14 M14 7l5 5-5 5',chevron:'m9 5 7 7-7 7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 6v6l4 2',target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M12 12h.01',layers:'m3 7 9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5',check:'m5 12 4 4 10-10',list:'M9 6h12 M9 12h12 M9 18h12 M3 6h1 M3 12h1 M3 18h1',menu:'M3 6h18 M3 12h18 M3 18h18',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1 1 M18 18l1 1 M5 19l1-1 M18 6l1-1',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',book:'M4 3h14v18H5a2 2 0 0 1-2-2V6a3 3 0 0 1 1-3z M4 17h14 M8 7h6',db:'M20 6c0 4-16 4-16 0s16-4 16 0z M4 6v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0',flag:'M5 21V3 M5 4c4-4 9 4 14 0v9c-5 4-10-4-14 0',fire:'M13 2c2 7-3 8 1 11l3-4c7 8 1 14-5 13C2 22 2 13 8 7c0 3 1 4 2 4 2-3 3-6 3-9z',shield:'m12 2 8 4v6c0 5-6 9-8 10-2-1-8-5-8-10V6z M8 12l3 3 5-6',panel:'M3 4h18v16H3z M9 4v16',external:'M13 4h7v7 M20 4l-9 9 M8 6H4v14h14v-5',bolt:'m13 2-9 12h7l-1 8 10-13h-8z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',heart:'M12 21C-4 11 4 0 12 7c8-7 16 4 0 14z',compass:'m16 7-3 7-6 3 3-7z M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'
};
export const icon=(name,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(name==='logo'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.book)+'"/></svg>';
export const dateText=(d,options={month:'short',day:'numeric'})=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...options});
export const duration=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m';
export const pct=(n,total)=>Number((n*100/total).toFixed(1));
export const fmt=n=>Number(n.toFixed(2)).toString();
export const tag=(s,cls='')=>'<span class="tag '+cls+'">'+esc(s)+'</span>';
export const link=(url,label,cls='textlink')=>'<a class="'+cls+'" href="'+url+'">'+label+' '+icon('arrow',15)+'</a>';
export const bar=(value,cls='')=>'<span class="bar '+cls+'"><i style="width:'+Math.max(0,Math.min(100,value))+'%"></i></span>';
export const section=(title,sub='')=>'<header class="sectionhead"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div></header>';
export function taskRow(t,interactive=true,checked=false){
 const topic=topicById[t.id],label=topic?.label||t.id;
 return '<label class="task '+(checked?'checked':'')+'"><input type="checkbox" '+(checked?'checked disabled':interactive?'':'disabled')+' data-task="'+esc(t.id)+'" data-phase="'+t.phase+'" data-min="'+t.minutes+'" data-split="'+!!t.split+'" aria-label="'+esc((t.split?'Log session for ':'Complete ')+label)+'"><span class="tasktext"><b>'+esc(label)+'</b><small>'+esc(t.subject?byId[t.subject].short:'Mock & review')+' <span>·</span> '+phaseName[t.phase]+(t.split?' · partial session':'')+'</small></span><span class="time">'+icon('clock',13)+' '+duration(t.minutes)+'</span></label>';
}

