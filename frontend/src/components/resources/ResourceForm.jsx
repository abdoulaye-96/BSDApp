import { useState, useEffect } from 'react'
import './ResourceForm.css'

const ResourceForm = ({ resource, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'article',
    url: '',
    tags: '',
    imageUrl: '',
    authors: '',
    publisher: '',
    publishedDate: '',
    isbn: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (resource) {
      setFormData({
        title: resource.title || '',
        description: resource.description || '',
        type: resource.type || 'article',
        url: resource.url || '',
        tags: resource.tags ? resource.tags.join(', ') : '',
        imageUrl: resource.imageUrl || '',
        authors: resource.authors ? resource.authors.join(', ') : '',
        publisher: resource.publisher || '',
        publishedDate: resource.publishedDate || '',
        isbn: resource.isbn || '',
      })
    }
  }, [resource])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Effacer l'erreur pour ce champ
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis'
    }
    if (!formData.url.trim()) {
      newErrors.url = 'L\'URL est requise'
    } else {
      try {
        new URL(formData.url)
      } catch {
        newErrors.url = 'URL invalide'
      }
    }
    if (formData.imageUrl && formData.imageUrl.trim()) {
      try {
        new URL(formData.imageUrl)
      } catch {
        newErrors.imageUrl = 'URL d\'image invalide'
      }
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const resourceData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      type: formData.type,
      url: formData.url.trim(),
      tags: formData.tags
        ? formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
        : [],
      imageUrl: formData.imageUrl.trim() || undefined,
      authors: formData.authors
        ? formData.authors.split(',').map((author) => author.trim()).filter(Boolean)
        : [],
      publisher: formData.publisher.trim() || undefined,
      publishedDate: formData.publishedDate.trim() || undefined,
      isbn: formData.isbn.trim() || undefined,
    }

    onSave(resourceData)
  }

  return (
    <div className="resource-form-overlay">
      <div className="resource-form-modal">
        <div className="form-header">
          <h2>{resource ? 'Modifier la ressource' : 'Nouvelle ressource'}</h2>
          <button className="btn-close" onClick={onCancel}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="resource-form">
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
              <label htmlFor="type">Type</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
              >
                <option value="article">Article</option>
                <option value="video">Vidéo</option>
                <option value="course">Cours</option>
                <option value="podcast">Podcast</option>
                <option value="book">Livre</option>
                <option value="pdf">PDF</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="url">
                URL <span className="required">*</span>
              </label>
              <input
                type="url"
                id="url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                required
                className={errors.url ? 'error' : ''}
              />
              {errors.url && <span className="error-message">{errors.url}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">URL de l'image</label>
            <input
              type="url"
              id="imageUrl"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              className={errors.imageUrl ? 'error' : ''}
            />
            {errors.imageUrl && <span className="error-message">{errors.imageUrl}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="authors">Auteurs (séparés par des virgules)</label>
              <input
                type="text"
                id="authors"
                name="authors"
                value={formData.authors}
                onChange={handleChange}
                placeholder="Auteur 1, Auteur 2"
              />
            </div>

            <div className="form-group">
              <label htmlFor="publisher">Éditeur</label>
              <input
                type="text"
                id="publisher"
                name="publisher"
                value={formData.publisher}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publishedDate">Date de publication</label>
              <input
                type="text"
                id="publishedDate"
                name="publishedDate"
                value={formData.publishedDate}
                onChange={handleChange}
                placeholder="2024"
              />
            </div>

            <div className="form-group">
              <label htmlFor="isbn">ISBN</label>
              <input
                type="text"
                id="isbn"
                name="isbn"
                value={formData.isbn}
                onChange={handleChange}
              />
            </div>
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

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              {resource ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ResourceForm

