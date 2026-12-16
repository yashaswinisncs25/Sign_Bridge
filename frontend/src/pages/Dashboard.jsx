import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Camera,
  CheckCircle2,
  Flame,
  GraduationCap,
  Heart,
  Sparkles,
  Target,
  Trophy,
  Zap
} from 'lucide-react'
import { logPractice } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { localizeCategory, localizeLesson } from '../i18n/contentTranslations'
import ConfettiBurst from '../components/ConfettiBurst'
import { playSuccessChime } from '../utils/soundEffects'

export default function Dashboard({ dashboard, health, onRefresh, notify }) {
  const { t, lang } = useLanguage()
  const [cheerIdx, setCheerIdx] = useState(0)
  const [moodReply, setMoodReply] = useState('')
  const [celebrate, setCelebrate] = useState(false)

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
  const leftMinutes = Math.max(0, goalMinutes - todayMinutes)
  const ringCircumference = 2 * Math.PI * 38
  const ringOffset = ringCircumference - (goalPercent / 100) * ringCircumference

  const spotlight = dashboard?.spotlightLesson ? localizeLesson(dashboard.spotlightLesson, lang) : null
  const categories = (dashboard?.categoryProgress || []).map((c) => localizeCategory(c, lang))
  const recentQuizzes = dashboard?.recentQuizAttempts || []

  const cheersList = t('dashboard.cheers')
  const activeCheer = Array.isArray(cheersList) ? cheersList[cheerIdx % cheersList.length] : ''

  const achievements = [
    {
      id: 'first-sign',
      icon: '🌱',
      title: t('badges.firstSign.title'),
      desc: t('badges.firstSign.desc'),
      unlocked: (dashboard?.completedLessons ?? 0) >= 1
    },
    {
      id: 'streak-3',
      icon: '🔥',
      title: t('badges.streak3.title'),
      desc: t('badges.streak3.desc'),
      unlocked: (profile.currentStreak ?? 0) >= 3
    },
    {
      id: 'xp-150',
      icon: '⚡',
      title: t('badges.xp150.title'),
      desc: t('badges.xp150.desc'),
      unlocked: (profile.totalXp ?? 0) >= 150
    },
    {
      id: 'quiz-whiz',
      icon: '🏆',
      title: t('badges.quizWhiz.title'),
      desc: t('badges.quizWhiz.desc'),
      unlocked: recentQuizzes.length >= 1
    }
  ]

  const handleQuickPractice = async () => {
    if (!spotlight) return
    try {
      const res = await logPractice(spotlight.id, 2, 15)
      playSuccessChime(true)
      setCelebrate(true)
      setTimeout(() => setCelebrate(false), 2200)
      notify(t('toasts.quickXp', { xp: res.totalXp }), 'success')
      onRefresh()
    } catch {
      notify(t('toasts.practicedPreview'), 'info')
    }
  }

  const handleMoodPick = (moodKey) => {
    const map = {
      great: t('dashboard.moodReplyGreat'),
      curious: t('dashboard.moodReplyCurious'),
      tired: t('dashboard.moodReplyTired')
    }
    setMoodReply(map[moodKey])
    playSuccessChime(true)
    setCheerIdx((i) => i + 1)
  }

  return (
    <main className="dashboard-page">
      <ConfettiBurst active={celebrate} />

      {/* Hero Banner */}
      <section className="dash-hero">
        <div className="dash-hero-left">
          <div className="dash-badges">
            <span className="eyebrow">
              <Sparkles size={14} /> {t('dashboard.levelBadge', { level })}
            </span>
            <span className={`conn-pill ${health?.status === 'UP' && !dashboard?.offline ? 'online' : 'offline'}`}>
              <span className="status-dot" />
              {health?.status === 'UP' && !dashboard?.offline
                ? t('dashboard.connected', { count: health.lessons ?? dashboard?.totalLessons ?? 18 })
                : t('dashboard.previewMode')}
            </span>
          </div>

          <h1>
            {t('dashboard.welcome', { name: profile.displayName })}
          </h1>
          <p className="dash-sub">
            {t('dashboard.sub', { lang: profile.preferredLanguage || 'ISL' })}
          </p>

          <div className="xp-bar-card">
            <div className="xp-bar-top">
              <span><Zap size={15} /> {t('dashboard.levelProgress', { level })}</span>
              <strong>{xpInLevel} / {xpForNext} XP</strong>
            </div>
            <div className="xp-track">
              <div className="xp-fill" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>

          <div className="hero-actions">
            <Link className="button primary" to="/lessons">
              {t('dashboard.exploreLessons')} <ArrowRight size={17} />
            </Link>
            <Link className="button secondary" to="/practice">
              <Camera size={17} /> {t('dashboard.liveCamera')}
            </Link>
            <Link className="button ghost" to="/quiz">
              <GraduationCap size={17} /> {t('dashboard.quizArena')}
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
              <small>{t('dashboard.dailyGoal')}</small>
            </div>
            <div className="goal-meta">
              <span><Target size={15} /> {t('dashboard.minToday', { today: todayMinutes, goal: goalMinutes })}</span>
              <small>
                {leftMinutes === 0
                  ? t('dashboard.goalHintDone')
                  : t('dashboard.goalHintPending', { left: leftMinutes })}
              </small>
            </div>
          </div>
        </div>
      </section>

      {/* Cheer & Daily Habit Builder Hub */}
      <section className="habit-hub">
        <div className="cheer-banner">
          <div className="cheer-left">
            <span className="cheer-heart"><Heart size={18} /></span>
            <div>
              <span className="eyebrow">{t('dashboard.habitHubEyebrow')}</span>
              <p className="cheer-text">{activeCheer}</p>
            </div>
          </div>
          <button
            type="button"
            className="button secondary sm"
            onClick={() => {
              setCheerIdx((i) => i + 1)
              playSuccessChime(true)
            }}
          >
            <Sparkles size={14} /> ✨
          </button>
        </div>

        <div className="habit-cards">
          <article className="habit-card mission">
            <h3><Camera size={18} /> {t('dashboard.dailyChallengeTitle')}</h3>
            <p>{t('dashboard.dailyChallengeDesc')}</p>
            <Link to="/practice" className="button primary sm">
              {t('dashboard.launchChallenge')} <ArrowRight size={15} />
            </Link>
          </article>

          <article className="habit-card mood">
            <h3><Sparkles size={18} /> {t('dashboard.moodCheckTitle')}</h3>
            <div className="mood-buttons">
              <button type="button" className="mood-btn" onClick={() => handleMoodPick('great')}>
                ⚡ {t('dashboard.moodGreat')}
              </button>
              <button type="button" className="mood-btn" onClick={() => handleMoodPick('curious')}>
                🌟 {t('dashboard.moodCurious')}
              </button>
              <button type="button" className="mood-btn" onClick={() => handleMoodPick('tired')}>
                💚 {t('dashboard.moodTired')}
              </button>
            </div>
            {moodReply && <p className="mood-reply">{moodReply}</p>}
          </article>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-icon mint"><CheckCircle2 size={22} /></div>
          <div>
            <small>{t('dashboard.lessonsCompleted')}</small>
            <h3>{dashboard?.completedLessons ?? 0} <span>/ {dashboard?.totalLessons ?? 18}</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon amber"><Trophy size={22} /></div>
          <div>
            <small>{t('dashboard.totalXp')}</small>
            <h3>{profile.totalXp} <span>XP</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon coral"><Flame size={22} /></div>
          <div>
            <small>{t('dashboard.currentStreak')}</small>
            <h3>{profile.currentStreak} <span>{t('dashboard.days')}</span></h3>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon blue"><Bookmark size={22} /></div>
          <div>
            <small>{t('dashboard.savedSigns')}</small>
            <h3>{dashboard?.bookmarkedLessons ?? 0} <span>{t('dashboard.bookmarks')}</span></h3>
          </div>
        </article>
      </section>

      {/* Daily Spotlight + Recent Activity */}
      <section className="dash-split">
        {spotlight && (
          <article className="spotlight-card">
            <div className="spotlight-head">
              <span className="eyebrow"><Sparkles size={14} /> {t('dashboard.dailySpotlight')}</span>
              <span className="lang-badge">{spotlight.signLanguage} · {spotlight.difficultyLabel || spotlight.difficulty}</span>
            </div>
            <div className="spotlight-body">
              <div className="spotlight-emoji" aria-hidden="true">{spotlight.emoji || '🤟'}</div>
              <div className="spotlight-info">
                <h2>{spotlight.title}</h2>
                <p>{spotlight.explanation || spotlight.description}</p>
                <div className="sign-specs">
                  {spotlight.handshape && <span><b>{t('detail.handshape')}:</b> {spotlight.handshape}</span>}
                  {spotlight.movement && <span><b>{t('detail.movement')}:</b> {spotlight.movement}</span>}
                  {spotlight.location && <span><b>{t('detail.location')}:</b> {spotlight.location}</span>}
                </div>
                <div className="spotlight-actions">
                  <Link className="button primary sm" to={`/lessons/${spotlight.id}`}>
                    {t('dashboard.openLesson')} <ArrowRight size={15} />
                  </Link>
                  <button type="button" className="button secondary sm" onClick={handleQuickPractice}>
                    {t('dashboard.markPracticed')}
                  </button>
                </div>
              </div>
            </div>
          </article>
        )}

        <article className="activity-card">
          <div className="activity-head">
            <h3><GraduationCap size={18} /> {t('dashboard.recentQuizzes')}</h3>
            <Link to="/quiz">{t('dashboard.playQuiz')} →</Link>
          </div>
          {recentQuizzes.length === 0 ? (
            <div className="empty-mini">
              <p>{t('dashboard.noQuizzes')}</p>
              <Link className="button primary sm" to="/quiz">{t('dashboard.startFirstQuiz')}</Link>
            </div>
          ) : (
            <ul className="quiz-history-list">
              {recentQuizzes.slice(0, 4).map((q) => (
                <li key={q.id}>
                  <div>
                    <strong>{q.categoryName || t('common.mixedChallenge')}</strong>
                    <small>{q.score} / {q.totalQuestions}</small>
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
            <span className="eyebrow"><Trophy size={14} /> {t('dashboard.milestones')}</span>
            <h2>{t('dashboard.achievements')}</h2>
          </div>
          <Link to="/translator" className="view-all-link">{t('dashboard.tryTranslator')} <ArrowRight size={15} /></Link>
        </div>
        <div className="achievements-grid">
          {achievements.map((a) => (
            <div key={a.id} className={`badge-card ${a.unlocked ? 'unlocked' : 'locked'}`}>
              <span className="badge-icon">{a.icon}</span>
              <div>
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </div>
              <span className="badge-status">{a.unlocked ? t('dashboard.unlocked') : t('dashboard.locked')}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Category Mastery Grid */}
      <section className="categories-section">
        <div className="section-top">
          <div>
            <span className="eyebrow"><BookOpen size={14} /> {t('dashboard.curriculum')}</span>
            <h2>{t('dashboard.learningPaths')}</h2>
          </div>
          <Link to="/lessons" className="view-all-link">{t('dashboard.viewAllLessons')} <ArrowRight size={15} /></Link>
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
                <span className="cat-count">{t('dashboard.doneCount', { done: cat.completedLessons, total: cat.totalLessons })}</span>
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
                <small>{t('dashboard.mastered', { pct: cat.percent })}</small>
                <span>{t('dashboard.explore')} <ArrowRight size={13} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
