import { useState } from 'react'
import { useAuthContext } from '../contexts/AuthContext'
import { usePaginatedQuery } from '../hooks/usePaginatedQuery'
import { trainingService } from '../services/trainingService'
import TrainingCard from '../components/trainings/TrainingCard'
import TrainingForm from '../components/trainings/TrainingForm'
import Loader from '../components/common/Loader'
import SearchBar from '../components/common/SearchBar'
import './TrainingsPage.css'

const TrainingsPage = () => {
  const { user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const [searchParams, setSearchParams] = useState({ page: 1, limit: 12 })
  const [showForm, setShowForm] = useState(false)
  const [editingTraining, setEditingTraining] = useState(null)
  const [refetchKey, setRefetchKey] = useState(0)
  
  const { data, loading, error, refetch } = usePaginatedQuery(
    trainingService.list,
    searchParams,
    refetchKey
  )

  const handleSearch = (query) => {
    const newParams = { page: 1, limit: 12 }
    if (query && query.trim().length > 0) {
      newParams.q = query.trim()
    }
    setSearchParams(newParams)
  }

  const handlePageChange = (newPage) => {
    setSearchParams({ ...searchParams, page: newPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCreate = () => {
    setEditingTraining(null)
    setShowForm(true)
  }

  const handleEdit = (training) => {
    setEditingTraining(training)
    setShowForm(true)
  }

  const handleDelete = async (training) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${training.title}" ?`)) {
      return
    }

    try {
      await trainingService.delete(training._id)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error deleting training:', error)
      alert('Erreur lors de la suppression de la formation')
    }
  }

  const handleSave = async (trainingData) => {
    try {
      if (editingTraining) {
        await trainingService.update(editingTraining._id, trainingData)
      } else {
        await trainingService.create(trainingData)
      }
      setShowForm(false)
      setEditingTraining(null)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error saving training:', error)
      alert('Erreur lors de l\'enregistrement de la formation')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingTraining(null)
  }

  if (loading) return <Loader />

  return (
    <div className="trainings-page">
      <div className="page-header">
        <div>
          <h1>Formations en ligne</h1>
          <p>
            Explorez des formations en ligne dans tous les domaines. 
            Formations de YouTube, Udemy, Coursera, OpenClassrooms et bien d'autres plateformes.
          </p>
        </div>
        {isAdmin && (
          <button className="btn-add-training" onClick={handleCreate}>
            + Ajouter une formation
          </button>
        )}
      </div>

      <SearchBar onSearch={handleSearch} placeholder="Rechercher des formations..." />

      {error && (
        <div className="error-message">
          Erreur lors du chargement des formations. Veuillez réessayer.
        </div>
      )}

      {data?.items?.length > 0 ? (
        <>
          <div className="trainings-grid">
            {data.items.map((training) => (
              <TrainingCard
                key={training._id}
                training={training}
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
          <p>Aucune formation trouvée.</p>
        </div>
      )}

      {showForm && (
        <TrainingForm
          training={editingTraining}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  )
}

export default TrainingsPage

