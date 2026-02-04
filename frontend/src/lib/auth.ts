import { jwtDecode } from 'jwt-decode'

export type Role = 'ADMIN' | 'MENTOR' | 'PROTEGE'

export function getToken() {
  return localStorage.getItem('ete_token')
}

export function setToken(token: string) {
  localStorage.setItem('ete_token', token)
}

export function clearToken() {
  localStorage.removeItem('ete_token')
}

export function getUserFromToken(): { sub: string; email: string; role: Role } | null {
  const t = getToken()
  if (!t) return null
  try {
    return jwtDecode(t) as any
  } catch {
    return null
  }
}
