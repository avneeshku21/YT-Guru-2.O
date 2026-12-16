import mongoose from 'mongoose'

const videoEntrySchema = new mongoose.Schema(
  {
    youtubeId:   { type: String, required: true },
    title:       { type: String, default: '' },
    thumbnail:   { type: String, default: '' },
    channelName: { type: String, default: '' },
    duration:    { type: String, default: '' },
    enrolledAt:  { type: Date,   default: Date.now },
    targetDate:  { type: Date,   default: null },
    order:       { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
    completedAt: { type: Date,   default: null },
  },
  { _id: false }
)

const playlistSchema = new mongoose.Schema(
  {
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:        { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 300 },
    videos:      { type: [videoEntrySchema], default: [] },
  },
  { timestamps: true }
)

playlistSchema.index({ userId: 1 })

const Playlist = mongoose.model('Playlist', playlistSchema)
export default Playlist
