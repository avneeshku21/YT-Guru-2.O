import mongoose from 'mongoose'

/**
 * Video – stores metadata and moderation state for YouTube videos
 * that have been reported, manually approved, or manually rejected.
 *
 * Videos that are neither approved nor rejected are discovered live from
 * YouTube; this collection acts as an overlay: rejected videos are hidden
 * from student results, approved ones are surfaced with higher confidence.
 */
const videoSchema = new mongoose.Schema(
  {
    youtubeId:    { type: String, required: true, unique: true },
    title:        { type: String, required: true, trim: true },
    description:  { type: String, default: '' },
    thumbnail:    { type: String, default: '' },   // high-quality thumbnail URL
    channelId:    { type: String, required: true },
    channelName:  { type: String, required: true, trim: true },
    duration:     { type: String, default: '' },   // formatted "MM:SS" / "H:MM:SS"
    rawDuration:  { type: String, default: '' },   // ISO 8601 "PT1H2M3S"
    publishedAt:  { type: Date },
    viewCount:    { type: Number, default: 0 },
    likeCount:    { type: Number, default: 0 },
    tags:         [{ type: String }],
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },

    // ── Moderation ──────────────────────────────────────────────────
    // 'live'     – discovered via YouTube API, no manual review yet
    // 'approved' – admin explicitly approved
    // 'pending'  – reported or flagged; awaiting admin review
    // 'rejected' – admin rejected; never shown to students
    status: {
      type: String,
      enum: ['live', 'approved', 'pending', 'rejected'],
      default: 'live',
    },
    rejectionReason: { type: String, default: '' },
    reportCount:     { type: Number, default: 0 },
    reportedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt:  { type: Date, default: null },
  },
  { timestamps: true }
)

videoSchema.index({ status: 1 })
videoSchema.index({ channelId: 1 })

const Video = mongoose.model('Video', videoSchema)
export default Video
