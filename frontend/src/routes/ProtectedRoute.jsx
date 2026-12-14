import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import api from '../api/client.js'
import { clearAuth, getRole, isLoggedIn, setAuth } from '../utils/auth.js'

function ProtectedRoute({ allowedRole }) {
  const location = useLocation()
  const [status, setStatus] = useState(isLoggedIn() ? 'checking' : 'anonymous')
  const [verifiedRole, setVerifiedRole] = useState(getRole())

  useEffect(() => {
    if (!isLoggedIn()) return undefined

    let mounted = true

    // Restore/validate the stored session from the server on refresh.
    ;(async () => {
      try {
        const res = await api.get('/auth/me')
        const user = res.data?.data
        const role = user?.role

        if (!mounted) return
        if (!role) {
          clearAuth()
          setStatus('anonymous')
          return
        }

        setAuth({ role, user })
        setVerifiedRole(role)
        setStatus('ready')
      } catch {
        if (!mounted) return
        clearAuth()
        setStatus('anonymous')
      }
    })()

    return () => { mounted = false }
  }, [])

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Restoring your session...
      </div>
    )
  }

  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRole && verifiedRole !== allowedRole) {
    if (verifiedRole === 'admin') return <Navigate to="/admin/dashboard" replace />
    if (verifiedRole === 'student') return <Navigate to="/student/dashboard" replace />
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
