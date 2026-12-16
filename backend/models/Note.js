import mongoose from 'mongoose'

const noteSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    youtubeId:  { type: String, required: true, trim: true },
    videoTitle: { type: String, default: '' },
    content:    { type: String, default: '' },
  },
  { timestamps: true }
)

// One note document per (student, video) pair
noteSchema.index({ userId: 1, youtubeId: 1 }, { unique: true })

const Note = mongoose.model('Note', noteSchema)
export default Note
