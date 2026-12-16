import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Bookmark,
  Camera,
  CheckCircle2,
  Clock,
  Hand,
  Lightbulb,
  MapPin,
  Move,
  Sparkles,
  Trophy,
  Volume2
} from 'lucide-react'
import { completeLesson, getLesson, toggleBookmark } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { localizeLesson } from '../i18n/contentTranslations'
import ConfettiBurst from '../components/ConfettiBurst'
import SignVideoTutorial from '../components/SignVideoTutorial'
import { playSuccessChime } from '../utils/soundEffects'

export default function LessonDetail({ dashboard, onRefresh, notify }) {
  const { id } = useParams()
  const { t, lang } = useLanguage()
  const [rawLesson, setRawLesson] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('breakdown')
  const [completing, setCompleting] = useState(false)
  const [celebrate, setCelebrate] = useState(false)

  useEffect(() => {
    getLesson(id)
      .then(setRawLesson)
      .catch(() => setError(t('toasts.lessonLoadError')))
  }, [id])

  const lesson = rawLesson ? localizeLesson(rawLesson, lang) : null
  const prog = (dashboard?.progressList || []).find((p) => String(p.lessonId) === String(id))

  const handleComplete = async () => {
    setCompleting(true)
    try {
      const res = await completeLesson(lesson.id)
      playSuccessChime(true)
      setCelebrate(true)
      notify(t('toasts.lessonCompleted', { xp: res.xpEarned }), 'success')
      onRefresh()
      setTimeout(() => setCelebrate(false), 3000)
    } catch {
      notify(t('toasts.completedPreview'), 'info')
    } finally {
      setCompleting(false)
    }
  }

  const handleBookmark = async () => {
    try {
      const res = await toggleBookmark(lesson.id)
      notify(res.bookmarked ? t('toasts.bookmarkAdded') : t('toasts.bookmarkRemoved'), 'info')
      onRefresh()
    } catch {
      notify(t('toasts.bookmarkFailed'), 'info')
    }
  }

  const speakLessonGuide = () => {
    if (!lesson) return
    const text = `${lesson.title}. ${lesson.explanation || ''} ${lesson.tips || ''}`
    window.dispatchEvent(new CustomEvent('signbridge:speak', { detail: { text } }))
  }

  if (error) {
    return (
      <main className="page">
        <div className="notice">{error}</div>
        <Link to="/lessons" className="back-link"><ArrowLeft size={16} /> {t('detail.allLessons')}</Link>
      </main>
    )
  }

  if (!lesson) return <main className="page"><p>{t('common.loading')}</p></main>

  return (
    <main className="page detail">
      <ConfettiBurst active={celebrate} />
      <div className="detail-top-nav">
        <Link to="/lessons" className="back-link"><ArrowLeft size={16} /> {t('detail.allLessons')}</Link>
        <div className="detail-top-actions">
          <button type="button" className="button ghost sm" onClick={speakLessonGuide}>
            <Volume2 size={15} /> {t('detail.readAloud')}
          </button>
          <button type="button" className={`button secondary sm ${prog?.bookmarked ? 'saved-btn' : ''}`} onClick={handleBookmark}>
            <Bookmark size={15} fill={prog?.bookmarked ? 'currentColor' : 'none'} />
            {prog?.bookmarked ? t('detail.saved') : t('detail.saveSign')}
          </button>
          <Link to={`/practice?lessonId=${lesson.id}`} className="button primary sm">
            <Camera size={15} /> {t('detail.practiceMirror')}
          </Link>
        </div>
      </div>

      <span className="eyebrow">
        {lesson.signLanguage || 'ISL'} · {lesson.difficultyLabel || lesson.difficulty} · {lesson.category?.name || t('common.general')}
      </span>
      <h1>{lesson.title}</h1>
      <p className="detail-intro">{lesson.description}</p>

      <div className="detail-meta-pills">
        <span><Clock size={14} /> {lesson.estimatedMinutes || 5} {t('common.min')}</span>
        <span><Trophy size={14} /> +{lesson.xpReward || 25} XP</span>
        {prog?.completed && <span className="completed-pill"><CheckCircle2 size={14} /> {t('detail.completed')}</span>}
      </div>

      <div className={`detail-panel ${celebrate ? 'celebrating' : ''}`}>
        <div className="detail-stage video-stage">
          <SignVideoTutorial lesson={lesson} />
        </div>

        <div className="detail-body">
          <div className="detail-tabs">
            <button
              type="button"
              className={activeTab === 'breakdown' ? 'active' : ''}
              onClick={() => setActiveTab('breakdown')}
            >
              {t('detail.tabBreakdown')}
            </button>
            <button
              type="button"
              className={activeTab === 'parameters' ? 'active' : ''}
              onClick={() => setActiveTab('parameters')}
            >
              {t('detail.tabParams')}
            </button>
            <button
              type="button"
              className={activeTab === 'tips' ? 'active' : ''}
              onClick={() => setActiveTab('tips')}
            >
              {t('detail.tabTips')}
            </button>
          </div>

          {activeTab === 'breakdown' && (
            <div className="tab-pane">
              <h2>{t('detail.howToSign')}: “{lesson.signName || lesson.title}”</h2>
              <p>{lesson.explanation}</p>
            </div>
          )}

          {activeTab === 'parameters' && (
            <div className="tab-pane param-grid">
              <div className="param-box">
                <Hand size={18} />
                <div>
                  <strong>{t('detail.handshape')}</strong>
                  <p>{lesson.handshape || 'Open relaxed palm'}</p>
                </div>
              </div>
              <div className="param-box">
                <Move size={18} />
                <div>
                  <strong>{t('detail.movement')}</strong>
                  <p>{lesson.movement || 'Smooth natural arc'}</p>
                </div>
              </div>
              <div className="param-box">
                <MapPin size={18} />
                <div>
                  <strong>{t('detail.location')}</strong>
                  <p>{lesson.location || 'Neutral chest space'}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="tab-pane">
              <div className="tip-callout">
                <Lightbulb size={20} />
                <div>
                  <strong>{t('detail.proTip')}</strong>
                  <p>{lesson.tips || 'Maintain natural eye contact and clear facial expression while signing.'}</p>
                </div>
              </div>
            </div>
          )}

          <div className="detail-footer-actions">
            <button
              type="button"
              className="button primary"
              onClick={handleComplete}
              disabled={completing}
            >
              <CheckCircle2 size={18} />
              {completing
                ? t('detail.saving')
                : prog?.completed
                  ? t('detail.practiceAgainBtn')
                  : t('detail.completeBtn', { xp: lesson.xpReward || 25 })}
            </button>
            {celebrate && <span className="celebrate-tag"><Sparkles size={15} /> {t('detail.awesome')}</span>}
          </div>
        </div>
      </div>
    </main>
  )
}
