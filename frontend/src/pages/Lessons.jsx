import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Bookmark, CheckCircle2, Clock, Search, Sparkles } from 'lucide-react'
import { getCategories, getLessons, toggleBookmark } from '../services/api'

export default function Lessons({ dashboard, onRefresh, notify }) {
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

  const filtered = lessons.filter((item) => {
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
      notify(res.bookmarked ? 'Added to saved signs!' : 'Removed from saved signs.', 'info')
      onRefresh()
    } catch {
      notify('Connect backend to save bookmarks.', 'info')
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> INTERACTIVE CURRICULUM</span>
        <h1>Explore Sign Lessons</h1>
        <p>Filter by language (ISL / ASL), category, or difficulty and master signs step by step.</p>
      </div>

      <div className="filters-bar">
        <label className="search">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search signs, titles, or topics..."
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
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>

          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Filter by sign language">
            <option value="ALL">All Languages</option>
            <option value="ISL">ISL (Indian)</option>
            <option value="ASL">ASL (American)</option>
          </select>

          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="Filter by difficulty">
            <option value="ALL">All Levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>

          <button
            type="button"
            className={`saved-filter-btn ${savedOnly ? 'active' : ''}`}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            <Bookmark size={15} fill={savedOnly ? 'currentColor' : 'none'} /> Saved Only
          </button>
        </div>
      </div>

      {loading && <div className="loading-grid">{[1, 2, 3].map((i) => <div key={i} className="skeleton-card" />)}</div>}

      {!loading && filtered.length === 0 && (
        <div className="empty">No lessons match your filters. Try clearing your search or selecting "All Categories".</div>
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
                <span className="level">{lesson.difficulty || 'BEGINNER'}</span>
                <span className="lang-tag">{lesson.signLanguage || 'ISL'}</span>
                <button
                  type="button"
                  className={`bookmark-btn ${isBookmarked ? 'saved' : ''}`}
                  onClick={(e) => handleBookmark(e, lesson.id)}
                  title="Bookmark lesson"
                  aria-label="Bookmark lesson"
                >
                  <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="lesson-content">
                <div className="lesson-meta-row">
                  <span className="category">{lesson.category?.name || 'General'}</span>
                  {isCompleted && (
                    <span className="done-badge"><CheckCircle2 size={13} /> Done</span>
                  )}
                </div>
                <h3>{lesson.title}</h3>
                <p>{lesson.description}</p>
                <div className="lesson-bottom">
                  <small className="time-xp">
                    <Clock size={13} /> {lesson.estimatedMinutes || 5}m · +{lesson.xpReward || 25} XP
                  </small>
                  <Link to={`/lessons/${lesson.id}`}>
                    View lesson <ArrowRight size={15} />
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
