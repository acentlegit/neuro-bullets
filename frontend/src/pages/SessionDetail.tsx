import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../lib/api'

type Session = {
  _id: string
  title: string
  notes?: string
  transcript?: string
  createdAt: string
  tags?: string[]
  audioPath?: string
  imagePath?: string
  videoPath?: string
}

type NeuroBullet = {
  _id: string
  title: string
  contextSummary: string
  decision: string
  tags: string[]
}

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(null)
  const [bullets, setBullets] = useState<NeuroBullet[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (!id || id === 'undefined') {
      // Redirect to sessions list if no valid ID
      window.location.href = '/sessions'
      return
    }
    loadSession()
    loadBullets()
    loadStats()
  }, [id])

  async function loadSession() {
    if (!id || id === 'undefined') return
    try {
      const res = await api.get(`/sessions/${id}`)
      setSession(res.data)
      setError('')
    } catch (error: any) {
      console.error('Failed to load session:', error)
      setError(error.response?.data?.message || 'Failed to load session')
    } finally {
      setLoading(false)
    }
  }

  async function loadBullets() {
    if (!id || id === 'undefined') return
    try {
      const res = await api.get(`/neurobullets/session/${id}`)
      setBullets(res.data)
    } catch (error: any) {
      console.error('Failed to load bullets:', error)
    }
  }

  async function loadStats() {
    if (!id || id === 'undefined') return
    try {
      const res = await api.get(`/sessions/${id}/stats`)
      setStats(res.data)
    } catch (error: any) {
      console.error('Failed to load stats:', error)
    }
  }

  async function regenerateBullets() {
    if (!confirm('Regenerate neurobullets? This may take 20-30 seconds.')) return
    
    setGenerating(true)
    try {
      await api.post(`/sessions/${id}/generate`)
      await loadBullets()
      await loadStats()
      alert('Neurobullets regenerated successfully!')
    } catch (error) {
      console.error('Failed to regenerate:', error)
      alert('Failed to regenerate neurobullets. Check console for details.')
    } finally {
      setGenerating(false)
    }
  }

  async function deleteSession() {
    if (!confirm('Delete this session and all its neurobullets?')) return
    
    try {
      await api.delete(`/sessions/${id}`)
      navigate('/sessions')
    } catch (error) {
      console.error('Failed to delete:', error)
      alert('Failed to delete session')
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading session...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <h1>Error</h1>
        <div className="card">
          <p style={{ color: '#ef4444' }}>{error}</p>
          <Link to="/sessions" className="btn">← Back to Sessions</Link>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="container">
        <h1>Session Not Found</h1>
        <div className="card">
          <p>The session you're looking for doesn't exist or you don't have access to it.</p>
          <Link to="/sessions" className="btn">← Back to Sessions</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>{session.title}</h1>
        <Link to="/sessions" className="btn secondary">← Back</Link>
      </div>

      <div className="grid two" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Session Info</h3>
          <p className="small"><strong>Created:</strong> {new Date(session.createdAt).toLocaleString()}</p>
          {session.notes && (
            <>
              <p className="small"><strong>Notes:</strong></p>
              <p className="small">{session.notes}</p>
            </>
          )}
          {session.tags && session.tags.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <p className="small"><strong>Tags:</strong></p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {session.tags.map(tag => (
                  <span key={tag} className="badge">{tag}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Statistics</h3>
          {stats && (
            <>
              <p className="small">NeuroBullets: {stats.bulletCount}</p>
              <p className="small">Has Audio: {stats.hasAudio ? '✓' : '✗'}</p>
              <p className="small">Has Image: {stats.hasImage ? '✓' : '✗'}</p>
              <p className="small">Has Video: {stats.hasVideo ? '✓' : '✗'}</p>
              <p className="small">Gestures: {stats.gestureCount}</p>
            </>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button 
            onClick={regenerateBullets} 
            className="btn"
            disabled={generating}
          >
            {generating ? 'Generating...' : '🔄 Regenerate NeuroBullets'}
          </button>
          <button 
            onClick={deleteSession} 
            className="btn" 
            style={{ background: '#ef4444' }}
          >
            🗑️ Delete Session
          </button>
        </div>
        {generating && (
          <p className="small" style={{ marginTop: 12, color: '#fbbf24' }}>
            AI is generating neurobullets... This may take 20-30 seconds. Please wait.
          </p>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>NeuroBullets ({bullets.length})</h3>
        {bullets.length === 0 ? (
          <p className="small">No neurobullets yet. Click "Regenerate NeuroBullets" to generate them.</p>
        ) : (
          <div className="grid">
            {bullets.map(bullet => (
              <div key={bullet._id} className="card" style={{ background: 'var(--bg-card)' }}>
                <h4 style={{ margin: 0, marginBottom: 8 }}>{bullet.title}</h4>
                <p className="small">{bullet.contextSummary}</p>
                <p><strong>Decision:</strong> {bullet.decision}</p>
                {bullet.tags && bullet.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {bullet.tags.map(tag => (
                      <span key={tag} className="badge" style={{ fontSize: 11 }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
