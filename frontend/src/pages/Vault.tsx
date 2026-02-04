import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

type NeuroBullet = {
  _id: string
  title: string
  contextSummary: string
  decision: string
  tags: string[]
  createdAt: string
  sessionId?: { _id: string; title: string }
}

export default function Vault() {
  const [q, setQ] = useState('')
  const [items, setItems] = useState<NeuroBullet[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [selectedTag, setSelectedTag] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await api.get('/neurobullets', { params: { q: q || undefined } })
      setItems(res.data)
    } catch (error) {
      console.error('Failed to load neurobullets:', error)
    } finally {
      setLoading(false)
    }
  }

  async function loadTags() {
    try {
      const res = await api.get('/neurobullets/tags')
      setAllTags(res.data)
    } catch (error) {
      console.error('Failed to load tags:', error)
    }
  }

  async function loadStats() {
    try {
      const res = await api.get('/neurobullets/stats')
      setStats(res.data)
    } catch (error) {
      console.error('Failed to load stats:', error)
    }
  }

  useEffect(() => {
    load()
    loadTags()
    loadStats()
  }, [])

  const filteredItems = selectedTag
    ? items.filter(item => item.tags?.includes(selectedTag))
    : items

  function exportToJSON() {
    const dataStr = JSON.stringify(filteredItems, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `neurobullets-${new Date().toISOString().split('T')[0]}.json`
    link.click()
  }

  function exportToCSV() {
    const headers = ['Title', 'Context Summary', 'Decision', 'Tags', 'Created']
    const rows = filteredItems.map(item => [
      item.title,
      item.contextSummary,
      item.decision,
      item.tags?.join('; ') || '',
      new Date(item.createdAt).toLocaleString()
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `neurobullets-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  return (
    <div className="container">
      <h1>Experience Vault</h1>
      <p className="small">Search and browse evidence-linked NeuroBullets™ generated from SME sessions.</p>

      {stats && (
        <div className="grid three" style={{ marginBottom: 16 }}>
          <div className="card">
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>{stats.totalBullets}</h2>
            <p className="small">Total NeuroBullets</p>
          </div>
          <div className="card">
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>{stats.uniqueTags}</h2>
            <p className="small">Unique Tags</p>
          </div>
          <div className="card">
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>{filteredItems.length}</h2>
            <p className="small">Showing</p>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="grid" style={{ gridTemplateColumns: '1fr auto auto', alignItems: 'center', gap: 12 }}>
          <input 
            className="input" 
            placeholder="Search by title, context, decision, or tags..." 
            value={q} 
            onChange={(e) => setQ(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && load()}
          />
          <button className="btn" onClick={load}>Search</button>
          <button className="btn secondary" onClick={() => { setQ(''); setSelectedTag(''); load(); }}>
            Clear
          </button>
        </div>

        {allTags.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <p className="small" style={{ marginBottom: 8 }}>Filter by tag:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <button
                className={selectedTag === '' ? 'badge' : 'badge'}
                style={{ 
                  cursor: 'pointer',
                  background: selectedTag === '' ? 'var(--primary)' : 'rgba(0, 0, 0, 0.05)',
                  color: selectedTag === '' ? '#FFFFFF' : 'var(--text-primary)',
                  border: 'none'
                }}
                onClick={() => setSelectedTag('')}
              >
                All
              </button>
              {allTags.slice(0, 20).map(tag => (
                <button
                  key={tag}
                  className="badge"
                  style={{ 
                    cursor: 'pointer',
                    background: selectedTag === tag ? 'var(--primary)' : 'rgba(0, 0, 0, 0.05)',
                    color: selectedTag === tag ? '#FFFFFF' : 'var(--text-primary)',
                    border: 'none'
                  }}
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <button className="btn secondary" onClick={exportToJSON} disabled={filteredItems.length === 0}>
            📥 Export JSON
          </button>
          <button className="btn secondary" onClick={exportToCSV} disabled={filteredItems.length === 0}>
            📥 Export CSV
          </button>
        </div>
      </div>

      <div style={{ height: 12 }} />
      {loading ? (
        <p className="small">Loading...</p>
      ) : (
        <div className="grid">
          {filteredItems.map(b => (
            <div key={b._id} className="card">
              <h3>{b.title}</h3>
              <p className="small">{b.contextSummary}</p>
              <p><b>Decision:</b> {b.decision}</p>
              {b.tags && b.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {b.tags.map(tag => (
                    <span 
                      key={tag} 
                      className="badge" 
                      style={{ fontSize: 11, cursor: 'pointer' }}
                      onClick={() => setSelectedTag(tag)}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {b.sessionId && (
                <div style={{ marginTop: 12 }}>
                  <Link 
                    to={`/sessions/${b.sessionId._id}`} 
                    className="btn secondary" 
                    style={{ fontSize: 12 }}
                  >
                    View Session
                  </Link>
                </div>
              )}
              <p className="small" style={{ marginTop: 8, opacity: 0.6 }}>
                {new Date(b.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <div className="card">
              <p>No neurobullets found. {items.length === 0 ? 'Create a session in Capture Studio to get started!' : 'Try a different search or filter.'}</p>
              {items.length === 0 && (
                <Link to="/capture" className="btn">Go to Capture Studio</Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
