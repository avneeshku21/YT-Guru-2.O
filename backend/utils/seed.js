import Category from '../models/Category.js'
import Channel from '../models/Channel.js'
import ContentConfig from '../models/ContentConfig.js'
import {
  EDUCATION_CATEGORIES,
  ENTERTAINMENT_BLOCKLIST,
  STRONG_ENTERTAINMENT_BLOCKLIST,
  EDU_BOOST_KEYWORDS,
} from '../config/educationConfig.js'

// Pre-approved educational YouTube channels (Indian + international)
const APPROVED_CHANNELS = [
  // ── International ───────────────────────────────────────────────────────
  { channelId: 'UC8butISFwT-Wl7EV0hUK0BQ', channelName: 'freeCodeCamp.org',         tags: ['programming', 'web development', 'data science'],   channelUrl: 'https://youtube.com/c/Freecodecamp' },
  { channelId: 'UC29ju8bIPH5as8OGnQzwJyA', channelName: 'Traversy Media',            tags: ['web development', 'javascript'],                     channelUrl: 'https://youtube.com/c/TraversyMedia' },
  { channelId: 'UCWv7vMbMWH4-V0ZXdmDpPBA', channelName: 'Programming with Mosh',     tags: ['programming', 'python', 'javascript', 'react'],      channelUrl: 'https://youtube.com/c/programmingwithmosh' },
  { channelId: 'UCJZv4d5rbIKd4QHMPkcABCw', channelName: 'Kevin Powell',              tags: ['css', 'web development'],                            channelUrl: 'https://youtube.com/kepowob' },
  { channelId: 'UCsBjURrPoezykLs9EqgamOA', channelName: 'Fireship',                  tags: ['web development', 'javascript'],                     channelUrl: 'https://youtube.com/c/Fireship' },
  { channelId: 'UCvjgXvBlbQiydffZU7m1_aw', channelName: 'The Coding Train',          tags: ['programming', 'algorithms', 'math'],                 channelUrl: 'https://youtube.com/c/TheCodingTrain' },
  { channelId: 'UCFbNIlppjAuEX4znoulh0Cw', channelName: 'Web Dev Simplified',        tags: ['web development', 'react', 'node'],                  channelUrl: 'https://youtube.com/c/WebDevSimplified' },
  { channelId: 'UCmXmlB4-HJytD7wek0Uo97A', channelName: 'Python Simplified',         tags: ['python'],                                            channelUrl: 'https://youtube.com/@PythonSimplified' },
  { channelId: 'UCEBb1b_L6zDS3xTUrIALZOw', channelName: 'MIT OpenCourseWare',        tags: ['computer science', 'mathematics', 'engineering'],    channelUrl: 'https://youtube.com/c/mitocw' },
  { channelId: 'UCtXYLEnna9L7y-MIRQAZbfQ', channelName: 'Khan Academy',              tags: ['mathematics', 'science', 'computer science'],        channelUrl: 'https://youtube.com/c/khanacademy' },
  { channelId: 'UCCTVrRjP6p5vBiMFsWHMeEg', channelName: 'Coding with John',          tags: ['java', 'programming'],                               channelUrl: 'https://youtube.com/@CodingWithJohn' },
  { channelId: 'UCddiUEpeqJcYeBxX1IVBKvQ', channelName: 'The Primeagen',             tags: ['programming', 'algorithms'],                         channelUrl: 'https://youtube.com/@ThePrimeagen' },
  { channelId: 'UC4JX40jDee_tINbkjycV4Sg', channelName: 'TechWorld with Nana',       tags: ['devops', 'cloud', 'programming'],                    channelUrl: 'https://youtube.com/@TechWorldwithNana' },
  { channelId: 'UCVhQ2NnY5Rskt6UjCUkJ_DA', channelName: 'Tech With Tim',             tags: ['python', 'programming'],                             channelUrl: 'https://youtube.com/c/TechWithTim' },
  { channelId: 'UCeVMnSShP_Iviwkknt83cww', channelName: 'CS50 (Harvard)',             tags: ['computer science', 'programming'],                   channelUrl: 'https://youtube.com/@cs50' },
  // ── Indian Educational ──────────────────────────────────────────────────
  { channelId: 'UCnxrdFPXJMeHru_b4Q_vTPQ', channelName: 'Apna College',              tags: ['dsa', 'java', 'programming', 'competitive exams'],   channelUrl: 'https://youtube.com/@ApnaCollegeOfficial' },
  { channelId: 'UCJehQH5OWx4V4ORpBV-KGhA', channelName: 'Neso Academy',              tags: ['computer science', 'electronics', 'gate'],           channelUrl: 'https://youtube.com/@nesoacademy' },
  { channelId: 'UCWX3yGbODI3HLaFHaUVqmHg', channelName: "Jenny's Lectures CS IT",    tags: ['computer science', 'gate', 'algorithms'],            channelUrl: 'https://youtube.com/@JennyslecturesCSITNET' },
  { channelId: 'UCJbPGzawDH1njbqV-D5HqKw', channelName: 'Gate Smashers',             tags: ['gate', 'computer science', 'competitive exams'],     channelUrl: 'https://youtube.com/@GateSmashers' },
  { channelId: 'UCG9fFdGaUZz3OYhHRe6cEEg', channelName: 'Kunal Kushwaha',            tags: ['dsa', 'java', 'programming', 'career'],              channelUrl: 'https://youtube.com/@KunalKushwaha' },
  { channelId: 'UCj-Ej1EBwBJ8_mzUDUXOEOg', channelName: 'CodeWithHarry',             tags: ['python', 'web development', 'programming'],          channelUrl: 'https://youtube.com/@CodeWithHarry' },
  { channelId: 'UCiNWv52iO_OAdZ12kslG4Zg', channelName: 'Chai aur Code',             tags: ['javascript', 'react', 'node', 'web development'],    channelUrl: 'https://youtube.com/@chaiaurcode' },
  { channelId: 'UCJjC1hn78yZqTf0vPMbNrZg', channelName: 'Love Babbar',               tags: ['dsa', 'programming', 'placement', 'java'],           channelUrl: 'https://youtube.com/@LoveBabbar' },
  { channelId: 'UCDwDg2n2kfRMTSkoUI6UWWQ', channelName: 'Striver (TakeUforward)',    tags: ['dsa', 'algorithms', 'placement', 'competitive'],     channelUrl: 'https://youtube.com/@takeUforward' },
  { channelId: 'UCKS4Rr0Z96cJGHd7I0Hxm_w', channelName: 'Namaste JavaScript',        tags: ['javascript', 'web development'],                     channelUrl: 'https://youtube.com/@akshaymarch7' },
  { channelId: 'UCJhvjJwWnAE5-WGmGLJWalw', channelName: 'Shradha Khapra (Apna College)', tags: ['dsa', 'cpp', 'java'],                            channelUrl: 'https://youtube.com/@shradhakhapra' },
  { channelId: 'UCspL8TBBBQ7RO7L1p1VBoVA', channelName: 'Simplilearn',               tags: ['data science', 'ai', 'cloud', 'certifications'],     channelUrl: 'https://youtube.com/@SimplilearnOfficial' },
  { channelId: 'UCirPbwoHMBOujxOxONDi22A', channelName: 'Intellipaat',               tags: ['data science', 'cloud', 'ai', 'certifications'],     channelUrl: 'https://youtube.com/@Intellipaat' },
  { channelId: 'UCYt1sfh5464XaDBH0oH_o7Q', channelName: 'Campusx',                   tags: ['data science', 'machine learning', 'python'],        channelUrl: 'https://youtube.com/@campusx-official' },
  { channelId: 'UC59K-uG2A5ogwIrHw4bmlEg', channelName: 'Krish Naik',                tags: ['data science', 'machine learning', 'ai', 'python'],  channelUrl: 'https://youtube.com/@krishnaik06' },
  { channelId: 'UCMBXZxd-j1SiS7y_ns4F4Og', channelName: 'Programming Pathshala',     tags: ['dsa', 'programming', 'placement'],                   channelUrl: 'https://youtube.com/@ProgrammingPathshala' },
  { channelId: 'UC2wCeO8JiE5CSpRGSTQS95A', channelName: 'GeeksforGeeks',             tags: ['dsa', 'algorithms', 'computer science', 'gate'],     channelUrl: 'https://youtube.com/@GeeksforGeeksVideos' },
  { channelId: 'UCQDQ4bCrpAFEHphLv2BSZIQ', channelName: 'Anuj Bhaiya',               tags: ['dsa', 'programming', 'placement'],                   channelUrl: 'https://youtube.com/@AnujBhaiya' },
  { channelId: 'UCNv9PiXKMoKGMhbzIBBpVZA', channelName: 'Saurabh Shukla',            tags: ['gate', 'computer science', 'competitive exams'],     channelUrl: 'https://youtube.com/@saurabhshuklaclasses' },
]

export async function seedContent() {
  // ── Categories ──────────────────────────────────────────────────────────
  let catSeeded = 0
  for (const cat of EDUCATION_CATEGORIES) {
    await Category.findOneAndUpdate({ slug: cat.slug }, { $set: cat }, { upsert: true, new: true })
    catSeeded++
  }
  console.log(`✓ Categories ready (${catSeeded} upserted)`)

  // ── Channels (insert only new) ──────────────────────────────────────────
  let chanSeeded = 0
  for (const ch of APPROVED_CHANNELS) {
    const exists = await Channel.findOne({ channelId: ch.channelId })
    if (!exists) { await Channel.create(ch); chanSeeded++ }
  }
  if (chanSeeded > 0) console.log(`✓ Channels added (${chanSeeded} new)`)

  // ── ContentConfig (upsert all three config keys) ────────────────────────
  const configEntries = [
    {
      key:         'entertainment_blocklist',
      description: 'Terms that signal non-educational content. 2+ hits in title = reject.',
      items:       ENTERTAINMENT_BLOCKLIST,
    },
    {
      key:         'strong_entertainment_blocklist',
      description: 'Single-hit reject list. Any match in the title immediately discards the video.',
      items:       STRONG_ENTERTAINMENT_BLOCKLIST,
    },
    {
      key:         'edu_boost_keywords',
      description: 'Educational signal keywords. At least one must appear in the video title.',
      items:       EDU_BOOST_KEYWORDS,
    },
  ]

  let cfgSeeded = 0
  for (const entry of configEntries) {
    const exists = await ContentConfig.findOne({ key: entry.key })
    if (!exists) { await ContentConfig.create(entry); cfgSeeded++ }
  }
  if (cfgSeeded > 0) console.log(`✓ Content config seeded (${cfgSeeded} entries)`)
}
