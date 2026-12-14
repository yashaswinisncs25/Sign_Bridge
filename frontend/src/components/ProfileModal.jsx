import { useState } from 'react'
import { RotateCcw, Save, X } from 'lucide-react'
import { resetPreviewState, updateProfile } from '../services/api'

export default function ProfileModal({ profile, onClose, onSaved, notify }) {
  const [displayName, setDisplayName] = useState(profile?.displayName || 'Alex')
  const [preferredLanguage, setPreferredLanguage] = useState(profile?.preferredLanguage || 'ISL')
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile?.dailyGoalMinutes || 15)

  const handleSave = async (e) => {
    e.preventDefault()
    await updateProfile({
      displayName: displayName.trim() || 'Alex',
      preferredLanguage,
      dailyGoalMinutes: Number(dailyGoalMinutes) || 15
    })
    notify('Profile preferences saved!', 'success')
    onSaved()
    onClose()
  }

  const handleReset = () => {
    resetPreviewState()
    notify('Preview progress reset to starter state.', 'info')
    onSaved()
    onClose()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Learner Profile Settings">
      <div className="modal-card">
        <div className="modal-head">
          <h2>Learner Profile & Goals</h2>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="modal-form">
          <label>
            <span>Display Name</span>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={24} />
          </label>
          <label>
            <span>Preferred Sign Language</span>
            <select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
              <option value="ISL">ISL (Indian Sign Language)</option>
              <option value="ASL">ASL (American Sign Language)</option>
            </select>
          </label>
          <label>
            <span>Daily Practice Goal (minutes)</span>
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
              <RotateCcw size={14} /> Reset Preview Data
            </button>
            <button type="submit" className="button primary sm">
              <Save size={14} /> Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
