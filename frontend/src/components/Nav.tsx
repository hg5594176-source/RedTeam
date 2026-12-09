import { NavLink, Link } from 'react-router-dom'
import styles from './Nav.module.css'

export function Nav() {
  return (
    <nav className={styles.nav}>
      <div className={styles.navContainer}>
        <Link to="/" className={styles.navLogo}>
          <span className={styles.logoIcon}>◉</span>
          <span className={styles.logoText}>RED</span>
        </Link>
        <div className={styles.navLinks}>
          <NavLink to="/" className={styles.navLink} end>
            Dashboard
          </NavLink>
          <NavLink to="/demo" className={styles.navLink}>
            Live Demo
          </NavLink>
          <NavLink to="/docs" className={styles.navLink}>
            Documentation
          </NavLink>
          <NavLink to="/admin" className={styles.navLink}>
            Admin
          </NavLink>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className={styles.navGithub}
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  )
}
