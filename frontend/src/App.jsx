import { useCallback, useEffect, useState } from 'react'
import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import AnimatedIntro from './components/AnimatedIntro'
import AiVoiceAssistant from './components/AiVoiceAssistant'
import Header from './components/Header'
import ProfileModal from './components/ProfileModal'
import Dashboard from './pages/Dashboard'
import Lessons from './pages/Lessons'
import LessonDetail from './pages/LessonDetail'
import PracticeStudio from './pages/PracticeStudio'
import SignTranslator from './pages/SignTranslator'
import QuizArena from './pages/QuizArena'
import LessonStudio from './pages/LessonStudio'
import SignIn from './pages/SignIn'
import Register from './pages/Register'
import { useLanguage } from './context/LanguageContext'
import { fetchCurrentUser, getDashboard, getHealth, getStoredUser, logoutUser } from './services/api'

function App() {
  const navigate = useNavigate()
  const { t, setLang } = useLanguage()
  const [showIntro, setShowIntro] = useState(true)
  const [profileOpen, setProfileOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('sb-theme') || 'light')
  const [user, setUser] = useState(() => getStoredUser())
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
    getDashboard().then((data) => {
      setDashboard(data)
      if (data?.profile?.uiLanguage && !localStorage.getItem('sb-ui-lang')) {
        setLang(data.profile.uiLanguage)
      }
    })
  }, [setLang])

  useEffect(() => {
    fetchCurrentUser().then((verifiedUser) => {
      if (verifiedUser) {
        setUser(verifiedUser)
        if (verifiedUser.uiLanguage) setLang(verifiedUser.uiLanguage)
      }
      refreshData()
    })
  }, [refreshData, setLang])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('sb-theme', theme)
  }, [theme])

  const handleAuthSuccess = (signedInUser) => {
    setUser(signedInUser)
    refreshData()
  }

  const handleSignOut = async () => {
    await logoutUser()
    setUser(null)
    notify(t('toasts.signedOut'), 'info')
    refreshData()
    navigate('/signin')
  }

  return (
    <div className="app-shell">
      {showIntro && <AnimatedIntro onComplete={() => setShowIntro(false)} />}

      <div className={`app-content ${showIntro ? 'app-behind-intro' : 'app-revealed'}`}>
        <Header
          stats={dashboard}
          user={user}
          theme={theme}
          onToggleTheme={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
          onReplayIntro={() => setShowIntro(true)}
          onOpenProfile={() => setProfileOpen(true)}
          onSignOut={handleSignOut}
        />

        <Routes>
          <Route
            path="/"
            element={<Dashboard dashboard={dashboard} health={health} onRefresh={refreshData} notify={notify} />}
          />
          <Route
            path="/signin"
            element={<SignIn onAuthSuccess={handleAuthSuccess} notify={notify} />}
          />
          <Route
            path="/register"
            element={<Register onAuthSuccess={handleAuthSuccess} notify={notify} />}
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
                <h1>{t('common.notFoundTitle')}</h1>
                <Link className="button primary" to="/">{t('common.returnDashboard')}</Link>
              </main>
            }
          />
        </Routes>

        <footer className="footer">
          <div className="footer-inner">
            <div>
              <b>{t('brand')}</b>
              <span>{t('tagline')}</span>
            </div>
            <small>{t('footerTech')}</small>
          </div>
        </footer>
      </div>

      <AiVoiceAssistant displayName={user?.displayName || dashboard?.profile?.displayName} />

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
