import { useEffect, useState } from 'react'
import { ArrowRight, Award, CheckCircle2, Flame, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { getCategories, getQuiz, submitQuiz } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { localizeCategory, localizeQuizQuestion } from '../i18n/contentTranslations'
import ConfettiBurst from '../components/ConfettiBurst'
import { playComboTone, playSuccessChime } from '../utils/soundEffects'

export default function QuizArena({ onRefresh, notify }) {
  const { t, lang } = useLanguage()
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

  const localizedCategories = categories.map((c) => localizeCategory(c, lang))
  const rawCurrent = questions[index]
  const current = rawCurrent ? localizeQuizQuestion(rawCurrent, lang) : null

  const chooseOption = (optKey) => {
    if (selectedOpt || !current) return
    setSelectedOpt(optKey)
    if (optKey === current.correctOption) {
      setScore((s) => s + 1)
      const nextCombo = combo + 1
      setCombo(nextCombo)
      playComboTone(true, nextCombo)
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
    playSuccessChime(true)
    const catName = localizedCategories.find((c) => String(c.id) === String(selectedCat))?.name || t('common.mixedChallenge')
    try {
      const res = await submitQuiz({
        score,
        totalQuestions: questions.length,
        categoryName: catName
      })
      setResult(res)
      notify(t('toasts.quizComplete', { xp: res.xpEarned }), 'success')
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
          <span className="eyebrow"><Sparkles size={14} /> {t('quiz.eyebrow')}</span>
          <h1>{t('quiz.title')}</h1>
          <p>{t('quiz.sub')}</p>
        </div>

        <div className="quiz-cat-select">
          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value)
              loadQuiz(e.target.value)
            }}
            aria-label={t('quiz.allCategories')}
          >
            <option value="">{t('quiz.allCategories')}</option>
            {localizedCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p>{t('common.loading')}</p>}

      {!loading && questions.length === 0 && (
        <div className="empty">{t('quiz.empty')}</div>
      )}

      {!loading && !finished && current && (
        <section className="quiz-card">
          <div className="quiz-progress-top">
            <span>{t('quiz.questionOf', { i: index + 1, n: questions.length })}</span>
            <div className="quiz-badges">
              {combo >= 2 && <span className="combo-pill"><Flame size={14} /> {t('quiz.streak', { n: combo })}</span>}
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
              <p><strong>{t('quiz.explanation')}</strong> {current.explanation}</p>
              <button type="button" className="button primary" onClick={nextQuestion}>
                {index + 1 < questions.length ? t('quiz.next') : t('quiz.results')} <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
      )}

      {finished && result && (
        <section className="quiz-result-card">
          <ConfettiBurst active={result.accuracy >= 50} />
          <div className="result-trophy"><Award size={44} /></div>
          <h2>{t('quiz.completeTitle')}</h2>
          <p>{t('quiz.scoredText', { score: result.score, total: result.totalQuestions, acc: result.accuracy })}</p>
          <div className="result-xp">{t('quiz.xpEarned', { xp: result.xpEarned })}</div>
          <button type="button" className="button primary" onClick={() => loadQuiz(selectedCat)}>
            <RotateCcw size={16} /> {t('quiz.playAgain')}
          </button>
        </section>
      )}
    </main>
  )
}
