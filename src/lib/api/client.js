import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
client.interceptors.request.use(config => {
  const token = localStorage.getItem('kst-access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// On 401, attempt token refresh; if fails, clear session
client.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const refresh = localStorage.getItem('kst-refresh')
        if (!refresh) throw new Error('No refresh token')
        const { data } = await axios.post(`${BASE_URL}/accounts/login/refresh/`, { refresh })
        localStorage.setItem('kst-access', data.access)
        original.headers.Authorization = `Bearer ${data.access}`
        return client(original)
      } catch (_) {
        localStorage.removeItem('kst-access')
        localStorage.removeItem('kst-refresh')
        localStorage.removeItem('kst-user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default client
