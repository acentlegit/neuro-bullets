import React from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CaptureStudio from './pages/CaptureStudio'
import Vault from './pages/Vault'
import Sessions from './pages/Sessions'
import SessionDetail from './pages/SessionDetail'
import UserManagement from './pages/UserManagement'
import { clearToken, getUserFromToken } from './lib/auth'

function Topbar() {
  const nav = useNavigate()
  const user = getUserFromToken()
  return (
    <div className="topbar">
      <div className="nav">
        <Link to="/" style={{ fontWeight: 800, fontSize: 20, color: 'var(--primary)' }}>⚡ ETE</Link>
        <span className="badge">Experience Transfer Engine</span>
      </div>
      <div className="nav">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/sessions">Sessions</Link>
        <Link to="/vault">Vault</Link>
        <Link to="/capture">Capture</Link>
        {user?.role === 'ADMIN' && <Link to="/users">Users</Link>}
        {user ? (
          <>
            <div className="user-avatar">{user.email.charAt(0).toUpperCase()}</div>
            <span className="small">{user.email}</span>
            <span className={`badge ${user.role === 'ADMIN' ? 'warning' : ''}`}>{user.role}</span>
            <button className="btn secondary" onClick={() => { clearToken(); nav('/login') }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
          </>
        )}
      </div>
    </div>
  )
}

function Protected({ children }: { children: React.ReactNode }) {
  const user = getUserFromToken()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <>
      <Topbar />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/capture" element={<Protected><CaptureStudio /></Protected>} />
        <Route path="/vault" element={<Protected><Vault /></Protected>} />
        <Route path="/sessions" element={<Protected><Sessions /></Protected>} />
        <Route path="/sessions/:id" element={<Protected><SessionDetail /></Protected>} />
        <Route path="/users" element={<Protected><UserManagement /></Protected>} />
      </Routes>
    </>
  )
}
