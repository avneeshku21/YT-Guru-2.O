import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    firstName:  { type: String, required: true, trim: true },
    lastName:   { type: String, trim: true, default: '' },
    gender:     { type: String, enum: ['male', 'female', 'prefer_not', ''], default: '' },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile:     { type: String, default: '' },
    password:   { type: String, required: true, minlength: 8, select: false },

    role: { type: String, enum: ['student', 'admin'], default: 'student' },

    // Education
    educationLevel: {
      type: String,
      enum: ['school', 'college', 'graduate', 'working', 'other', ''],
      default: '',
    },
    grade:       { type: String, default: '' },
    collegeName: { type: String, default: '' },
    courseName:  { type: String, default: '' },
    passoutYear: { type: String, default: '' },
    interests:   [{ type: String }],

    // Account status
    isSuspended:   { type: Boolean, default: false },
    suspendedAt:   { type: Date,    default: null },
    suspendedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    suspendReason: { type: String,  default: '' },
  },
  { timestamps: true }
)

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password)
}

const User = mongoose.model('User', userSchema)
export default User
