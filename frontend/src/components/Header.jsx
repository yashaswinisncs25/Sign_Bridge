import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  Accessibility,
  BookOpen,
  Camera,
  Flame,
  GraduationCap,
  Languages,
  LayoutDashboard,
  Menu,
  Moon,
  PenTool,
  Sparkles,
  Sun,
  Trophy,
  User,
  X
} from 'lucide-react'

export default function Header({ stats, theme, onToggleTheme, onReplayIntro, onOpenProfile }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-icon"><Accessibility size={22} /></span>
          <span>SignBridge</span>
        </Link>
        <button
          type="button"
          className="replay-pill"
          onClick={onReplayIntro}
          title="Replay animated intro"
        >
          <Sparkles size={13} /> Intro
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
          <LayoutDashboard size={15} /> Dashboard
        </NavLink>
        <NavLink to="/lessons" onClick={() => setOpen(false)}>
          <BookOpen size={15} /> Lessons
        </NavLink>
        <NavLink to="/practice" onClick={() => setOpen(false)}>
          <Camera size={15} /> Practice
        </NavLink>
        <NavLink to="/translator" onClick={() => setOpen(false)}>
          <Languages size={15} /> Translator
        </NavLink>
        <NavLink to="/quiz" onClick={() => setOpen(false)}>
          <GraduationCap size={15} /> Quiz
        </NavLink>
        <NavLink to="/studio" onClick={() => setOpen(false)}>
          <PenTool size={15} /> Studio
        </NavLink>

        <div className="header-stats">
          <span className="stat-chip streak" title="Current Streak">
            <Flame size={14} /> {stats?.profile?.currentStreak ?? 3}d
          </span>
          <span className="stat-chip xp" title="Total XP">
            <Trophy size={14} /> {stats?.profile?.totalXp ?? 120} XP
          </span>
          <button
            type="button"
            className="theme-toggle"
            onClick={onOpenProfile}
            aria-label="Learner profile"
            title="Profile & Daily Goal"
          >
            <User size={16} />
          </button>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle dark mode"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </nav>
    </header>
  )
}
