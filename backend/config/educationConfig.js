/**
 * educationConfig.js – Single source of truth for all educational categories,
 * topics, and content filtering rules.
 *
 * This file is used ONLY for seeding the database. After seeding,
 * admins can modify categories, topics, keywords, and the blocklist
 * directly in MongoDB via the admin API without touching this file.
 */

// ── 10 Educational Categories with predefined topic search queries ────────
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

// ── Entertainment blocklist (context-aware filtering) ─────────────────────
// These terms signal entertainment/non-educational content.
// They are checked against VIDEO TITLES only, with context exceptions below.
export const ENTERTAINMENT_BLOCKLIST = [
  'comedy', 'standup', 'stand up comedy', 'prank', 'pranks', 'funny video',
  'funny moments', 'try not to laugh', 'meme', 'memes',
  'gaming', 'gameplay', "let's play", 'game walkthrough', 'game review',
  'music video', 'official music', 'song lyrics', 'dance video', 'dance moves',
  'movie review', 'movie trailer', 'web series', 'tv series',
  'celebrity', 'gossip', 'reaction video', 'reacting to', 'roast video', 'roasting',
  'daily vlog', 'travel vlog', 'vlog', 'mukbang', 'asmr',
  'sports highlights', 'match highlights', 'cricket highlights', 'football highlights',
  'unboxing', 'challenge video', 'viral video', 'trending shorts',
]

// Terms in titles that override blocklist (never block these)
export const EDUCATIONAL_EXCEPTIONS = [
  'game development', 'game programming', 'game design', 'game engine',
  'music theory', 'music programming', 'sound programming',
  'movie recommendation algorithm', 'recommendation system',
  'sports analytics', 'sports data science',
  'vlog style tutorial',
]

// ── Educational boost keywords (confirms educational intent) ──────────────
export const EDU_BOOST_KEYWORDS = [
  'tutorial', 'course', 'lecture', 'lesson', 'study', 'learn', 'learning',
  'explained', 'explanation', 'introduction', 'intro to', 'beginner',
  'advanced', 'masterclass', 'bootcamp', 'workshop', 'full course',
  'complete course', 'crash course', 'series', 'programming', 'coding',
  'development', 'algorithms', 'data structures', 'computer science',
  'mathematics', 'engineering', 'science', 'education', 'academics',
  'university', 'college', 'classroom', 'exam preparation', 'practice problems',
]
