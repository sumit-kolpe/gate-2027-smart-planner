// Published classifications. Order of cells: 2024 S1 through 2026 S2.
export const papers = ['2024 S1','2024 S2','2025 S1','2025 S2','2026 S1','2026 S2'];
// id, title, short name, marks, question counts, long-term mean, estimated hours
const rows = [
 ['ga','General Aptitude','Aptitude',[15,15,15,15,15,15],[10,10,10,10,10,10],15,23],
 ['math','Engineering Mathematics','Mathematics',[14,13,15,12,15,13],[10,9,10,8,10,9],16.3,52],
 ['pds','Programming & Data Structures','Programming & DS',[8,10,9,12,12,10],[5,6,6,8,8,6],10.6,40],
 ['coa','Computer Organization & Architecture','COA',[10,10,8,9,9,9],[6,6,5,5,6,5],7.3,40],
 ['algo','Algorithms','Algorithms',[7,6,9,8,8,10],[4,4,6,5,5,7],8,35],
 ['os','Operating Systems','Operating Systems',[8,8,8,7,8,9],[5,5,5,4,5,5],8.3,32],
 ['cn','Computer Networks','Networks',[9,9,6,6,8,9],[6,6,4,5,5,6],8.2,36],
 ['db','Database Management Systems','DBMS',[8,8,8,9,6,6],[6,6,5,5,4,4],7.4,20],
 ['dl','Digital Logic','Digital Logic',[6,6,8,9,8,7],[4,4,5,6,5,5],6,22],
 ['toc','Theory of Computation','TOC',[7,7,8,7,6,6],[4,4,5,5,4,4],7.6,29],
 ['cd','Compiler Design','Compiler Design',[8,8,6,6,5,6],[5,5,4,4,3,4],5.3,27]
];
export const sum = values => values.reduce((a,b)=>a+b,0);
export const order = ['ga','math','db','dl','pds','algo','os','coa','cn','toc','cd'];
export const subjects = rows.map(([id,name,short,marks,questions,long,hours])=>({id,name,short,marks,questions,long,hours,mean:sum(marks)/papers.length}));
export const ranked = [...subjects].sort((a,b)=>b.mean-a.mean);
export const rank = s => 1+ranked.filter(r=>sum(r.marks)>sum(s.marks)).length;
export const byId = Object.fromEntries(subjects.map(s=>[s.id,s]));
export const marksFor = ids => sum(subjects.filter(s=>ids.includes(s.id)).map(s=>sum(s.marks)))/papers.length;
export const priorityLabels = ['Very high','High','Medium','Additional coverage'];
export const moduleMeans = {'Discrete mathematics':34/6,'Probability & statistics':22/6,'Linear algebra':17/6,'Calculus':10/6};
export const reasons = {
 ga:'Short daily sessions build speed across the fixed 15-mark aptitude section.',
 math:'Work through discrete mathematics first to prepare for graphs and formal languages.',
 db:'A compact syllabus and recurring SQL, normalization and transaction problems make DBMS a practical first core subject.',
 dl:'Boolean simplification and circuit design lay the groundwork for computer architecture.',
 pds:'C tracing, pointers and trees prepare you for algorithm analysis.',
 algo:'Build on programming and graph fundamentals to reason about cost and correctness.',
 os:'Scheduling, synchronization and virtual memory recur across operating systems papers.',
 coa:'Digital logic supports the ALU, control-unit and memory design topics.',
 cn:'Prioritize IPv4, routing and TCP under the revised network syllabus.',
 toc:'Automata and grammars prepare you for parsing and compiler design.',
 cd:'Connect formal grammars with parsers, code generation and optimization.'
};
export const sources = [
 ['2027 exam dates','IIT Madras','https://gate2027.iitm.ac.in/important_dates'],
 ['Paper pattern and marking rules','IIT Madras','https://gate2027.iitm.ac.in/question_paper_pattern'],
 ['Historical papers and answer keys','IIT Madras','https://gate2027.iitm.ac.in/download'],
 ['2027 CS syllabus','IIT Madras','https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf'],
 ['2027 General Aptitude syllabus','IIT Madras','https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf'],
 ['2026 CS syllabus','IIT Guwahati','https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/CS_2026_Syllabus.pdf'],
 ['Six-paper marks and question classifications','ProSyllabus','https://www.prosyllabus.com/hub/gate-cs-topic-wise-weightage'],
 ['25-paper long-term averages, 2012–2026','Practice PYQ','https://practicepyq.com/blog/gate-cse-subject-wise-weightage'],
 ['Mathematics module breakdown','Lemyte','https://lemyte.com/gate/blog/gate-cs-weightage'],
 ['Alternative subject classifications','GATEiit','https://gateiit.in/gate-cse/pyq/analysis'],
 ['2027 syllabus comparison','ProSyllabus','https://www.prosyllabus.com/hub/gate-cs-syllabus-changes-explained']
];

