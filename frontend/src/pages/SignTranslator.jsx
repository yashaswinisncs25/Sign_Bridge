import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Languages, Pause, Play, RotateCcw, Sparkles } from 'lucide-react'
import { getLessons } from '../services/api'

const PRESET_PHRASES = [
  'Hello Friend Thank You',
  'Please Water Help',
  'Happy Family Love',
  'Hello Alex'
]

export default function SignTranslator() {
  const [lessons, setLessons] = useState([])
  const [phrase, setPhrase] = useState('Hello Friend Thank You')
  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    getLessons().then(setLessons)
  }, [])

  const tokens = phrase
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '')
      const match = lessons.find(
        (l) =>
          l.signName?.toLowerCase().includes(clean) ||
          l.title?.toLowerCase().includes(clean)
      )
      return match
        ? { type: 'sign', word, lesson: match }
        : { type: 'fingerspell', word, letters: clean.toUpperCase().split('') }
    })

  useEffect(() => {
    if (!playing || tokens.length === 0) return
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % tokens.length)
    }, 1500)
    return () => clearInterval(id)
  }, [playing, tokens.length])

  const activeToken = tokens[activeIndex] || tokens[0]

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> PHRASE TO SIGN</span>
        <h1>Sign Sequence Translator</h1>
        <p>Type any English phrase to see its visual sign sequence—known words show full sign cards, and names fingerspell automatically.</p>
      </div>

      <section className="translator-box">
        <div className="translator-input-row">
          <div className="translator-input-wrap">
            <Languages size={18} />
            <input
              type="text"
              value={phrase}
              onChange={(e) => {
                setPhrase(e.target.value)
                setActiveIndex(0)
                setPlaying(false)
              }}
              placeholder="Type a sentence (e.g. Hello Friend Thank You)..."
              aria-label="English phrase to translate"
            />
          </div>
          <div className="translator-controls">
            <button type="button" className="button primary sm" onClick={() => setPlaying(!playing)}>
              {playing ? <><Pause size={15} /> Pause</> : <><Play size={15} /> Play Sequence</>}
            </button>
            <button
              type="button"
              className="button secondary sm"
              onClick={() => {
                setPlaying(false)
                setActiveIndex(0)
              }}
            >
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>

        <div className="preset-chips">
          <span>Try:</span>
          {PRESET_PHRASES.map((p) => (
            <button
              key={p}
              type="button"
              className="preset-chip"
              onClick={() => {
                setPhrase(p)
                setActiveIndex(0)
                setPlaying(false)
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {tokens.length === 0 ? (
          <div className="empty">Type a word above to generate a sign sequence.</div>
        ) : (
          <>
            <div className="sequence-strip">
              {tokens.map((tok, idx) => (
                <button
                  key={`${tok.word}-${idx}`}
                  type="button"
                  className={`seq-card ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => {
                    setPlaying(false)
                    setActiveIndex(idx)
                  }}
                >
                  <span className="seq-emoji">
                    {tok.type === 'sign' ? tok.lesson.emoji || '🤟' : '🔤'}
                  </span>
                  <strong>{tok.word}</strong>
                  <small>{tok.type === 'sign' ? `${tok.lesson.signLanguage} Sign` : 'Fingerspell'}</small>
                </button>
              ))}
            </div>

            {activeToken && (
              <div className="translator-spotlight">
                <div className="translator-stage">
                  <span>{activeToken.type === 'sign' ? activeToken.lesson.emoji || '🤟' : '🔤'}</span>
                </div>
                <div className="translator-info">
                  <span className="eyebrow">
                    {activeToken.type === 'sign'
                      ? `${activeToken.lesson.signLanguage} · ${activeToken.lesson.signName || activeToken.lesson.title}`
                      : 'FINGERSPELL WORD'}
                  </span>
                  <h2>{activeToken.word}</h2>
                  {activeToken.type === 'sign' ? (
                    <>
                      <p>{activeToken.lesson.explanation}</p>
                      <div className="sign-specs">
                        {activeToken.lesson.handshape && <span><b>Handshape:</b> {activeToken.lesson.handshape}</span>}
                        {activeToken.lesson.movement && <span><b>Movement:</b> {activeToken.lesson.movement}</span>}
                      </div>
                      <Link className="button primary sm" to={`/lessons/${activeToken.lesson.id}`}>
                        Open Full Lesson <ArrowRight size={14} />
                      </Link>
                    </>
                  ) : (
                    <>
                      <p>No single-sign lesson matched “{activeToken.word}”. Fingerspell it letter by letter:</p>
                      <div className="speller-letters">
                        {activeToken.letters.map((ch, i) => (
                          <span key={`${ch}-${i}`} className="letter-chip active">{ch}</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
