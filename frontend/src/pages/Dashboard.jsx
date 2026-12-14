import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Camera,
  CheckCircle2,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
  Trophy,
  Zap
} from 'lucide-react'
import { logPractice } from '../services/api'

export default function Dashboard({ dashboard, health, onRefresh, notify }) {
  const profile = dashboard?.profile || {
    displayName: 'Alex',
    preferredLanguage: 'ISL',
    totalXp: 120,
    currentStreak: 3,
    dailyGoalMinutes: 15,
    todayMinutes: 5
  }

  const level = dashboard?.level ?? 1
  const xpInLevel = dashboard?.xpInCurrentLevel ?? 120
  const xpForNext = dashboard?.xpForNextLevel ?? 150
  const xpPercent = Math.min(100, Math.round((xpInLevel / xpForNext) * 100))

  const goalMinutes = profile.dailyGoalMinutes || 15
  const todayMinutes = profile.todayMinutes || 0
  const goalPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100))
  const ringCircumference = 2 * Math.PI * 38
  const ringOffset = ringCircumference - (goalPercent / 100) * ringCircumference

  const spotlight = dashboard?.spotlightLesson
  const categories = dashboard?.categoryProgress || []
  const recentQuizzes = dashboard?.recentQuizAttempts || []

  const achievements = [
    {
      id: 'first-sign',
      icon: '🌱',
      title: 'First Sign',
      desc: 'Complete your first lesson',
      unlocked: (dashboard?.completedLessons ?? 0) >= 1
    },
    {
      id: 'streak-3',
      icon: '🔥',
      title: '3-Day Streak',
      desc: 'Practice 3 days in a row',
      unlocked: (profile.currentStreak ?? 0) >= 3
    },
    {
      id: 'xp-150',
      icon: '⚡',
      title: 'Rising Signer',
      desc: 'Reach 150+ total XP',
      unlocked: (profile.totalXp ?? 0) >= 150
    },
    {
      id: 'quiz-whiz',
      icon: '🏆',
      title: 'Quiz Challenger',
      desc: 'Complete a quiz in Quiz Arena',
      unlocked: recentQuizzes.length >= 1
    }
  ]

  const handleQuickPractice = async () => {
    if (!spotlight) return
    try {
      const res = await logPractice(spotlight.id, 2)
      notify(`+15 XP earned! Total XP: ${res.totalXp}`, 'success')
      onRefresh()
    } catch {
      notify('Practiced in offline preview! Start backend to persist XP.', 'info')
    }
  }

  return (
    <main className="dashboard-page">
      {/* Hero Banner */}
      <section className="dash-hero">
        <div className="dash-hero-left">
          <div className="dash-badges">
            <span className="eyebrow">
              <Sparkles size={14} /> LEVEL {level} SIGNER
            </span>
            <span className={`conn-pill ${health?.status === 'UP' && !dashboard?.offline ? 'online' : 'offline'}`}>
              <span className="status-dot" />
              {health?.status === 'UP' && !dashboard?.offline
                ? `Spring Boot Connected · ${health.lessons ?? dashboard?.totalLessons ?? 18} Lessons`
                : 'Preview Mode (Start Spring Boot to sync)'}
            </span>
          </div>

          <h1>
            Welcome back, <span>{profile.displayName}</span>!
          </h1>
          <p className="dash-sub">
            Your daily {profile.preferredLanguage || 'ISL'} learning hub. Build fluency with visual sign breakdowns,
            live webcam mirror practice, and interactive quizzes.
          </p>

          <div className="xp-bar-card">
            <div className="xp-bar-top">
              <span><Zap size={15} /> Level {level} Progress</span>
              <strong>{xpInLevel} / {xpForNext} XP</strong>
            </div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>

          <div className="hero-actions">
            <Link className="button primary" to="/lessons">
              Explore Lessons <ArrowRight size={17} />
            </Link>
            <Link className="button secondary" to="/practice">
              <Camera size={17} /> Live Camera Mirror
            </Link>
            <Link className="button ghost" to="/quiz">
              <GraduationCap size={17} /> Quiz Arena
            </Link>
          </div>
        </div>

        <div className="dash-hero-right">
          <div className="goal-ring-card">
            <svg className="goal-svg" viewBox="0 0 96 96" aria-hidden="true">
              <circle className="goal-bg" cx="48" cy="48" r="38" />
              <circle
                className="goal-fg"
                cx="48"
                cy="48"
                r="38"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="goal-center">
              <strong>{goalPercent}%</strong>
              <small>Daily Goal</small>
            </div>
            <div className="goal-meta">
              <span><Target size={15} /> {todayMinutes} / {goalMinutes} min today</span>
              <small>Keep going! A 5-minute lesson completes today’s streak.</small>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-icon mint"><CheckCircle2 size={22} /></div>
          <div>
            <small>Lessons Completed</small>
            <h3>{dashboard?.completedLessons ?? 0} <span>/ {dashboard?.totalLessons ?? 18}</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon amber"><Trophy size={22} /></div>
          <div>
            <small>Total Experience</small>
            <h3>{profile.totalXp} <span>XP</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon coral"><Flame size={22} /></div>
          <div>
            <small>Current Streak</small>
            <h3>{profile.currentStreak} <span>Days</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon blue"><Bookmark size={22} /></div>
          <div>
            <small>Saved Signs</small>
            <h3>{dashboard?.bookmarkedLessons ?? 0} <span>Bookmarks</span></h3>
          </div>
        </article>
      </section>

      {/* Daily Spotlight + Recent Activity */}
      <section className="dash-split">
        {spotlight && (
          <article className="spotlight-card">
            <div className="spotlight-head">
              <span className="eyebrow"><Sparkles size={14} /> DAILY SIGN SPOTLIGHT</span>
              <span className="lang-badge">{spotlight.signLanguage} · {spotlight.difficulty}</span>
            </div>
            <div className="spotlight-body">
              <div className="spotlight-emoji" aria-hidden="true">{spotlight.emoji || '🤟'}</div>
              <div className="spotlight-info">
                <h2>{spotlight.title}</h2>
                <p>{spotlight.explanation || spotlight.description}</p>
                <div className="sign-specs">
                  {spotlight.handshape && <span><b>Handshape:</b> {spotlight.handshape}</span>}
                  {spotlight.movement && <span><b>Movement:</b> {spotlight.movement}</span>}
                  {spotlight.location && <span><b>Location:</b> {spotlight.location}</span>}
                </div>
                <div className="spotlight-actions">
                  <Link className="button primary sm" to={`/lessons/${spotlight.id}`}>
                    Open Full Lesson <ArrowRight size={15} />
                  </Link>
                  <button type="button" className="button secondary sm" onClick={handleQuickPractice}>
                    Mark Practiced (+15 XP)
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        <article className="activity-card">
          <div className="activity-head">
            <h3><GraduationCap size={18} /> Recent Quiz Scores</h3>
            <Link to="/quiz">Play Quiz →</Link>
          </div>
          {recentQuizzes.length === 0 ? (
            <div className="empty-mini">
              <p>No quizzes completed yet. Test your sign recognition in the Quiz Arena!</p>
              <Link className="button primary sm" to="/quiz">Start First Quiz</Link>
            </div>
          ) : (
            <ul className="quiz-history-list">
              {recentQuizzes.slice(0, 4).map((q) => (
                <li key={q.id}>
                  <div>
                    <strong>{q.categoryName || 'Mixed Challenge'}</strong>
                    <small>{q.score} / {q.totalQuestions} correct</small>
                  </div>
                  <span className="xp-pill">+{q.xpEarned} XP</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* Achievements Showcase */}
      <section className="achievements-section">
        <div className="section-top">
          <div>
            <span className="eyebrow"><Trophy size={14} /> MILESTONES</span>
            <h2>Achievements & Badges</h2>
          </div>
          <Link to="/translator" className="view-all-link">Try Sign Translator <ArrowRight size={15} /></Link>
        </div>
        <div className="achievements-grid">
          {achievements.map((a) => (
            <div key={a.id} className={`badge-card ${a.unlocked ? 'unlocked' : 'locked'}`}>
              <span className="badge-icon">{a.icon}</span>
              <div>
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </div>
              <span className="badge-status">{a.unlocked ? 'Unlocked' : 'Locked'}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Category Mastery Grid */}
      <section className="categories-section">
        <div className="section-top">
          <div>
            <span className="eyebrow"><BookOpen size={14} /> STRUCTURED CURRICULUM</span>
            <h2>Learning Paths & Category Mastery</h2>
          </div>
          <Link to="/lessons" className="view-all-link">View all lessons <ArrowRight size={15} /></Link>
        </div>

        <div className="category-grid">
          {categories.map((cat) => (
            <Link
              to={`/lessons?categoryId=${cat.id}`}
              className="category-card"
              key={cat.id}
            >
              <div className="cat-top">
                <span className="cat-icon" style={{ backgroundColor: `${cat.color}18`, color: cat.color }}>
                  {cat.icon || '🤟'}
                </span>
                <span className="cat-count">{cat.completedLessons}/{cat.totalLessons} done</span>
              </div>
              <h3>{cat.name}</h3>
              <p>{cat.description}</p>
              <div className="cat-progress-track">
                <div
                  className="cat-progress-fill"
                  style={{ width: `${cat.percent}%`, backgroundColor: cat.color || '#176b49' }}
                />
              </div>
              <div className="cat-foot">
                <small>{cat.percent}% mastered</small>
                <span>Explore <ArrowRight size={13} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
