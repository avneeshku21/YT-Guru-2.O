/**
 * educationConfig.js – Single source of truth for educational categories,
 * topics, and content filtering rules.
 *
 * This file is used ONLY for seeding the database on first startup.
 * After seeding, admins can edit all lists via the admin API without
 * touching this file or restarting the server.
 */

// ── 10 Educational Categories with predefined topic search queries ─────────
export const EDUCATION_CATEGORIES = [
  {
    name: 'Programming',
    slug: 'programming',
    icon: '💻',
    sortOrder: 1,
    topics: [
      { name: 'Python',                   slug: 'python',         searchQuery: 'Python programming tutorial complete course',               difficulty: 'all' },
      { name: 'JavaScript',               slug: 'javascript',     searchQuery: 'JavaScript programming complete course tutorial',           difficulty: 'all' },
      { name: 'Java',                     slug: 'java',           searchQuery: 'Java programming tutorial beginners full course',           difficulty: 'all' },
      { name: 'C Programming',            slug: 'c-lang',         searchQuery: 'C programming language tutorial complete course',           difficulty: 'beginner' },
      { name: 'C++',                      slug: 'cpp',            searchQuery: 'C++ programming tutorial full course beginners',            difficulty: 'all' },
      { name: 'OOP Concepts',             slug: 'oop',            searchQuery: 'Object Oriented Programming concepts tutorial course',       difficulty: 'intermediate' },
      { name: 'Data Structures & Algo',   slug: 'dsa',            searchQuery: 'Data Structures and Algorithms full course tutorial',       difficulty: 'intermediate' },
      { name: 'Programming Fundamentals', slug: 'prog-basics',    searchQuery: 'programming fundamentals for beginners complete course',    difficulty: 'beginner' },
    ],
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    icon: '🌐',
    sortOrder: 2,
    topics: [
      { name: 'HTML & CSS',               slug: 'html-css',       searchQuery: 'HTML CSS complete course tutorial for beginners',          difficulty: 'beginner' },
      { name: 'JavaScript (Web)',         slug: 'js-web',         searchQuery: 'JavaScript full course web development 2024 tutorial',      difficulty: 'intermediate' },
      { name: 'React.js',                 slug: 'react',          searchQuery: 'React JS tutorial complete course for beginners',           difficulty: 'intermediate' },
      { name: 'Node.js',                  slug: 'nodejs',         searchQuery: 'Node JS backend development tutorial complete course',       difficulty: 'intermediate' },
      { name: 'Express.js',               slug: 'express',        searchQuery: 'Express JS REST API development tutorial course',           difficulty: 'intermediate' },
      { name: 'Django',                   slug: 'django',         searchQuery: 'Django web development Python framework tutorial course',    difficulty: 'intermediate' },
      { name: 'REST APIs',                slug: 'rest-api',       searchQuery: 'REST API development tutorial complete course',             difficulty: 'intermediate' },
      { name: 'Full Stack Development',   slug: 'fullstack',      searchQuery: 'full stack web development MERN complete course tutorial',  difficulty: 'advanced' },
    ],
  },
  {
    name: 'Computer Science',
    slug: 'computer-science',
    icon: '🖥️',
    sortOrder: 3,
    topics: [
      { name: 'Data Structures & Algo',   slug: 'dsa-cs',         searchQuery: 'data structures algorithms complete course for students',   difficulty: 'intermediate' },
      { name: 'DBMS',                     slug: 'dbms',           searchQuery: 'DBMS database management system complete course lecture',    difficulty: 'intermediate' },
      { name: 'Operating Systems',        slug: 'os',             searchQuery: 'operating systems lectures complete course tutorial',        difficulty: 'intermediate' },
      { name: 'Computer Networks',        slug: 'networks',       searchQuery: 'computer networks tutorial complete course lecture series', difficulty: 'intermediate' },
      { name: 'Software Engineering',     slug: 'se',             searchQuery: 'software engineering concepts tutorial course lecture',      difficulty: 'intermediate' },
      { name: 'Theory of Computation',    slug: 'toc',            searchQuery: 'theory of computation automata tutorial lecture series',     difficulty: 'advanced' },
    ],
  },
  {
    name: 'Data Science',
    slug: 'data-science',
    icon: '📊',
    sortOrder: 4,
    topics: [
      { name: 'Python for Data Science',  slug: 'python-ds',      searchQuery: 'Python data science tutorial complete course',              difficulty: 'beginner' },
      { name: 'Data Analytics',           slug: 'analytics',      searchQuery: 'data analytics tutorial course for beginners complete',      difficulty: 'beginner' },
      { name: 'SQL for Data Science',     slug: 'sql-ds',         searchQuery: 'SQL for data analytics complete tutorial course',            difficulty: 'beginner' },
      { name: 'Statistics',               slug: 'statistics',     searchQuery: 'statistics for data science tutorial complete course',       difficulty: 'intermediate' },
      { name: 'Data Visualization',       slug: 'data-viz',       searchQuery: 'data visualization tutorial Python matplotlib seaborn',      difficulty: 'intermediate' },
      { name: 'Pandas & NumPy',           slug: 'pandas-numpy',   searchQuery: 'Pandas NumPy tutorial data analysis Python complete',        difficulty: 'intermediate' },
    ],
  },
  {
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    icon: '🤖',
    sortOrder: 5,
    topics: [
      { name: 'AI Fundamentals',          slug: 'ai-basics',      searchQuery: 'artificial intelligence fundamentals tutorial course',       difficulty: 'beginner' },
      { name: 'Machine Learning',         slug: 'ml',             searchQuery: 'machine learning complete course tutorial for beginners',    difficulty: 'intermediate' },
      { name: 'Deep Learning',            slug: 'deep-learning',  searchQuery: 'deep learning tutorial complete course neural networks',      difficulty: 'advanced' },
      { name: 'NLP',                      slug: 'nlp',            searchQuery: 'natural language processing NLP tutorial complete course',   difficulty: 'advanced' },
      { name: 'Generative AI',            slug: 'gen-ai',         searchQuery: 'generative AI LLM tutorial course explained 2024',           difficulty: 'advanced' },
    ],
  },
  {
    name: 'Cyber Security',
    slug: 'cyber-security',
    icon: '🔒',
    sortOrder: 6,
    topics: [
      { name: 'Cyber Security Basics',    slug: 'cs-basics',      searchQuery: 'cyber security fundamentals tutorial course for beginners',  difficulty: 'beginner' },
      { name: 'Network Security',         slug: 'net-sec',        searchQuery: 'network security tutorial course for students',              difficulty: 'intermediate' },
      { name: 'Ethical Hacking',          slug: 'ethical-hack',   searchQuery: 'ethical hacking tutorial course education penetration',      difficulty: 'intermediate' },
      { name: 'Information Security',     slug: 'info-sec',       searchQuery: 'information security tutorial complete course',              difficulty: 'intermediate' },
    ],
  },
  {
    name: 'Database',
    slug: 'database',
    icon: '🗄️',
    sortOrder: 7,
    topics: [
      { name: 'MongoDB',                  slug: 'mongodb',        searchQuery: 'MongoDB tutorial complete course for beginners',             difficulty: 'beginner' },
      { name: 'MySQL',                    slug: 'mysql',          searchQuery: 'MySQL database tutorial complete course beginners',          difficulty: 'beginner' },
      { name: 'PostgreSQL',               slug: 'postgresql',     searchQuery: 'PostgreSQL tutorial complete course database',               difficulty: 'beginner' },
      { name: 'SQL Fundamentals',         slug: 'sql',            searchQuery: 'SQL tutorial complete course database management',           difficulty: 'beginner' },
    ],
  },
  {
    name: 'Mathematics & Science',
    slug: 'mathematics',
    icon: '📐',
    sortOrder: 8,
    topics: [
      { name: 'Discrete Mathematics',     slug: 'discrete-math',  searchQuery: 'discrete mathematics lectures complete course tutorial',     difficulty: 'intermediate' },
      { name: 'Linear Algebra',           slug: 'linear-algebra', searchQuery: 'linear algebra complete course lecture tutorial',            difficulty: 'intermediate' },
      { name: 'Calculus',                 slug: 'calculus',       searchQuery: 'calculus complete course tutorial lecture series',            difficulty: 'intermediate' },
      { name: 'Physics',                  slug: 'physics',        searchQuery: 'physics complete course lecture tutorial',                   difficulty: 'intermediate' },
      { name: 'Chemistry',                slug: 'chemistry',      searchQuery: 'chemistry tutorial complete course lecture series',           difficulty: 'intermediate' },
    ],
  },
  {
    name: 'Competitive Exams',
    slug: 'competitive-exams',
    icon: '🏆',
    sortOrder: 9,
    topics: [
      { name: 'GATE CS',                  slug: 'gate-cs',        searchQuery: 'GATE computer science preparation tutorial complete course',  difficulty: 'advanced' },
      { name: 'NIELIT',                   slug: 'nielit',         searchQuery: 'NIELIT exam preparation tutorial course',                    difficulty: 'intermediate' },
      { name: 'Technical Aptitude',       slug: 'tech-aptitude',  searchQuery: 'technical aptitude preparation tutorial course for exams',   difficulty: 'intermediate' },
    ],
  },
  {
    name: 'Career & Skills',
    slug: 'career-skills',
    icon: '🚀',
    sortOrder: 10,
    topics: [
      { name: 'Technical Interview',      slug: 'interview-prep', searchQuery: 'technical interview preparation tutorial tips for beginners',difficulty: 'intermediate' },
      { name: 'Git & GitHub',             slug: 'git-github',     searchQuery: 'Git GitHub tutorial complete course for beginners',          difficulty: 'beginner' },
      { name: 'Problem Solving',          slug: 'problem-solving',searchQuery: 'problem solving programming tutorial competitive coding',    difficulty: 'intermediate' },
      { name: 'Software Development',     slug: 'software-dev',   searchQuery: 'software development practices tutorial course lifecycle',   difficulty: 'intermediate' },
    ],
  },
]

// ═══════════════════════════════════════════════════════════════════════════
// ENTERTAINMENT BLOCKLIST
// Context-aware: a video needs 2+ hits from this list to be rejected.
// (Single strong-list hit is enough – see STRONG_ENTERTAINMENT_BLOCKLIST.)
// ═══════════════════════════════════════════════════════════════════════════
export const ENTERTAINMENT_BLOCKLIST = [
  // Comedy / humour
  'comedy', 'standup', 'stand up comedy', 'stand-up comedy', 'stand up show',
  'funny video', 'funny moments', 'try not to laugh', 'laugh challenge',
  'hilarious', 'roast', 'roasting', 'roast battle',
  // Pranks
  'prank', 'pranks', 'prank video', 'pranked', 'social experiment prank',
  // Memes / viral
  'meme', 'memes', 'meme compilation', 'viral video', 'viral moments',
  'trending shorts', '#shorts comedy',
  // Gaming
  'gaming', 'gameplay', "let's play", 'lets play', 'game walkthrough',
  'game review', 'game trailer', 'speedrun', 'playthrough', 'gaming moments',
  'gaming highlights', 'live gaming', 'stream highlights',
  // Music / songs
  'music video', 'official music', 'official video', 'song lyrics',
  'lyric video', 'dance video', 'dance moves', 'dance cover', 'dance challenge',
  'album review', 'music review', 'song reaction', 'new song',
  // Movies / web series
  'movie review', 'movie trailer', 'film trailer', 'web series', 'tv series',
  'tv show', 'series review', 'episode review', 'movie clip', 'film clip',
  'ott review', 'web series episode', 'binge watch',
  // Celebrity / gossip / reaction
  'celebrity', 'gossip', 'reaction video', 'reacting to', 'my reaction',
  'watching for the first time', 'first reaction', 'celebrity gossip',
  'bollywood gossip', 'hollywood gossip', 'celebrity news',
  // Vlogs / lifestyle
  'daily vlog', 'travel vlog', 'vlog', 'lifestyle vlog', 'day in my life',
  'morning routine', 'night routine', 'weekly vlog', 'travel diary',
  'city tour', 'food tour',
  // Food
  'mukbang', 'eating show', 'food challenge', 'spicy food challenge',
  // ASMR / relaxation
  'asmr', 'asmr video', 'relaxing video', 'sleep music', 'meditation music',
  // Sports / entertainment
  'sports highlights', 'match highlights', 'cricket highlights', 'football highlights',
  'ipl highlights', 'match recap',
  // Miscellaneous entertainment
  'unboxing', 'challenge video', 'challenge accepted', 'tik tok compilation',
  'instagram reels', 'short film', 'fan made', 'fan film',
  'product review', 'haul video', 'shopping haul', 'makeup tutorial',
  'beauty tips', 'skincare routine', 'fitness motivation', 'body transformation',
]

// ═══════════════════════════════════════════════════════════════════════════
// STRONG ENTERTAINMENT BLOCKLIST
// A single match in the VIDEO TITLE is enough to reject immediately.
// These are unambiguously non-educational high-confidence terms.
// ═══════════════════════════════════════════════════════════════════════════
export const STRONG_ENTERTAINMENT_BLOCKLIST = [
  // Music – unambiguous
  'official music video', 'official audio', 'official song', 'music video ft',
  'ft. official', 'lyrics video', 'full song hd', 'new song 2024', 'new song 2025',
  'album launch', 'song release',
  // Bollywood / regional entertainment
  'bollywood songs', 'bollywood movie', 'hindi song', 'punjabi song',
  'bhojpuri song', 'telugu song', 'tamil song', 'kannada song', 'malayalam song',
  'full movie', 'full film', 'movie scene', 'movie scenes',
  // Clear gaming
  'gameplay video', 'game lets play', 'gaming live', 'gaming stream',
  'free fire gameplay', 'pubg gameplay', 'minecraft gameplay',
  // Clear reality-TV / entertainment
  'bigg boss', 'kbc episode', 'indian idol', 'dance plus', 'reality show',
  'celebrity interview', 'award show', 'filmi gossip',
  // Viral / challenge
  'viral challenge', 'tiktok viral', 'reel viral',
]

// ═══════════════════════════════════════════════════════════════════════════
// EDUCATIONAL BOOST KEYWORDS
// At least one of these must appear in the video TITLE for a non-approved-
// channel video to pass. Description alone is not sufficient.
// ═══════════════════════════════════════════════════════════════════════════
export const EDU_BOOST_KEYWORDS = [
  // Core teaching terms
  'tutorial', 'course', 'lecture', 'lesson', 'study', 'learn', 'learning',
  'explained', 'explanation', 'introduction to', 'intro to', 'getting started',
  'beginners guide', 'beginners tutorial', 'step by step', 'hands on',
  'full course', 'complete course', 'crash course', 'mini course', 'bootcamp',
  'masterclass', 'workshop', 'webinar', 'training', 'series', 'playlist',
  'part 1', 'episode 1', 'module', 'chapter', 'unit', 'class',
  'notes', 'important questions', 'previous year', 'solved examples',

  // Programming languages & frameworks
  'programming', 'coding', 'code', 'development', 'developer', 'develop',
  'python', 'javascript', 'java', 'c++', 'c language', 'react', 'node',
  'mern', 'mean', 'django', 'flask', 'express', 'next.js', 'vue', 'angular',
  'typescript', 'kotlin', 'swift', 'golang', 'rust', 'php', 'ruby',
  'html', 'css', 'sass', 'bootstrap', 'tailwind',

  // Computer Science concepts (singular so substring matches plural too)
  'algorithm', 'data structure', 'recursion', 'sorting', 'searching',
  'binary search', 'linked list', 'tree', 'graph', 'queue', 'stack',
  'hash', 'dynamic programming', 'greedy', 'backtracking', 'complexity',
  'big o', 'time complexity', 'space complexity', 'pointer', 'memory',
  'operating system', 'process', 'thread', 'deadlock', 'scheduling',
  'computer network', 'protocol', 'http', 'tcp', 'ip address',
  'database', 'sql', 'nosql', 'query', 'normalization', 'transaction',
  'object oriented', 'oop', 'inheritance', 'polymorphism', 'encapsulation',
  'design pattern', 'singleton', 'factory', 'mvc', 'microservice',

  // Build / create / understand terms
  'build', 'building', 'create', 'creating', 'implement', 'implementing',
  'understand', 'understanding', 'basics', 'basic', 'fundamental',
  'concept', 'principle', 'theory', 'practical', 'practice',
  'project', 'app', 'application', 'website', 'portfolio',
  'function', 'variable', 'array', 'object', 'string', 'loop',
  'async', 'await', 'promise', 'callback', 'api', 'rest api', 'graphql',

  // Tech stack & tools
  'web development', 'backend', 'frontend', 'full stack',
  'devops', 'cloud', 'docker', 'kubernetes', 'aws', 'azure',
  'git', 'github', 'version control', 'terminal', 'linux', 'command line',
  'vs code', 'ide', 'debug', 'debugging', 'test', 'testing',

  // Academic & exams
  'mathematics', 'math', 'science', 'physics', 'chemistry', 'biology',
  'engineering', 'education', 'university', 'college',
  'exam', 'gate', 'nielit', 'placement', 'interview', 'aptitude',
  'competitive programming', 'leetcode', 'hackerrank', 'coding round',

  // Data & AI
  'machine learning', 'deep learning', 'artificial intelligence',
  'data science', 'data analysis', 'nlp', 'neural network', 'model',
  'pandas', 'numpy', 'tensorflow', 'pytorch', 'scikit',

  // Security
  'cyber security', 'ethical hacking', 'network security', 'penetration',

  // Career
  'interview preparation', 'placement preparation', 'skill development',
  'problem solving', 'resume', 'roadmap',

  // Indian educational context
  'in hindi', 'hindi mein', 'tutorial hindi',
  'seekhein', 'sikho', 'seekho', 'padhai',
  'what is', 'how does', 'why do we', 'difference between',
]

// ═══════════════════════════════════════════════════════════════════════════
// EDUCATIONAL EXCEPTION PHRASES
// If any of these appear in the title/description, the video passes even if
// blocklist terms are present.
// ═══════════════════════════════════════════════════════════════════════════
export const EDUCATIONAL_EXCEPTIONS = [
  'game development', 'game programming', 'game design', 'game engine',
  'game development tutorial', 'build a game', 'make a game', 'create a game',
  'unity tutorial', 'unreal engine tutorial',
  'music theory', 'music programming', 'sound programming', 'audio programming',
  'movie recommendation algorithm', 'recommendation system tutorial',
  'sports analytics','reaction', 'sports data science', 'sports statistics',
  'comedy game show questions',// board game questions used in education
]

// ═══════════════════════════════════════════════════════════════════════════
// NON-EDUCATIONAL YOUTUBE CATEGORY IDs
// Videos with these YouTube-assigned category IDs are rejected immediately.
// (from YouTube Data API v3 videoCategories)
// 10 = Music, 17 = Sports, 20 = Gaming, 24 = Entertainment, 26 = Howto & Style
// ═══════════════════════════════════════════════════════════════════════════
export const NON_EDU_YT_CATEGORY_IDS = new Set(['10', '17', '20', '24'])

// YouTube category IDs we consider "uncertain" (flag for admin review)
// 26 = Howto & Style, 25 = News & Politics, 22 = People & Blogs
export const UNCERTAIN_YT_CATEGORY_IDS = new Set(['22', '25', '26'])
