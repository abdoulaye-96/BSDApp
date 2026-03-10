import httpClient from '../api/httpClient'
import { ENDPOINTS } from '../api/endpoints'

export const authService = {
  register: async (userData) => {
    const { data } = await httpClient.post(ENDPOINTS.AUTH.REGISTER, userData)
    return data
  },

  login: async (credentials) => {
    const { data } = await httpClient.post(ENDPOINTS.AUTH.LOGIN, credentials)
    return data
  },

  refresh: async (refreshToken) => {
    const { data } = await httpClient.post(ENDPOINTS.AUTH.REFRESH, {
      refreshToken,
    })
    return data
  },

  getProfile: async () => {
    const { data } = await httpClient.get(ENDPOINTS.AUTH.PROFILE)
    return data
  },
}

