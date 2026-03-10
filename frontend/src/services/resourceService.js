import httpClient from '../api/httpClient'
import { ENDPOINTS } from '../api/endpoints'

export const resourceService = {
  list: async (params = {}) => {
    const { data } = await httpClient.get(ENDPOINTS.RESOURCES.ROOT, {
      params,
    })
    return data
  },
  get: async (id) => {
    const { data } = await httpClient.get(`${ENDPOINTS.RESOURCES.ROOT}/${id}`)
    return data
  },
  create: async (resourceData) => {
    const { data } = await httpClient.post(ENDPOINTS.RESOURCES.ROOT, resourceData)
    return data
  },
  update: async (id, resourceData) => {
    const { data } = await httpClient.put(`${ENDPOINTS.RESOURCES.ROOT}/${id}`, resourceData)
    return data
  },
  delete: async (id) => {
    await httpClient.delete(`${ENDPOINTS.RESOURCES.ROOT}/${id}`)
  },
}

