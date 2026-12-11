import mongoose from 'mongoose'

/**
 * Channel – tracks YouTube channels we have explicitly evaluated.
 * Channels not in this collection are treated as "unreviewed" and their
 * videos are shown only if they pass keyword-based educational filtering.
 */
const channelSchema = new mongoose.Schema(
  {
    channelId:   { type: String, required: true, unique: true },
    channelName: { type: String, required: true, trim: true },
    channelUrl:  { type: String, default: '' },
    isApproved:  { type: Boolean, default: true },
    tags:        [{ type: String }],
    addedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    notes:       { type: String, default: '' },
  },
  { timestamps: true }
)

const Channel = mongoose.model('Channel', channelSchema)
export default Channel
