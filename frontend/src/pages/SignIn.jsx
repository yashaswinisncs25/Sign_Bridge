import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, LogIn, Mail, Sparkles } from 'lucide-react'
import { loginUser } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

export default function SignIn({ onAuthSuccess, notify }) {
  const navigate = useNavigate()
  const { t, lang, setLang, languages } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginUser({ email, password })
      if (res.user?.uiLanguage) {
        setLang(res.user.uiLanguage)
      }
      onAuthSuccess(res.user)
      notify(t('toasts.welcomeBack', { name: res.user.displayName }), 'success')
      navigate('/')
    } catch (err) {
      setError(err.message || t('auth.errSignInFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero-panel">
          <span className="auth-badge"><Sparkles size={14} /> {t('brand')}</span>
          <div className="auth-emoji" aria-hidden="true">🤟</div>
          <h1>{t('auth.signInTitle')}</h1>
          <p>{t('auth.signInSub')}</p>
          <ul className="auth-perks">
            <li><CheckCircle2 size={17} /> {t('auth.perk1')}</li>
            <li><CheckCircle2 size={17} /> {t('auth.perk2')}</li>
            <li><CheckCircle2 size={17} /> {t('auth.perk3')}</li>
          </ul>
        </section>

        <section className="auth-form-panel">
          <div className="auth-lang-row">
            <span>{t('nav.uiLanguage')}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t('nav.uiLanguage')}>
              {languages.map((l) => (
                <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>
              ))}
            </select>
          </div>

          <h2><LogIn size={22} /> {t('nav.signIn')}</h2>

          {error && <div className="auth-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              <span>{t('auth.email')}</span>
              <div className="auth-input-wrap">
                <Mail size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  autoComplete="email"
                />
              </div>
            </label>

            <label>
              <span>{t('auth.password')}</span>
              <div className="auth-input-wrap">
                <Lock size={16} />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="pass-eye"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={t('auth.togglePassword')}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button type="submit" className="button primary auth-submit" disabled={loading}>
              {loading ? t('auth.signingIn') : t('auth.signInBtn')} <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-footer-links">
            <p>
              {t('auth.noAccount')} <Link to="/register">{t('auth.goRegister')}</Link>
            </p>
            <Link to="/" className="guest-link">{t('auth.continueGuest')}</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
