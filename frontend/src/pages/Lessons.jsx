import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bookmark, CheckCircle2, Clock, Search, Sparkles } from 'lucide-react'
import { getCategories, getLessons, toggleBookmark } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { localizeCategory, localizeLesson } from '../i18n/contentTranslations'

export default function Lessons({ dashboard, onRefresh, notify }) {
  const { t, lang } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [lessons, setLessons] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [language, setLanguage] = useState('ALL')
  const [difficulty, setDifficulty] = useState('ALL')
  const [savedOnly, setSavedOnly] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('categoryId') || 'ALL')

  useEffect(() => {
    Promise.all([getLessons(), getCategories()])
      .then(([lessonData, catData]) => {
        setLessons(lessonData)
        setCategories(catData)
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const paramCat = searchParams.get('categoryId')
    if (paramCat) setSelectedCategory(paramCat)
  }, [searchParams])

  const progressMap = {}
  ;(dashboard?.progressList || []).forEach((p) => {
    progressMap[p.lessonId] = p
  })

  const localizedCategories = categories.map((c) => localizeCategory(c, lang))

  const filtered = lessons
    .map((item) => localizeLesson(item, lang))
    .filter((item) => {
      const matchesQuery =
        !query ||
        item.title?.toLowerCase().includes(query.toLowerCase()) ||
        item.signName?.toLowerCase().includes(query.toLowerCase()) ||
        item.description?.toLowerCase().includes(query.toLowerCase())
      const matchesCat =
        selectedCategory === 'ALL' || String(item.category?.id) === String(selectedCategory)
      const matchesLang =
        language === 'ALL' || item.signLanguage?.toUpperCase() === language
      const matchesDiff =
        difficulty === 'ALL' || item.difficulty?.toUpperCase() === difficulty
      const matchesSaved = !savedOnly || Boolean(progressMap[item.id]?.bookmarked)
      return matchesQuery && matchesCat && matchesLang && matchesDiff && matchesSaved
    })

  const handleBookmark = async (e, lessonId) => {
    e.preventDefault()
    try {
      const res = await toggleBookmark(lessonId)
      notify(res.bookmarked ? t('toasts.bookmarkAdded') : t('toasts.bookmarkRemoved'), 'info')
      onRefresh()
    } catch {
      notify(t('toasts.bookmarkFailed'), 'info')
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> {t('lessons.eyebrow')}</span>
        <h1>{t('lessons.title')}</h1>
        <p>{t('lessons.sub')}</p>
      </div>

      <div className="filters-bar">
        <label className="search">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('lessons.searchPlaceholder')}
          />
        </label>

        <div className="filter-group">
          <select
            value={selectedCategory}
            onChange={(e) => {
              const val = e.target.value
              setSelectedCategory(val)
              if (val === 'ALL') searchParams.delete('categoryId')
              else searchParams.set('categoryId', val)
              setSearchParams(searchParams)
            }}
            aria-label={t('lessons.allCategories')}
          >
            <option value="ALL">{t('lessons.allCategories')}</option>
            {localizedCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>

          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label={t('lessons.allLanguages')}>
            <option value="ALL">{t('lessons.allLanguages')}</option>
            <option value="ISL">{t('common.islShort')}</option>
            <option value="ASL">{t('common.aslShort')}</option>
          </select>

          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label={t('lessons.allLevels')}>
            <option value="ALL">{t('lessons.allLevels')}</option>
            <option value="BEGINNER">{t('lessons.beginner')}</option>
            <option value="INTERMEDIATE">{t('lessons.intermediate')}</option>
            <option value="ADVANCED">{t('lessons.advanced')}</option>
          </select>

          <button
            type="button"
            className={`saved-filter-btn ${savedOnly ? 'active' : ''}`}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            <Bookmark size={15} fill={savedOnly ? 'currentColor' : 'none'} /> {t('lessons.savedOnly')}
          </button>
        </div>
      </div>

      {loading && <div className="loading-grid">{[1, 2, 3].map((i) => <div key={i} className="skeleton-card" />)}</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty">{t('lessons.empty')}</div>
      )}

      <div className="lesson-grid">
        {filtered.map((lesson) => {
          const prog = progressMap[lesson.id]
          const isCompleted = prog?.completed
          const isBookmarked = prog?.bookmarked
          return (
            <article className={`lesson-card ${isCompleted ? 'is-completed' : ''}`} key={lesson.id}>
              <div className="lesson-visual">
                <span className="lesson-symbol" aria-hidden="true">{lesson.emoji || '🤟'}</span>
                <span className="level">{lesson.difficultyLabel || lesson.difficulty}</span>
                <span className="lang-tag">{lesson.signLanguage || 'ISL'}</span>
                <button
                  type="button"
                  className={`bookmark-btn ${isBookmarked ? 'saved' : ''}`}
                  onClick={(e) => handleBookmark(e, lesson.id)}
                  title={t('detail.saveSign')}
                  aria-label={t('detail.saveSign')}
                >
                  <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="lesson-content">
                <div className="lesson-meta-row">
                  <span className="category">{lesson.category?.name || t('common.general')}</span>
                  {isCompleted && (
                    <span className="done-badge"><CheckCircle2 size={13} /> {t('lessons.done')}</span>
                  )}
                </div>
                <h3>{lesson.title}</h3>
                <p>{lesson.description}</p>
                <div className="lesson-bottom">
                  <small className="time-xp">
                    <Clock size={13} /> {lesson.estimatedMinutes || 5}m · +{lesson.xpReward || 25} XP
                  </small>
                  <Link to={`/lessons/${lesson.id}`}>
                    {t('lessons.viewLesson')} <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </main>
  )
}
