import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Camera,
  CameraOff,
  CheckCircle2,
  FlipHorizontal2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer
} from 'lucide-react'
import { getLessons, logPractice } from '../services/api'

const FINGER_HINTS = {
  A: '✊ Thumb alongside closed fist',
  B: '🖐️ Flat palm, thumb tucked in',
  C: '🤏 Curved C-cup handshape',
  D: '☝️ Index up, other fingers touch thumb',
  E: '✊ Fingers curled onto thumb tip',
  F: '👌 Index & thumb circle, 3 fingers up',
  G: '👉 Index & thumb point sideways',
  H: '✌️ Index & middle extended sideways',
  I: '🤙 Pinky finger extended up',
  J: '🤙 Pinky draws a J in the air',
  K: '✌️ Index & middle up, thumb between',
  L: '👆 Index up + thumb out (L shape)',
  M: '✊ Thumb tucked under 3 fingers',
  N: '✊ Thumb tucked under 2 fingers',
  O: '👌 All fingertips meet thumb in an O',
  P: '👇 K-hand pointed downward',
  Q: '👇 G-hand pointed downward',
  R: '🤞 Index & middle crossed',
  S: '✊ Closed fist, thumb across front',
  T: '✊ Thumb tucked under index finger',
  U: '✌️ Index & middle together pointing up',
  V: '✌️ Index & middle spread in a V',
  W: '🤟 Three middle fingers spread up',
  X: '☝️ Index finger hooked like a claw',
  Y: '🤙 Thumb & pinky extended (hang loose)',
  Z: '☝️ Index draws a Z in the air'
}

export default function PracticeStudio({ onRefresh, notify }) {
  const [searchParams] = useSearchParams()
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [lessons, setLessons] = useState([])
  const [selectedId, setSelectedId] = useState(searchParams.get('lessonId') || '')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [mirrored, setMirrored] = useState(true)
  const [timerActive, setTimerActive] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // Fingerspelling Word Builder
  const [word, setWord] = useState('HELLO')
  const [spellIndex, setSpellIndex] = useState(0)
  const [playingSpell, setPlayingSpell] = useState(false)
  const [speedMs, setSpeedMs] = useState(900)

  useEffect(() => {
    getLessons().then((data) => {
      setLessons(data)
      if (!selectedId && data.length > 0) {
        setSelectedId(String(data[0].id))
      }
    })
    return () => stopCamera()
  }, [])

  const startCamera = async () => {
    setCameraError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraOn(true)
    } catch {
      setCameraError('Camera access was denied or no webcam was found. You can still use the Fingerspelling Trainer below!')
      setCameraOn(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraOn(false)
  }

  const currentLesson = lessons.find((l) => String(l.id) === String(selectedId)) || lessons[0]

  const startTimedPractice = () => {
    if (!currentLesson) return
    setTimerActive(true)
    setCountdown(5)
  }

  useEffect(() => {
    if (!timerActive) return
    if (countdown <= 0) {
      setTimerActive(false)
      logPractice(currentLesson.id, 2)
        .then((res) => {
          notify(`Great practice! +15 XP earned (Total: ${res.totalXp} XP)`, 'success')
          onRefresh()
        })
        .catch(() => notify('Practice complete! Start backend to save XP.', 'info'))
      return
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [timerActive, countdown])

  const cleanLetters = word.toUpperCase().replace(/[^A-Z]/g, '').split('')

  useEffect(() => {
    if (!playingSpell || cleanLetters.length === 0) return
    const id = setInterval(() => {
      setSpellIndex((prev) => (prev + 1) % cleanLetters.length)
    }, speedMs)
    return () => clearInterval(id)
  }, [playingSpell, speedMs, cleanLetters.length])

  const activeLetter = cleanLetters[spellIndex] || 'A'

  const takeSnapshot = () => {
    if (!videoRef.current || !cameraOn) return
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    if (mirrored) {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const link = document.createElement('a')
    link.download = `signbridge-${currentLesson?.signName || 'practice'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    notify('Practice snapshot downloaded!', 'success')
  }

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> HANDS-ON PRACTICE</span>
        <h1>Live Camera Mirror & Fingerspelling Studio</h1>
        <p>Practice your handshape and facial expressions side-by-side with guided sign breakdowns.</p>
      </div>

      <section className="studio-grid">
        <div className="mirror-card">
          <div className="mirror-toolbar">
            <div className="mirror-controls">
              {!cameraOn ? (
                <button type="button" className="button primary sm" onClick={startCamera}>
                  <Camera size={16} /> Start Camera Mirror
                </button>
              ) : (
                <button type="button" className="button secondary sm" onClick={stopCamera}>
                  <CameraOff size={16} /> Stop Camera
                </button>
              )}
              <button
                type="button"
                className="button ghost sm"
                onClick={() => setMirrored(!mirrored)}
                title="Flip horizontal"
              >
                <FlipHorizontal2 size={16} /> {mirrored ? 'Mirrored' : 'Normal'}
              </button>
              {cameraOn && (
                <button
                  type="button"
                  className="button secondary sm"
                  onClick={takeSnapshot}
                >
                  Save Snapshot
                </button>
              )}
            </div>
            <button
              type="button"
              className="button primary sm"
              onClick={startTimedPractice}
              disabled={timerActive || !currentLesson}
            >
              <Timer size={16} /> {timerActive ? `Hold Sign (${countdown}s)` : '5s Practice & Earn XP'}
            </button>
          </div>

          <div className="mirror-viewport">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`mirror-video ${mirrored ? 'is-mirrored' : ''} ${cameraOn ? 'visible' : 'hidden'}`}
            />
            {!cameraOn && (
              <div className="mirror-placeholder">
                <Camera size={46} />
                <h3>Webcam Mirror Ready</h3>
                <p>{cameraError || 'Click "Start Camera Mirror" to check your handshape, palm orientation, and facial expressions.'}</p>
              </div>
            )}
            {timerActive && (
              <div className="mirror-countdown">
                <span>{countdown}</span>
                <small>Hold “{currentLesson?.signName || currentLesson?.title}”</small>
              </div>
            )}
          </div>
        </div>

        <aside className="guide-card">
          <label className="guide-select-label">
            <span>Choose Sign to Practice</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.emoji || '🤟'} {l.title} ({l.signLanguage})
                </option>
              ))}
            </select>
          </label>

          {currentLesson && (
            <div className="guide-details">
              <div className="guide-emoji">{currentLesson.emoji || '🤟'}</div>
              <h2>{currentLesson.signName || currentLesson.title}</h2>
              <p>{currentLesson.explanation}</p>
              <div className="guide-specs">
                <div><strong>Handshape:</strong> {currentLesson.handshape || 'Open hand'}</div>
                <div><strong>Movement:</strong> {currentLesson.movement || 'Natural arc'}</div>
                <div><strong>Location:</strong> {currentLesson.location || 'Neutral space'}</div>
              </div>
              {currentLesson.tips && (
                <div className="guide-tip">
                  <CheckCircle2 size={16} /> <span>{currentLesson.tips}</span>
                </div>
              )}
            </div>
          )}
        </aside>
      </section>

      {/* Fingerspelling Word Builder */}
      <section className="speller-card">
        <div className="speller-head">
          <div>
            <span className="eyebrow">FINGERSPELLING TRAINER</span>
            <h2>Spell Any Name or Word</h2>
          </div>
          <div className="speller-controls">
            <input
              type="text"
              maxLength={16}
              value={word}
              onChange={(e) => {
                setWord(e.target.value)
                setSpellIndex(0)
              }}
              placeholder="Type a word..."
              aria-label="Word to fingerspell"
            />
            <button
              type="button"
              className="button primary sm"
              onClick={() => setPlayingSpell(!playingSpell)}
            >
              {playingSpell ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Animate</>}
            </button>
            <button
              type="button"
              className="button secondary sm"
              onClick={() => {
                setPlayingSpell(false)
                setSpellIndex(0)
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>

        <div className="speller-stage">
          <div className="speller-letters">
            {cleanLetters.map((ch, idx) => (
              <button
                type="button"
                key={`${ch}-${idx}`}
                className={`letter-chip ${idx === spellIndex ? 'active' : ''}`}
                onClick={() => {
                  setPlayingSpell(false)
                  setSpellIndex(idx)
                }}
              >
                {ch}
              </button>
            ))}
          </div>

          <div className="speller-display">
            <div className="big-letter">{activeLetter}</div>
            <div className="letter-cue">
              <strong>Letter {activeLetter}</strong>
              <p>{FINGER_HINTS[activeLetter] || 'Form the clear manual letter shape at shoulder height.'}</p>
              <label className="speed-slider">
                <span>Speed: {(speedMs / 1000).toFixed(1)}s / letter</span>
                <input
                  type="range"
                  min={400}
                  max={1600}
                  step={100}
                  value={speedMs}
                  onChange={(e) => setSpeedMs(Number(e.target.value))}
                />
              </label>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
