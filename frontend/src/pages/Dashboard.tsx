import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUserFromToken } from '../lib/auth'
import { api } from '../lib/api'

type DashboardStats = {
  totalSessions: number
  totalBullets: number
  recentSessions: Array<{ _id: string; title: string; createdAt: string }>
  topTags: Array<{ tag: string; count: number }>
  uniqueTags: number
}

export default function Dashboard() {
  const user = getUserFromToken()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      const res = await api.get('/analytics/dashboard')
      setStats(res.data)
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <p className="small">Welcome to Experience Transfer Engine, {user?.email}</p>

      {loading ? (
        <p className="small">Loading dashboard...</p>
      ) : (
        <>
          <div className="grid three">
            <div className="card">
              <h2 style={{ margin: 0, color: 'var(--primary)' }}>{stats?.totalSessions || 0}</h2>
              <p className="small">Total Sessions</p>
            </div>
            <div className="card">
              <h2 style={{ margin: 0, color: 'var(--primary)' }}>{stats?.totalBullets || 0}</h2>
              <p className="small">NeuroBullets™ Generated</p>
            </div>
            <div className="card">
              <h2 style={{ margin: 0, color: 'var(--primary)' }}>{stats?.uniqueTags || 0}</h2>
              <p className="small">Unique Tags</p>
            </div>
          </div>

          <div className="grid two" style={{ marginTop: 24 }}>
            <div className="card">
              <h3>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Link className="btn" to="/capture">🎙️ New Capture Session</Link>
                <Link className="btn secondary" to="/vault">📚 Browse Vault</Link>
                <Link className="btn secondary" to="/sessions">📋 View All Sessions</Link>
              </div>
            </div>

            <div className="card">
              <h3>Top Tags</h3>
              {stats?.topTags && stats.topTags.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {stats.topTags.map(({ tag, count }) => (
                    <span key={tag} className="badge" style={{ fontSize: 12 }}>
                      {tag} ({count})
                    </span>
                  ))}
                </div>
              ) : (
                <p className="small">No tags yet. Create your first session!</p>
              )}
            </div>
          </div>

          <div className="card" style={{ marginTop: 24 }}>
            <h3>Recent Sessions</h3>
            {stats?.recentSessions && stats.recentSessions.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {stats.recentSessions.map(session => (
                  <div key={session._id} style={{ 
                    padding: 12, 
                    background: 'rgba(0, 0, 0, 0.02)', 
                    borderRadius: 8,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600 }}>{session.title}</p>
                      <p className="small" style={{ margin: 0 }}>
                        {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Link to={`/sessions/${session._id}`} className="btn secondary" style={{ fontSize: 12 }}>
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="small">No sessions yet. Start capturing your experiences!</p>
            )}
          </div>

          <div className="card" style={{ marginTop: 24 }}>
            <h3>Your Profile</h3>
            <p className="small">Email: {user?.email}</p>
            <p className="small">Role: {user?.role}</p>
            <p className="small">Member since: {new Date().toLocaleDateString()}</p>
          </div>
        </>
      )}
    </div>
  )
}
