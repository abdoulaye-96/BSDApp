import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem('accessToken')
  )

  const fetchProfile = async () => {
    try {
      const data = await authService.getProfile()
      setUser(data.user)
    } catch (error) {
      // Token invalide ou expiré
      logout()
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (accessToken) {
      fetchProfile()
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken])

  const login = async (credentials) => {
    try {
      const data = await authService.login(credentials)
      setAccessToken(data.accessToken)
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      setUser(data.user)
      return { success: true, data }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Erreur de connexion',
      }
    }
  }

  const register = async (userData) => {
    try {
      await authService.register(userData)
      // Après inscription réussie, connecter automatiquement
      return await login({
        email: userData.email,
        password: userData.password,
      })
    } catch (error) {
      console.error('Register error:', error)
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Erreur lors de l\'inscription'
      return {
        success: false,
        error: errorMessage,
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setAccessToken(null)
    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user && !!accessToken,
    login,
    register,
    logout,
    refreshProfile: fetchProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

