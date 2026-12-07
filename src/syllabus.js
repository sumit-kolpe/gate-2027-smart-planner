// IDs are permanent. Edit display labels independently of stored keys.
export const groups = [
  ["ga", "Verbal aptitude", [
    ["ga.english-grammar-tenses-articles-and-agreement","English grammar: tenses, articles and agreement",2],
    ["ga.parts-of-speech-adjectives-prepositions-and-conjunctions","Parts of speech, adjectives, prepositions and conjunctions",2],
    ["ga.vocabulary-idioms-and-phrases-in-context","Vocabulary, idioms and phrases in context",2],
    ["ga.reading-comprehension","Reading comprehension",0],
    ["ga.narrative-sequencing","Narrative sequencing",2]
  ]],
  ["ga", "Quantitative aptitude", [
    ["ga.percentages","Percentages",0],
    ["ga.ratios-and-proportions","Ratios and proportions",2],
    ["ga.averages","Averages",2],
    ["ga.time-and-work","Time and work",3],
    ["ga.numerical-estimation","Numerical estimation",2],
    ["ga.data-interpretation-tables-charts-maps-and-plots","Data interpretation: tables, charts, maps and plots",0],
    ["ga.powers-exponents-and-logarithms","Powers, exponents and logarithms",2],
    ["ga.permutations-and-combinations","Permutations and combinations",2],
    ["ga.number-series","Number series",2],
    ["ga.mensuration-and-geometry","Mensuration and geometry",2],
    ["ga.elementary-statistics-and-probability","Elementary statistics and probability",2]
  ]],
  ["ga", "Analytical reasoning", [
    ["ga.deduction-and-induction","Deduction and induction",2],
    ["ga.analogy","Analogy",2],
    ["ga.numerical-relations-and-reasoning","Numerical relations and reasoning",2]
  ]],
  ["ga", "Spatial aptitude", [
    ["ga.translation-rotation-scaling-and-mirroring","Translation, rotation, scaling and mirroring",2],
    ["ga.assembling-and-grouping-shapes","Assembling and grouping shapes",2],
    ["ga.paper-folding-cutting-and-patterns-in-2d-and-3d","Paper folding, cutting and patterns in 2D and 3D",2]
  ]],
  ["math", "Discrete mathematics", [
    ["math.propositional-logic","Propositional logic",0],
    ["math.first-order-logic","First-order logic",1],
    ["math.sets","Sets",2],
    ["math.relations","Relations",2],
    ["math.functions","Functions",2],
    ["math.partial-orders","Partial orders",2],
    ["math.lattices","Lattices",2],
    ["math.monoids","Monoids",3],
    ["math.groups","Groups",2],
    ["math.graph-connectivity","Graph connectivity",1],
    ["math.graph-matching","Graph matching",1],
    ["math.graph-colouring","Graph colouring",1],
    ["math.combinatorics-and-counting","Combinatorics and counting",2],
    ["math.recurrence-relations","Recurrence relations",2],
    ["math.generating-functions","Generating functions",3]
  ]],
  ["math", "Probability & statistics", [
    ["math.random-variables","Random variables",2],
    ["math.conditional-probability","Conditional probability",0],
    ["math.bayes-theorem","Bayes’ theorem",1],
    ["math.expectation-and-variance","Expectation and variance",2],
    ["math.mean-median-and-mode","Mean, median and mode",2],
    ["math.standard-deviation","Standard deviation",2],
    ["math.uniform-distribution","Uniform distribution",2],
    ["math.normal-distribution","Normal distribution",2],
    ["math.exponential-distribution","Exponential distribution",2],
    ["math.poisson-distribution","Poisson distribution",2],
    ["math.binomial-distribution","Binomial distribution",2]
  ]],
  ["math", "Linear algebra", [
    ["math.matrices","Matrices",2],
    ["math.matrix-rank","Matrix rank",1],
    ["math.determinants","Determinants",1],
    ["math.systems-of-linear-equations","Systems of linear equations",2],
    ["math.eigenvalues","Eigenvalues",2],
    ["math.eigenvectors","Eigenvectors",2],
    ["math.lu-decomposition","LU decomposition",2]
  ]],
  ["math", "Calculus", [
    ["math.limits","Limits",2],
    ["math.continuity","Continuity",2],
    ["math.differentiability","Differentiability",2],
    ["math.maxima-and-minima","Maxima and minima",2],
    ["math.mean-value-theorem","Mean value theorem",2],
    ["math.integration","Integration",2]
  ]],
  ["pds", "C programming", [
    ["pds.data-types","Data types",2],
    ["pds.operators","Operators",2],
    ["pds.conditional-statements","Conditional statements",2],
    ["pds.loops","Loops",2],
    ["pds.functions","Functions",2],
    ["pds.pointers","Pointers",0],
    ["pds.arrays-and-strings-in-c","Arrays and strings in C",2],
    ["pds.structures","Structures",2],
    ["pds.scope-and-storage","Scope and storage",3],
    ["pds.memory-management-in-c","Memory management in C",2],
    ["pds.c-program-output-tracing","C program output tracing",2]
  ]],
  ["pds", "Recursion", [
    ["pds.recursive-functions","Recursive functions",2],
    ["pds.recursive-execution-tracing","Recursive execution tracing",0],
    ["pds.recursion-and-the-call-stack","Recursion and the call stack",1]
  ]],
  ["pds", "Linear data structures", [
    ["pds.array-operations","Array operations",2],
    ["pds.linked-lists","Linked lists",2],
    ["pds.stacks","Stacks",1],
    ["pds.queues","Queues",1]
  ]],
  ["pds", "Nonlinear data structures", [
    ["pds.trees","Trees",1],
    ["pds.binary-trees","Binary trees",1],
    ["pds.tree-traversals","Tree traversals",1],
    ["pds.binary-search-trees","Binary search trees",0],
    ["pds.binary-heaps","Binary heaps",2],
    ["pds.graph-representation","Graph representation",1]
  ]],
  ["coa", "Instructions and control", [
    ["coa.instruction-sets","Instruction sets",2],
    ["coa.addressing-modes","Addressing modes",2],
    ["coa.arithmetic-and-logic-unit-design","Arithmetic and logic unit design",1],
    ["coa.hardwired-control-unit-design","Hardwired control unit design",1],
    ["coa.microprogrammed-control-unit-design","Microprogrammed control unit design",1]
  ]],
  ["coa", "Memory systems", [
    ["coa.memory-interfacing","Memory interfacing",2],
    ["coa.memory-hierarchy","Memory hierarchy",2],
    ["coa.memory-performance","Memory performance",2],
    ["coa.cache-memory","Cache memory",2],
    ["coa.direct-mapping","Direct mapping",2],
    ["coa.associative-mapping","Associative mapping",2],
    ["coa.set-associative-mapping","Set-associative mapping",2],
    ["coa.cache-performance-calculations","Cache performance calculations",0]
  ]],
  ["coa", "Pipelines and I/O", [
    ["coa.instruction-pipelining","Instruction pipelining",2],
    ["coa.pipeline-hazards","Pipeline hazards",0],
    ["coa.interrupts","Interrupts",2],
    ["coa.direct-memory-access","Direct memory access",2],
    ["coa.i-o-interfaces","I/O interfaces",2]
  ]],
  ["algo", "Complexity and fundamental algorithms", [
    ["algo.asymptotic-notation","Asymptotic notation",2],
    ["algo.worst-case-time-complexity","Worst-case time complexity",0],
    ["algo.worst-case-space-complexity","Worst-case space complexity",2],
    ["algo.recurrence-relations","Recurrence relations",2],
    ["algo.searching","Searching",1],
    ["algo.sorting","Sorting",1],
    ["algo.hashing","Hashing",2]
  ]],
  ["algo", "Algorithm design", [
    ["algo.divide-and-conquer","Divide and conquer",2],
    ["algo.greedy-methods","Greedy methods",2],
    ["algo.dynamic-programming","Dynamic programming",0]
  ]],
  ["algo", "Graph algorithms", [
    ["algo.graph-traversal-principles","Graph traversal principles",1],
    ["algo.breadth-first-search","Breadth-first search",2],
    ["algo.depth-first-search","Depth-first search",2],
    ["algo.minimum-spanning-trees","Minimum spanning trees",1],
    ["algo.prims-algorithm","Prim’s algorithm",2],
    ["algo.kruskals-algorithm","Kruskal’s algorithm",2],
    ["algo.shortest-paths","Shortest paths",2]
  ]],
  ["os", "Processes and coordination", [
    ["os.system-calls","System calls",2],
    ["os.processes","Processes",2],
    ["os.threads","Threads",2],
    ["os.inter-process-communication","Inter-process communication",2],
    ["os.concurrency","Concurrency",2],
    ["os.critical-sections","Critical sections",2],
    ["os.synchronization","Synchronization",2],
    ["os.semaphores","Semaphores",2],
    ["os.deadlocks","Deadlocks",1],
    ["os.bankers-algorithm","Banker’s algorithm",3]
  ]],
  ["os", "Scheduling and storage", [
    ["os.cpu-scheduling","CPU scheduling",0],
    ["os.i-o-scheduling","I/O scheduling",1],
    ["os.memory-management","Memory management",2],
    ["os.paging","Paging",1],
    ["os.virtual-memory","Virtual memory",0],
    ["os.page-replacement-algorithms","Page replacement algorithms",2],
    ["os.file-systems","File systems",2]
  ]],
  ["cn", "Layers and links", [
    ["cn.principles-of-layering","Principles of layering",2],
    ["cn.circuit-switching","Circuit switching",2],
    ["cn.packet-switching","Packet switching",2],
    ["cn.virtual-circuit-switching","Virtual circuit switching",2],
    ["cn.network-performance-metrics","Network performance metrics",2],
    ["cn.transmission-and-propagation-delays","Transmission and propagation delays",2],
    ["cn.error-detection","Error detection",2],
    ["cn.medium-access-control","Medium access control",2],
    ["cn.ethernet","Ethernet",2]
  ]],
  ["cn", "Routing and addressing", [
    ["cn.distance-vector-routing","Distance vector routing",1],
    ["cn.link-state-routing","Link state routing",1],
    ["cn.ipv4-addressing","IPv4 addressing",1],
    ["cn.ipv4-fragmentation","IPv4 fragmentation",1],
    ["cn.cidr-notation","CIDR notation",2],
    ["cn.subnetting","Subnetting",0],
    ["cn.network-address-translation","Network address translation",2]
  ]],
  ["cn", "Transport and applications", [
    ["cn.tcp-flow-control","TCP flow control",2],
    ["cn.tcp-congestion-control","TCP congestion control",0],
    ["cn.socket-api","Socket API",1],
    ["cn.dns","DNS",2],
    ["cn.http","HTTP",2]
  ]],
  ["db", "Relational foundations", [
    ["db.er-model","ER model",1],
    ["db.relational-model","Relational model",1],
    ["db.relational-algebra","Relational algebra",0],
    ["db.tuple-relational-calculus","Tuple relational calculus",2],
    ["db.sql","SQL",0],
    ["db.keys","Keys",2],
    ["db.integrity-constraints","Integrity constraints",2]
  ]],
  ["db", "Design and storage", [
    ["db.functional-dependencies","Functional dependencies",0],
    ["db.normal-forms","Normal forms",1],
    ["db.database-normalization","Database normalization",0],
    ["db.file-organization","File organization",2],
    ["db.indexing","Indexing",1],
    ["db.b-trees","B-trees",1],
    ["db.b-plus-trees","B+ trees",1]
  ]],
  ["db", "Transactions", [
    ["db.transactions","Transactions",1],
    ["db.serializability","Serializability",1],
    ["db.concurrency-control","Concurrency control",2]
  ]],
  ["dl", "Logic and minimization", [
    ["dl.boolean-algebra","Boolean algebra",0],
    ["dl.algebraic-minimization","Algebraic minimization",2],
    ["dl.karnaugh-maps","Karnaugh maps",0],
    ["dl.tabular-minimization","Tabular minimization",2]
  ]],
  ["dl", "Arithmetic and circuits", [
    ["dl.number-representation","Number representation",2],
    ["dl.fixed-point-arithmetic","Fixed-point arithmetic",1],
    ["dl.floating-point-arithmetic","Floating-point arithmetic",1],
    ["dl.combinational-circuit-design","Combinational circuit design",1],
    ["dl.multiplexers","Multiplexers",2],
    ["dl.decoders","Decoders",2],
    ["dl.adders","Adders",2],
    ["dl.sequential-circuit-design","Sequential circuit design",1],
    ["dl.flip-flops","Flip-flops",2],
    ["dl.counters","Counters",2],
    ["dl.registers","Registers",3]
  ]],
  ["toc", "Languages and automata", [
    ["toc.finite-automata","Finite automata",0],
    ["toc.deterministic-finite-automata","Deterministic finite automata",2],
    ["toc.nondeterministic-finite-automata","Nondeterministic finite automata",2],
    ["toc.regular-expressions","Regular expressions",0],
    ["toc.regular-languages","Regular languages",2],
    ["toc.closure-properties","Closure properties",3]
  ]],
  ["toc", "Grammars and computability", [
    ["toc.context-free-grammars","Context-free grammars",2],
    ["toc.context-free-languages","Context-free languages",2],
    ["toc.pushdown-automata","Pushdown automata",2],
    ["toc.pumping-lemmas-for-regular-and-context-free-languages","Pumping lemmas for regular and context-free languages",2],
    ["toc.turing-machines","Turing machines",2],
    ["toc.undecidability","Undecidability",2]
  ]],
  ["cd", "Front end", [
    ["cd.lexical-analysis","Lexical analysis",2],
    ["cd.syntax-analysis","Syntax analysis",2],
    ["cd.parsing-fundamentals","Parsing fundamentals",1],
    ["cd.first-and-follow-sets","FIRST and FOLLOW sets",0],
    ["cd.ll-parsing","LL parsing",1],
    ["cd.lr-parsing","LR parsing",1],
    ["cd.slr-parsing","SLR parsing",1],
    ["cd.lalr-parsing","LALR parsing",1],
    ["cd.syntax-directed-translation","Syntax-directed translation",2]
  ]],
  ["cd", "Back end and analysis", [
    ["cd.runtime-environments","Runtime environments",2],
    ["cd.intermediate-code-generation","Intermediate code generation",2],
    ["cd.local-optimization","Local optimization",2],
    ["cd.data-flow-analysis","Data flow analysis",2],
    ["cd.constant-propagation","Constant propagation",2],
    ["cd.liveness-analysis","Liveness analysis",2],
    ["cd.common-subexpression-elimination","Common subexpression elimination",2]
  ]]
];
export const topics = groups.flatMap(([subject,group,items])=>items.map(([id,label,priority])=>({id,label,priority,subject,group})));
export const topicById = Object.fromEntries(topics.map(t=>[t.id,t]));
export const topicsOf = id => topics.filter(t=>t.subject===id);

