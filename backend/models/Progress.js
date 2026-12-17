import mongoose from 'mongoose'

/**
 * Progress – one document per (student, YouTube video) pair.
 * Records watch history and explicit completion per video.
 */
const progressSchema = new mongoose.Schema(
  {
    userId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    youtubeId:       { type: String, required: true, trim: true },
    videoTitle:      { type: String, default: '' },
    channelName:     { type: String, default: '' },
    thumbnailUrl:    { type: String, default: '' },
    categorySlug:    { type: String, default: '' },
    categoryName:    { type: String, default: '' },
    topicSlug:       { type: String, default: '' },
    topicName:       { type: String, default: '' },
    durationMinutes: { type: Number, default: 0 },   // video length in minutes
    watchedSeconds:  { type: Number, default: 0 },   // actual seconds the student played
    isCompleted:     { type: Boolean, default: false },
    completedAt:     { type: Date,    default: null },
    firstWatchedAt:  { type: Date,    default: null },
    lastWatchedAt:   { type: Date,    default: null },
    watchCount:      { type: Number,  default: 1 },
  },
  { timestamps: true }
)

// Compound unique: one progress record per student per video
progressSchema.index({ userId: 1, youtubeId: 1 }, { unique: true })
progressSchema.index({ userId: 1, categorySlug: 1, topicSlug: 1 })

const Progress = mongoose.model('Progress', progressSchema)
export default Progress
