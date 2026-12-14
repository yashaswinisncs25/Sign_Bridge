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
  Trophy
} from 'lucide-react'
import { completeLesson, getLesson, toggleBookmark } from '../services/api'
import ConfettiBurst from '../components/ConfettiBurst'

export default function LessonDetail({ dashboard, onRefresh, notify }) {
  const { id } = useParams()
  const [lesson, setLesson] = useState(null)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('breakdown')
  const [completing, setCompleting] = useState(false)
  const [celebrate, setCelebrate] = useState(false)

  useEffect(() => {
    getLesson(id)
      .then(setLesson)
      .catch(() => setError('Lesson could not be loaded.'))
  }, [id])

  const prog = (dashboard?.progressList || []).find((p) => String(p.lessonId) === String(id))

  const handleComplete = async () => {
    setCompleting(true)
    try {
      const res = await completeLesson(lesson.id)
      setCelebrate(true)
      notify(`Lesson completed! +${res.xpEarned} XP earned`, 'success')
      onRefresh()
      setTimeout(() => setCelebrate(false), 3000)
    } catch {
      notify('Completed in preview mode! Start backend to save progress.', 'info')
    } finally {
      setCompleting(false)
    }
  }

  const handleBookmark = async () => {
    try {
      const res = await toggleBookmark(lesson.id)
      notify(res.bookmarked ? 'Sign saved to bookmarks!' : 'Bookmark removed.', 'info')
      onRefresh()
    } catch {
      notify('Start backend to persist bookmarks.', 'info')
    }
  }

  if (error) {
    return (
      <main className="page">
        <div className="notice">{error}</div>
        <Link to="/lessons" className="back-link"><ArrowLeft size={16} /> Back to lessons</Link>
      </main>
    )
  }

  if (!lesson) return <main className="page"><p>Loading lesson…</p></main>

  return (
    <main className="page detail">
      <ConfettiBurst active={celebrate} />
      <div className="detail-top-nav">
        <Link to="/lessons" className="back-link"><ArrowLeft size={16} /> All lessons</Link>
        <div className="detail-top-actions">
          <button type="button" className={`button secondary sm ${prog?.bookmarked ? 'saved-btn' : ''}`} onClick={handleBookmark}>
            <Bookmark size={15} fill={prog?.bookmarked ? 'currentColor' : 'none'} />
            {prog?.bookmarked ? 'Saved' : 'Save Sign'}
          </button>
          <Link to={`/practice?lessonId=${lesson.id}`} className="button primary sm">
            <Camera size={15} /> Practice in Mirror
          </Link>
        </div>
      </div>

      <span className="eyebrow">
        {lesson.signLanguage || 'ISL'} · {lesson.difficulty} · {lesson.category?.name || 'Sign Language'}
      </span>
      <h1>{lesson.title}</h1>
      <p className="detail-intro">{lesson.description}</p>

      <div className="detail-meta-pills">
        <span><Clock size={14} /> {lesson.estimatedMinutes || 5} min</span>
        <span><Trophy size={14} /> +{lesson.xpReward || 25} XP</span>
        {prog?.completed && <span className="completed-pill"><CheckCircle2 size={14} /> Completed</span>}
      </div>

      <div className={`detail-panel ${celebrate ? 'celebrating' : ''}`}>
        <div className="detail-stage">
          {lesson.videoUrl ? (
            <video src={lesson.videoUrl} controls className="detail-media" />
          ) : lesson.imageUrl ? (
            <img src={lesson.imageUrl} alt={lesson.signName || lesson.title} className="detail-media" />
          ) : (
            <div className="detail-illustration">
              <span className="stage-emoji">{lesson.emoji || '🤟'}</span>
              <small>{lesson.signName || lesson.title}</small>
            </div>
          )}
        </div>

        <div className="detail-body">
          <div className="detail-tabs">
            <button
              type="button"
              className={activeTab === 'breakdown' ? 'active' : ''}
              onClick={() => setActiveTab('breakdown')}
            >
              Sign Breakdown
            </button>
            <button
              type="button"
              className={activeTab === 'parameters' ? 'active' : ''}
              onClick={() => setActiveTab('parameters')}
            >
              Hand Parameters
            </button>
            <button
              type="button"
              className={activeTab === 'tips' ? 'active' : ''}
              onClick={() => setActiveTab('tips')}
            >
              Educator Tips
            </button>
          </div>

          {activeTab === 'breakdown' && (
            <div className="tab-pane">
              <h2>How to sign “{lesson.signName || lesson.title}”</h2>
              <p>{lesson.explanation}</p>
            </div>
          )}

          {activeTab === 'parameters' && (
            <div className="tab-pane param-grid">
              <div className="param-box">
                <Hand size={18} />
                <div>
                  <strong>Handshape</strong>
                  <p>{lesson.handshape || 'Open relaxed palm'}</p>
                </div>
              </div>
              <div className="param-box">
                <Move size={18} />
                <div>
                  <strong>Movement</strong>
                  <p>{lesson.movement || 'Smooth natural arc'}</p>
                </div>
              </div>
              <div className="param-box">
                <MapPin size={18} />
                <div>
                  <strong>Location</strong>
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
                  <strong>Pro Tip for Natural Signing</strong>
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
              {completing ? 'Saving…' : prog?.completed ? 'Practice Again (+10 XP)' : `Complete Lesson (+${lesson.xpReward || 25} XP)`}
            </button>
            {celebrate && <span className="celebrate-tag"><Sparkles size={15} /> Awesome job! XP Awarded!</span>}
          </div>
        </div>
      </div>
    </main>
  )
}
