import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { setToken } from '../lib/auth'

export default function Register() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'MENTOR'|'PROTEGE'>('MENTOR')
  const [err, setErr] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setErr(null)
    try {
      const res = await api.post('/auth/register', { email, password, role })
      setToken(res.data.access_token)
      nav('/dashboard')
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Register failed')
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '30px auto' }}>
        <h2>Register</h2>
        <p className="small">Create an ETE account.</p>
        <form onSubmit={submit} className="grid">
          <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <select className="input" value={role} onChange={(e) => setRole(e.target.value as any)}>
            <option value="MENTOR">Mentor</option>
            <option value="PROTEGE">Protégé</option>
          </select>
          {err && <div className="small" style={{ color: '#fb7185' }}>{err}</div>}
          <button className="btn" type="submit">Create Account</button>
        </form>
        <hr />
        <p className="small">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  )
}
