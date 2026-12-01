import { analyzeResumeWithAI, analyzeUploadedText } from '../services/resumeAnalyzer.service.js'
import { extractTextFromFile } from '../services/fileParser.service.js'
import Resume from '../models/Resume.js'
import Analysis from '../models/Analysis.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'

// POST /api/analysis/resume   body: { resumeId, targetRole }
export const analyzeResume = asyncHandler(async (req, res) => {
  const { resumeId, targetRole } = req.body
  if (!resumeId) throw new ApiError(400, 'resumeId is required')

  const resume = await Resume.findOne({ _id: resumeId, user: req.user._id }).lean()
  if (!resume) throw new ApiError(404, 'Resume not found')

  const result = await analyzeResumeWithAI(resume, targetRole)

  const analysis = await Analysis.create({
    ...result,
    user: req.user._id,
    resume: resume._id,
  })

  res.status(201).json({ success: true, analysis })
})

// GET /api/analysis   (history, newest first; optional ?resumeId=)
export const getMyAnalyses = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id }
  if (req.query.resumeId) filter.resume = req.query.resumeId

  const analyses = await Analysis.find(filter)
        .select('resume source fileName targetRole overallScore createdAt')
    .sort({ createdAt: -1 })

  res.json({ success: true, count: analyses.length, analyses })
})

// GET /api/analysis/:id
export const getAnalysisById = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user._id })
  if (!analysis) throw new ApiError(404, 'Analysis not found')

  res.json({ success: true, analysis })
})

// POST /api/analysis/upload   (form-data: resume = file, targetRole = text)
export const analyzeUploadedResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF or DOCX file in the "resume" field')
  }

  const text = await extractTextFromFile(req.file)
  const result = await analyzeUploadedText(text, req.body.targetRole)

  const analysis = await Analysis.create({
    ...result,
    user: req.user._id,
    source: 'upload',
    fileName: req.file.originalname,
    resumeText: text.slice(0, 15000),
  })

  const { resumeText, ...safe } = analysis.toObject() // don't send the full text back
  res.status(201).json({ success: true, analysis: safe })
})