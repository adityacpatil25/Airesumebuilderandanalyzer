import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

// Attach the token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// If the token expired, clear it and go to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      localStorage.getItem('token') &&
      window.location.pathname !== '/login'
    ) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Turns any error into a readable message
export const getErrorMessage = (err) =>
  err.response?.data?.message || err.message || 'Something went wrong'


// Errors from file downloads arrive as a Blob, so read the message out of it
export const getBlobErrorMessage = async (err) => {
  const data = err.response?.data
  if (data instanceof Blob) {
    try {
      return JSON.parse(await data.text()).message || 'Download failed'
    } catch {
      return 'Download failed'
    }
  }
  return getErrorMessage(err)
}

export default api