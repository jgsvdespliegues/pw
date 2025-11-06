import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import LoadingSpinner from '../common/LoadingSpinner'
import Alert from '../common/Alert'

export default function AuthGuard({ children, requireAuth = true, requireAdmin = false }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token')
      const adminToken = localStorage.getItem('adminToken')

      if (requireAdmin) {
        if (!adminToken) {
          router.push('/admin/login')
          return
        }
        // Verificar token de admin
        setUser({ type: 'admin' })
      } else if (requireAuth) {
        if (!token) {
          router.push('/login')
          return
        }
        
        // Verificar token de usuario
        const response = await fetch('/api/auth/verify', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (!response.ok) {
          localStorage.removeItem('token')
          router.push('/login')
          return
        }

        const userData = await response.json()
        setUser(userData.user)
      }

      setLoading(false)
    } catch (error) {
      console.error('Auth check error:', error)
      setError('Error verificando autenticación')
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner text="Verificando acceso..." />
  }

  if (error) {
    return <Alert type="error" message={error} />
  }

  if (requireAuth && !user) {
    return <Alert type="error" message="Acceso no autorizado" />
  }

  return children
}