import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Camera,
  CameraOff,
  CheckCircle2,
  FlipHorizontal2,
  Gamepad2,
  Hand,
  Pause,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
  Timer,
  Volume2,
  VolumeX
} from 'lucide-react'
import { getLessons, logPractice } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { getFingerHint, localizeLesson } from '../i18n/contentTranslations'
import ConfettiBurst from '../components/ConfettiBurst'
import SignVideoTutorial from '../components/SignVideoTutorial'
import {
  classifyExpression,
  classifyHandSign,
  drawLandmarksOverlay,
  getVisionModels,
  lessonExpectedSignKey
} from '../vision/signDetector'
import { playComboTone, playSuccessChime } from '../utils/soundEffects'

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

const RUSH_POOL = [
  'HELLO_OPEN_PALM',
  'THUMBS_UP',
  'PEACE_V',
  'I_LOVE_YOU',
  'OK_F',
  'THREE_W',
  'CALL_ME_Y',
  'FIST_STOP'
]

export default function PracticeStudio({ onRefresh, notify }) {
  const { t, lang } = useLanguage()
  const [searchParams] = useSearchParams()
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const lastVideoTimeRef = useRef(-1)
  const signHistoryRef = useRef([])
  const modelsRef = useRef(null)

  const [lessons, setLessons] = useState([])
  const [selectedId, setSelectedId] = useState(searchParams.get('lessonId') || '')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [visionStatus, setVisionStatus] = useState('idle') // idle | loading | ready | error
  const [mirrored, setMirrored] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showDemoVideo, setShowDemoVideo] = useState(true)
  const [celebrate, setCelebrate] = useState(false)

  // Live AI detection state
  const [detectedSign, setDetectedSign] = useState(null)
  const [detectedExpr, setDetectedExpr] = useState(null)

  // 5s Timed practice
  const [timerActive, setTimerActive] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // Fun 30s Sign Rush mini-game
  const [rushActive, setRushActive] = useState(false)
  const [rushTarget, setRushTarget] = useState('HELLO_OPEN_PALM')
  const [rushScore, setRushScore] = useState(0)
  const [rushTime, setRushTime] = useState(30)
  const rushLockRef = useRef(false)

  // Fingerspelling Word Builder
  const [word, setWord] = useState('HELLO')
  const [spellIndex, setSpellIndex] = useState(0)
  const [playingSpell, setPlayingSpell] = useState(false)
  const [speedMs, setSpeedMs] = useState(900)

  // Pre-warm AI vision models immediately so camera detection starts fast!
  useEffect(() => {
    let mounted = true
    setVisionStatus('loading')
    getVisionModels()
      .then((models) => {
        if (!mounted) return
        modelsRef.current = models
        setVisionStatus('ready')
      })
      .catch(() => {
        if (mounted) setVisionStatus('error')
      })

    getLessons().then((data) => {
      if (!mounted) return
      setLessons(data)
      if (!selectedId && data.length > 0) {
        setSelectedId(String(data[0].id))
      }
    })

    return () => {
      mounted = false
      stopCamera()
    }
  }, [])

  const localizedLessons = useMemo(
    () => lessons.map((l) => localizeLesson(l, lang)),
    [lessons, lang]
  )

  const currentLesson =
    localizedLessons.find((l) => String(l.id) === String(selectedId)) || localizedLessons[0]

  const expectedSignKey = useMemo(() => lessonExpectedSignKey(currentLesson), [currentLesson])
  const targetMatched = Boolean(expectedSignKey && detectedSign?.key === expectedSignKey)

  const runDetectionLoop = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const models = modelsRef.current

    if (!video || !streamRef.current) return

    if (models && video.readyState >= 2 && video.videoWidth > 0) {
      if (canvas && (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight)) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }

      const now = performance.now()
      if (video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime
        try {
          const handRes = models.handLandmarker.detectForVideo(video, now)
          const faceRes = models.faceLandmarker.detectForVideo(video, now + 1)

          const hands = handRes?.landmarks || []
          const faces = faceRes?.faceLandmarks || []

          if (canvas) {
            const ctx = canvas.getContext('2d')
            drawLandmarksOverlay(ctx, canvas.width, canvas.height, hands, faces, mirrored)
          }

          if (hands.length > 0) {
            const rawSign = classifyHandSign(hands[0])
            if (rawSign) {
              const hist = [...signHistoryRef.current, rawSign.key].slice(-4)
              signHistoryRef.current = hist
              const matches = hist.filter((k) => k === rawSign.key).length
              if (matches >= 2) {
                setDetectedSign(rawSign)
              }
            }
          } else {
            signHistoryRef.current = []
            setDetectedSign(null)
          }

          if (faceRes?.faceBlendshapes?.length > 0) {
            const expr = classifyExpression(faceRes.faceBlendshapes)
            if (expr) setDetectedExpr(expr)
          } else {
            setDetectedExpr(null)
          }
        } catch {
          // keep loop resilient across frame transitions
        }
      }
    }

    rafRef.current = requestAnimationFrame(runDetectionLoop)
  }

  useEffect(() => {
    if (cameraOn) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(runDetectionLoop)
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [cameraOn, mirrored, visionStatus])

  const startCamera = async () => {
    setCameraError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setCameraOn(true)

      if (!modelsRef.current) {
        setVisionStatus('loading')
        getVisionModels()
          .then((models) => {
            modelsRef.current = models
            setVisionStatus('ready')
          })
          .catch(() => setVisionStatus('error'))
      }
    } catch {
      setCameraError(t('practice.camError'))
      setCameraOn(false)
    }
  }

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
    setCameraOn(false)
    setRushActive(false)
    setDetectedSign(null)
    setDetectedExpr(null)
  }

  // Play subtle chime on target match
  const prevMatchRef = useRef(false)
  useEffect(() => {
    if (targetMatched && !prevMatchRef.current) {
      playSuccessChime(soundEnabled)
      setCelebrate(true)
      setTimeout(() => setCelebrate(false), 1800)
    }
    prevMatchRef.current = targetMatched
  }, [targetMatched, soundEnabled])

  // 5s Guided Practice
  const startTimedPractice = () => {
    if (!currentLesson) return
    setTimerActive(true)
    setCountdown(5)
  }

  useEffect(() => {
    if (!timerActive) return
    if (countdown <= 0) {
      setTimerActive(false)
      playSuccessChime(soundEnabled)
      setCelebrate(true)
      setTimeout(() => setCelebrate(false), 2600)
      logPractice(currentLesson.id, 2, 15)
        .then((res) => {
          notify(t('toasts.greatPractice', { xp: res.totalXp }), 'success')
          onRefresh()
        })
        .catch(() => notify(t('toasts.practiceDone'), 'info'))
      return
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [timerActive, countdown])

  // Fun 30s Rapid Sign Rush mini-game
  const startSignRush = async () => {
    if (!cameraOn) {
      await startCamera()
    }
    setRushScore(0)
    setRushTime(30)
    setRushTarget(RUSH_POOL[Math.floor(Math.random() * RUSH_POOL.length)])
    rushLockRef.current = false
    setRushActive(true)
  }

  useEffect(() => {
    if (!rushActive) return
    if (rushTime <= 0) {
      setRushActive(false)
      playSuccessChime(soundEnabled)
      const bonusXp = Math.max(10, rushScore * 8 + 10)
      if (currentLesson) {
        logPractice(currentLesson.id, 2, bonusXp).then(() => onRefresh()).catch(() => {})
      }
      setCelebrate(true)
      setTimeout(() => setCelebrate(false), 2800)
      notify(t('toasts.rushFinished', { score: rushScore, xp: bonusXp }), 'success')
      return
    }
    const timer = setTimeout(() => setRushTime((sec) => sec - 1), 1000)
    return () => clearTimeout(timer)
  }, [rushActive, rushTime])

  useEffect(() => {
    if (!rushActive || !detectedSign || rushLockRef.current) return
    if (detectedSign.key === rushTarget) {
      rushLockRef.current = true
      const nextScore = rushScore + 1
      setRushScore(nextScore)
      playComboTone(soundEnabled, nextScore)
      setTimeout(() => {
        const alternatives = RUSH_POOL.filter((k) => k !== rushTarget)
        setRushTarget(alternatives[Math.floor(Math.random() * alternatives.length)])
        rushLockRef.current = false
      }, 450)
    }
  }, [rushActive, detectedSign, rushTarget, rushScore, soundEnabled])

  // Fingerspelling Word Builder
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
    notify(t('toasts.snapshotSaved'), 'success')
  }

  return (
    <main className="page">
      <ConfettiBurst active={celebrate} />

      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> {t('practice.eyebrow')}</span>
        <h1>{t('practice.title')}</h1>
        <p>{t('practice.sub')}</p>
      </div>

      <section className="studio-grid">
        <div className="mirror-card">
          <div className="mirror-toolbar">
            <div className="mirror-controls">
              {!cameraOn ? (
                <button type="button" className="button primary sm" onClick={startCamera}>
                  <Camera size={16} /> {t('practice.startCam')}
                </button>
              ) : (
                <button type="button" className="button secondary sm" onClick={stopCamera}>
                  <CameraOff size={16} /> {t('practice.stopCam')}
                </button>
              )}
              <button
                type="button"
                className="button ghost sm"
                onClick={() => setMirrored(!mirrored)}
              >
                <FlipHorizontal2 size={16} /> {mirrored ? t('practice.mirrored') : t('practice.normal')}
              </button>
              <button
                type="button"
                className="button ghost sm"
                onClick={() => setSoundEnabled(!soundEnabled)}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                {soundEnabled ? t('practice.soundOn') : t('practice.soundOff')}
              </button>
              {cameraOn && (
                <button type="button" className="button secondary sm" onClick={takeSnapshot}>
                  {t('practice.snapshot')}
                </button>
              )}
            </div>
            <button
              type="button"
              className="button primary sm"
              onClick={startTimedPractice}
              disabled={timerActive || !currentLesson}
            >
              <Timer size={16} />
              {timerActive
                ? t('practice.holdSign', { s: countdown })
                : t('practice.practiceBtn')}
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
            <canvas
              ref={canvasRef}
              className={`vision-canvas ${cameraOn ? 'visible' : 'hidden'}`}
            />

            {cameraOn && (
              <div className="vision-hud">
                <span className={`vision-pill ${visionStatus === 'ready' ? 'ready' : ''}`}>
                  <span className="status-dot" />
                  {visionStatus === 'ready' ? t('practice.visionReady') : t('practice.loadingVision')}
                </span>
                {targetMatched && (
                  <span className="vision-match-pill">
                    <CheckCircle2 size={14} /> {t('practice.targetMatch')}
                  </span>
                )}
              </div>
            )}

            {!cameraOn && (
              <div className="mirror-placeholder">
                <Camera size={46} />
                <h3>{t('practice.camReady')}</h3>
                <p>{cameraError || t('practice.camHint')}</p>
              </div>
            )}

            {timerActive && (
              <div className="mirror-countdown">
                <span>{countdown}</span>
                <small>{currentLesson?.signName || currentLesson?.title}</small>
              </div>
            )}
          </div>

          {/* Live Detection Readout Cards */}
          <div className="detection-readout">
            <div className={`detect-box ${detectedSign ? 'active' : ''}`}>
              <div className="detect-icon"><Hand size={20} /></div>
              <div>
                <small>{t('practice.detectedSignLabel')}</small>
                <strong>
                  {detectedSign
                    ? t(`detectedSigns.${detectedSign.key}`)
                    : t('practice.noHandYet')}
                </strong>
                {detectedSign && (
                  <span className="conf-tag">
                    {t('practice.confidence')}: {Math.round(detectedSign.confidence * 100)}%
                  </span>
                )}
              </div>
            </div>

            <div className={`detect-box expr ${detectedExpr ? 'active' : ''}`}>
              <div className="detect-icon"><Smile size={20} /></div>
              <div>
                <small>{t('practice.detectedExprLabel')}</small>
                <strong>
                  {detectedExpr
                    ? t(`detectedExpressions.${detectedExpr.key}`)
                    : t('practice.noFaceYet')}
                </strong>
                {detectedExpr && (
                  <span className="conf-tag">
                    {t('practice.confidence')}: {Math.round(detectedExpr.confidence * 100)}%
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Fun 30s Rapid Sign Rush Mini-Game */}
          <div className="rush-game-card">
            <div className="rush-left">
              <div className="rush-title-row">
                <Gamepad2 size={18} />
                <strong>{t('practice.speedGameTitle')}</strong>
              </div>
              <p>{t('practice.speedGameSub')}</p>
            </div>
            {!rushActive ? (
              <button type="button" className="button primary sm" onClick={startSignRush}>
                <Play size={15} /> {t('practice.startSpeedGame')}
              </button>
            ) : (
              <div className="rush-active-bar">
                <div className="rush-target">
                  <small>{t('practice.rushTarget')}</small>
                  <strong>{t(`detectedSigns.${rushTarget}`)}</strong>
                </div>
                <span className="rush-stat">{t('practice.rushScore')}: <b>{rushScore}</b></span>
                <span className="rush-stat timer">{t('practice.rushTime')}: <b>{rushTime}s</b></span>
                <button type="button" className="button secondary sm" onClick={() => setRushActive(false)}>
                  {t('practice.stopSpeedGame')}
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className="guide-card">
          <label className="guide-select-label">
            <span>{t('practice.chooseSign')}</span>
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
              {localizedLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.emoji || '🤟'} {l.title} ({l.signLanguage})
                </option>
              ))}
            </select>
          </label>

          {currentLesson && (
            <div className="guide-details">
              <div className="guide-head-row">
                <div className="guide-emoji">{currentLesson.emoji || '🤟'}</div>
                <button
                  type="button"
                  className="button secondary sm"
                  onClick={() => setShowDemoVideo(!showDemoVideo)}
                >
                  {showDemoVideo ? t('tutorial.hideDemo') : t('tutorial.watchDemo')}
                </button>
              </div>
              {showDemoVideo && <SignVideoTutorial lesson={currentLesson} compact />}
              <h2>{currentLesson.signName || currentLesson.title}</h2>
              <p>{currentLesson.explanation}</p>
              <div className="guide-specs">
                <div><strong>{t('detail.handshape')}:</strong> {currentLesson.handshape}</div>
                <div><strong>{t('detail.movement')}:</strong> {currentLesson.movement}</div>
                <div><strong>{t('detail.location')}:</strong> {currentLesson.location}</div>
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
            <span className="eyebrow">{t('practice.spellerEyebrow')}</span>
            <h2>{t('practice.spellerTitle')}</h2>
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
              placeholder={t('practice.spellerPlaceholder')}
              aria-label={t('practice.spellerTitle')}
            />
            <button
              type="button"
              className="button primary sm"
              onClick={() => setPlayingSpell(!playingSpell)}
            >
              {playingSpell ? <><Pause size={15} /> {t('practice.pause')}</> : <><Play size={15} /> {t('practice.animate')}</>}
            </button>
            <button
              type="button"
              className="button secondary sm"
              onClick={() => {
                setPlayingSpell(false)
                setSpellIndex(0)
              }}
            >
              <RotateCcw size={15} /> {t('practice.reset')}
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
              <strong>{t('practice.letterLabel', { ch: activeLetter })}</strong>
              <p>{getFingerHint(activeLetter, lang, t('practice.defaultLetterHint'))}</p>
              <label className="speed-slider">
                <span>{t('practice.speedLabel', { s: (speedMs / 1000).toFixed(1) })}</span>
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
