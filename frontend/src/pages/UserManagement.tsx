import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { getUserFromToken } from '../lib/auth'

type User = {
  _id: string
  email: string
  role: string
  createdAt: string
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [newEmail, setNewEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState('user')
  const currentUser = getUserFromToken()

  useEffect(() => {
    loadUsers()
  }, [])

  async function loadUsers() {
    try {
      const res = await api.get('/auth/users')
      setUsers(res.data)
    } catch (error) {
      console.error('Failed to load users:', error)
    } finally {
      setLoading(false)
    }
  }

  async function createUser() {
    if (!newEmail || !newPassword) {
      alert('Please enter email and password')
      return
    }

    try {
      await api.post('/auth/register', {
        email: newEmail,
        password: newPassword,
        role: newRole
      })
      setNewEmail('')
      setNewPassword('')
      setNewRole('user')
      loadUsers()
      alert('User created successfully!')
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create user')
    }
  }

  async function deleteUser(id: string) {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      await api.delete(`/auth/users/${id}`)
      setUsers(users.filter(u => u._id !== id))
    } catch (error) {
      alert('Failed to delete user')
    }
  }

  async function updateRole(id: string, role: string) {
    try {
      await api.put(`/auth/users/${id}`, { role })
      loadUsers()
    } catch (error) {
      alert('Failed to update role')
    }
  }

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="container">
        <h1>Access Denied</h1>
        <div className="card">
          <p>You need administrator privileges to access this page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>User Management</h1>
      <p className="small">Manage user accounts and permissions</p>

      <div className="card" style={{ marginTop: 24 }}>
        <h3>Create New User</h3>
        <div className="grid two" style={{ marginTop: 16 }}>
          <div>
            <label>Email</label>
            <input
              className="input"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="user@example.com"
            />
          </div>
          <div>
            <label>Password</label>
            <input
              className="input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <label>Role</label>
          <select
            className="input"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            style={{ width: 'auto', minWidth: 200 }}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button className="btn" onClick={createUser} style={{ marginTop: 16 }}>
          Create User
        </button>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3>All Users ({users.length})</h3>
        {loading ? (
          <p className="small">Loading users...</p>
        ) : (
          <div style={{ marginTop: 16 }}>
            {users.map(user => (
              <div
                key={user._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: 16,
                  background: 'rgba(0, 0, 0, 0.02)',
                  borderRadius: 8,
                  marginBottom: 12,
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="user-avatar">
                      {user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{user.email}</div>
                      <div className="small">
                        Joined {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <select
                    className="input"
                    value={user.role}
                    onChange={(e) => updateRole(user._id, e.target.value)}
                    style={{ width: 'auto', padding: '8px 12px' }}
                    disabled={user._id === currentUser?.sub}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <span className={`badge ${user.role === 'admin' ? 'warning' : ''}`}>
                    {user.role}
                  </span>
                  {user._id !== currentUser?.sub && (
                    <button
                      className="btn danger"
                      onClick={() => deleteUser(user._id)}
                      style={{ padding: '8px 16px' }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
