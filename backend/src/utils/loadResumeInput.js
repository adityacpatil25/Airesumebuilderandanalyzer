import Resume from '../models/Resume.js'
import Analysis from '../models/Analysis.js'
import ApiError from './ApiError.js'

// Returns the resume content (an object for built resumes, plain text for uploaded ones)
export const loadResumeInput = async (userId, { resumeId, analysisId }) => {
  if (resumeId) {
    const resume = await Resume.findOne({ _id: resumeId, user: userId }).lean()
    if (!resume) throw new ApiError(404, 'Resume not found')
    return { data: resume, resumeId: resume._id }
  }

  if (analysisId) {
    const a = await Analysis.findOne({ _id: analysisId, user: userId, source: 'upload' })
      .select('+resumeText')
      .lean()
    if (!a || !a.resumeText) throw new ApiError(404, 'Uploaded resume not found')
    return { data: a.resumeText, analysisId: a._id }
  }

  throw new ApiError(400, 'Provide resumeId (built resume) or analysisId (uploaded resume)')
}