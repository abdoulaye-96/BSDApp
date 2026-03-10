import Loader from '../components/common/Loader'
import { useAuth } from '../hooks/useAuth'

const DashboardPage = () => {
  const { user, loading, logout } = useAuth()

  if (loading) {
    return <Loader />
  }

  if (!user) {
    return <p>Veuillez vous authentifier pour accéder au dashboard.</p>
  }

  return (
    <section>
      <header className="dashboard__header">
        <h2>Bienvenue {user.firstName}</h2>
        <button onClick={logout}>Déconnexion</button>
      </header>
      <div className="dashboard__grid">
        <div className="dashboard__card">
          <h3>Progression</h3>
          <p>Suivez vos formations et certifications.</p>
        </div>
        <div className="dashboard__card">
          <h3>Offres suggérées</h3>
          <p>Suggestions basées sur vos compétences.</p>
        </div>
      </div>
    </section>
  )
}

export default DashboardPage

