import { useAuthContext } from '../contexts/AuthContext'
import Loader from '../components/common/Loader'
import './ProfilePage.css'

const ProfilePage = () => {
  const { user, loading } = useAuthContext()

  if (loading) return <Loader />

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Mon Profil</h1>
      </div>

      <div className="profile-card">
        <div className="profile-info">
          <div className="info-group">
            <label>Email</label>
            <p>{user?.email}</p>
          </div>

          {user?.profile?.firstName && (
            <div className="info-group">
              <label>Prénom</label>
              <p>{user.profile.firstName}</p>
            </div>
          )}

          {user?.profile?.lastName && (
            <div className="info-group">
              <label>Nom</label>
              <p>{user.profile.lastName}</p>
            </div>
          )}

          <div className="info-group">
            <label>Rôle</label>
            <p className={`role-badge ${user?.role === 'admin' ? 'admin' : 'learner'}`}>
              {user?.role === 'admin' ? 'Administrateur' : 'Apprenant'}
            </p>
          </div>

          {user?.createdAt && (
            <div className="info-group">
              <label>Membre depuis</label>
              <p>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage

