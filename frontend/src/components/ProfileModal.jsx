import { useState } from 'react'
import { RotateCcw, Save, X } from 'lucide-react'
import { resetPreviewState, updateProfile } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

export default function ProfileModal({ profile, onClose, onSaved, notify }) {
  const { t, lang, setLang, languages } = useLanguage()
  const [displayName, setDisplayName] = useState(profile?.displayName || 'Alex')
  const [preferredLanguage, setPreferredLanguage] = useState(profile?.preferredLanguage || 'ISL')
  const [uiLanguage, setUiLanguage] = useState(profile?.uiLanguage || lang)
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile?.dailyGoalMinutes || 15)

  const handleSave = async (e) => {
    e.preventDefault()
    setLang(uiLanguage)
    await updateProfile({
      displayName: displayName.trim() || 'Alex',
      preferredLanguage,
      uiLanguage,
      dailyGoalMinutes: Number(dailyGoalMinutes) || 15
    })
    notify(t('toasts.profileSaved'), 'success')
    onSaved()
    onClose()
  }

  const handleReset = () => {
    resetPreviewState()
    notify(t('toasts.previewReset'), 'info')
    onSaved()
    onClose()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t('profileModal.title')}>
      <div className="modal-card">
        <div className="modal-head">
          <h2>{t('profileModal.title')}</h2>
          <button type="button" className="icon-close" onClick={onClose} aria-label={t('profileModal.close')}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="modal-form">
          <label>
            <span>{t('profileModal.displayName')}</span>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={24} />
          </label>
          <label>
            <span>{t('profileModal.signLang')}</span>
            <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
              <option value="ISL">{t('common.islFull')}</option>
              <option value="ASL">{t('common.aslFull')}</option>
            </select>
          </label>
          <label>
            <span>{t('profileModal.appLang')}</span>
            <select value={uiLanguage} onChange={(e) => setUiLanguage(e.target.value)}>
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t('profileModal.dailyGoal')}</span>
            <input
              type="number"
              min={5}
              max={120}
              step={5}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="button secondary sm" onClick={handleReset}>
              <RotateCcw size={14} /> {t('profileModal.resetPreview')}
            </button>
            <button type="submit" className="button primary sm">
              <Save size={14} /> {t('profileModal.saveProfile')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
