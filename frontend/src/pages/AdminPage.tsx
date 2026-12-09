import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './AdminPage.module.css'

const API = import.meta.env.VITE_API_BASE_URL || ''

export function AdminPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('red_token'))
  const [loginError, setLoginError] = useState('')
  const [busy, setBusy] = useState(false)
  const [targetUrl, setTargetUrl] = useState('')
  const [report, setReport] = useState('')
  const [scanError, setScanError] = useState('')

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setLoginError('')
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Invalid credentials')
      setToken(data.token)
      localStorage.setItem('red_token', data.token)
    } catch (err: any) {
      setLoginError(err.message || 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  const logout = () => {
    setToken(null)
    localStorage.removeItem('red_token')
    setReport('')
  }

  const runScan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setBusy(true)
    setScanError('')
    setReport('')
    try {
      const res = await fetch(`${API}/api/agent/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUrl }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Scan failed')
      setReport(data.report || 'No report returned.')
    } catch (err: any) {
      setScanError(err.message || 'Scan failed')
    } finally {
      setBusy(false)
    }
  }

  if (!token) {
    return (
      <div className={styles.loginWrap}>
        <div className={styles.loginCard}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>◉</span> RED
          </div>
          <h1>Admin Login</h1>
          <p>Restricted access — credentials required.</p>
          <form onSubmit={login}>
            <label>
              Username
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </label>
            {loginError && <div className={styles.error}>{loginError}</div>}
            <button type="submit" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
          <div className={styles.hint}>
            Default: <code>admin</code> / <code>redteam123</code> (set in backend <code>.env</code>)
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.dashWrap}>
      <div className={styles.dashHeader}>
        <h2>Admin Dashboard</h2>
        <div className={styles.headerActions}>
          <Link to="/demo" className={styles.linkDemo}>
            Live Demo →
          </Link>
          <button className={styles.linkBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className={styles.scanCard}>
        <h3>Test a Link with Grok</h3>
        <p>
          Enter a target URL. The backend calls your Grok (xAI) key to analyze the page's HTML and
          API surface for common vulnerabilities.
        </p>
        <form onSubmit={runScan}>
          <input
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://example.com"
          />
          <button type="submit" disabled={busy}>
            {busy ? 'Scanning…' : 'Run Scan'}
          </button>
        </form>
        {scanError && <div className={styles.error}>{scanError}</div>}
      </div>

      {report && (
        <div className={styles.reportCard}>
          <h3>Scan Report</h3>
          <pre>{report}</pre>
        </div>
      )}
    </div>
  )
}
