import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

type Session = {
  _id: string
  title: string
  notes?: string
  createdAt: string
  tags?: string[]
}

export default function Sessions() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    try {
      const res = await api.get('/sessions')
      setSessions(res.data)
    } catch (error) {
      console.error('Failed to load sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  async function deleteSession(id: string) {
    if (!confirm('Are you sure you want to delete this session?')) return
    
    try {
      await api.delete(`/sessions/${id}`)
      setSessions(sessions.filter(s => s._id !== id))
    } catch (error) {
      console.error('Failed to delete session:', error)
      alert('Failed to delete session')
    }
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>All Sessions</h1>
        <Link to="/capture" className="btn">+ New Session</Link>
      </div>
      <p className="small">Manage all your captured learning sessions</p>

      {loading ? (
        <p className="small">Loading sessions...</p>
      ) : sessions.length === 0 ? (
        <div className="card">
          <p>No sessions yet. Create your first session in the Capture Studio!</p>
          <Link to="/capture" className="btn">Go to Capture Studio</Link>
        </div>
      ) : (
        <div className="grid">
          {sessions.map(session => (
            <div key={session._id} className="card">
              <h3>{session.title}</h3>
              {session.notes && (
                <p className="small">{session.notes.substring(0, 150)}{session.notes.length > 150 ? '...' : ''}</p>
              )}
              <p className="small">Created: {new Date(session.createdAt).toLocaleString()}</p>
              {session.tags && session.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {session.tags.map(tag => (
                    <span key={tag} className="badge" style={{ fontSize: 11 }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <Link to={`/sessions/${session._id}`} className="btn secondary" style={{ flex: 1 }}>
                  View Details
                </Link>
                <button 
                  onClick={() => deleteSession(session._id)} 
                  className="btn" 
                  style={{ background: '#ef4444' }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
