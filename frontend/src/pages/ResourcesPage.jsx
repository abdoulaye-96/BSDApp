import { useState } from 'react'
import { useAuthContext } from '../contexts/AuthContext'
import { usePaginatedQuery } from '../hooks/usePaginatedQuery'
import { resourceService } from '../services/resourceService'
import ResourceCard from '../components/resources/ResourceCard'
import ResourceForm from '../components/resources/ResourceForm'
import Loader from '../components/common/Loader'
import SearchBar from '../components/common/SearchBar'
import './ResourcesPage.css'

const ResourcesPage = () => {
  const { user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const [searchParams, setSearchParams] = useState({ page: 1, limit: 12 })
  const [showForm, setShowForm] = useState(false)
  const [editingResource, setEditingResource] = useState(null)
  const [refetchKey, setRefetchKey] = useState(0)
  
  const { data, loading, error, refetch } = usePaginatedQuery(
    resourceService.list,
    searchParams,
    refetchKey
  )

  const handleSearch = (query) => {
    console.log('[ResourcesPage] handleSearch appelé avec:', query)
    // Si la recherche est vide, ne pas inclure le paramètre q
    const newParams = { page: 1, limit: 12 }
    if (query && query.trim().length > 0) {
      newParams.q = query.trim()
    }
    console.log('[ResourcesPage] Nouveaux paramètres:', newParams)
    setSearchParams(newParams)
  }

  const handlePageChange = (newPage) => {
    setSearchParams({ ...searchParams, page: newPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCreate = () => {
    setEditingResource(null)
    setShowForm(true)
  }

  const handleEdit = (resource) => {
    setEditingResource(resource)
    setShowForm(true)
  }

  const handleDelete = async (resource) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${resource.title}" ?`)) {
      return
    }

    try {
      await resourceService.delete(resource._id)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error deleting resource:', error)
      alert('Erreur lors de la suppression de la ressource')
    }
  }

  const handleSave = async (resourceData) => {
    try {
      if (editingResource) {
        await resourceService.update(editingResource._id, resourceData)
      } else {
        await resourceService.create(resourceData)
      }
      setShowForm(false)
      setEditingResource(null)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error saving resource:', error)
      alert('Erreur lors de l\'enregistrement de la ressource')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingResource(null)
  }

  if (loading) return <Loader />

  return (
    <div className="resources-page">
      <div className="page-header">
        <div>
          <h1>Ressources numériques</h1>
          <p>
            Découvrez des articles, tutoriels, livres PDF et ressources gratuites
            dans tous les domaines.
          </p>
        </div>
        {isAdmin && (
          <button className="btn-add-resource" onClick={handleCreate}>
            + Ajouter une ressource
          </button>
        )}
      </div>

      <SearchBar 
        onSearch={handleSearch} 
        placeholder="Rechercher un livre, article, ressource... (ex: le pouvoir du moment present)"
        value={searchParams.q || ''}
      />

      {error && (
        <div className="error-message">
          Erreur lors du chargement des ressources. Veuillez réessayer.
        </div>
      )}

      {searchParams.q && (
        <div className="search-results-info">
          <div>
            <p>
              Résultats de recherche pour : <strong>"{searchParams.q}"</strong>
              {data?.meta?.total !== undefined && (
                <span> ({data.meta.total} résultat{data.meta.total > 1 ? 's' : ''})</span>
              )}
            </p>
            {data?.meta?.externalCount > 0 && (
              <p className="search-source-info">
                🌐 {data.meta.externalCount} résultat{data.meta.externalCount > 1 ? 's' : ''} trouvé{data.meta.externalCount > 1 ? 's' : ''} sur internet
                {data?.meta?.localCount > 0 && (
                  <span> • {data.meta.localCount} dans la bibliothèque</span>
                )}
              </p>
            )}
          </div>
          <button
            onClick={() => {
              const newParams = { page: 1, limit: 12 }
              setSearchParams(newParams)
            }}
            className="btn-clear-search"
          >
            Effacer la recherche
          </button>
        </div>
      )}

      {data?.items?.length > 0 ? (
        <>
          <div className="resources-grid">
            {data.items.map((resource) => (
              <ResourceCard
                key={resource._id}
                resource={resource}
                onEdit={isAdmin ? handleEdit : undefined}
                onDelete={isAdmin ? handleDelete : undefined}
              />
            ))}
          </div>

          {data.meta?.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(searchParams.page - 1)}
                disabled={searchParams.page === 1}
                className="btn-pagination"
              >
                Précédent
              </button>
              <span>
                Page {searchParams.page} sur {data.meta.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(searchParams.page + 1)}
                disabled={searchParams.page >= data.meta.totalPages}
                className="btn-pagination"
              >
                Suivant
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <p>Aucune ressource trouvée.</p>
        </div>
      )}

      {showForm && (
        <ResourceForm
          resource={editingResource}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  )
}

export default ResourcesPage

