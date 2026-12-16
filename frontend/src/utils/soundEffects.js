let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(freq, duration = 0.14, delay = 0, type = 'sine', volume = 0.08) {
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function playSuccessChime(enabled = true) {
  if (!enabled) return
  playTone(523.25, 0.14, 0, 'triangle', 0.08)
  playTone(659.25, 0.16, 0.09, 'triangle', 0.08)
  playTone(783.99, 0.22, 0.18, 'triangle', 0.09)
}

export function playComboTone(enabled = true, combo = 1) {
  if (!enabled) return
  const base = 440 + Math.min(combo, 8) * 45
  playTone(base, 0.12, 0, 'sine', 0.07)
  playTone(base * 1.25, 0.16, 0.07, 'sine', 0.08)
}

export function playTapTone(enabled = true) {
  if (!enabled) return
  playTone(587.33, 0.08, 0, 'sine', 0.05)
}
