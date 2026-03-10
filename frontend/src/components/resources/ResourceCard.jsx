import { useAuthContext } from '../../contexts/AuthContext'
import './ResourceCard.css'

const ResourceCard = ({ resource, onEdit, onDelete }) => {
  const { user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const isLocalResource = !resource.isExternal

  return (
    <div className="resource-card">
      {resource.imageUrl && (
        <div className="card-image">
          <img src={resource.imageUrl} alt={resource.title} />
        </div>
      )}
      <div className="card-header">
        <h3>{resource.title}</h3>
        {resource.type && (
          <span className="resource-type">{resource.type}</span>
        )}
      </div>
      {resource.authors && resource.authors.length > 0 && (
        <p className="card-authors">
          <strong>Auteur{resource.authors.length > 1 ? 's' : ''} :</strong>{' '}
          {resource.authors.join(', ')}
        </p>
      )}
      {resource.publisher && (
        <p className="card-publisher">
          <strong>Éditeur :</strong> {resource.publisher}
          {resource.publishedDate && ` (${resource.publishedDate})`}
        </p>
      )}
      {resource.description && (
        <p className="card-description">{resource.description}</p>
      )}
      {resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card-link"
        >
          {resource.isExternal ? 'Voir sur internet →' : 'Accéder à la ressource →'}
        </a>
      )}
      {resource.tags && resource.tags.length > 0 && (
        <div className="card-tags">
          {resource.tags.map((tag, index) => (
            <span key={index} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}
      {resource.isExternal && (
        <span className="external-badge">🌐 Source externe</span>
      )}
      
      {isAdmin && isLocalResource && (
        <div className="card-actions">
          <button
            className="btn-edit"
            onClick={() => onEdit && onEdit(resource)}
            title="Modifier"
          >
            ✏️ Modifier
          </button>
          <button
            className="btn-delete"
            onClick={() => onDelete && onDelete(resource)}
            title="Supprimer"
          >
            🗑️ Supprimer
          </button>
        </div>
      )}
    </div>
  )
}

export default ResourceCard

