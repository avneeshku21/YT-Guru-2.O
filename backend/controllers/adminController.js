import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import Category from '../models/Category.js'
import ContentConfig from '../models/ContentConfig.js'
import { detailCache, searchCache } from '../utils/cache.js'
import { invalidateFilterCache } from './videoController.js'

import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import Category from '../models/Category.js'
import ContentConfig from '../models/ContentConfig.js'
import User from '../models/User.js'
import Certificate from '../models/Certificate.js'
import Progress from '../models/Progress.js'
import { detailCache, searchCache } from '../utils/cache.js'
import { invalidateFilterCache } from './videoController.js'

/* ══════════════════════════════════════════════
   PLATFORM STATS
   ══════════════════════════════════════════════ */

export const getStats = async (_req, res) => {
  try {
    const [
      totalStudents, activeStudents, suspendedStudents,
      totalCategories, activeCategories,
      approvedVideos, pendingVideos, rejectedVideos,
      totalChannels, approvedChannels,
      totalCertificates,
      recentSignups,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', isSuspended: false }),
      User.countDocuments({ role: 'student', isSuspended: true }),
      Category.countDocuments(),
      Category.countDocuments({ isActive: true }),
      Video.countDocuments({ status: 'approved' }),
      Video.countDocuments({ status: 'pending' }),
      Video.countDocuments({ status: 'rejected' }),
      Channel.countDocuments(),
      Channel.countDocuments({ isApproved: true }),
      Certificate.countDocuments({ isValid: true }),
      User.find({ role: 'student' }).sort({ createdAt: -1 }).limit(5)
        .select('firstName lastName email createdAt isSuspended').lean(),
    ])
    return res.json({
      success: true,
      stats: {
        totalStudents, activeStudents, suspendedStudents,
        totalCategories, activeCategories,
        approvedVideos, pendingVideos, rejectedVideos,
        totalChannels, approvedChannels,
        totalCertificates,
        recentSignups,
      },
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   USER MANAGEMENT
   ══════════════════════════════════════════════ */

export const listUsers = async (req, res) => {
  try {
    const page   = Math.max(1, Number(req.query.page) || 1)
    const limit  = Math.min(50, Number(req.query.limit) || 20)
    const search = (req.query.search || '').trim()
    const status = req.query.status || 'all'  // all | active | suspended

    const filter = { role: 'student' }
    if (status === 'active')    filter.isSuspended = false
    if (status === 'suspended') filter.isSuspended = true
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName:  { $regex: search, $options: 'i' } },
        { email:     { $regex: search, $options: 'i' } },
      ]
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(limit)
        .select('-password').lean(),
      User.countDocuments(filter),
    ])

    return res.json({ success: true, users, total, page, pages: Math.ceil(total / limit) })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean()
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' })

    const [watchCount, completedCount, certCount] = await Promise.all([
      Progress.countDocuments({ userId: req.params.id }),
      Progress.countDocuments({ userId: req.params.id, isCompleted: true }),
      Certificate.countDocuments({ userId: req.params.id, isValid: true }),
    ])
    return res.json({ success: true, user: { ...user, watchCount, completedCount, certCount } })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const suspendUser = async (req, res) => {
  const { id } = req.params
  const { reason = '' } = req.body
  try {
    if (String(id) === String(req.user._id))
      return res.status(400).json({ success: false, message: 'You cannot suspend yourself.' })
    const user = await User.findById(id)
    if (!user)             return res.status(404).json({ success: false, message: 'User not found.' })
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot suspend an admin.' })
    if (user.isSuspended)  return res.status(400).json({ success: false, message: 'User is already suspended.' })

    user.isSuspended   = true
    user.suspendedAt   = new Date()
    user.suspendedBy   = req.user._id
    user.suspendReason = reason
    await user.save()
    return res.json({ success: true, message: `${user.firstName} has been suspended.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const reactivateUser = async (req, res) => {
  const { id } = req.params
  try {
    const user = await User.findById(id)
    if (!user)             return res.status(404).json({ success: false, message: 'User not found.' })
    if (!user.isSuspended) return res.status(400).json({ success: false, message: 'User is not suspended.' })

    user.isSuspended   = false
    user.suspendedAt   = null
    user.suspendedBy   = null
    user.suspendReason = ''
    await user.save()
    return res.json({ success: true, message: `${user.firstName} has been reactivated.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const deleteUser = async (req, res) => {
  const { id } = req.params
  try {
    if (String(id) === String(req.user._id))
      return res.status(400).json({ success: false, message: 'You cannot delete yourself.' })
    const user = await User.findById(id)
    if (!user)             return res.status(404).json({ success: false, message: 'User not found.' })
    if (user.role === 'admin') return res.status(400).json({ success: false, message: 'Cannot delete an admin account.' })

    // Clean up related data
    await Promise.all([
      Progress.deleteMany({ userId: id }),
      Certificate.deleteMany({ userId: id }),
      User.deleteOne({ _id: id }),
    ])
    return res.json({ success: true, message: 'User and all associated data deleted.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   CATEGORY CRUD
   ══════════════════════════════════════════════ */

export const createCategory = async (req, res) => {
  const { name, icon = '📚', description = '', thumbnail = '', sortOrder = 0 } = req.body
  if (!name?.trim()) return res.status(400).json({ success: false, message: 'name is required.' })
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  try {
    const existing = await Category.findOne({ $or: [{ slug }, { name: { $regex: `^${name.trim()}$`, $options: 'i' } }] })
    if (existing) return res.status(409).json({ success: false, message: 'A category with this name already exists.' })
    const cat = await Category.create({ name: name.trim(), slug, icon, description, thumbnail, sortOrder: Number(sortOrder) })
    searchCache.clear()
    return res.status(201).json({ success: true, category: cat, message: 'Category created.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const updateCategory = async (req, res) => {
  const { id } = req.params
  const { name, icon, description, thumbnail, sortOrder } = req.body
  try {
    const cat = await Category.findById(id)
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })
    if (name && name.trim() !== cat.name) {
      const dup = await Category.findOne({ name: { $regex: `^${name.trim()}$`, $options: 'i' }, _id: { $ne: id } })
      if (dup) return res.status(409).json({ success: false, message: 'Category name already exists.' })
      cat.name = name.trim()
      cat.slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    }
    if (icon        !== undefined) cat.icon        = icon
    if (description !== undefined) cat.description = description
    if (thumbnail   !== undefined) cat.thumbnail   = thumbnail
    if (sortOrder   !== undefined) cat.sortOrder   = Number(sortOrder)
    await cat.save()
    searchCache.clear()
    return res.json({ success: true, category: cat, message: 'Category updated.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const deleteCategory = async (req, res) => {
  const { id } = req.params
  try {
    const cat = await Category.findById(id)
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })
    const hasProgress = await Progress.countDocuments({ categorySlug: cat.slug })
    if (hasProgress > 0) {
      cat.isActive = false
      await cat.save()
      searchCache.clear()
      return res.json({ success: true, message: `Category deactivated (${hasProgress} watch records preserved).` })
    }
    await Category.deleteOne({ _id: id })
    searchCache.clear()
    return res.json({ success: true, message: 'Category deleted.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   VIDEO MODERATION
   ══════════════════════════════════════════════ */

export const listPending = async (req, res) => {
  try {
    const page  = Math.max(1, Number(req.query.page)  || 1)
    const limit = Math.min(50, Number(req.query.limit) || 20)
    const [videos, total] = await Promise.all([
      Video.find({ status: 'pending' }).sort({ reportCount: -1, createdAt: -1 })
        .skip((page - 1) * limit).limit(limit)
        .populate('reportedBy', 'firstName lastName email').lean(),
      Video.countDocuments({ status: 'pending' }),
    ])
    return res.json({ success: true, videos, total, page, pages: Math.ceil(total / limit) })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const listApproved = async (req, res) => {
  try {
    const page  = Math.max(1, Number(req.query.page)  || 1)
    const limit = Math.min(50, Number(req.query.limit) || 20)
    const [videos, total] = await Promise.all([
      Video.find({ status: 'approved' }).sort({ updatedAt: -1 })
        .skip((page - 1) * limit).limit(limit).lean(),
      Video.countDocuments({ status: 'approved' }),
    ])
    return res.json({ success: true, videos, total, page, pages: Math.ceil(total / limit) })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const moderateVideo = async (req, res) => {
  const { youtubeId } = req.params
  const { status, reason = '' } = req.body
  if (!['approved', 'rejected'].includes(status))
    return res.status(400).json({ success: false, message: 'status must be "approved" or "rejected".' })

  try {
    const video = await Video.findOne({ youtubeId })
    if (!video) return res.status(404).json({ success: false, message: 'Video not found in queue.' })

    video.status          = status
    video.rejectionReason = status === 'rejected' ? reason : ''
    video.reviewedBy      = req.user._id
    video.reviewedAt      = new Date()
    await video.save()

    detailCache.delete(youtubeId)
    searchCache.clear()
    return res.json({ success: true, message: `Video ${status}.`, video })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   CHANNEL MANAGEMENT
   ══════════════════════════════════════════════ */

export const listChannels = async (_req, res) => {
  try {
    const channels = await Channel.find().sort({ channelName: 1 }).lean()
    return res.json({ success: true, channels })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const addChannel = async (req, res) => {
  const { channelId, channelName, channelUrl = '', tags = [], notes = '' } = req.body
  if (!channelId?.trim() || !channelName?.trim())
    return res.status(400).json({ success: false, message: 'channelId and channelName are required.' })
  try {
    const existing = await Channel.findOne({ channelId: channelId.trim() })
    if (existing) return res.status(409).json({ success: false, message: 'Channel already exists.' })
    const channel = await Channel.create({ channelId: channelId.trim(), channelName: channelName.trim(), channelUrl, tags, notes, addedBy: req.user._id })
    searchCache.clear()
    return res.status(201).json({ success: true, channel, message: 'Channel added.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const toggleChannel = async (req, res) => {
  const { channelId } = req.params
  try {
    const channel = await Channel.findOne({ channelId })
    if (!channel) return res.status(404).json({ success: false, message: 'Channel not found.' })
    channel.isApproved = !channel.isApproved
    await channel.save()
    searchCache.clear()
    return res.json({ success: true, channel, message: `Channel ${channel.isApproved ? 'approved' : 'blocked'}.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const deleteChannel = async (req, res) => {
  const { channelId } = req.params
  try {
    const result = await Channel.deleteOne({ channelId })
    if (result.deletedCount === 0) return res.status(404).json({ success: false, message: 'Channel not found.' })
    searchCache.clear()
    return res.json({ success: true, message: 'Channel removed.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   CATEGORY & TOPIC MANAGEMENT
   ══════════════════════════════════════════════ */

export const listCategories = async (_req, res) => {
  try {
    const cats = await Category.find().sort({ sortOrder: 1 }).lean()
    return res.json({ success: true, categories: cats })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const toggleCategory = async (req, res) => {
  const { id } = req.params
  try {
    const cat = await Category.findById(id)
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })
    cat.isActive = !cat.isActive
    await cat.save()
    searchCache.clear()
    return res.json({ success: true, category: cat, message: `Category ${cat.isActive ? 'activated' : 'deactivated'}.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const addTopic = async (req, res) => {
  const { id } = req.params
  const { name, slug, searchQuery, difficulty = 'all' } = req.body
  if (!name?.trim() || !slug?.trim() || !searchQuery?.trim())
    return res.status(400).json({ success: false, message: 'name, slug, and searchQuery are required.' })
  try {
    const cat = await Category.findById(id)
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })
    if (cat.topics.some((t) => t.slug === slug.trim()))
      return res.status(409).json({ success: false, message: 'Topic slug already exists in this category.' })
    cat.topics.push({ name: name.trim(), slug: slug.trim().toLowerCase(), searchQuery: searchQuery.trim(), difficulty })
    await cat.save()
    searchCache.clear()
    return res.status(201).json({ success: true, category: cat, message: 'Topic added.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const toggleTopic = async (req, res) => {
  const { id, topicSlug } = req.params
  try {
    const cat   = await Category.findById(id)
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })
    const topic = cat.topics.find((t) => t.slug === topicSlug)
    if (!topic)  return res.status(404).json({ success: false, message: 'Topic not found.' })
    topic.isActive = !topic.isActive
    await cat.save()
    searchCache.clear()
    return res.json({ success: true, topic, message: `Topic ${topic.isActive ? 'activated' : 'deactivated'}.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

/* ══════════════════════════════════════════════
   CONTENT CONFIG (blocklist / edu keywords)
   ══════════════════════════════════════════════ */

export const getConfig = async (req, res) => {
  const { key } = req.params
  try {
    const cfg = await ContentConfig.findOne({ key }).lean()
    if (!cfg) return res.status(404).json({ success: false, message: 'Config key not found.' })
    return res.json({ success: true, config: cfg })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const listConfigs = async (_req, res) => {
  try {
    const configs = await ContentConfig.find().select('key description items updatedAt').lean()
    return res.json({ success: true, configs })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const addConfigItem = async (req, res) => {
  const { key } = req.params
  const { item } = req.body
  if (!item?.trim()) return res.status(400).json({ success: false, message: 'item is required.' })
  try {
    const cfg = await ContentConfig.findOne({ key })
    if (!cfg) return res.status(404).json({ success: false, message: 'Config key not found.' })
    if (cfg.items.includes(item.trim()))
      return res.status(409).json({ success: false, message: 'Item already exists.' })
    cfg.items.push(item.trim().toLowerCase())
    cfg.updatedBy = req.user._id
    await cfg.save()
    invalidateFilterCache()
    return res.json({ success: true, config: cfg, message: 'Item added.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}

export const removeConfigItem = async (req, res) => {
  const { key } = req.params
  const { item } = req.body
  if (!item?.trim()) return res.status(400).json({ success: false, message: 'item is required.' })
  try {
    const cfg = await ContentConfig.findOne({ key })
    if (!cfg) return res.status(404).json({ success: false, message: 'Config key not found.' })
    cfg.items = cfg.items.filter((i) => i !== item.trim().toLowerCase())
    cfg.updatedBy = req.user._id
    await cfg.save()
    invalidateFilterCache()
    return res.json({ success: true, config: cfg, message: 'Item removed.' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
}
