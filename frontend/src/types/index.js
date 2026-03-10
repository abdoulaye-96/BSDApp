/**
 * Lightweight shared types to keep frontend aligned with backend contracts.
 * Prefer syncing with backend schemas/codegen when available.
 */
export const ResourceShape = {
  id: '',
  title: '',
  tags: [],
  source: '',
}

export const TrainingShape = {
  id: '',
  title: '',
  level: '',
  startDate: '',
}

export const JobOfferShape = {
  id: '',
  title: '',
  company: '',
  location: '',
}

