import { useEffect, useMemo, useRef, useState } from 'react'
import { Gauge, Pause, Play, RotateCcw, Video, Volume2 } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

function detectTutorialMode(lesson) {
  const key = `${lesson?.originalTitle || ''} ${lesson?.title || ''} ${lesson?.signName || ''}`.toLowerCase()
  if (key.includes('hello') || key.includes('welcome') || key.includes('namaste')) return 'hello'
  if (key.includes('thank')) return 'thank'
  if (key.includes('please')) return 'please'
  if (key.includes('love') || key.includes('ily')) return 'ily'
  if (key.includes('vowel')) return 'vowels'
  if (key.includes('fingerspelling') || key.includes('a–e') || key.includes('a-e')) return 'abcde'
  if (key.includes('name')) return 'name'
  if (key.includes('mother') || key.includes('father')) return 'family_parents'
  if (key.includes('friend')) return 'friend'
  if (key.includes('family') || key.includes('community')) return 'family_circle'
  if (key.includes('number')) return 'numbers'
  if (key.includes('morning') || key.includes('night') || key.includes('time of day')) return 'horizon'
  if (key.includes('time')) return 'time'
  if (key.includes('happy') || key.includes('excited')) return 'happy'
  if (key.includes('sorry') || key.includes('empathy')) return 'sorry'
  if (key.includes('proud') || key.includes('confident') || key.includes('calm')) return 'proud'
  if (key.includes('help')) return 'help'
  if (key.includes('water') || key.includes('drink')) return 'water'
  return 'generic'
}

function drawHand(ctx, x, y, scale, pose = 'open', angle = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(scale, scale)

  // Wrist & Palm
  ctx.fillStyle = '#fbbf77'
  ctx.strokeStyle = '#92400e'
  ctx.lineWidth = 2

  ctx.beginPath()
  ctx.roundRect(-18, -16, 36, 38, 12)
  ctx.fill()
  ctx.stroke()

  const fingers = {
    open: [true, true, true, true, true],
    flat: [false, true, true, true, true],
    fist: [false, false, false, false, false],
    ily: [true, true, false, false, true],
    point: [false, true, false, false, false],
    peace: [false, true, true, false, false],
    w: [false, true, true, true, false],
    thumbsUp: [true, false, false, false, false],
    h: [false, true, true, false, false],
    c: [true, true, true, true, true]
  }[pose] || [true, true, true, true, true]

  // Thumb
  ctx.save()
  ctx.translate(-18, 2)
  ctx.rotate(fingers[0] ? -0.65 : 0.45)
  ctx.beginPath()
  ctx.roundRect(-6, -24, 10, fingers[0] ? 26 : 14, 5)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // 4 fingers
  const offsets = [-13, -4, 5, 14]
  const lengths = [28, 32, 29, 23]
  offsets.forEach((ox, idx) => {
    const extended = fingers[idx + 1]
    const len = extended ? lengths[idx] : 11
    ctx.beginPath()
    ctx.roundRect(ox - 4, -14 - len, 8, len + 4, 4)
    ctx.fill()
    ctx.stroke()
  })

  ctx.restore()
}

function drawMotionArrow(ctx, x1, y1, x2, y2, color = '#10b981') {
  ctx.save()
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 3
  ctx.setLineDash([6, 5])
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.setLineDash([])

  const ang = Math.atan2(y2 - y1, x2 - x1)
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - 10 * Math.cos(ang - 0.45), y2 - 10 * Math.sin(ang - 0.45))
  ctx.lineTo(x2 - 10 * Math.cos(ang + 0.45), y2 - 10 * Math.sin(ang + 0.45))
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export default function SignVideoTutorial({ lesson, compact = false }) {
  const { t } = useLanguage()
  const canvasRef = useRef(null)
  const [playing, setPlaying] = useState(true)
  const [slowMo, setSlowMo] = useState(false)
  const [progress, setProgress] = useState(0) // 0..1

  const mode = useMemo(() => detectTutorialMode(lesson), [lesson])

  useEffect(() => {
    setProgress(0)
    setPlaying(true)
  }, [lesson?.id, mode])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let rafId
    let last = performance.now()
    let localProg = progress

    const renderFrame = (p) => {
      const w = canvas.width
      const h = canvas.height
      const cx = w / 2
      const cy = h / 2

      // Backdrop gradient
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#0f2920')
      bg.addColorStop(1, '#123d34')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // Subtle grid halo
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.12)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, cy + 10, 118, 0, Math.PI * 2)
      ctx.stroke()

      // Shoulders / Torso
      ctx.fillStyle = '#1d6f54'
      ctx.beginPath()
      ctx.ellipse(cx, h - 10, 110, 74, 0, Math.PI, 0)
      ctx.fill()

      // Neck & Head
      ctx.fillStyle = '#f8c38d'
      ctx.fillRect(cx - 14, cy - 28, 28, 30)
      ctx.beginPath()
      ctx.arc(cx, cy - 62, 42, 0, Math.PI * 2)
      ctx.fill()

      // Hair cap
      ctx.fillStyle = '#1f2937'
      ctx.beginPath()
      ctx.arc(cx, cy - 72, 42, Math.PI, 0)
      ctx.fill()

      // Eyes & Eyebrows
      const eyebrowLift = mode === 'time' || mode === 'happy' ? -4 * Math.sin(p * Math.PI * 2) : 0
      ctx.strokeStyle = '#1f2937'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx - 21, cy - 73 + eyebrowLift)
      ctx.lineTo(cx - 8, cy - 75 + eyebrowLift)
      ctx.moveTo(cx + 8, cy - 75 + eyebrowLift)
      ctx.lineTo(cx + 21, cy - 73 + eyebrowLift)
      ctx.stroke()

      ctx.fillStyle = '#1f2937'
      ctx.beginPath()
      ctx.arc(cx - 14, cy - 62, 3.2, 0, Math.PI * 2)
      ctx.arc(cx + 14, cy - 62, 3.2, 0, Math.PI * 2)
      ctx.fill()

      // Mouth expression
      ctx.strokeStyle = '#991b1b'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      if (mode === 'sorry') {
        ctx.arc(cx, cy - 42, 8, 0.15 * Math.PI, 0.85 * Math.PI)
      } else {
        ctx.arc(cx, cy - 49, 12, 0.1 * Math.PI, 0.9 * Math.PI)
      }
      ctx.stroke()

      // Phase wave helper
      const ease = 0.5 - 0.5 * Math.cos(p * Math.PI * 2)
      const pulse = Math.sin(p * Math.PI * 2)

      // Sign-specific choreography
      let labelBadge = lesson?.signName || lesson?.title || ''

      if (mode === 'hello') {
        const hx = cx + 36 + ease * 42
        const hy = cy - 78 - ease * 8
        drawMotionArrow(ctx, cx + 32, cy - 82, cx + 82, cy - 92)
        drawHand(ctx, hx, hy, 1, 'open', 0.25 + ease * 0.2)
      } else if (mode === 'thank') {
        const hx = cx + ease * 36
        const hy = cy - 34 + ease * 36
        drawMotionArrow(ctx, cx + 6, cy - 34, cx + 44, cy + 8)
        drawHand(ctx, hx, hy, 1, 'flat', -0.2 + ease * 0.4)
      } else if (mode === 'please') {
        const ang = p * Math.PI * 2
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)'
        ctx.setLineDash([5, 4])
        ctx.beginPath()
        ctx.arc(cx, cy + 36, 22, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
        drawHand(ctx, cx + Math.cos(ang) * 18, cy + 36 + Math.sin(ang) * 18, 0.95, 'flat', 0.15)
      } else if (mode === 'ily') {
        drawHand(ctx, cx + 52, cy + 16, 1.1, 'ily', pulse * 0.22)
        ctx.font = 'bold 20px sans-serif'
        ctx.fillStyle = '#fbbf24'
        ctx.fillText('I + L + Y', cx - 32, cy + 92)
      } else if (mode === 'vowels') {
        const vowels = ['A', 'E', 'I', 'O', 'U']
        const idx = Math.min(4, Math.floor(p * 5))
        const targetOffsets = [[-22, -6], [-12, -40], [-2, -44], [8, -40], [18, -32]]
        const [tx, ty] = targetOffsets[idx]
        drawHand(ctx, cx - 34, cy + 28, 1.05, 'open', -0.15)
        drawHand(ctx, cx - 34 + tx + 24, cy + 28 + ty + 20, 0.9, 'point', -0.5)
        labelBadge = `${vowels[idx]}`
      } else if (mode === 'abcde') {
        const letters = ['A', 'B', 'C', 'D', 'E']
        const poses = ['fist', 'flat', 'c', 'point', 'fist']
        const idx = Math.min(4, Math.floor(p * 5))
        drawHand(ctx, cx + 54, cy + 10, 1.1, poses[idx], 0.05 * pulse)
        labelBadge = letters[idx]
      } else if (mode === 'name') {
        if (p < 0.45) {
          drawHand(ctx, cx, cy + 34, 0.95, 'flat', 0.2)
        } else {
          drawHand(ctx, cx + 28, cy + 18 + pulse * 8, 0.95, 'h', 0.4)
          drawHand(ctx, cx - 26, cy + 24, 0.95, 'h', -0.4)
        }
      } else if (mode === 'family_parents') {
        const upper = p > 0.5
        const targetY = upper ? cy - 84 : cy - 36
        drawHand(ctx, cx + 38, targetY + pulse * 4, 0.95, 'open', -0.2)
        labelBadge = upper ? 'Father' : 'Mother'
      } else if (mode === 'friend') {
        drawHand(ctx, cx - 22, cy + 26 + pulse * 6, 0.95, 'point', 0.7)
        drawHand(ctx, cx + 22, cy + 26 - pulse * 6, 0.95, 'point', -0.7)
      } else if (mode === 'family_circle') {
        const spread = 20 + ease * 26
        drawHand(ctx, cx - spread, cy + 24, 0.9, 'c', 0.35)
        drawHand(ctx, cx + spread, cy + 24, 0.9, 'c', -0.35)
      } else if (mode === 'numbers') {
        const poses = ['point', 'peace', 'w', 'flat', 'open', 'thumbsUp']
        const nums = ['1', '2', '3', '4', '5', '10']
        const idx = Math.min(5, Math.floor(p * 6))
        drawHand(ctx, cx + 52, cy + 12, 1.1, poses[idx], idx === 5 ? pulse * 0.25 : 0)
        labelBadge = nums[idx]
      } else if (mode === 'horizon') {
        ctx.fillStyle = '#fbbf77'
        ctx.strokeStyle = '#92400e'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(cx - 64, cy + 36, 128, 16, 8)
        ctx.fill()
        ctx.stroke()
        const sunY = cy + 24 - Math.sin(p * Math.PI) * 58
        drawHand(ctx, cx + 32, sunY, 0.95, 'open', 0)
      } else if (mode === 'time') {
        ctx.fillStyle = '#fbbf77'
        ctx.strokeStyle = '#92400e'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.roundRect(cx - 56, cy + 32, 86, 18, 8)
        ctx.fill()
        ctx.stroke()
        drawHand(ctx, cx - 8, cy + 12 + Math.abs(pulse) * 14, 0.9, 'point', 2.6)
      } else if (mode === 'happy') {
        const lift = ease * 22
        drawMotionArrow(ctx, cx - 28, cy + 52, cx - 28, cy + 12)
        drawMotionArrow(ctx, cx + 28, cy + 52, cx + 28, cy + 12)
        drawHand(ctx, cx - 28, cy + 44 - lift, 0.9, 'flat', -0.2)
        drawHand(ctx, cx + 28, cy + 44 - lift, 0.9, 'flat', 0.2)
      } else if (mode === 'sorry') {
        const ang = p * Math.PI * 2
        drawHand(ctx, cx + Math.cos(ang) * 14, cy + 34 + Math.sin(ang) * 14, 0.95, 'fist', 0)
      } else if (mode === 'proud') {
        drawMotionArrow(ctx, cx + 10, cy + 62, cx + 10, cy + 8)
        drawHand(ctx, cx + 10, cy + 56 - ease * 46, 0.95, 'thumbsUp', 0)
      } else if (mode === 'help') {
        const lift = ease * 24
        drawMotionArrow(ctx, cx + 48, cy + 42, cx + 48, cy + 2)
        drawHand(ctx, cx, cy + 44 - lift, 0.95, 'flat', 1.4)
        drawHand(ctx, cx + 4, cy + 22 - lift, 0.95, 'thumbsUp', 0)
      } else if (mode === 'water') {
        drawHand(ctx, cx + 22, cy - 28 + Math.abs(pulse) * 8, 1, 'w', -0.2)
      } else {
        drawHand(ctx, cx + 48, cy + 14 - ease * 18, 1.05, 'open', pulse * 0.25)
      }

      // Live sign badge inside video frame
      if (labelBadge) {
        ctx.font = '700 13px sans-serif'
        const tw = ctx.measureText(labelBadge).width
        ctx.fillStyle = 'rgba(7, 25, 19, 0.78)'
        ctx.beginPath()
        ctx.roundRect(14, h - 38, tw + 24, 26, 999)
        ctx.fill()
        ctx.fillStyle = '#a7f3d0'
        ctx.fillText(labelBadge, 26, h - 20)
      }
    }

    const tick = (now) => {
      const dt = (now - last) / 1000
      last = now
      if (playing) {
        const speed = slowMo ? 0.22 : 0.38
        localProg = (localProg + dt * speed) % 1
        setProgress(localProg)
      }
      renderFrame(localProg)
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [playing, slowMo, mode, lesson?.signName, lesson?.title])

  const phaseText =
    progress < 0.33
      ? t('tutorial.step1')
      : progress < 0.7
        ? t('tutorial.step2')
        : t('tutorial.step3')

  const speakTutorial = () => {
    if (!lesson) return
    const text = `${lesson.title}. ${lesson.explanation || ''} ${lesson.handshape || ''}. ${lesson.movement || ''}`
    window.dispatchEvent(new CustomEvent('signbridge:speak', { detail: { text } }))
  }

  return (
    <div className={`tutorial-player ${compact ? 'compact' : ''}`}>
      {lesson?.videoUrl && (
        <video src={lesson.videoUrl} controls className="detail-media custom-video" />
      )}

      <div className="tutorial-screen">
        <span className="tutorial-badge">
          <Video size={12} /> {t('tutorial.badge')}
        </span>
        <span className="tutorial-phase">{phaseText}</span>
        <canvas
          ref={canvasRef}
          width={compact ? 360 : 420}
          height={compact ? 230 : 280}
          className="tutorial-canvas"
        />
      </div>

      <div className="tutorial-controls">
        <button
          type="button"
          className="tut-btn primary"
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <><Pause size={14} /> {t('tutorial.pause')}</> : <><Play size={14} /> {t('tutorial.play')}</>}
        </button>

        <button
          type="button"
          className="tut-btn"
          onClick={() => {
            setProgress(0)
            setPlaying(true)
          }}
          title={t('tutorial.replay')}
        >
          <RotateCcw size={14} />
        </button>

        <input
          type="range"
          min={0}
          max={0.99}
          step={0.01}
          value={progress}
          onChange={(e) => {
            setPlaying(false)
            setProgress(Number(e.target.value))
          }}
          className="tut-scrubber"
          aria-label="Tutorial timeline"
        />

        <button
          type="button"
          className={`tut-btn ${slowMo ? 'active' : ''}`}
          onClick={() => setSlowMo(!slowMo)}
        >
          <Gauge size={14} /> {slowMo ? t('tutorial.slowMo') : t('tutorial.normalSpeed')}
        </button>

        <button
          type="button"
          className="tut-btn"
          onClick={speakTutorial}
          title={t('tutorial.narrate')}
        >
          <Volume2 size={14} /> {compact ? '' : t('tutorial.narrate')}
        </button>
      </div>
    </div>
  )
}
