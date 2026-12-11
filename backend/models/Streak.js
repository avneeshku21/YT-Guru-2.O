import mongoose from 'mongoose'

/**
 * Streak – one document per student, updated every time they watch a video.
 * activeDates stores unique 'YYYY-MM-DD' strings (UTC) in ascending order.
 */
const streakSchema = new mongoose.Schema(
  {
    userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    currentStreak:  { type: Number, default: 0 },
    longestStreak:  { type: Number, default: 0 },
    lastActiveDate: { type: String, default: null },  // 'YYYY-MM-DD'
    activeDates:    [{ type: String }],               // sorted, unique 'YYYY-MM-DD' strings
  },
  { timestamps: true }
)

const Streak = mongoose.model('Streak', streakSchema)
export default Streak
