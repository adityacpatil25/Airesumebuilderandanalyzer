import api from './axios'

export const getResumes = () => api.get('/resumes')
export const getResume = (id) => api.get(`/resumes/${id}`)
export const createResume = (data) => api.post('/resumes', data)
export const updateResume = (id, data) => api.put(`/resumes/${id}`, data)
export const deleteResume = (id) => api.delete(`/resumes/${id}`)

export const getTemplates = () => api.get('/resumes/templates')
export const getResumePreview = (id) => api.get(`/resumes/${id}/preview`, { responseType: 'text' })
export const downloadResumePdf = (id) => api.get(`/resumes/${id}/pdf`, { responseType: 'blob' })
export const uploadPhoto = (id, file) => {
  const form = new FormData()
  form.append('photo', file) // the field name must be "photo"
  return api.post(`/resumes/${id}/photo`, form)
}

export const removePhoto = (id) => api.delete(`/resumes/${id}/photo`)