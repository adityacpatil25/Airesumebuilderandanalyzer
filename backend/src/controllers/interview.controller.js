import Interview from '../models/Interview.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { loadResumeInput } from '../utils/loadResumeInput.js'
import {
  firstQuestion,
  getStages,
  processAnswer,
  buildReport,
} from '../services/interview.service.js'

// POST /api/interview/start   body: { resumeId OR analysisId, role, totalQuestions? }
export const startInterview = asyncHandler(async (req, res) => {
  const { resumeId, analysisId, role } = req.body
  const total = Math.min(10, Math.max(5, Number(req.body.totalQuestions) || 10))

  if (!role || !role.trim()) throw new ApiError(400, 'role is required')

  const input = await loadResumeInput(req.user._id, { resumeId, analysisId })
  const question = firstQuestion(role.trim())

  const interview = await Interview.create({
    user: req.user._id,
    resume: input.resumeId,
    analysis: input.analysisId,
    role: role.trim(),
    totalQuestions: total,
    turns: [{ type: 'introduction', isFollowUp: false, question }],
  })

  res.status(201).json({
    success: true,
    interviewId: interview._id,
    totalQuestions: total,
    question: { number: 1, type: 'introduction', text: question },
  })
})
// POST /api/interview/answer   body: { interviewId, answer }
export const submitAnswer = asyncHandler(async (req, res) => {
  const { interviewId, answer } = req.body

  if (!interviewId) throw new ApiError(400, 'interviewId is required')
  if (!answer || !answer.trim()) throw new ApiError(400, 'answer is required')
  if (answer.length > 3000) throw new ApiError(400, 'Answer is too long (max 3000 characters)')

  const interview = await Interview.findOne({ _id: interviewId, user: req.user._id })
  if (!interview) throw new ApiError(404, 'Interview not found')
  if (interview.status === 'completed') throw new ApiError(400, 'Interview already completed')

  const current = interview.turns[interview.turns.length - 1]
  if (current.answer) throw new ApiError(400, 'Current question is already answered')

  const input = await loadResumeInput(req.user._id, {
    resumeId: interview.resume,
    analysisId: interview.analysis,
  })

  current.answer = answer.trim()
  const isLast = interview.turns.length >= interview.totalQuestions

  const { evaluation, next } = await processAnswer({
   resume: input.data,
    role: interview.role,
    turns: interview.turns,
    stages: getStages(interview.totalQuestions),
    isLast,
  })

  current.evaluation = evaluation

  if (isLast) {
    interview.status = 'completed'
  } else {
    interview.turns.push({
      type: next.type,
      isFollowUp: next.isFollowUp,
      question: next.question,
    })
  }

  await interview.save()

  res.json({
    success: true,
    evaluation,
    done: isLast,
    nextQuestion: next
      ? {
          number: interview.turns.length,
          type: next.type,
          isFollowUp: next.isFollowUp,
          text: next.question,
        }
      : null,
  })
})

// GET /api/interview/:id/result
export const getResult = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id })
  if (!interview) throw new ApiError(404, 'Interview not found')
  if (interview.status !== 'completed') throw new ApiError(400, 'Interview is not finished yet')

  if (!interview.report?.summary) {
    interview.report = await buildReport({ role: interview.role, turns: interview.turns })
    await interview.save()
  }

  res.json({
    success: true,
    role: interview.role,
    report: interview.report,
    turns: interview.turns,
  })
})

// GET /api/interview   (history)
export const getMyInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ user: req.user._id })
    .select('role status totalQuestions report.overallScore createdAt')
    .sort({ createdAt: -1 })

  res.json({ success: true, count: interviews.length, interviews })
})

// GET /api/interview/:id   (state of one interview, used to continue it)
export const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id })
  if (!interview) throw new ApiError(404, 'Interview not found')

  const turns = interview.turns.map((t, i) => ({
    number: i + 1,
    type: t.type,
    isFollowUp: t.isFollowUp,
    question: t.question,
    answer: t.answer,
    evaluation: t.evaluation,
  }))

  const pending = interview.status === 'in_progress' ? turns.find((t) => !t.answer) : null

  res.json({
    success: true,
    interview: {
      id: interview._id,
      role: interview.role,
      status: interview.status,
      totalQuestions: interview.totalQuestions,
      answered: turns.filter((t) => t.answer),
      currentQuestion: pending
        ? { number: pending.number, type: pending.type, isFollowUp: pending.isFollowUp, text: pending.question }
        : null,
    },
  })
})