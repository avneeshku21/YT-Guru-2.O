import Category from '../models/Category.js'
import Channel from '../models/Channel.js'

const DEFAULT_CATEGORIES = [
  {
    name: 'Programming',
    slug: 'programming',
    icon: '💻',
    youtubeKeywords: ['programming tutorial', 'coding', 'code'],
    youtubeCategoryIds: ['28'],
    sortOrder: 1,
  },
  {
    name: 'Web Development',
    slug: 'web-development',
    icon: '🌐',
    youtubeKeywords: ['web development', 'html css javascript', 'react tutorial'],
    youtubeCategoryIds: ['28'],
    sortOrder: 2,
  },
  {
    name: 'Data Science',
    slug: 'data-science',
    icon: '📊',
    youtubeKeywords: ['data science tutorial', 'pandas numpy', 'data analysis'],
    youtubeCategoryIds: ['27', '28'],
    sortOrder: 3,
  },
  {
    name: 'AI & Machine Learning',
    slug: 'ai-ml',
    icon: '🤖',
    youtubeKeywords: ['machine learning tutorial', 'deep learning', 'neural network'],
    youtubeCategoryIds: ['27', '28'],
    sortOrder: 4,
  },
  {
    name: 'Computer Science',
    slug: 'computer-science',
    icon: '🖥️',
    youtubeKeywords: ['computer science', 'algorithms', 'data structures'],
    youtubeCategoryIds: ['27', '28'],
    sortOrder: 5,
  },
  {
    name: 'Mathematics',
    slug: 'mathematics',
    icon: '📐',
    youtubeKeywords: ['mathematics tutorial', 'math explained', 'calculus algebra'],
    youtubeCategoryIds: ['27'],
    sortOrder: 6,
  },
]

// Well-known educational YouTube channels
const APPROVED_CHANNELS = [
  { channelId: 'UC8butISFwT-Wl7EV0hUK0BQ', channelName: 'freeCodeCamp.org',         channelUrl: 'https://youtube.com/c/Freecodecamp',       tags: ['programming', 'web development'] },
  { channelId: 'UC29ju8bIPH5as8OGnQzwJyA', channelName: 'Traversy Media',            channelUrl: 'https://youtube.com/c/TraversyMedia',      tags: ['web development', 'javascript'] },
  { channelId: 'UCWv7vMbMWH4-V0ZXdmDpPBA', channelName: 'Programming with Mosh',     channelUrl: 'https://youtube.com/c/programmingwithmosh', tags: ['programming', 'python', 'javascript'] },
  { channelId: 'UCJZv4d5rbIKd4QHMPkcABCw', channelName: 'Kevin Powell',              channelUrl: 'https://youtube.com/kepowob',              tags: ['css', 'web development'] },
  { channelId: 'UCsBjURrPoezykLs9EqgamOA', channelName: 'Fireship',                  channelUrl: 'https://youtube.com/c/Fireship',           tags: ['web development', 'javascript'] },
  { channelId: 'UCvjgXvBlbQiydffZU7m1_aw', channelName: 'The Coding Train',          channelUrl: 'https://youtube.com/c/TheCodingTrain',     tags: ['programming', 'creative coding'] },
  { channelId: 'UCFbNIlppjAuEX4znoulh0Cw', channelName: 'Web Dev Simplified',        channelUrl: 'https://youtube.com/c/WebDevSimplified',   tags: ['web development', 'react'] },
  { channelId: 'UCmXmlB4-HJytD7wek0Uo97A', channelName: 'Python Simplified',         channelUrl: 'https://youtube.com/@PythonSimplified',    tags: ['python'] },
  { channelId: 'UCEBb1b_L6zDS3xTUrIALZOw', channelName: 'MIT OpenCourseWare',        channelUrl: 'https://youtube.com/c/mitocw',             tags: ['computer science', 'engineering', 'mathematics'] },
  { channelId: 'UCtXYLEnna9L7y-MIRQAZbfQ', channelName: 'Khan Academy',              channelUrl: 'https://youtube.com/c/khanacademy',        tags: ['mathematics', 'science', 'computer science'] },
  { channelId: 'UCCTVrRjP6p5vBiMFsWHMeEg', channelName: 'Coding with John',          channelUrl: 'https://youtube.com/@CodingWithJohn',      tags: ['java', 'programming'] },
  { channelId: 'UCddiUEpeqJcYeBxX1IVBKvQ', channelName: 'The Primeagen',             channelUrl: 'https://youtube.com/@ThePrimeagen',        tags: ['programming', 'algorithms'] },
  { channelId: 'UC4JX40jDee_tINbkjycV4Sg', channelName: 'TechWorld with Nana',       channelUrl: 'https://youtube.com/@TechWorldwithNana',   tags: ['devops', 'cloud', 'programming'] },
  { channelId: 'UCVhQ2NnY5Rskt6UjCUkJ_DA', channelName: 'Tech With Tim',             channelUrl: 'https://youtube.com/c/TechWithTim',        tags: ['python', 'programming'] },
]

/**
 * Seeds default categories and approved channels if they don't exist.
 * Called once at server startup.
 */
export async function seedContent() {
  const catCount = await Category.countDocuments()
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES)
    console.log(`✓ Seeded ${DEFAULT_CATEGORIES.length} categories`)
  }

  const chanCount = await Channel.countDocuments()
  if (chanCount === 0) {
    await Channel.insertMany(APPROVED_CHANNELS)
    console.log(`✓ Seeded ${APPROVED_CHANNELS.length} approved channels`)
  }
}
