import mongoose from 'mongoose'

/**
 * ContentConfig – stores admin-editable configurable lists in MongoDB.
 *
 * Keys used:
 *   'entertainment_blocklist'  – terms that signal non-educational content
 *   'edu_boost_keywords'       – terms that confirm educational relevance
 *
 * Admins can add/remove items from these lists via /api/admin/config/:key
 * without touching source code or restarting the server.
 */
const contentConfigSchema = new mongoose.Schema(
  {
    key:         { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    items:       [{ type: String, trim: true }],
    updatedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
)

const ContentConfig = mongoose.model('ContentConfig', contentConfigSchema)
export default ContentConfig
