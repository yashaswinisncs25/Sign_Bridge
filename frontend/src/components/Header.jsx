import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  Accessibility,
  BookOpen,
  Camera,
  Flame,
  Globe,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PenTool,
  Sparkles,
  Sun,
  Trophy,
  User,
  UserPlus,
  X
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { updateProfile } from '../services/api'

export default function Header({
  stats,
  user,
  theme,
  onToggleTheme,
  onReplayIntro,
  onOpenProfile,
  onSignOut
}) {
  const [open, setOpen] = useState(false)
  const { lang, setLang, languages, t } = useLanguage()

  const handleLanguageChange = (nextCode) => {
    setLang(nextCode)
    updateProfile({ uiLanguage: nextCode }).catch(() => {})
  }

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><Accessibility size={22} /></span>
          <span>{t('brand')}</span>
        </Link>
        <button
          type="button"
          className="replay-pill"
          onClick={onReplayIntro}
          title={t('nav.intro')}
        >
          <Sparkles size={13} /> {t('nav.intro')}
        </button>
      </div>

      <button
        className="menu-button"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
        type="button"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      <nav className={open ? 'nav nav-open' : 'nav'}>
        <NavLink to="/" end onClick={() => setOpen(false)}>
          <LayoutDashboard size={15} /> {t('nav.dashboard')}
        </NavLink>
        <NavLink to="/lessons" onClick={() => setOpen(false)}>
          <BookOpen size={15} /> {t('nav.lessons')}
        </NavLink>
        <NavLink to="/practice" onClick={() => setOpen(false)}>
          <Camera size={15} /> {t('nav.practice')}
        </NavLink>
        <NavLink to="/translator" onClick={() => setOpen(false)}>
          <Languages size={15} /> {t('nav.translator')}
        </NavLink>
        <NavLink to="/quiz" onClick={() => setOpen(false)}>
          <GraduationCap size={15} /> {t('nav.quiz')}
        </NavLink>
        <NavLink to="/studio" onClick={() => setOpen(false)}>
          <PenTool size={15} /> {t('nav.studio')}
        </NavLink>

        <div className="header-stats">
          <label className="lang-switcher" title={t('nav.uiLanguage')}>
            <Globe size={14} />
            <select
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value)}
              aria-label={t('nav.uiLanguage')}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
          </label>

          <span className="stat-chip streak" title={t('dashboard.currentStreak')}>
            <Flame size={14} /> {stats?.profile?.currentStreak ?? 1} {t('dashboard.days')}
          </span>
          <span className="stat-chip xp" title={t('dashboard.totalXp')}>
            <Trophy size={14} /> {stats?.profile?.totalXp ?? 0} XP
          </span>

          {user ? (
            <>
              <button
                type="button"
                className="user-pill"
                onClick={onOpenProfile}
                title={t('nav.profile')}
              >
                <User size={14} /> {user.displayName}
              </button>
              <button
                type="button"
                className="theme-toggle"
                onClick={onSignOut}
                aria-label={t('nav.signOut')}
                title={t('nav.signOut')}
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" className="auth-nav-btn" onClick={() => setOpen(false)}>
                <LogIn size={14} /> {t('nav.signIn')}
              </Link>
              <Link to="/register" className="auth-nav-btn primary" onClick={() => setOpen(false)}>
                <UserPlus size={14} /> {t('nav.register')}
              </Link>
              <button
                type="button"
                className="theme-toggle"
                onClick={onOpenProfile}
                aria-label={t('nav.profile')}
                title={t('nav.profile')}
              >
                <User size={16} />
              </button>
            </>
          )}

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={t('nav.darkMode')}
            title={t('nav.darkMode')}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </nav>
    </header>
  )
}
