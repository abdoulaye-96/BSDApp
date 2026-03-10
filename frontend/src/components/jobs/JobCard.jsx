import { useAuthContext } from '../../contexts/AuthContext'
import { jobService } from '../../services/jobService'
import { useState } from 'react'
import './JobCard.css'

const JobCard = ({ job, onEdit, onDelete }) => {
  const { isAuthenticated, user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ cvUrl: '', coverLetter: '' })

  const handleApply = async () => {
    if (!isAuthenticated) {
      alert('Vous devez être connecté pour postuler')
      return
    }

    if (!showForm) {
      setShowForm(true)
      return
    }

    if (!formData.cvUrl) {
      alert('Veuillez fournir un lien vers votre CV')
      return
    }

    setApplying(true)
    try {
      await jobService.apply(job._id, formData)
      setApplied(true)
      setShowForm(false)
      alert('Candidature envoyée avec succès !')
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la candidature')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="job-card">
      <div className="card-header">
        <h3>{job.title}</h3>
        {job.company && <span className="company-name">{job.company}</span>}
      </div>
      {job.location && <p className="job-location">📍 {job.location}</p>}
      {job.description && (
        <p className="card-description">{job.description}</p>
      )}
      {showForm && !applied && (
        <div className="application-form">
          <input
            type="url"
            placeholder="Lien vers votre CV (URL)"
            value={formData.cvUrl}
            onChange={(e) =>
              setFormData({ ...formData, cvUrl: e.target.value })
            }
            className="form-input"
          />
          <textarea
            placeholder="Lettre de motivation (optionnel)"
            value={formData.coverLetter}
            onChange={(e) =>
              setFormData({ ...formData, coverLetter: e.target.value })
            }
            className="form-textarea"
            rows="3"
          />
        </div>
      )}
      {isAuthenticated && (
        <button
          onClick={handleApply}
          disabled={applying || applied}
          className="btn-apply"
        >
          {applied
            ? '✓ Candidature envoyée'
            : applying
            ? 'Envoi...'
            : showForm
            ? 'Envoyer la candidature'
            : 'Postuler'}
        </button>
      )}
      {job.tags && job.tags.length > 0 && (
        <div className="card-tags">
          {job.tags.map((tag, index) => (
            <span key={index} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      
      {isAdmin && (
        <div className="card-actions">
          <button
            className="btn-edit"
            onClick={() => onEdit && onEdit(job)}
            title="Modifier"
          >
            ✏️ Modifier
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete && onDelete(job)}
            title="Supprimer"
          >
            🗑️ Supprimer
          </button>
        </div>
      )}
    </div>
  )
}

export default JobCard

