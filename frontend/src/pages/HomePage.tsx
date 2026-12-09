import { Link } from 'react-router-dom'
import styles from './HomePage.module.css'

export function HomePage() {
  return (
    <section className="home-page">
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">Autonomous Security Agent</div>
          <h1>RED Team Agent</h1>
          <p>Autonomous offensive security that discovers, exploits, and patches vulnerabilities in real-time</p>
          <div className="hero-buttons">
            <Link to="/demo" className="btn btn-primary">
              Launch Live Demo
            </Link>
            <Link to="/docs" className="btn btn-secondary">
              Read Documentation
            </Link>
          </div>
        </div>
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <h3>Vulnerability Discovery</h3>
          <p>Automated detection of SQL injection, XSS, SSRF, IDOR, and more across your attack surface.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⚙️</div>
          <h3>Auto-Patching</h3>
          <p>Generates framework-native fixes and opens pull requests automatically.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🔄</div>
          <h3>Verification Loop</h3>
          <p>Re-runs exploits after patching to confirm fixes are effective.</p>
        </div>
      </div>

      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">🛡️</div>
          <div className="stat-value">5</div>
          <div className="stat-label">Attack Phases</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">90</div>
          <div className="stat-label">Seconds per scan</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✓</div>
          <div className="stat-value">100</div>
          <div className="stat-label">Verification rate</div>
        </div>
      </div>
    </section>
  )
}
