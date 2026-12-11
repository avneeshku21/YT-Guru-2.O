import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Keywords appended to YouTube search queries for this category
    youtubeKeywords: [{ type: String }],
    // YouTube's own videoCategoryId (27 = Education, 28 = Science & Tech)
    youtubeCategoryIds: [{ type: String }],
    icon: { type: String, default: '📚' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const Category = mongoose.model('Category', categorySchema)
export default Category
