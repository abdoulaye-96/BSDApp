import { useState, useEffect } from 'react'
import './TrainingForm.css'

const TrainingForm = ({ training, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    level: 'beginner',
    tags: '',
    capacity: '',
    isPublished: false,
    sessions: [],
  })
  const [errors, setErrors] = useState({})
  const [sessionInputs, setSessionInputs] = useState([{ title: '', startDate: '', endDate: '', location: '' }])

  useEffect(() => {
    if (training) {
      setFormData({
        title: training.title || '',
        description: training.description || '',
        category: training.category || '',
        level: training.level || 'beginner',
        tags: training.tags ? training.tags.join(', ') : '',
        capacity: training.capacity || '',
        isPublished: training.isPublished || false,
        sessions: training.sessions || [],
      })
      if (training.sessions && training.sessions.length > 0) {
        setSessionInputs(training.sessions.map(s => ({
          title: s.title || '',
          startDate: s.startDate ? new Date(s.startDate).toISOString().split('T')[0] : '',
          endDate: s.endDate ? new Date(s.endDate).toISOString().split('T')[0] : '',
          location: s.location || '',
        })))
      }
    }
  }, [training])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleSessionChange = (index, field, value) => {
    const newSessions = [...sessionInputs]
    newSessions[index] = { ...newSessions[index], [field]: value }
    setSessionInputs(newSessions)
  }

  const addSession = () => {
    setSessionInputs([...sessionInputs, { title: '', startDate: '', endDate: '', location: '' }])
  }

  const removeSession = (index) => {
    setSessionInputs(sessionInputs.filter((_, i) => i !== index))
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const sessions = sessionInputs
      .filter(s => s.title.trim() || s.startDate || s.endDate || s.location.trim())
      .map(s => ({
        title: s.title.trim() || undefined,
        startDate: s.startDate ? new Date(s.startDate) : undefined,
        endDate: s.endDate ? new Date(s.endDate) : undefined,
        location: s.location.trim() || undefined,
      }))
      .filter(s => s.title || s.startDate || s.endDate || s.location)

    const trainingData = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      category: formData.category.trim() || undefined,
      level: formData.level,
      tags: formData.tags
        ? formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [],
      capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
      isPublished: formData.isPublished,
      sessions: sessions.length > 0 ? sessions : undefined,
    }

    onSave(trainingData)
  }

  return (
    <div className="training-form-overlay">
      <div className="training-form-modal">
        <div className="form-header">
          <h2>{training ? 'Modifier la formation' : 'Nouvelle formation'}</h2>
          <button className="btn-close" onClick={onCancel}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="training-form">
          <div className="form-group">
            <label htmlFor="title">
              Titre <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Catégorie</label>
              <input
                type="text"
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Ex: Développement web"
              />
            </div>

            <div className="form-group">
              <label htmlFor="level">Niveau</label>
              <select
                id="level"
                name="level"
                value={formData.level}
                onChange={handleChange}
              >
                <option value="beginner">Débutant</option>
                <option value="intermediate">Intermédiaire</option>
                <option value="advanced">Avancé</option>
              </select>
            </div>
          </div>

          <div className="form-row">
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
              <label htmlFor="capacity">Capacité</label>
              <input
                type="number"
                id="capacity"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="1"
                placeholder="Nombre de places"
              />
            </div>
          </div>

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                name="isPublished"
                checked={formData.isPublished}
                onChange={handleChange}
              />
              {' '}Publier la formation
            </label>
          </div>

          <div className="form-group">
            <div className="sessions-header">
              <label>Sessions</label>
              <button type="button" className="btn-add-session" onClick={addSession}>
                + Ajouter une session
              </button>
            </div>
            {sessionInputs.map((session, index) => (
              <div key={index} className="session-input">
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Titre de la session"
                      value={session.title}
                      onChange={(e) => handleSessionChange(index, 'title', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="date"
                      placeholder="Date de début"
                      value={session.startDate}
                      onChange={(e) => handleSessionChange(index, 'startDate', e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="date"
                      placeholder="Date de fin"
                      value={session.endDate}
                      onChange={(e) => handleSessionChange(index, 'endDate', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Lieu"
                      value={session.location}
                      onChange={(e) => handleSessionChange(index, 'location', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <button
                      type="button"
                      className="btn-remove-session"
                      onClick={() => removeSession(index)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {training ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TrainingForm

