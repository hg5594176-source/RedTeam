import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Nav } from './components/Nav'
import { HomePage } from './pages/HomePage'
import { DemoPage } from './pages/DemoPage'
import { DocsPage } from './pages/DocsPage'
import { AdminPage } from './pages/AdminPage'
import styles from './App.module.css'

export function App() {
  return (
    <div className={styles.app}>
      <Router>
        <Nav />
        <main className={styles.mainContent}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/demo" element={<DemoPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </Router>
    </div>
  )
}
