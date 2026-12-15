import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Mail, Lock, ArrowRight } from 'lucide-react'
import Button from '../../components/common/button.jsx'
import api from '../../api/client.js'
import { getRole, isLoggedIn, setAuth } from '../../utils/auth.js'

function Login() {
  const [role, setRole] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (isLoggedIn()) {
      const existingRole = getRole()
      navigate(existingRole === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true })
    }
  }, [navigate])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)
      const res = await api.post('/auth/login', { email: email.trim(), password })
      const payload = res.data?.data
      const userRole = payload?.role
      const token = payload?.access_token
      const user = payload?.user

      if (!token || !userRole) {
        setError('Login failed: invalid server response.')
        return
      }

      // If user selected a role that doesn't match the account, respect the real role.
      setAuth({ accessToken: token, role: userRole, user })
      navigate(userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard', { replace: true })
    } catch (err) {
      const msg = err?.response?.data?.message || 'Unable to sign in. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600 text-white">
            <GraduationCap size={30} />
          </div>

          <h1 className="text-3xl font-bold text-slate-900">EventEase</h1>
          <p className="mt-2 text-sm text-slate-500">
            Your campus events, all in one place.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

          <h2 className="text-xl font-bold text-slate-900">
            Welcome Back
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sign in to continue to your account.
          </p>

          <form onSubmit={handleLogin} className="mt-7 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Login As
              </label>

              <div className="grid grid-cols-2 gap-3">
                {['student', 'admin'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRole(item)}
                    className={`rounded-xl border py-3 text-sm font-semibold capitalize transition ${
                      role === item
                        ? 'border-violet-600 bg-violet-50 text-violet-700'
                        : 'border-slate-200 text-slate-500'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} className="ml-2 inline" />
            </Button>

          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Student Event Management System
          </p>

        </div>

      </div>
    </div>
  )
}

export default Login