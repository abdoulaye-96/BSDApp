import httpClient from '../api/httpClient'
import { ENDPOINTS } from '../api/endpoints'

export const trainingService = {
  list: async (params = {}) => {
    const { data } = await httpClient.get(ENDPOINTS.TRAININGS.ROOT, {
      params,
    })
    return data
  },
  get: async (id) => {
    const { data } = await httpClient.get(`${ENDPOINTS.TRAININGS.ROOT}/${id}`)
    return data
  },
  create: async (trainingData) => {
    const { data } = await httpClient.post(ENDPOINTS.TRAININGS.ROOT, trainingData)
    return data
  },
  update: async (id, trainingData) => {
    const { data } = await httpClient.put(`${ENDPOINTS.TRAININGS.ROOT}/${id}`, trainingData)
    return data
  },
  delete: async (id) => {
    await httpClient.delete(`${ENDPOINTS.TRAININGS.ROOT}/${id}`)
  },
  enroll: async (trainingId) => {
    const { data } = await httpClient.post(
      ENDPOINTS.TRAININGS.ENROLL(trainingId),
    )
    return data
  },
}

