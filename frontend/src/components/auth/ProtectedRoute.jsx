import { Navigate } from 'react-router-dom'
import { useAuthContext } from '../../contexts/AuthContext'
import Loader from '../common/Loader'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuthContext()

  if (loading) {
    return <Loader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute

