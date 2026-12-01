import api from './axios'

// payload: { resumeId OR analysisId, jobDescription }
export const analyzeJob = (payload) => api.post('/job/analyze', payload)
export const getMatches = () => api.get('/job')
export const getMatch = (id) => api.get(`/job/${id}`)