import { useAuthContext } from '../../contexts/AuthContext'
import { trainingService } from '../../services/trainingService'
import { useState } from 'react'
import './TrainingCard.css'

const TrainingCard = ({ training, onEdit, onDelete }) => {
  const { isAuthenticated, user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const [enrolling, setEnrolling] = useState(false)
  const [enrolled, setEnrolled] = useState(false)

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      alert('Vous devez être connecté pour vous inscrire à une formation')
      return
    }

    setEnrolling(true)
    try {
      await trainingService.enroll(training._id)
      setEnrolled(true)
      alert('Inscription réussie !')
    } catch (error) {
      alert(
        error.response?.data?.message || 'Erreur lors de l\'inscription'
      )
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <div className="training-card">
      <div className="card-header">
        <h3>{training.title}</h3>
        {training.level && (
          <span className={`level-badge level-${training.level}`}>
            {training.level}
          </span>
        )}
      </div>
      {training.description && (
        <p className="card-description">{training.description}</p>
      )}
      {training.category && (
        <span className="category-badge">{training.category}</span>
      )}
      {isAuthenticated && !isAdmin && (
        <button
          onClick={handleEnroll}
          disabled={enrolling || enrolled}
          className="btn-enroll"
        >
          {enrolled ? '✓ Inscrit' : enrolling ? 'Inscription...' : "S'inscrire"}
        </button>
      )}
      {training.tags && training.tags.length > 0 && (
        <div className="card-tags">
          {training.tags.map((tag, index) => (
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
            onClick={() => onEdit && onEdit(training)}
            title="Modifier"
          >
            ✏️ Modifier
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete && onDelete(training)}
            title="Supprimer"
          >
            🗑️ Supprimer
          </button>
        </div>
      )}
    </div>
  )
}

export default TrainingCard

