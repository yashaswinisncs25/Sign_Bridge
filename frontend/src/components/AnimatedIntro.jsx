import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, GraduationCap, Sparkles, Video } from 'lucide-react'

export default function AnimatedIntro({ onComplete }) {
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const exitingRef = useRef(false)

  const triggerExit = () => {
    if (exitingRef.current) return
    exitingRef.current = true
    setExiting(true)
    setTimeout(() => {
      onComplete()
    }, 680)
  }

  useEffect(() => {
    const start = performance.now()
    const duration = 2700
    let rafId

    const tick = (now) => {
      if (exitingRef.current) return
      const elapsed = now - start
      const pct = Math.min(100, (elapsed / duration) * 100)
      setProgress(pct)
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick)
      } else {
        triggerExit()
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div className={`intro-overlay ${exiting ? 'intro-exiting' : ''}`} role="dialog" aria-label="SignBridge Welcome Intro">
      <div className="intro-aurora orb-1" />
      <div className="intro-aurora orb-2" />
      <div className="intro-aurora orb-3" />

      <button className="intro-skip" onClick={triggerExit} type="button">
        Skip intro <ArrowRight size={14} />
      </button>

      <div className="intro-stage">
        <div className="intro-emblem-wrap">
          <div className="intro-ring ring-outer" />
          <div className="intro-ring ring-inner" />
          <div className="intro-emblem">
            <span className="intro-hand-wave" aria-hidden="true">🤟</span>
          </div>
        </div>

        <div className="intro-eyebrow">
          <Sparkles size={14} />
          <span>BREAKING COMMUNICATION BARRIERS</span>
        </div>

        <h1 className="intro-title">
          Sign<span>Bridge</span>
        </h1>

        <p className="intro-subtitle">
          Learn to sign. Connect beyond words.
        </p>

        <div className="intro-pills">
          <div className="intro-pill pill-1"><Video size={15} /> Visual Lessons</div>
          <div className="intro-pill pill-2"><Camera size={15} /> Live Mirror Studio</div>
          <div className="intro-pill pill-3"><GraduationCap size={15} /> Interactive Quizzes</div>
        </div>

        <div className="intro-progress-wrap">
          <div className="intro-progress-track">
            <div className="intro-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="intro-progress-label">
            {progress < 45 ? 'Preparing your learning space…' : progress < 85 ? 'Loading ISL & ASL lessons…' : 'Entering Dashboard…'}
          </span>
        </div>

        <button className="intro-enter-btn" onClick={triggerExit} type="button">
          Enter Dashboard <ArrowRight size={17} />
        </button>
      </div>
    </div>
  )
}
