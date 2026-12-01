import api from './axios'

export const analyzeUpload = (file, targetRole) => {
  const form = new FormData()
  form.append('resume', file) // the field name must be "resume"
  form.append('targetRole', targetRole)
  return api.post('/analysis/upload', form)
}

export const analyzeBuiltResume = (resumeId, targetRole) =>
  api.post('/analysis/resume', { resumeId, targetRole })

export const getAnalyses = () => api.get('/analysis')
export const getAnalysis = (id) => api.get(`/analysis/${id}`)