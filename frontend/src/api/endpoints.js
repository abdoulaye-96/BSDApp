export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/me',
  },
  RESOURCES: {
    ROOT: '/resources',
  },
  TRAININGS: {
    ROOT: '/trainings',
    ENROLL: (id) => `/trainings/${id}/enroll`,
  },
  JOBS: {
    ROOT: '/jobs',
    APPLY: (id) => `/jobs/${id}/apply`,
  },
  ADMIN: {
    STATS: '/admin/stats',
  },
}

