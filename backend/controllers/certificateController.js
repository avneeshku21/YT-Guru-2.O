import Certificate from '../models/Certificate.js'
import Progress    from '../models/Progress.js'
import Category    from '../models/Category.js'
import crypto      from 'crypto'

/** Minimum watched videos in a topic to earn a certificate. */
const CERT_THRESHOLD = 5

/** Generates a unique certificate ID: YTGK-XXXXXXXX */
function generateCertId() {
  const hex = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `YTGK-${hex}`
}

/* ═══════════════════════════════════════════════════
   GET /api/certificates
   Lists all certificates earned by the student.
   ═══════════════════════════════════════════════════ */
export const listCertificates = async (req, res) => {
  try {
    const certs = await Certificate.find({ userId: req.user._id, isValid: true })
      .sort({ issuedAt: -1 })
      .lean()
    return res.json({ success: true, certificates: certs })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load certificates.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/certificates/eligible
   Returns topics for which the student is now eligible
   but hasn't yet generated a certificate.
   ═══════════════════════════════════════════════════ */
export const getEligible = async (req, res) => {
  const userId = req.user._id
  try {
    // Count distinct videos watched per (categorySlug, topicSlug)
    const groups = await Progress.aggregate([
      { $match: { userId } },
      { $group: { _id: { categorySlug: '$categorySlug', topicSlug: '$topicSlug', categoryName: '$categoryName', topicName: '$topicName' }, count: { $sum: 1 } } },
      { $match: { count: { $gte: CERT_THRESHOLD }, '_id.topicSlug': { $ne: '' } } },
    ])

    // Remove topics where a certificate already exists
    const existing = await Certificate.find({ userId }).select('categorySlug topicSlug').lean()
    const existingKeys = new Set(existing.map((c) => `${c.categorySlug}:${c.topicSlug}`))

    const eligible = groups
      .filter((g) => !existingKeys.has(`${g._id.categorySlug}:${g._id.topicSlug}`))
      .map((g) => ({
        categorySlug: g._id.categorySlug,
        categoryName: g._id.categoryName,
        topicSlug:    g._id.topicSlug,
        topicName:    g._id.topicName,
        videosWatched: g.count,
        threshold:     CERT_THRESHOLD,
      }))

    return res.json({ success: true, eligible })
  } catch (err) {
    console.error('getEligible error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to check eligibility.' })
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/certificates/generate
   Body: { categorySlug, topicSlug }
   Checks eligibility, prevents duplicates, issues certificate.
   ═══════════════════════════════════════════════════ */
export const generateCertificate = async (req, res) => {
  const userId = req.user._id
  const { categorySlug, topicSlug } = req.body

  if (!categorySlug?.trim() || !topicSlug?.trim()) {
    return res.status(400).json({ success: false, message: 'categorySlug and topicSlug are required.' })
  }

  try {
    // Duplicate check
    const existing = await Certificate.findOne({ userId, categorySlug, topicSlug })
    if (existing) {
      return res.status(409).json({ success: false, message: 'Certificate already issued for this topic.', certificate: existing })
    }

    // Eligibility check
    const watched = await Progress.countDocuments({ userId, categorySlug, topicSlug })
    if (watched < CERT_THRESHOLD) {
      return res.status(403).json({
        success: false,
        message: `You need to watch at least ${CERT_THRESHOLD} videos in this topic to earn a certificate. You have watched ${watched}.`,
        watched,
        required: CERT_THRESHOLD,
      })
    }

    // Resolve names
    const category = await Category.findOne({ slug: categorySlug }).lean()
    const topic    = category?.topics?.find((t) => t.slug === topicSlug)

    const studentName = `${req.user.firstName} ${req.user.lastName || ''}`.trim()
    const certId      = generateCertId()

    const cert = await Certificate.create({
      certId,
      userId,
      studentName,
      categorySlug,
      categoryName: category?.name || categorySlug,
      topicSlug,
      topicName:    topic?.name    || topicSlug,
      videosWatched: watched,
      issuedAt:     new Date(),
    })

    return res.status(201).json({ success: true, certificate: cert, message: 'Certificate issued!' })
  } catch (err) {
    console.error('generateCertificate error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to generate certificate.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/certificates/verify/:certId   ← PUBLIC (no auth)
   Anyone can verify a certificate by its ID.
   ═══════════════════════════════════════════════════ */
export const verifyCertificate = async (req, res) => {
  const { certId } = req.params
  try {
    const cert = await Certificate.findOne({ certId }).lean()
    if (!cert || !cert.isValid) {
      return res.status(404).json({ success: false, valid: false, message: 'Certificate not found or has been revoked.' })
    }
    // Return only public-safe fields (no userId)
    return res.json({
      success: true,
      valid: true,
      certificate: {
        certId:        cert.certId,
        studentName:   cert.studentName,
        categoryName:  cert.categoryName,
        topicName:     cert.topicName,
        videosWatched: cert.videosWatched,
        issuedAt:      cert.issuedAt,
      },
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to verify certificate.' })
  }
}
