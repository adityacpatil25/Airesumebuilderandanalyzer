import User from '../models/User.js'
import Resume from '../models/Resume.js'
import Analysis from '../models/Analysis.js'
import Interview from '../models/Interview.js'
import JobDescription from '../models/JobDescription.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { deleteProfilePhoto } from '../services/photo.service.js'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [users, newUsers, resumes, analyses, jobMatches, interviews, completedInterviews] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    Resume.countDocuments(),
    Analysis.countDocuments(),
    JobDescription.countDocuments(),
    Interview.countDocuments(),
    Interview.countDocuments({ status: 'completed' }),
  ])

  res.json({
    success: true,
    stats: { users, newUsers, resumes, analyses, jobMatches, interviews, completedInterviews },
  })
})

// GET /api/admin/users?search=&page=&limit=
export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1)
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10))
  const search = String(req.query.search || '').trim().slice(0, 60)

  const filter = search
    ? {
        $or: [
          { name: { $regex: escapeRegex(search), $options: 'i' } },
          { email: { $regex: escapeRegex(search), $options: 'i' } },
        ],
      }
    : {}

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role isEmailVerified createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ])

  res.json({ success: true, users, total, page, pages: Math.max(1, Math.ceil(total / limit)) })
})

// DELETE /api/admin/users/:id   (removes the user and all their data)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  if (user.role === 'admin') throw new ApiError(403, 'Admin accounts cannot be deleted here')

  const resumes = await Resume.find({ user: user._id }).select('_id')
  await Promise.all(resumes.map((r) => deleteProfilePhoto(r._id.toString()).catch(() => {})))

  await Promise.all([
    Resume.deleteMany({ user: user._id }),
    Analysis.deleteMany({ user: user._id }),
    Interview.deleteMany({ user: user._id }),
    JobDescription.deleteMany({ user: user._id }),
  ])
  await user.deleteOne()

  res.json({ success: true, message: 'User and all their data deleted' })
})