import httpClient from '../api/httpClient'
import { ENDPOINTS } from '../api/endpoints'

export const jobService = {
  list: async (params = {}) => {
    const { data } = await httpClient.get(ENDPOINTS.JOBS.ROOT, { params })
    return data
  },
  get: async (id) => {
    const { data } = await httpClient.get(`${ENDPOINTS.JOBS.ROOT}/${id}`)
    return data
  },
  create: async (jobData) => {
    const { data } = await httpClient.post(ENDPOINTS.JOBS.ROOT, jobData)
    return data
  },
  update: async (id, jobData) => {
    const { data } = await httpClient.put(`${ENDPOINTS.JOBS.ROOT}/${id}`, jobData)
    return data
  },
  delete: async (id) => {
    await httpClient.delete(`${ENDPOINTS.JOBS.ROOT}/${id}`)
    return { message: 'Offre d\'emploi supprimée avec succès' }
  },
  apply: async (jobId, payload) => {
    const { data } = await httpClient.post(
      ENDPOINTS.JOBS.APPLY(jobId),
      payload,
    )
    return data
  },
}

