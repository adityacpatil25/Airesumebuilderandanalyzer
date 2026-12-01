import { renderResumeHtml, listTemplates as getTemplateList } from '../templates/index.js'
import { renderResumePdf } from '../services/pdf.service.js'
import Resume from '../models/Resume.js'
import ApiError from '../utils/ApiError.js'
import asyncHandler from '../utils/asyncHandler.js'
import { uploadProfilePhoto, deleteProfilePhoto } from '../services/photo.service.js'

// Only these fields can be set by the client (so nobody can overwrite `user`)
const ALLOWED_FIELDS = [
  'title',
  'templateId',
  'personalInfo',
  'summary',
  'education',
  'skills',
  'experience',
  'projects',
  'certifications',
  'achievements',
  'internships',
  'languages',
  'interests',
]

const pickAllowed = (body) => {
  const data = {}
  ALLOWED_FIELDS.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key]
  })
  return data
}

// POST /api/resumes
export const createResume = asyncHandler(async (req, res) => {
  const resume = await Resume.create({
    ...pickAllowed(req.body),
    user: req.user._id,
  })
  res.status(201).json({ success: true, resume })
})

// GET /api/resumes   (list: only basic fields for the dashboard)
export const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user._id })
    .select('title templateId personalInfo.fullName personalInfo.jobTitle updatedAt')
    .sort({ updatedAt: -1 })

  res.json({ success: true, count: resumes.length, resumes })
})

// GET /api/resumes/:id
export const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id })
  if (!resume) throw new ApiError(404, 'Resume not found')

  res.json({ success: true, resume })
})

// PUT /api/resumes/:id
export const updateResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: pickAllowed(req.body) },
    { new: true, runValidators: true }
  )
  if (!resume) throw new ApiError(404, 'Resume not found')

  res.json({ success: true, resume })
})

// DELETE /api/resumes/:id
export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  })
  if (!resume) throw new ApiError(404, 'Resume not found')

  deleteProfilePhoto(resume._id.toString()).catch(() => {}) // best effort cleanup

  res.json({ success: true, message: 'Resume deleted' })
})
// GET /api/resumes/templates
export const listTemplates = asyncHandler(async (req, res) => {
  res.json({ success: true, templates: getTemplateList() })
})

// GET /api/resumes/:id/preview   (returns the resume as an HTML page)
export const previewResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id }).lean()
  if (!resume) throw new ApiError(404, 'Resume not found')

  // allow inline styles and https images (helmet's default would block the photo)
    res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src https: data:")
  res.type('html').send(renderResumeHtml(resume))
})

// GET /api/resumes/:id/pdf   (downloads the one-page PDF)
export const downloadResumePdf = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id }).lean()
  if (!resume) throw new ApiError(404, 'Resume not found')

  const { pdf } = await renderResumePdf(renderResumeHtml(resume))

  const base =
    (resume.personalInfo?.fullName || resume.title || 'resume')
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_+|_+$/g, '') || 'resume'

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${base}_Resume.pdf"`,
    'Content-Length': pdf.length,
  })
  res.end(pdf)
})
// POST /api/resumes/:id/photo   (form-data: photo = image file)
export const uploadResumePhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please choose an image in the "photo" field')

  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id }).select('_id')
  if (!resume) throw new ApiError(404, 'Resume not found')

  const photoUrl = await uploadProfilePhoto(req.file.buffer, resume._id.toString())
  await Resume.updateOne({ _id: resume._id }, { $set: { 'personalInfo.photoUrl': photoUrl } })

  res.json({ success: true, photoUrl })
})

// DELETE /api/resumes/:id/photo
export const removeResumePhoto = asyncHandler(async (req, res) => {
  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $unset: { 'personalInfo.photoUrl': '' } }
  )
  if (!resume) throw new ApiError(404, 'Resume not found')

  await deleteProfilePhoto(resume._id.toString()).catch(() => {}) // fine if there was none
  res.json({ success: true, message: 'Photo removed' })
})