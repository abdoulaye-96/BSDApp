import httpClient from '../api/httpClient'
import { ENDPOINTS } from '../api/endpoints'

export const adminService = {
  getStats: async () => {
    console.log('[AdminService] Fetching stats from:', ENDPOINTS.ADMIN.STATS)
    try {
      const { data } = await httpClient.get(ENDPOINTS.ADMIN.STATS)
      console.log('[AdminService] Stats received:', data)
      return data
    } catch (error) {
      console.error('[AdminService] Error fetching stats:', error)
      console.error('[AdminService] Error response:', error.response)
      throw error
    }
  },
}

