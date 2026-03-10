import { useState } from 'react'
import { useAuthContext } from '../contexts/AuthContext'
import { usePaginatedQuery } from '../hooks/usePaginatedQuery'
import { jobService } from '../services/jobService'
import JobCard from '../components/jobs/JobCard'
import JobForm from '../components/jobs/JobForm'
import Loader from '../components/common/Loader'
import SearchBar from '../components/common/SearchBar'
import './JobsPage.css'

const JobsPage = () => {
  const { user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  const [searchParams, setSearchParams] = useState({ page: 1, limit: 12 })
  const [showForm, setShowForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [refetchKey, setRefetchKey] = useState(0)
  
  const { data, loading, error, refetch } = usePaginatedQuery(
    jobService.list,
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
    setEditingJob(null)
    setShowForm(true)
  }

  const handleEdit = (job) => {
    setEditingJob(job)
    setShowForm(true)
  }

  const handleDelete = async (job) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer "${job.title}" ?`)) {
      return
    }

    try {
      await jobService.delete(job._id)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error deleting job:', error)
      alert('Erreur lors de la suppression de l\'offre d\'emploi')
    }
  }

  const handleSave = async (jobData) => {
    try {
      if (editingJob) {
        await jobService.update(editingJob._id, jobData)
      } else {
        await jobService.create(jobData)
      }
      setShowForm(false)
      setEditingJob(null)
      setRefetchKey((prev) => prev + 1)
      if (refetch) refetch()
    } catch (error) {
      console.error('Error saving job:', error)
      alert('Erreur lors de l\'enregistrement de l\'offre d\'emploi')
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingJob(null)
  }

  if (loading) return <Loader />

  return (
    <div className="jobs-page">
      <div className="page-header">
        <div>
          <h1>Offres d'emploi</h1>
          <p>
            Trouvez des opportunités de carrière dans tous les domaines.
          </p>
        </div>
        {isAdmin && (
          <button className="btn-add-job" onClick={handleCreate}>
            + Ajouter une offre
          </button>
        )}
      </div>

      <SearchBar onSearch={handleSearch} placeholder="Rechercher des offres d'emploi..." />

      {error && (
        <div className="error-message">
          Erreur lors du chargement des offres. Veuillez réessayer.
        </div>
      )}

      {data?.items?.length > 0 ? (
        <>
          <div className="jobs-grid">
            {data.items.map((job) => (
              <JobCard
                key={job._id}
                job={job}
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
          <p>Aucune offre d'emploi trouvée.</p>
        </div>
      )}

      {showForm && (
        <JobForm
          job={editingJob}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  )
}

export default JobsPage

