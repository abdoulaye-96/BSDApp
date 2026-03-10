import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'
import Loader from '../common/Loader'

const AdminRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuthContext()

  if (loading) {
    return <Loader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

export default AdminRoute

