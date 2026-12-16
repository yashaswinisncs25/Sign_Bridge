import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles, User, UserPlus } from 'lucide-react'
import { registerUser } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

export default function Register({ onAuthSuccess, notify }) {
  const navigate = useNavigate()
  const { t, lang, setLang, languages } = useLanguage()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [preferredLanguage, setPreferredLanguage] = useState('ISL')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (displayName.trim().length < 2) {
      setError(t('auth.errNameLength'))
      return
    }
    setLoading(true)
    try {
      const res = await registerUser({
        displayName: displayName.trim(),
        email,
        password,
        preferredLanguage,
        uiLanguage: lang
      })
      onAuthSuccess(res.user)
      notify(t('toasts.welcomeNew', { name: res.user.displayName }), 'success')
      navigate('/')
    } catch (err) {
      setError(err.message || t('auth.errRegisterFailed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero-panel">
          <span className="auth-badge"><Sparkles size={14} /> {t('brand')}</span>
          <div className="auth-emoji" aria-hidden="true">👋</div>
          <h1>{t('auth.registerTitle')}</h1>
          <p>{t('auth.registerSub')}</p>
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

          <h2><UserPlus size={22} /> {t('nav.register')}</h2>

          {error && <div className="auth-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              <span>{t('auth.displayName')}</span>
              <div className="auth-input-wrap">
                <User size={16} />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={30}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t('auth.displayNamePlaceholder')}
                  autoComplete="name"
                />
              </div>
            </label>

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
                  autoComplete="new-password"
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

            <div className="auth-two-col">
              <label>
                <span>{t('auth.preferredSignLang')}</span>
                <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
                  <option value="ISL">{t('common.islShort')}</option>
                  <option value="ASL">{t('common.aslShort')}</option>
                </select>
              </label>

              <label>
                <span>{t('auth.preferredAppLang')}</span>
                <select value={lang} onChange={(e) => setLang(e.target.value)}>
                  {languages.map((l) => (
                    <option key={l.code} value={l.code}>{l.nativeName}</option>
                  ))}
                </select>
              </label>
            </div>

            <button type="submit" className="button primary auth-submit" disabled={loading}>
              {loading ? t('auth.creatingAccount') : t('auth.registerBtn')} <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-footer-links">
            <p>
              {t('auth.haveAccount')} <Link to="/signin">{t('auth.goSignIn')}</Link>
            </p>
            <Link to="/" className="guest-link">{t('auth.continueGuest')}</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
