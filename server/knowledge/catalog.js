/**
 * Devmate multi-department knowledge catalog.
 * Used as RAG grounding — not model weight training.
 * Expand freely: { id, department, title, kind?, keywords[], content }
 */
export const KNOWLEDGE_BASE = [
  // ─── DSA ─────────────────────────────────────────────
  {
    id: 'dsa-overview',
    department: 'DSA',
    kind: 'overview',
    title: 'DSA roadmap',
    keywords: ['dsa', 'data structures', 'algorithms', 'roadmap', 'interview'],
    content: `Core order: Arrays/Strings → Hashing → Two pointers/Sliding window → Stack/Queue → Linked List → Trees/BST → Heaps → Graphs (BFS/DFS) → Greedy → Recursion/Backtracking → DP → Tries/Bit manipulation.
Always state Time/Space. Prefer correct standard patterns over clever broken shortcuts.`,
  },
  {
    id: 'dsa-arrays',
    department: 'DSA',
    title: 'Arrays & hashing patterns',
    keywords: ['array', 'arrays', 'hashmap', 'hash set', 'frequency', 'two sum', 'prefix sum'],
    content: `Patterns: prefix sums for range queries; hashmap for complements (Two Sum), frequencies, first unique; sort + two pointers for pairs; Kadane for max subarray.
Edge cases: empty array, n=1, negatives, duplicates. Index carefully (0-based vs 1-based).`,
  },
  {
    id: 'dsa-two-pointers',
    department: 'DSA',
    title: 'Two pointers & sliding window',
    keywords: ['two pointers', 'sliding window', 'subarray', 'substring', 'palindrome', 'container'],
    content: `Sorted array pairs: left/right move based on sum. Opposite ends for container-with-most-water / palindrome checks.
Sliding window: expand right, shrink left when constraint breaks. Track counts with hashmap for "at most/exactly K distinct".
Variable window for longest/shortest; fixed window for size-K stats.`,
  },
  {
    id: 'dsa-stack-queue',
    department: 'DSA',
    title: 'Stack & queue',
    keywords: ['stack', 'queue', 'monotonic', 'next greater', 'parentheses', 'deque'],
    content: `Stack: matching brackets, next greater/smaller (monotonic stack), evaluate RPN, histogram largest rectangle.
Queue/Deque: BFS, sliding window maximum (monotonic deque).
Never access top/front on empty — check size.`,
  },
  {
    id: 'dsa-linked-list',
    department: 'DSA',
    title: 'Linked lists',
    keywords: ['linked list', 'linkedlist', 'slow fast', 'reverse list', 'cycle', 'merge list'],
    content: `Dummy head simplifies insert/delete at head. Reverse iteratively with prev/curr/next.
Cycle: Floyd slow/fast. Middle: slow/fast. Merge two sorted lists with dummy.
Careful with null next; update pointers in correct order.`,
  },
  {
    id: 'dsa-trees',
    department: 'DSA',
    title: 'Binary trees & BST',
    keywords: ['binary tree', 'bst', 'tree', 'inorder', 'preorder', 'postorder', 'dfs', 'level order'],
    content: `Traversals: inorder (BST sorted), preorder, postorder, level-order (BFS queue).
Recursion height/diameter/path sums. BST insert/search/validate with min-max bounds.
Null children are base cases. Balanced height ≈ log n.`,
  },
  {
    id: 'dsa-graphs',
    department: 'DSA',
    title: 'Graphs BFS DFS',
    keywords: ['graph', 'bfs', 'dfs', 'shortest path', 'topo', 'topological', 'union find', 'connected'],
    content: `Represent: adj list. BFS for unweighted shortest path. DFS for components/cycle.
Topo sort (Kahn indegree or DFS) for DAGs. Union-Find for connectivity/MST helpers.
Dijkstra for non-negative weighted shortest paths. Detect cycles carefully in directed vs undirected.`,
  },
  {
    id: 'dsa-heap',
    department: 'DSA',
    title: 'Heaps & priority queues',
    keywords: ['heap', 'priority queue', 'kth', 'top k', 'median'],
    content: `Min-heap for K largest (size K); max-heap for K smallest. Python heapq is min-heap; negate for max.
Dijkstra uses min-heap of (dist, node). Median: two heaps (max left, min right).`,
  },
  {
    id: 'dsa-dp',
    department: 'DSA',
    title: 'Dynamic programming',
    keywords: ['dp', 'dynamic programming', 'knapsack', 'lis', 'memoization', 'tabulation', 'fibonacci'],
    content: `Identify optimal substructure + overlapping subproblems. Start with recurrence + base cases.
1D: climbing stairs, house robber, coin change. 2D: LCS, edit distance, unique paths, knapsack.
Memoization (top-down) or tabulation (bottom-up). Always give Time/Space.`,
  },
  {
    id: 'dsa-backtracking',
    department: 'DSA',
    title: 'Recursion & backtracking',
    keywords: ['backtracking', 'recursion', 'permutations', 'combinations', 'nqueens', 'sudoku'],
    content: `Choose → explore → unchoose. Templates: subsets, permutations, combination sum, N-Queens, Sudoku.
Prune early when partial solution invalid. Track used[] or start index to avoid duplicates.`,
  },
  {
    id: 'dsa-sorting',
    department: 'DSA',
    title: 'Sorting complexities',
    keywords: ['sort', 'sorting', 'quicksort', 'mergesort', 'heapsort', 'stability'],
    content: `Merge sort O(n log n) stable; heap sort O(n log n) in-place not stable; quicksort avg O(n log n) worst O(n²).
Counting/radix for integers in range. Know when to sort first for two-pointer solutions.`,
  },
  {
    id: 'dsa-complexity',
    department: 'DSA',
    title: 'Big-O cheat sheet',
    keywords: ['time complexity', 'space complexity', 'big o', 'complexity', 'o(n)'],
    content: `Common: O(1), O(log n), O(n), O(n log n), O(n²), O(2^n), O(n!).
Binary search log n; nested loops often n²; recursion tree for divide-and-conquer.
Space: recursion depth, extra arrays/hashmaps, output space sometimes excluded.`,
  },

  // ─── OOPs ────────────────────────────────────────────
  {
    id: 'oops-overview',
    department: 'OOPs',
    kind: 'overview',
    title: 'OOP pillars',
    keywords: ['oops', 'oop', 'object oriented', 'pillars', 'encapsulation', 'inheritance', 'polymorphism', 'abstraction'],
    content: `Four pillars: Encapsulation (hide state, expose methods), Abstraction (show essentials), Inheritance (reuse/is-a), Polymorphism (one interface, many forms — overloading/overriding).
Class vs object; SOLID principles for design.`,
  },
  {
    id: 'oops-solid',
    department: 'OOPs',
    title: 'SOLID principles',
    keywords: ['solid', 'srp', 'ocp', 'lsp', 'isp', 'dip', 'design principles'],
    content: `S: Single Responsibility. O: Open/Closed (extend, don't modify). L: Liskov Substitution. I: Interface Segregation. D: Depend on abstractions.
Prefer composition over deep inheritance.`,
  },
  {
    id: 'oops-java',
    department: 'OOPs',
    title: 'Java OOP essentials',
    keywords: ['java class', 'interface', 'abstract class', 'override', 'overload', 'access modifier'],
    content: `Access: private < default < protected < public. abstract class vs interface (Java 8+ default methods).
@Override for polymorphism. Constructor chaining this()/super(). equals/hashCode contract for hash structures.`,
  },
  {
    id: 'oops-cpp',
    department: 'OOPs',
    title: 'C++ OOP essentials',
    keywords: ['cpp class', 'virtual', 'vtable', 'constructor', 'destructor', 'rule of three', 'rule of five'],
    content: `virtual for runtime polymorphism; pure virtual = abstract. Virtual destructor if deleting via base pointer.
Rule of 0/3/5 for copy/move. Prefer RAII (unique_ptr/shared_ptr). Access: private/protected/public.`,
  },

  // ─── DBMS ────────────────────────────────────────────
  {
    id: 'dbms-overview',
    department: 'DBMS',
    kind: 'overview',
    title: 'DBMS fundamentals',
    keywords: ['dbms', 'database', 'rdbms', 'sql', 'schema', 'table'],
    content: `RDBMS: tables, keys (PK/FK), normalization (1NF–3NF/BCNF). ACID transactions. Indexes speed reads, cost writes.
SQL layers: DDL/DML/DCL/TCL. Join types: INNER, LEFT, RIGHT, FULL, CROSS.`,
  },
  {
    id: 'dbms-sql',
    department: 'DBMS',
    title: 'SQL query patterns',
    keywords: ['select', 'join', 'group by', 'having', 'subquery', 'window', 'aggregate'],
    content: `SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT.
Aggregates: COUNT/SUM/AVG/MIN/MAX. HAVING filters groups. Window functions: ROW_NUMBER, RANK, PARTITION BY.
Correlated subqueries vs JOINs — prefer JOINs for clarity/performance often.`,
  },
  {
    id: 'dbms-normalization',
    department: 'DBMS',
    title: 'Normalization',
    keywords: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'anomaly'],
    content: `1NF: atomic values. 2NF: no partial dependency on composite key. 3NF: no transitive dependency. BCNF: every determinant is a candidate key.
Tradeoff: more joins vs update anomalies.`,
  },
  {
    id: 'dbms-indexing',
    department: 'DBMS',
    title: 'Indexes & transactions',
    keywords: ['index', 'b-tree', 'acid', 'transaction', 'isolation', 'deadlock'],
    content: `B-Tree/B+Tree indexes common. Clustered vs non-clustered. Covering indexes.
ACID: Atomicity, Consistency, Isolation, Durability. Isolation levels: RU/RC/RR/Serializable. Deadlocks: detect & abort.`,
  },
  {
    id: 'dbms-nosql',
    department: 'DBMS',
    title: 'NoSQL overview',
    keywords: ['nosql', 'mongodb', 'document', 'cap theorem', 'key-value', 'redis'],
    content: `Types: document (MongoDB), key-value (Redis), column, graph. CAP: pick 2 of Consistency/Availability/Partition tolerance.
Use when flexible schema, horizontal scale, or specialized access patterns.`,
  },

  // ─── OS ──────────────────────────────────────────────
  {
    id: 'os-overview',
    department: 'OS',
    kind: 'overview',
    title: 'Operating systems',
    keywords: ['operating system', 'os', 'process', 'thread', 'kernel', 'scheduling'],
    content: `OS manages CPU, memory, I/O, files. Process vs thread. Scheduling: FCFS, SJF, Round Robin, Priority, MLFQ.
Concurrency: mutex, semaphore, deadlock ( Coffman conditions ). Virtual memory: paging, page faults, thrashing.`,
  },
  {
    id: 'os-process',
    department: 'OS',
    title: 'Processes & threads',
    keywords: ['process', 'thread', 'pcb', 'context switch', 'multiprocessing'],
    content: `PCB stores state. Context switch cost. Threads share address space; processes isolated.
User vs kernel threads. Race conditions need synchronization.`,
  },
  {
    id: 'os-memory',
    department: 'OS',
    title: 'Memory management',
    keywords: ['paging', 'segmentation', 'virtual memory', 'page replacement', 'lru', 'fifo'],
    content: `Paging: fixed pages; TLB caches translations. Replacement: FIFO, LRU, Clock, Optimal (theoretical).
Fragmentation: external (segmentation) vs internal (paging).`,
  },
  {
    id: 'os-deadlock',
    department: 'OS',
    title: 'Deadlocks',
    keywords: ['deadlock', 'mutex', 'semaphore', 'bankers algorithm', 'starvation'],
    content: `Conditions: mutual exclusion, hold&wait, no preemption, circular wait. Prevention/avoidance (Banker)/detection&recovery.
Semaphores: wait/signal. Prefer higher-level locks carefully to avoid nested lock order bugs.`,
  },

  // ─── CN ──────────────────────────────────────────────
  {
    id: 'cn-overview',
    department: 'CN',
    kind: 'overview',
    title: 'Computer networks',
    keywords: ['computer networks', 'networking', 'osi', 'tcp', 'udp', 'ip', 'http'],
    content: `OSI 7 layers vs TCP/IP 4. TCP reliable ordered; UDP fast connectionless. IP addressing/subnetting. HTTP/HTTPS, DNS, DHCP.
Routing vs switching. Common interview: 3-way handshake, congestion control, difference TCP/UDP.`,
  },
  {
    id: 'cn-osi',
    department: 'CN',
    title: 'OSI & TCP/IP layers',
    keywords: ['osi model', 'application layer', 'transport layer', 'network layer', 'datalink'],
    content: `App/Presentation/Session → Transport (TCP/UDP) → Network (IP) → Data Link → Physical.
Devices: hub (L1), switch (L2), router (L3).`,
  },
  {
    id: 'cn-tcp',
    department: 'CN',
    title: 'TCP vs UDP & HTTP',
    keywords: ['tcp', 'udp', 'handshake', 'https', 'dns', 'rest'],
    content: `TCP: SYN/SYN-ACK/ACK; flow & congestion control. UDP: DNS queries, gaming, streaming often.
HTTP methods GET/POST/PUT/PATCH/DELETE. HTTPS = HTTP + TLS. REST: stateless resource URLs.`,
  },
  {
    id: 'cn-security',
    department: 'CN',
    title: 'Network security basics',
    keywords: ['firewall', 'vpn', 'tls', 'ssl', 'mitm', 'ddos'],
    content: `TLS encrypts in transit. Firewalls filter traffic. VPN tunnels. Common threats: MITM, phishing, DDoS, XSS/SQLi at app layer.
Defense in depth.`,
  },

  // ─── System Design ───────────────────────────────────
  {
    id: 'sd-overview',
    department: 'SystemDesign',
    kind: 'overview',
    title: 'System design basics',
    keywords: ['system design', 'scalability', 'load balancer', 'cache', 'cdn', 'microservices'],
    content: `Clarify requirements → estimate → API → data model → high-level → deep dives (cache, DB, queue) → tradeoffs.
Horizontal scale behind load balancer. Cache (Redis) for hot reads. CDN for static. Async queues for spikes.
CAP/BASE awareness; idempotent APIs.`,
  },
  {
    id: 'sd-caching',
    department: 'SystemDesign',
    title: 'Caching & databases',
    keywords: ['redis', 'cache aside', 'sharding', 'replication', 'consistency'],
    content: `Cache-aside, write-through, write-back. TTL & invalidation hard. Replication for HA; sharding for scale (key choice critical).
Leader-follower lag → eventual consistency.`,
  },
  {
    id: 'sd-patterns',
    department: 'SystemDesign',
    title: 'Common design problems',
    keywords: ['url shortener', 'chat system', 'news feed', 'rate limiter', 'unique id'],
    content: `URL shortener: hash/base62 + DB + redirect + analytics. Rate limiter: token bucket/sliding window.
Chat: websocket, fanout, message store. IDs: UUID vs Snowflake. Always discuss bottlenecks.`,
  },

  // ─── Web Dev ─────────────────────────────────────────
  {
    id: 'web-overview',
    department: 'Web',
    kind: 'overview',
    title: 'Web development stack',
    keywords: ['web', 'frontend', 'backend', 'mern', 'react', 'nodejs', 'api'],
    content: `Frontend: HTML/CSS/JS → React/Vue. Backend: Node/Express, auth (JWT), REST/GraphQL. DB: Mongo/SQL.
CORS, cookies vs localStorage, env secrets never in client. Status codes 2xx/4xx/5xx correctly.`,
  },
  {
    id: 'web-react',
    department: 'Web',
    title: 'React essentials',
    keywords: ['react', 'hooks', 'usestate', 'useeffect', 'component', 'jsx', 'props'],
    content: `Components + props + state. useState for local state; useEffect for sync/side effects (cleanup!).
Keys in lists; lift state up; avoid mutating state. Controlled inputs.`,
  },
  {
    id: 'web-node',
    department: 'Web',
    title: 'Node & Express',
    keywords: ['express', 'middleware', 'nodejs', 'rest api', 'jwt', 'mongodb'],
    content: `Middleware chain; async error handling. Validate input. Hash passwords (bcrypt). JWT auth header.
Never trust client. Rate-limit & sanitize for security.`,
  },
  {
    id: 'web-css',
    department: 'Web',
    title: 'HTML CSS JS core',
    keywords: ['html', 'css', 'javascript', 'dom', 'flexbox', 'grid', 'event'],
    content: `Semantic HTML. Flexbox/Grid for layout. JS: closures, promises/async-await, event loop basics, DOM events.
Avoid inline JS; prefer progressive enhancement.`,
  },

  // ─── Languages ───────────────────────────────────────
  {
    id: 'lang-python',
    department: 'Python',
    kind: 'overview',
    title: 'Python for interviews',
    keywords: ['python', 'list', 'dict', 'set', 'comprehension', 'heapq'],
    content: `list/dict/set/tuple. collections.Counter, defaultdict, deque. heapq. bisect. slicing.
GIL note for threads; use multiprocessing for CPU. Prefer clear code; watch mutable default args.`,
  },
  {
    id: 'lang-java',
    department: 'Java',
    kind: 'overview',
    title: 'Java for interviews',
    keywords: ['java', 'arraylist', 'hashmap', 'priorityqueue', 'stringbuilder'],
    content: `ArrayList/LinkedList, HashMap/TreeMap, HashSet, PriorityQueue, Deque ArrayDeque.
String immutable → StringBuilder. Generics. LeetCode: class Solution public methods.`,
  },
  {
    id: 'lang-cpp',
    department: 'Cpp',
    kind: 'overview',
    title: 'C++ for interviews',
    keywords: ['c++', 'cpp', 'vector', 'unordered_map', 'priority_queue', 'stl'],
    content: `vector, string, unordered_map/set, map, priority_queue, deque, algorithm sort/lower_bound.
Use long long for large sums. References to avoid copies. #include bits headers as needed in contests.`,
  },
  {
    id: 'lang-js',
    department: 'JavaScript',
    kind: 'overview',
    title: 'JavaScript core',
    keywords: ['javascript', 'es6', 'promise', 'async', 'closure', 'this'],
    content: `let/const, arrow functions, destructuring, spread. Promises + async/await. Closures. this binding.
== vs ===. Event loop: call stack, microtasks, macrotasks.`,
  },

  // ─── SE ──────────────────────────────────────────────
  {
    id: 'se-overview',
    department: 'SE',
    kind: 'overview',
    title: 'Software engineering',
    keywords: ['software engineering', 'sdlc', 'agile', 'waterfall', 'testing', 'uml'],
    content: `SDLC: requirements → design → implement → test → deploy → maintain. Agile/Scrum sprints, user stories.
Testing: unit/integration/e2e. Version control branching. Code reviews.`,
  },
  {
    id: 'se-testing',
    department: 'SE',
    title: 'Testing & quality',
    keywords: ['unit test', 'integration test', 'tdd', 'qa', 'bug'],
    content: `AAA: Arrange Act Assert. Mocks/stubs for isolation. Coverage ≠ quality. Regression tests after fixes.
CI runs tests on every push.`,
  },

  // ─── Cybersecurity ───────────────────────────────────
  {
    id: 'sec-overview',
    department: 'Security',
    kind: 'overview',
    title: 'Security basics',
    keywords: ['security', 'cybersecurity', 'owasp', 'xss', 'sql injection', 'csrf', 'auth'],
    content: `OWASP Top 10: injection, broken auth, XSS, CSRF, SSRF, misconfig, vulnerable components.
Hash+salt passwords; parameterized queries; escape output; HTTPS; least privilege.`,
  },
  {
    id: 'sec-crypto',
    department: 'Security',
    title: 'Crypto primitives',
    keywords: ['hashing', 'encryption', 'aes', 'rsa', 'sha', 'jwt'],
    content: `Hashing ≠ encryption. SHA family for integrity; bcrypt/argon2 for passwords. AES symmetric; RSA/ECC asymmetric.
JWT: header.payload.signature — store secrets server-side; short expiry.`,
  },

  // ─── Cloud / DevOps ──────────────────────────────────
  {
    id: 'cloud-overview',
    department: 'Cloud',
    kind: 'overview',
    title: 'Cloud & DevOps',
    keywords: ['cloud', 'aws', 'azure', 'devops', 'docker', 'kubernetes', 'ci cd'],
    content: `IaaS/PaaS/SaaS. Docker containers; K8s orchestration. CI/CD pipelines. IaC (Terraform).
Monitor logs/metrics. Blue-green / canary deploys reduce risk.`,
  },
  {
    id: 'cloud-docker',
    department: 'Cloud',
    title: 'Docker essentials',
    keywords: ['docker', 'container', 'dockerfile', 'image', 'compose'],
    content: `Image vs container. Dockerfile layers cached. docker-compose for multi-service local stacks.
Don't run as root in prod; pin versions; .dockerignore.`,
  },

  // ─── AI / ML ─────────────────────────────────────────
  {
    id: 'ml-overview',
    department: 'AIML',
    kind: 'overview',
    title: 'AI/ML fundamentals',
    keywords: ['machine learning', 'ai', 'ml', 'supervised', 'unsupervised', 'neural', 'overfitting'],
    content: `Supervised (regression/classification) vs unsupervised (clustering). Train/val/test splits. Overfitting: regularize, more data, simpler model.
Metrics: accuracy/precision/recall/F1/ROC-AUC. Feature scaling often needed.`,
  },
  {
    id: 'ml-nlp',
    department: 'AIML',
    title: 'NLP & LLMs basics',
    keywords: ['nlp', 'llm', 'transformer', 'embedding', 'prompt', 'rag'],
    content: `Tokenization → embeddings → transformers (attention). RAG: retrieve docs → ground generation.
Prompt clearly; verify facts; don't leak secrets into prompts.`,
  },

  // ─── Aptitude / Interview ────────────────────────────
  {
    id: 'apt-overview',
    department: 'Aptitude',
    kind: 'overview',
    title: 'Quantitative aptitude',
    keywords: ['aptitude', 'percentage', 'ratio', 'profit', 'time speed', 'permutation', 'probability'],
    content: `Percent = /100. Ratio a:b. Profit% = profit/CP×100. Speed=dist/time. Work=rate×time.
nPr = n!/(n-r)!, nCr = n!/(r!(n-r)!). P(A)=favorable/total for equally likely outcomes.`,
  },
  {
    id: 'apt-reasoning',
    department: 'Aptitude',
    title: 'Logical reasoning',
    keywords: ['reasoning', 'puzzle', 'syllogism', 'seating', 'blood relation'],
    content: `Draw diagrams for seating/blood relations. Venn for syllogisms. Eliminate options systematically.
Read constraints fully before placing entities.`,
  },
  {
    id: 'interview-hr',
    department: 'Interview',
    kind: 'overview',
    title: 'Interview prep',
    keywords: ['interview', 'hr', 'behavioral', 'tell me about yourself', 'projects'],
    content: `STAR stories for behavioral. Explain projects: problem → your role → tech → impact/metrics.
Honest about gaps; show learning attitude. Ask thoughtful questions about team/role.`,
  },

  // ─── Math for CS ─────────────────────────────────────
  {
    id: 'math-overview',
    department: 'Math',
    kind: 'overview',
    title: 'Discrete math for CS',
    keywords: ['discrete math', 'set theory', 'graph theory', 'combinatorics', 'modular', 'gcd'],
    content: `Sets, relations, functions. Modular arithmetic, gcd/lcm, fast pow. Combinatorics for counting.
Graph theory underpins algorithms. Proof techniques: induction, contradiction.`,
  },
  {
    id: 'math-number',
    department: 'Math',
    title: 'Number theory coding',
    keywords: ['prime', 'sieve', 'modular inverse', 'gcd', 'lcm', 'factorial'],
    content: `Sieve of Eratosthenes for primes. Euclid gcd. lcm=a/gcd*b carefully for overflow.
Modular inverse via Fermat (prime mod) or extended Euclid. Watch overflow → use 64-bit.`,
  },

  // ─── Electronics / ECE bridge ────────────────────────
  {
    id: 'ece-overview',
    department: 'ECE',
    kind: 'overview',
    title: 'ECE basics for interviews',
    keywords: ['ece', 'electronics', 'digital', 'logic gates', 'flip flop', 'opamp'],
    content: `Logic gates, Boolean algebra, multiplexers, flip-flops, counters. ADC/DAC idea. Op-amp ideal model.
Number systems binary/hex. Useful when ECE students ask CS+core mix questions.`,
  },
  {
    id: 'mech-overview',
    department: 'Mechanical',
    kind: 'overview',
    title: 'Mechanical basics (cross-dept)',
    keywords: ['mechanical', 'thermodynamics', 'strength of materials', 'som', 'fluid'],
    content: `Common campus topics: SOM (stress/strain), thermodynamics laws, fluid basics, manufacturing processes overview.
For coding students from Mech: focus problem-solving + DSA; relate engineering math comfort.`,
  },
  {
    id: 'civil-overview',
    department: 'Civil',
    kind: 'overview',
    title: 'Civil basics (cross-dept)',
    keywords: ['civil', 'structural', 'concrete', 'surveying'],
    content: `High-level: structural analysis idea, RCC/steel overview, surveying basics. Cross-dept coding learners still need DSA+projects.`,
  },
  {
    id: 'eee-overview',
    department: 'EEE',
    kind: 'overview',
    title: 'EEE basics (cross-dept)',
    keywords: ['eee', 'electrical', 'circuit', 'transformer', 'power system'],
    content: `Ohm/Kirchhoff, AC/DC basics, transformers, machines overview, power systems intro.
Bridge to embedded/IoT coding careers with C/C++ and DSA.`,
  },

  // ─── Extra DSA problem families ──────────────────────
  {
    id: 'dsa-strings',
    department: 'DSA',
    title: 'String algorithms',
    keywords: ['string', 'kmp', 'anagram', 'palindrome', 'substring'],
    content: `Anagrams: sort or count maps. Palindrome expand-around-center / DP. KMP/Z for pattern search.
Immutable strings in Java → builders. Watch Unicode vs ASCII assumptions.`,
  },
  {
    id: 'dsa-greedy',
    department: 'DSA',
    title: 'Greedy algorithms',
    keywords: ['greedy', 'interval', 'activity selection', 'huffman'],
    content: `Prove greedy choice + optimal substructure. Interval scheduling: sort by end time.
Huffman coding; fractional knapsack (not 0/1). If greedy fails, think DP.`,
  },
  {
    id: 'dsa-bit',
    department: 'DSA',
    title: 'Bit manipulation',
    keywords: ['bit', 'bitwise', 'xor', 'bitmask', 'set bit'],
    content: `xor for missing/single number. n&1 check odd; n&(n-1) clear lowest set bit. Brian Kernighan count bits.
Bitmask DP for small n subsets (n≤20).`,
  },
  {
    id: 'dsa-trie',
    department: 'DSA',
    title: 'Tries',
    keywords: ['trie', 'prefix tree', 'autocomplete'],
    content: `Each node children map/array[26] + isEnd. Insert/search/startswith O(L).
Use for prefix problems, word search II, autocomplete.`,
  },
  {
    id: 'dsa-binary-search',
    department: 'DSA',
    title: 'Binary search patterns',
    keywords: ['binary search', 'lower bound', 'upper bound', 'search space'],
    content: `Not only arrays — search answer space (min capacity, first true). Invariants: lo/hi mid careful to avoid infinite loops.
lower_bound: first >=x; upper_bound first >x.`,
  },

  // ─── Career / Campus ─────────────────────────────────
  {
    id: 'career-overview',
    department: 'Career',
    kind: 'overview',
    title: 'Campus placement track',
    keywords: ['placement', 'campus', 'resume', 'internship', 'offer'],
    content: `Track: aptitude + DSA + CS fundamentals (OOPs/DBMS/OS/CN) + projects + HR.
Resume: quantified impact, tech stack, GitHub links. 1–2 strong projects > many empty ones.`,
  },
  {
    id: 'career-projects',
    department: 'Career',
    title: 'Project ideas',
    keywords: ['project', 'portfolio', 'mern project', 'full stack'],
    content: `Ideas: chat app, job board, expense tracker, college portal, URL shortener, quiz app.
Document README, deploy frontend+backend, show auth, CRUD, and one standout feature (search/payments/realtime).`,
  },
]
