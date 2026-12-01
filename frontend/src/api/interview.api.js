import api from './axios'

// payload: { resumeId OR analysisId, role, totalQuestions }
export const startInterview = (payload) => api.post('/interview/start', payload)
export const getInterview = (id) => api.get(`/interview/${id}`)
export const submitAnswer = (interviewId, answer) => api.post('/interview/answer', { interviewId, answer })
export const getInterviewResult = (id) => api.get(`/interview/${id}/result`)
export const getInterviews = () => api.get('/interview')


