import { useState, useEffect } from 'react'
import './JobForm.css'

const JobForm = ({ job, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    contractType: 'full-time',
    salaryRange: {
      min: '',
      max: '',
      currency: 'USD',
    },
    requirements: '',
    tags: '',
    isActive: true,
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        company: job.company || '',
        location: job.location || '',
        description: job.description || '',
        contractType: job.contractType || 'full-time',
        salaryRange: {
          min: job.salaryRange?.min || '',
          max: job.salaryRange?.max || '',
          currency: job.salaryRange?.currency || 'USD',
        },
        requirements: job.requirements ? job.requirements.join(', ') : '',
        tags: job.tags ? job.tags.join(', ') : '',
        isActive: job.isActive !== undefined ? job.isActive : true,
      })
    }
  }, [job])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name.startsWith('salaryRange.')) {
      const field = name.split('.')[1]
      setFormData((prev) => ({
        ...prev,
        salaryRange: {
          ...prev.salaryRange,
          [field]: value,
        },
      }))
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      }))
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis'
    }
    if (!formData.company.trim()) {
      newErrors.company = 'Le nom de l\'entreprise est requis'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const jobData = {
      title: formData.title.trim(),
      company: formData.company.trim(),
      location: formData.location.trim() || undefined,
      description: formData.description.trim() || undefined,
      contractType: formData.contractType,
      salaryRange: formData.salaryRange.min || formData.salaryRange.max
        ? {
            min: formData.salaryRange.min ? parseFloat(formData.salaryRange.min) : null,
            max: formData.salaryRange.max ? parseFloat(formData.salaryRange.max) : null,
            currency: formData.salaryRange.currency,
          }
        : undefined,
      requirements: formData.requirements
        ? formData.requirements.split(',').map((req) => req.trim()).filter(Boolean)
        : [],
      tags: formData.tags
        ? formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [],
      isActive: formData.isActive,
    }

    onSave(jobData)
  }

  return (
    <div className="job-form-overlay">
      <div className="job-form-modal">
        <div className="form-header">
          <h2>{job ? 'Modifier l\'offre d\'emploi' : 'Nouvelle offre d\'emploi'}</h2>
          <button className="btn-close" onClick={onCancel}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-group">
            <label htmlFor="title">
              Titre du poste <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Ex: Développeur Full Stack"
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="company">
                Entreprise <span className="required">*</span>
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                placeholder="Ex: Tech Company"
                className={errors.company ? 'error' : ''}
              />
              {errors.company && <span className="error-message">{errors.company}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="location">Lieu</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Ex: Dakar, Sénégal"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contractType">Type de contrat</label>
              <select
                id="contractType"
                name="contractType"
                value={formData.contractType}
                onChange={handleChange}
              >
                <option value="full-time">Temps plein</option>
                <option value="part-time">Temps partiel</option>
                <option value="contract">Contrat</option>
                <option value="internship">Stage</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="currency">Devise</label>
              <select
                id="currency"
                name="salaryRange.currency"
                value={formData.salaryRange.currency}
                onChange={handleChange}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="XOF">XOF (FCFA)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="salaryMin">Salaire minimum</label>
              <input
                type="number"
                id="salaryMin"
                name="salaryRange.min"
                value={formData.salaryRange.min}
                onChange={handleChange}
                placeholder="Ex: 50000"
                min="0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="salaryMax">Salaire maximum</label>
              <input
                type="number"
                id="salaryMax"
                name="salaryRange.max"
                value={formData.salaryRange.max}
                onChange={handleChange}
                placeholder="Ex: 80000"
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              placeholder="Décrivez le poste, les responsabilités, etc."
            />
          </div>

          <div className="form-group">
            <label htmlFor="requirements">Exigences (séparées par des virgules)</label>
            <textarea
              id="requirements"
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              rows="3"
              placeholder="Ex: 3 ans d'expérience, Maîtrise de React, Connaissance de Node.js"
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags (séparés par des virgules)</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="tag1, tag2, tag3"
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              {' '}Offre active
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {job ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default JobForm

