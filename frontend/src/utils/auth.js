export const AUTH_TOKEN_KEY = 'token'
export const AUTH_ROLE_KEY = 'userRole'
export const AUTH_USER_KEY = 'user'

export function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function getRole() {
  return localStorage.getItem(AUTH_ROLE_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(AUTH_USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setAuth({ accessToken, role, user }) {
  if (accessToken) localStorage.setItem(AUTH_TOKEN_KEY, accessToken)
  if (role) localStorage.setItem(AUTH_ROLE_KEY, role)
  if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_ROLE_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
}

export function isLoggedIn() {
  return Boolean(getToken())
}
