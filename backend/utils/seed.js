import Category from '../models/Category.js'
import Channel from '../models/Channel.js'
import ContentConfig from '../models/ContentConfig.js'
import {
  EDUCATION_CATEGORIES,
  ENTERTAINMENT_BLOCKLIST,
  EDU_BOOST_KEYWORDS,
} from '../config/educationConfig.js'

// Well-known educational YouTube channels (pre-approved)
const APPROVED_CHANNELS = [
  { channelId: 'UC8butISFwT-Wl7EV0hUK0BQ', channelName: 'freeCodeCamp.org',       channelUrl: 'https://youtube.com/c/Freecodecamp',        tags: ['programming', 'web development', 'data science'] },
  { channelId: 'UC29ju8bIPH5as8OGnQzwJyA', channelName: 'Traversy Media',          channelUrl: 'https://youtube.com/c/TraversyMedia',       tags: ['web development', 'javascript'] },
  { channelId: 'UCWv7vMbMWH4-V0ZXdmDpPBA', channelName: 'Programming with Mosh',   channelUrl: 'https://youtube.com/c/programmingwithmosh',  tags: ['programming', 'python', 'javascript', 'react'] },
  { channelId: 'UCJZv4d5rbIKd4QHMPkcABCw', channelName: 'Kevin Powell',            channelUrl: 'https://youtube.com/kepowob',               tags: ['css', 'web development'] },
  { channelId: 'UCsBjURrPoezykLs9EqgamOA', channelName: 'Fireship',                channelUrl: 'https://youtube.com/c/Fireship',            tags: ['web development', 'javascript'] },
  { channelId: 'UCvjgXvBlbQiydffZU7m1_aw', channelName: 'The Coding Train',        channelUrl: 'https://youtube.com/c/TheCodingTrain',      tags: ['programming', 'algorithms', 'math'] },
  { channelId: 'UCFbNIlppjAuEX4znoulh0Cw', channelName: 'Web Dev Simplified',      channelUrl: 'https://youtube.com/c/WebDevSimplified',    tags: ['web development', 'react', 'node'] },
  { channelId: 'UCmXmlB4-HJytD7wek0Uo97A', channelName: 'Python Simplified',       channelUrl: 'https://youtube.com/@PythonSimplified',     tags: ['python'] },
  { channelId: 'UCEBb1b_L6zDS3xTUrIALZOw', channelName: 'MIT OpenCourseWare',      channelUrl: 'https://youtube.com/c/mitocw',              tags: ['computer science', 'mathematics', 'engineering'] },
  { channelId: 'UCtXYLEnna9L7y-MIRQAZbfQ', channelName: 'Khan Academy',            channelUrl: 'https://youtube.com/c/khanacademy',         tags: ['mathematics', 'science', 'computer science'] },
  { channelId: 'UCCTVrRjP6p5vBiMFsWHMeEg', channelName: 'Coding with John',        channelUrl: 'https://youtube.com/@CodingWithJohn',       tags: ['java', 'programming'] },
  { channelId: 'UCddiUEpeqJcYeBxX1IVBKvQ', channelName: 'The Primeagen',           channelUrl: 'https://youtube.com/@ThePrimeagen',         tags: ['programming', 'algorithms'] },
  { channelId: 'UC4JX40jDee_tINbkjycV4Sg', channelName: 'TechWorld with Nana',     channelUrl: 'https://youtube.com/@TechWorldwithNana',    tags: ['devops', 'cloud', 'programming'] },
  { channelId: 'UCVhQ2NnY5Rskt6UjCUkJ_DA', channelName: 'Tech With Tim',           channelUrl: 'https://youtube.com/c/TechWithTim',         tags: ['python', 'programming'] },
  { channelId: 'UCnxrdFPXJMeHru_b4Q_vTPQ', channelName: 'Apna College',            channelUrl: 'https://youtube.com/@ApnaCollegeOfficial',  tags: ['dsa', 'programming', 'java', 'competitive exams'] },
  { channelId: 'UCJehQH5OWx4V4ORpBV-KGhA', channelName: 'Neso Academy',            channelUrl: 'https://youtube.com/@nesoacademy',          tags: ['computer science', 'electronics', 'gate'] },
  { channelId: 'UCeVMnSShP_Iviwkknt83cww', channelName: 'CS50 (Harvard)',           channelUrl: 'https://youtube.com/@cs50',                 tags: ['computer science', 'programming'] },
  { channelId: 'UCWX3yGbODI3HLaFHaUVqmHg', channelName: 'Jenny\'s Lectures CS IT', channelUrl: 'https://youtube.com/@JennyslecturesCSITNET', tags: ['computer science', 'gate', 'algorithms'] },
  { channelId: 'UCJbPGzawDH1njbqV-D5HqKw', channelName: 'Gate Smashers',           channelUrl: 'https://youtube.com/@GateSmashers',         tags: ['gate', 'computer science', 'competitive exams'] },
  { channelId: 'UCG9fFdGaUZz3OYhHRe6cEEg', channelName: 'Kunal Kushwaha',          channelUrl: 'https://youtube.com/@KunalKushwaha',        tags: ['dsa', 'java', 'programming', 'career'] },
]

/**
 * Seeds all content on first startup. Uses upsert by slug/key so
 * re-running this after a schema change is safe.
 */
export async function seedContent() {
  // ── Categories (upsert by slug) ──────────────────────────────────────
  let catSeeded = 0
  for (const cat of EDUCATION_CATEGORIES) {
    await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    )
    catSeeded++
  }
  console.log(`✓ Categories ready (${catSeeded} upserted)`)

  // ── Channels (insert only new ones) ──────────────────────────────────
  let chanSeeded = 0
  for (const ch of APPROVED_CHANNELS) {
    const exists = await Channel.findOne({ channelId: ch.channelId })
    if (!exists) {
      await Channel.create(ch)
      chanSeeded++
    }
  }
  if (chanSeeded > 0) console.log(`✓ Channels added (${chanSeeded} new)`)

  // ── ContentConfig (insert only if key missing) ────────────────────────
  const configEntries = [
    {
      key: 'entertainment_blocklist',
      description: 'Terms that identify non-educational entertainment content. Checked against video titles.',
      items: ENTERTAINMENT_BLOCKLIST,
    },
    {
      key: 'edu_boost_keywords',
      description: 'Keywords that confirm educational relevance of a video.',
      items: EDU_BOOST_KEYWORDS,
    },
  ]

  let cfgSeeded = 0
  for (const entry of configEntries) {
    const exists = await ContentConfig.findOne({ key: entry.key })
    if (!exists) {
      await ContentConfig.create(entry)
      cfgSeeded++
    }
  }
  if (cfgSeeded > 0) console.log(`✓ Content config seeded (${cfgSeeded} entries)`)
}

