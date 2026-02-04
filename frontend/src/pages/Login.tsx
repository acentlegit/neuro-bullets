import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { setToken } from '../lib/auth'

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    try {
      const res = await api.post('/auth/login', { email, password })
      setToken(res.data.access_token)
      nav('/dashboard')
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '30px auto' }}>
        <h2>Login</h2>
        <p className="small">Access your mentor/protégé workspace.</p>
        <form onSubmit={submit} className="grid">
          <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {err && <div className="small" style={{ color: '#fb7185' }}>{err}</div>}
          <button className="btn" type="submit">Login</button>
        </form>
        <hr />
        <p className="small">No account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  )
}
