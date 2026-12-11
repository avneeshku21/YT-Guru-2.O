import mongoose from 'mongoose'

const topicSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    slug:        { type: String, required: true, trim: true, lowercase: true },
    // The exact search query sent to YouTube for this topic – never user-provided text
    searchQuery: { type: String, required: true, trim: true },
    difficulty:  { type: String, enum: ['beginner', 'intermediate', 'advanced', 'all'], default: 'all' },
    isActive:    { type: Boolean, default: true },
  },
  { _id: false }
)

const categorySchema = new mongoose.Schema(
  {
    name:               { type: String, required: true, trim: true },
    slug:               { type: String, required: true, unique: true, lowercase: true, trim: true },
    icon:               { type: String, default: '📚' },
    description:        { type: String, default: '' },
    thumbnail:          { type: String, default: '' },   // URL
    isActive:           { type: Boolean, default: true },
    sortOrder:          { type: Number, default: 0 },
    topics:             [topicSchema],
    youtubeCategoryIds: [{ type: String }],
  },
  { timestamps: true }
)

const Category = mongoose.model('Category', categorySchema)
export default Category
