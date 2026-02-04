import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function TestSessions() {
  const [sessions, setSessions] = useState<any[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    try {
      const res = await api.get('/sessions')
      console.log('Sessions response:', res.data)
      setSessions(res.data)
    } catch (error: any) {
      console.error('Error:', error)
      setError(error.message)
    }
  }

  return (
    <div className="container">
      <h1>Test Sessions</h1>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <pre style={{ background: '#1a1a1a', padding: 20, borderRadius: 8, overflow: 'auto' }}>
        {JSON.stringify(sessions, null, 2)}
      </pre>
    </div>
  )
}
