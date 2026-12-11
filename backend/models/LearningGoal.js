import mongoose from 'mongoose'

/**
 * LearningGoal – weekly learning targets set by the student.
 * One document per student; updated via PUT /api/goals.
 */
const learningGoalSchema = new mongoose.Schema(
  {
    userId:              { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    weeklyVideoTarget:   { type: Number, default: 5,  min: 1, max: 100 },
    weeklyMinuteTarget:  { type: Number, default: 30, min: 5, max: 600 },
  },
  { timestamps: true }
)

const LearningGoal = mongoose.model('LearningGoal', learningGoalSchema)
export default LearningGoal
