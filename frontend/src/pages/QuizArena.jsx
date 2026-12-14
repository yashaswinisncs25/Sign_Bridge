import { useEffect, useState } from 'react'
import { ArrowRight, Award, CheckCircle2, Flame, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { getCategories, getQuiz, submitQuiz } from '../services/api'
import ConfettiBurst from '../components/ConfettiBurst'

export default function QuizArena({ onRefresh, notify }) {
  const [categories, setCategories] = useState([])
  const [selectedCat, setSelectedCat] = useState('')
  const [questions, setQuestions] = useState([])
  const [index, setIndex] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState(null)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [finished, setFinished] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadQuiz = async (catId = '') => {
    setLoading(true)
    setFinished(false)
    setResult(null)
    setIndex(0)
    setSelectedOpt(null)
    setScore(0)
    setCombo(0)
    const data = await getQuiz(catId ? { categoryId: catId } : {})
    setQuestions(data)
    setLoading(false)
  }

  useEffect(() => {
    getCategories().then(setCategories)
    loadQuiz()
  }, [])

  const current = questions[index]

  const chooseOption = (optKey) => {
    if (selectedOpt || !current) return
    setSelectedOpt(optKey)
    if (optKey === current.correctOption) {
      setScore((s) => s + 1)
      setCombo((c) => c + 1)
    } else {
      setCombo(0)
    }
  }

  const nextQuestion = async () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1)
      setSelectedOpt(null)
      return
    }
    setFinished(true)
    const catName = categories.find((c) => String(c.id) === String(selectedCat))?.name || 'Mixed Challenge'
    try {
      const res = await submitQuiz({
        score,
        totalQuestions: questions.length,
        categoryName: catName
      })
      setResult(res)
      notify(`Quiz complete! +${res.xpEarned} XP earned`, 'success')
      onRefresh()
    } catch {
      const accuracy = questions.length ? Math.round((score * 100) / questions.length) : 0
      setResult({ score, totalQuestions: questions.length, xpEarned: score * 20, accuracy })
    }
  }

  const options = current
    ? [
        { key: 'A', label: current.optionA },
        { key: 'B', label: current.optionB },
        { key: 'C', label: current.optionC },
        { key: 'D', label: current.optionD }
      ]
    : []

  return (
    <main className="page">
      <div className="quiz-header-row">
        <div className="page-heading">
          <span className="eyebrow"><Sparkles size={14} /> TEST YOUR KNOWLEDGE</span>
          <h1>Interactive Quiz Arena</h1>
          <p>Sharpen your sign recognition, handshapes, and cultural knowledge to earn bonus XP.</p>
        </div>

        <div className="quiz-cat-select">
          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value)
              loadQuiz(e.target.value)
            }}
            aria-label="Quiz category"
          >
            <option value="">All Categories (Mixed)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p>Loading quiz questions…</p>}

      {!loading && questions.length === 0 && (
        <div className="empty">No quiz questions found for this category yet. Try "All Categories (Mixed)".</div>
      )}

      {!loading && !finished && current && (
        <section className="quiz-card">
          <div className="quiz-progress-top">
            <span>Question {index + 1} of {questions.length}</span>
            <div className="quiz-badges">
              {combo >= 2 && <span className="combo-pill"><Flame size={14} /> {combo}x Streak!</span>}
              <span className="lang-badge">{current.signLanguage || 'ASL'}</span>
            </div>
          </div>

          <div className="quiz-track">
            <div className="quiz-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
          </div>

          <div className="quiz-prompt">
            <span className="quiz-emoji" aria-hidden="true">{current.emojiHint || '🤟'}</span>
            <div>
              {current.signPrompt && <small className="prompt-hint">{current.signPrompt}</small>}
              <h2>{current.question}</h2>
            </div>
          </div>

          <div className="quiz-options">
            {options.map((opt) => {
              const isSelected = selectedOpt === opt.key
              const isCorrect = current.correctOption === opt.key
              let cls = 'quiz-opt'
              if (selectedOpt) {
                if (isCorrect) cls += ' correct'
                else if (isSelected) cls += ' wrong'
              }
              return (
                <button
                  type="button"
                  key={opt.key}
                  className={cls}
                  onClick={() => chooseOption(opt.key)}
                  disabled={Boolean(selectedOpt)}
                >
                  <span className="opt-key">{opt.key}</span>
                  <span className="opt-text">{opt.label}</span>
                  {selectedOpt && isCorrect && <CheckCircle2 size={18} className="opt-icon" />}
                  {selectedOpt && isSelected && !isCorrect && <XCircle size={18} className="opt-icon" />}
                </button>
              )
            })}
          </div>

          {selectedOpt && (
            <div className="quiz-feedback">
              <p><strong>Explanation:</strong> {current.explanation}</p>
              <button type="button" className="button primary" onClick={nextQuestion}>
                {index + 1 < questions.length ? 'Next Question' : 'See Results'} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
      )}

      {finished && result && (
        <section className="quiz-result-card">
          <ConfettiBurst active={result.accuracy >= 60} />
          <div className="result-trophy"><Award size={44} /></div>
          <h2>Quiz Complete!</h2>
          <p>You scored <strong>{result.score}</strong> out of <strong>{result.totalQuestions}</strong> ({result.accuracy}% accuracy)</p>
          <div className="result-xp">+{result.xpEarned} XP Earned</div>
          <button type="button" className="button primary" onClick={() => loadQuiz(selectedCat)}>
            <RotateCcw size={16} /> Play Again
          </button>
        </section>
      )}
    </main>
  )
}
