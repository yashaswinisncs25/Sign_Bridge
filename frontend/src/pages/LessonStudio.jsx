import { useEffect, useState } from 'react'
import { Edit3, Plus, Save, Sparkles, Trash2, X } from 'lucide-react'
import { createLesson, deleteLesson, getCategories, getLessons, updateLesson } from '../services/api'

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
        notify('Lesson updated successfully!', 'success')
      } else {
        await createLesson(payload)
        notify('New lesson published!', 'success')
      }
      setEditingId(null)
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ? String(categories[0].id) : '' })
      await loadAll()
      onRefresh()
    } catch {
      notify('Could not save lesson. Make sure the Spring Boot backend is running.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (lesson) => {
    setEditingId(lesson.id)
    setForm({
      title: lesson.title || '',
      description: lesson.description || '',
      signLanguage: lesson.signLanguage || 'ISL',
      signName: lesson.signName || '',
      explanation: lesson.explanation || '',
      handshape: lesson.handshape || '',
      movement: lesson.movement || '',
      location: lesson.location || '',
      tips: lesson.tips || '',
      emoji: lesson.emoji || '🤟',
      difficulty: lesson.difficulty || 'BEGINNER',
      estimatedMinutes: lesson.estimatedMinutes || 5,
      xpReward: lesson.xpReward || 25,
      categoryId: lesson.category?.id ? String(lesson.category.id) : ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    try {
      await deleteLesson(id)
      notify('Lesson deleted.', 'info')
      await loadAll()
      onRefresh()
    } catch {
      notify('Could not delete lesson. Make sure the backend is running.', 'error')
    }
  }

  return (
    <main className="page">
      <div className="page-heading">
        <span className="eyebrow"><Sparkles size={14} /> EDUCATOR WORKSPACE</span>
        <h1>Lesson Studio</h1>
        <p>Create, update, and curate sign-language lessons directly in the Spring Boot database.</p>
      </div>

      <section className="studio-layout">
        <form className="studio-form" onSubmit={handleSubmit}>
          <div className="form-head">
            <h2>{editingId ? 'Edit Lesson' : 'Create New Lesson'}</h2>
            {editingId && (
              <button
                type="button"
                className="button ghost sm"
                onClick={() => {
                  setEditingId(null)
                  setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ? String(categories[0].id) : '' })
                }}
              >
                <X size={15} /> Cancel
              </button>
            )}
          </div>

          <div className="form-grid">
            <label>
              <span>Lesson Title *</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Good Morning" />
            </label>
            <label>
              <span>Sign Name</span>
              <input value={form.signName} onChange={(e) => setForm({ ...form, signName: e.target.value })} placeholder="e.g. Good Morning" />
            </label>
            <label>
              <span>Category</span>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label>
              <span>Language</span>
              <select value={form.signLanguage} onChange={(e) => setForm({ ...form, signLanguage: e.target.value })}>
                <option value="ISL">ISL</option>
                <option value="ASL">ASL</option>
              </select>
            </label>
            <label>
              <span>Difficulty</span>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option value="BEGINNER">BEGINNER</option>
                <option value="INTERMEDIATE">INTERMEDIATE</option>
                <option value="ADVANCED">ADVANCED</option>
              </select>
            </label>
            <label>
              <span>Icon / Emoji</span>
              <input value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} maxLength={6} />
            </label>
          </div>

          <label>
            <span>Short Description</span>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief overview of what the learner will master" />
          </label>

          <label>
            <span>Step-by-Step Explanation</span>
            <textarea rows={3} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} placeholder="Describe how to form and move the hands..." />
          </label>

          <div className="form-grid three">
            <label>
              <span>Handshape</span>
              <input value={form.handshape} onChange={(e) => setForm({ ...form, handshape: e.target.value })} placeholder="e.g. Flat B-hand" />
            </label>
            <label>
              <span>Movement</span>
              <input value={form.movement} onChange={(e) => setForm({ ...form, movement: e.target.value })} placeholder="e.g. Forward arc" />
            </label>
            <label>
              <span>Location</span>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Chin level" />
            </label>
          </div>

          <button type="submit" className="button primary" disabled={saving}>
            {editingId ? <><Save size={16} /> Save Changes</> : <><Plus size={16} /> Publish Lesson</>}
          </button>
        </form>

        <div className="studio-list">
          <h2>Published Lessons ({lessons.length})</h2>
          <div className="studio-items">
            {lessons.map((l) => (
              <div className="studio-item" key={l.id}>
                <div className="studio-item-left">
                  <span className="studio-item-emoji">{l.emoji || '🤟'}</span>
                  <div>
                    <strong>{l.title}</strong>
                    <small>{l.signLanguage} · {l.difficulty} · {l.category?.name || 'General'}</small>
                  </div>
                </div>
                <div className="studio-item-actions">
                  <button type="button" onClick={() => startEdit(l)} title="Edit lesson" aria-label="Edit lesson">
                    <Edit3 size={15} />
                  </button>
                  <button type="button" className="danger" onClick={() => handleDelete(l.id)} title="Delete lesson" aria-label="Delete lesson">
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
