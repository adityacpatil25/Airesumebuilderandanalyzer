import api from './axios'

export const getAdminStats = () => api.get('/admin/stats')
export const getUsers = (params) => api.get('/admin/users', { params })
export const deleteUserById = (id) => api.delete(`/admin/users/${id}`)