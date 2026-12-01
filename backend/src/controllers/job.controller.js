import JobDescription from '../models/JobDescription.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { matchResumeToJob } from '../services/jobMatch.service.js'
import { loadResumeInput } from '../utils/loadResumeInput.js'

/// POST /api/job/analyze   body: { resumeId OR analysisId, jobDescription }
export const analyzeJob = asyncHandler(async (req, res) => {
  const { resumeId, analysisId, jobDescription } = req.body

  if (!jobDescription || jobDescription.trim().length < 50) {
    throw new ApiError(400, 'Please paste a job description (at least 50 characters)')
  }

  const input = await loadResumeInput(req.user._id, { resumeId, analysisId })
  const result = await matchResumeToJob(input.data, jobDescription)

  const saved = await JobDescription.create({
    ...result,
    user: req.user._id,
    resume: input.resumeId,
    analysis: input.analysisId,
    text: jobDescription,
  })

  res.status(201).json({ success: true, match: saved })
})

// GET /api/job   (history)
export const getMyMatches = asyncHandler(async (req, res) => {
  const matches = await JobDescription.find({ user: req.user._id })
    .select('resume title matchPercentage createdAt')
    .sort({ createdAt: -1 })

  res.json({ success: true, count: matches.length, matches })
})

// GET /api/job/:id
export const getMatchById = asyncHandler(async (req, res) => {
  const match = await JobDescription.findOne({ _id: req.params.id, user: req.user._id })
  if (!match) throw new ApiError(404, 'Match not found')

  res.json({ success: true, match })
})