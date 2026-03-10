import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthContext } from '../contexts/AuthContext'
import { usePaginatedQuery } from '../hooks/usePaginatedQuery'
import { resourceService } from '../services/resourceService'
import { trainingService } from '../services/trainingService'
import { jobService } from '../services/jobService'
import { adminService } from '../services/adminService'
import ResourceCard from '../components/resources/ResourceCard'
import TrainingCard from '../components/trainings/TrainingCard'
import JobCard from '../components/jobs/JobCard'
import Loader from '../components/common/Loader'
import './HomePage.css'

const HomePage = () => {
  const { user } = useAuthContext()
  const isAdmin = user?.role === 'admin'
  
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState(null)

  const resourceQuery = usePaginatedQuery(resourceService.list, {
    page: 1,
    limit: 6,
  })
  const trainingQuery = usePaginatedQuery(trainingService.list, {
    page: 1,
    limit: 6,
  })
  const jobQuery = usePaginatedQuery(jobService.list, { page: 1, limit: 6 })

  useEffect(() => {
    if (isAdmin) {
      console.log('[HomePage] User is admin, fetching stats...', { user })
      const fetchStats = async () => {
        setStatsLoading(true)
        setStatsError(null)
        try {
          const data = await adminService.getStats()
          console.log('[HomePage] Stats fetched successfully:', data)
          setStats(data)
        } catch (err) {
          const errorMessage = err?.response?.data?.message || err?.message || 'Erreur lors du chargement des statistiques'
          setStatsError(errorMessage)
          console.error('[HomePage] Error fetching stats:', err)
          console.error('[HomePage] Error details:', {
            status: err?.response?.status,
            statusText: err?.response?.statusText,
            data: err?.response?.data,
            url: err?.config?.url,
            headers: err?.config?.headers,
          })
        } finally {
          setStatsLoading(false)
        }
      }
      fetchStats()
    } else {
      console.log('[HomePage] User is not admin, skipping stats fetch', { user })
    }
  }, [isAdmin, user])

  if (resourceQuery.loading || trainingQuery.loading || jobQuery.loading) {
    return <Loader />
  }

  return (
    <div className="home-page">
      {isAdmin ? (
        <>
          {/* Dashboard Admin */}
          <div className="admin-dashboard-section">
            <div className="dashboard-header">
              <h1>Tableau de bord Administrateur</h1>
              <p>Bienvenue, {user?.email}</p>
            </div>

            {statsLoading ? (
              <Loader />
            ) : statsError ? (
              <div className="error-message">{statsError}</div>
            ) : (
              <>
                <div className="stats-grid">
                  {/* Statistiques Utilisateurs */}
                  <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                      <h3>Utilisateurs</h3>
                      <div className="stat-value">{stats?.users?.total || 0}</div>
                      <div className="stat-details">
                        <span>{stats?.users?.learners || 0} apprenants</span>
                        <span>{stats?.users?.admins || 0} admins</span>
                      </div>
                    </div>
                  </div>

                  {/* Statistiques Ressources */}
                  <div className="stat-card">
                    <div className="stat-icon">📚</div>
                    <div className="stat-content">
                      <h3>Ressources</h3>
                      <div className="stat-value">{stats?.resources?.total || 0}</div>
                      <div className="stat-details">
                        <span>{stats?.resources?.local || 0} locales</span>
                        <span>{stats?.resources?.external || 0} externes</span>
                      </div>
                    </div>
                  </div>

                  {/* Statistiques Formations */}
                  <div className="stat-card">
                    <div className="stat-icon">🎓</div>
                    <div className="stat-content">
                      <h3>Formations</h3>
                      <div className="stat-value">{stats?.trainings?.total || 0}</div>
                      <div className="stat-details">
                        <span>{stats?.enrollments?.total || 0} inscriptions</span>
                      </div>
                    </div>
                  </div>

                  {/* Statistiques Offres d'emploi */}
                  <div className="stat-card">
                    <div className="stat-icon">💼</div>
                    <div className="stat-content">
                      <h3>Offres d'emploi</h3>
                      <div className="stat-value">{stats?.jobs?.total || 0}</div>
                      <div className="stat-details">
                        <span>{stats?.applications?.total || 0} candidatures</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Répartition par type de ressource */}
                {stats?.resources?.byType && Object.keys(stats.resources.byType).length > 0 && (
                  <div className="dashboard-section">
                    <h2>Ressources par type</h2>
                    <div className="type-grid">
                      {Object.entries(stats.resources.byType).map(([type, count]) => (
                        <div key={type} className="type-card">
                          <span className="type-name">{type}</span>
                          <span className="type-count">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Utilisateurs récents */}
                {stats?.users?.recent && stats.users.recent.length > 0 && (
                  <div className="dashboard-section">
                    <h2>Utilisateurs récents</h2>
                    <div className="recent-list">
                      {stats.users.recent.map((u) => (
                        <div key={u._id} className="recent-item">
                          <div className="recent-info">
                            <span className="recent-email">{u.email}</span>
                            <span className={`recent-role ${u.role}`}>{u.role}</span>
                          </div>
                          <span className="recent-date">
                            {new Date(u.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ressources récentes */}
                {stats?.resources?.recent && stats.resources.recent.length > 0 && (
                  <div className="dashboard-section">
                    <h2>Ressources récentes</h2>
                    <div className="recent-list">
                      {stats.resources.recent.map((r) => (
                        <div key={r._id} className="recent-item">
                          <div className="recent-info">
                            <span className="recent-title">{r.title}</span>
                            <span className="recent-type">{r.type}</span>
                          </div>
                          <span className="recent-date">
                            {new Date(r.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Page d'accueil pour les learners */}
          <section className="hero-section">
            <h1>Bienvenue sur SBB</h1>
            <p className="hero-subtitle">
              Smart Bibliothèque Banlieue - Votre bibliothèque numérique
            </p>
        <div className="hero-features">
          <div className="feature">
            <span className="feature-icon">📚</span>
            <h3>Ressources</h3>
            <p>Articles, tutoriels, livres PDF gratuits</p>
          </div>
          <div className="feature">
            <span className="feature-icon">🎓</span>
            <h3>Formations</h3>
            <p>YouTube, Udemy, Coursera, OpenClassrooms...</p>
          </div>
          <div className="feature">
            <span className="feature-icon">🏫</span>
            <h3>Écoles</h3>
            <p>Écoles et universités au Sénégal</p>
          </div>
          <div className="feature">
            <span className="feature-icon">💼</span>
            <h3>Emplois</h3>
            <p>Opportunités de carrière dans tous les domaines</p>
          </div>
        </div>
      </section>

      <section className="resources-section">
        <div className="section-header">
          <h2>Ressources récentes</h2>
          <Link to="/resources" className="view-all-link">
            Voir tout →
          </Link>
        </div>
        {resourceQuery.error ? (
          <p className="error-message">
            Impossible de charger les ressources pour le moment.
          </p>
        ) : resourceQuery.data?.items?.length > 0 ? (
          <div className="resources-grid">
            {resourceQuery.data.items.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </div>
        ) : (
          <p className="empty-message">Aucune ressource disponible.</p>
        )}
      </section>

      <section className="trainings-section">
        <div className="section-header">
          <h2>Formations populaires</h2>
          <Link to="/trainings" className="view-all-link">
            Voir tout →
          </Link>
        </div>
        {trainingQuery.error ? (
          <p className="error-message">
            Impossible de charger les formations pour le moment.
          </p>
        ) : trainingQuery.data?.items?.length > 0 ? (
          <div className="trainings-grid">
            {trainingQuery.data.items.map((training) => (
              <TrainingCard key={training._id} training={training} />
            ))}
          </div>
        ) : (
          <p className="empty-message">Aucune formation disponible.</p>
        )}
      </section>

      <section className="jobs-section">
        <div className="section-header">
          <h2>Offres d'emploi</h2>
          <Link to="/jobs" className="view-all-link">
            Voir tout →
          </Link>
        </div>
        {jobQuery.error ? (
          <p className="error-message">
            Impossible de charger les offres pour le moment.
          </p>
        ) : jobQuery.data?.items?.length > 0 ? (
          <div className="jobs-grid">
            {jobQuery.data.items.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        ) : (
          <p className="empty-message">Aucune offre disponible.</p>
        )}
      </section>
        </>
      )}
    </div>
  )
}

export default HomePage
