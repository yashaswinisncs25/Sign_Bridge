import { useEffect, useState } from 'react'
import { Edit3, Plus, Save, Sparkles, Trash2, X } from 'lucide-react'
import { createLesson, deleteLesson, getCategories, getLessons, updateLesson } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { localizeCategory, localizeLesson } from '../i18n/contentTranslations'

const EMPTY_FORM = {
  title: '',
  description: '',
  signLanguage: 'ISL',
  signName: '',
  explanation: '',
  handshape: '',
  movement: '',
  location: '',
  tips: '',
  emoji: '🤟',
  difficulty: 'BEGINNER',
  estimatedMinutes: 5,
  xpReward: 25,
  categoryId: ''
}

export default function LessonStudio({ onRefresh, notify }) {
  const { t, lang } = useLanguage()
  const [lessons, setLessons] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)

  const loadAll = async () => {
    const [l, c] = await Promise.all([getLessons(), getCategories()])
    setLessons(l)
    setCategories(c)
    if (!form.categoryId && c.length > 0) {
      setForm((f) => ({ ...f, categoryId: String(c[0].id) }))
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const localizedCategories = categories.map((c) => localizeCategory(c, lang))
  const localizedLessons = lessons.map((l) => localizeLesson(l, lang))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    const payload = {
      ...form,
      estimatedMinutes: Number(form.estimatedMinutes) || 5,
      xpReward: Number(form.xpReward) || 25,
      published: true,
      category: form.categoryId ? { id: Number(form.categoryId) } : null
    }
    try {
      if (editingId) {
        await updateLesson(editingId, payload)
        notify(t('toasts.lessonUpdated'), 'success')
      } else {
        await createLesson(payload)
        notify(t('toasts.lessonCreated'), 'success')
      }
      setEditingId(null)
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ? String(categories[0].id) : '' })
      await loadAll()
      onRefresh()
    } catch {
      notify(t('toasts.lessonSaveError'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (lesson) => {
    const original = lessons.find((x) => x.id === lesson.id) || lesson
    setEditingId(original.id)
    setForm({
      title: original.title || '',
      description: original.description || '',
      signLanguage: original.signLanguage || 'ISL',
      signName: original.signName || '',
      explanation: original.explanation || '',
      handshape: original.handshape || '',
      movement: original.movement || '',
      location: original.location || '',
      tips: original.tips || '',
      emoji: original.emoji || '🤟',
      difficulty: original.difficulty || 'BEGINNER',
      estimatedMinutes: original.estimatedMinutes || 5,
      xpReward: original.xpReward || 25,
      categoryId: original.category?.id ? String(original.category.id) : ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    try {
      await deleteLesson(id)
      notify(t('toasts.lessonDeleted'), 'info')
      await loadAll()
      onRefresh()
    } catch {
      notify(t('toasts.lessonDeleteError'), 'error')
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> {t('studio.eyebrow')}</span>
        <h1>{t('studio.title')}</h1>
        <p>{t('studio.sub')}</p>
      </div>

      <section className="studio-layout">
        <form className="studio-form" onSubmit={handleSubmit}>
          <div className="form-head">
            <h2>{editingId ? t('studio.editTitle') : t('studio.createTitle')}</h2>
            {editingId && (
              <button
                type="button"
                className="button ghost sm"
                onClick={() => {
                  setEditingId(null)
                  setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ? String(categories[0].id) : '' })
                }}
              >
                <X size={15} /> {t('studio.cancel')}
              </button>
            )}
          </div>

          <div className="form-grid">
            <label>
              <span>{t('studio.lessonTitle')}</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('studio.phTitle')} />
            </label>
            <label>
              <span>{t('studio.signName')}</span>
              <input value={form.signName} onChange={(e) => setForm({ ...form, signName: e.target.value })} placeholder={t('studio.phSign')} />
            </label>
            <label>
              <span>{t('studio.category')}</span>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {localizedCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label>
              <span>{t('studio.language')}</span>
              <select value={form.signLanguage} onChange={(e) => setForm({ ...form, signLanguage: e.target.value })}>
                <option value="ISL">{t('common.islShort')}</option>
                <option value="ASL">{t('common.aslShort')}</option>
              </select>
            </label>
            <label>
              <span>{t('studio.difficulty')}</span>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="BEGINNER">{t('difficulty.BEGINNER')}</option>
                <option value="INTERMEDIATE">{t('difficulty.INTERMEDIATE')}</option>
                <option value="ADVANCED">{t('difficulty.ADVANCED')}</option>
              </select>
            </label>
            <label>
              <span>{t('studio.emoji')}</span>
              <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} maxLength={6} />
            </label>
          </div>

          <label>
            <span>{t('studio.description')}</span>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t('studio.phDesc')} />
          </label>

          <label>
            <span>{t('studio.explanation')}</span>
            <textarea rows={3} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder={t('studio.phExp')} />
          </label>

          <div className="form-grid three">
            <label>
              <span>{t('studio.handshape')}</span>
              <input value={form.handshape} onChange={(e) => setForm({ ...form, handshape: e.target.value })} placeholder={t('studio.phHand')} />
            </label>
            <label>
              <span>{t('studio.movement')}</span>
              <input value={form.movement} onChange={(e) => setForm({ ...form, movement: e.target.value })} placeholder={t('studio.phMove')} />
            </label>
            <label>
              <span>{t('studio.location')}</span>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder={t('studio.phLoc')} />
            </label>
          </div>

          <button type="submit" className="button primary" disabled={saving}>
            {editingId ? <><Save size={16} /> {t('studio.saveChanges')}</> : <><Plus size={16} /> {t('studio.publishLesson')}</>}
          </button>
        </form>

        <div className="studio-list">
          <h2>{t('studio.publishedList', { count: localizedLessons.length })}</h2>
          <div className="studio-items">
            {localizedLessons.map((l) => (
              <div className="studio-item" key={l.id}>
                <div className="studio-item-left">
                  <span className="studio-item-emoji">{l.emoji || '🤟'}</span>
                  <div>
                    <strong>{l.title}</strong>
                    <small>{l.signLanguage} · {l.difficultyLabel || l.difficulty} · {l.category?.name || t('common.general')}</small>
                  </div>
                </div>
                <div className="studio-item-actions">
                  <button type="button" onClick={() => startEdit(l)} title={t('studio.editAction')} aria-label={t('studio.editAction')}>
                    <Edit3 size={15} />
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(l.id)} title={t('studio.deleteAction')} aria-label={t('studio.deleteAction')}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
