import { useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import AnimatedIntro from './components/AnimatedIntro'
import Header from './components/Header'
import ProfileModal from './components/ProfileModal'
import Dashboard from './pages/Dashboard'
import Lessons from './pages/Lessons'
import LessonDetail from './pages/LessonDetail'
import PracticeStudio from './pages/PracticeStudio'
import SignTranslator from './pages/SignTranslator'
import QuizArena from './pages/QuizArena'
import LessonStudio from './pages/LessonStudio'
import { getDashboard, getHealth } from './services/api'

function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [profileOpen, setProfileOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('sb-theme') || 'light')
  const [dashboard, setDashboard] = useState(null)
  const [health, setHealth] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3100 ? null : prev))
    }, 3200)
  }, [])

  const refreshData = useCallback(() => {
    getHealth().then(setHealth).catch(() => setHealth({ status: 'OFFLINE' }))
    getDashboard().then(setDashboard)
  }, [])

  useEffect(() => {
    refreshData()
  }, [refreshData])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('sb-theme', theme)
  }, [theme])

  return (
    <div className="app-shell">
      {showIntro && <AnimatedIntro onComplete={() => setShowIntro(false)} />}

      <div className={`app-content ${showIntro ? 'app-behind-intro' : 'app-revealed'}`}>
        <Header
          stats={dashboard}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          onReplayIntro={() => setShowIntro(true)}
          onOpenProfile={() => setProfileOpen(true)}
        />

        <Routes>
          <Route
            path="/"
            element={<Dashboard dashboard={dashboard} health={health} onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/lessons"
            element={<Lessons dashboard={dashboard} onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/lessons/:id"
            element={<LessonDetail dashboard={dashboard} onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/practice"
            element={<PracticeStudio onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/translator"
            element={<SignTranslator />}
          />
          <Route
            path="/quiz"
            element={<QuizArena onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/studio"
            element={<LessonStudio onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="*"
            element={
              <main className="page">
                <h1>Page not found</h1>
                <Link className="button primary" to="/">Return to Dashboard</Link>
              </main>
            }
          />
        </Routes>

        <footer className="footer">
          <div className="footer-inner">
            <div>
              <b>SignBridge</b>
              <span>Breaking communication barriers, one sign at a time.</span>
            </div>
            <small>Full-Stack Sign Language Learning Assistant · React + Spring Boot + MySQL/H2</small>
          </div>
        </footer>
      </div>

      {profileOpen && (
        <ProfileModal
          profile={dashboard?.profile}
          onClose={() => setProfileOpen(false)}
          onSaved={refreshData}
          notify={notify}
        />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
