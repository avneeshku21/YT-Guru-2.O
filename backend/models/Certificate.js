import mongoose from 'mongoose'

/**
 * Certificate – issued after a student meets topic completion criteria.
 *
 * Eligibility rule: 5+ unique videos watched in the same (categorySlug, topicSlug).
 * certId format:  YTGK-XXXXXXXX  (8 random uppercase hex chars)
 *
 * The verify endpoint is public: GET /api/certificates/verify/:certId
 * returns enough info to confirm authenticity without exposing PII.
 */
const certificateSchema = new mongoose.Schema(
  {
    certId:         { type: String, required: true, unique: true },
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName:    { type: String, required: true },        // snapshot at issue time
    categorySlug:   { type: String, required: true },
    categoryName:   { type: String, required: true },
    topicSlug:      { type: String, required: true },
    topicName:      { type: String, required: true },
    videosWatched:  { type: Number, required: true },
    issuedAt:       { type: Date,   default: Date.now },
    isValid:        { type: Boolean, default: true },        // admin can revoke
  },
  { timestamps: true }
)

certificateSchema.index({ userId: 1, categorySlug: 1, topicSlug: 1 })

const Certificate = mongoose.model('Certificate', certificateSchema)
export default Certificate
