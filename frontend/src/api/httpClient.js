import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

httpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // Log de la requête complète
  console.log('[httpClient] Requête:', {
    method: config.method,
    url: config.url,
    baseURL: config.baseURL,
    params: config.params,
    fullURL: `${config.baseURL}${config.url}${config.params ? '?' + new URLSearchParams(config.params).toString() : ''}`
  })
  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message || error.message || 'Unexpected error'
    console.error('[API ERROR]', {
      message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
    })
    return Promise.reject(error)
  },
)

export default httpClient

