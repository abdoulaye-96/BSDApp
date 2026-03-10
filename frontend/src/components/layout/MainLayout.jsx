import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'
import './MainLayout.css'

const MainLayout = () => {
  const { user, logout } = useAuthContext()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-content">
          <Link to="/" className="logo">
            <h1>SBB</h1>
          </Link>
          <nav className="main-nav">
            <Link to="/home">Accueil</Link>
            <Link to="/resources">Ressources</Link>
            <Link to="/trainings">Formations</Link>
            <Link to="/jobs">Offres d'emploi</Link>
          </nav>
          <div className="user-menu">
            {user && (
              <>
                <Link to="/profile" className="user-name">
                  {user.profile?.firstName || user.email}
                </Link>
                <button onClick={handleLogout} className="btn-logout">
                  Déconnexion
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="app-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        <p>&copy; 2025 SBB - Smart Bibliothèque Banlieue</p>
      </footer>
    </div>
  )
}

export default MainLayout
