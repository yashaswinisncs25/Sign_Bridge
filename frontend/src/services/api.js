import axios from 'axios'
import { FALLBACK_CATEGORIES, FALLBACK_LESSONS, FALLBACK_QUIZ } from '../data/fallbackData'

const STORAGE_KEY = 'sb_preview_state_v1'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 3500
})

function getInitialPreviewState() {
  return {
    profile: {
      learnerId: 'default',
      displayName: 'Alex',
      preferredLanguage: 'ISL',
      totalXp: 120,
      currentStreak: 3,
      dailyGoalMinutes: 15,
      todayMinutes: 5
    },
    lessons: FALLBACK_LESSONS,
    progressList: [
      { lessonId: 1, completed: true, bookmarked: true, practiceCount: 1, masteryScore: 100 }
    ],
    recentQuizAttempts: []
  }
}

function loadPreviewState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const init = getInitialPreviewState()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init))
      return init
    }
    return JSON.parse(raw)
  } catch {
    return getInitialPreviewState()
  }
}

function savePreviewState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage quota errors
  }
}

export function resetPreviewState() {
  const init = getInitialPreviewState()
  savePreviewState(init)
  return init
}

export const getHealth = async () => (await api.get('/health')).data

export const getCategories = async () => {
  try {
    return (await api.get('/categories')).data
  } catch {
    return FALLBACK_CATEGORIES
  }
}

export const getLessons = async (params = {}) => {
  try {
    return (await api.get('/lessons', { params })).data
  } catch {
    return loadPreviewState().lessons
  }
}

export const getLesson = async (id) => {
  try {
    return (await api.get(`/lessons/${id}`)).data
  } catch {
    const found = loadPreviewState().lessons.find((l) => String(l.id) === String(id))
    if (found) return found
    throw new Error('Lesson not found')
  }
}

export const createLesson = async (lesson) => {
  try {
    return (await api.post('/lessons', lesson)).data
  } catch {
    const state = loadPreviewState()
    const cat = FALLBACK_CATEGORIES.find((c) => String(c.id) === String(lesson.category?.id)) || FALLBACK_CATEGORIES[0]
    const nextId = state.lessons.reduce((m, l) => Math.max(m, Number(l.id) || 0), 0) + 1
    const created = { ...lesson, id: nextId, category: cat, published: true }
    state.lessons = [created, ...state.lessons]
    savePreviewState(state)
    return created
  }
}

export const updateLesson = async (id, lesson) => {
  try {
    return (await api.put(`/lessons/${id}`, lesson)).data
  } catch {
    const state = loadPreviewState()
    const cat = FALLBACK_CATEGORIES.find((c) => String(c.id) === String(lesson.category?.id)) || FALLBACK_CATEGORIES[0]
    state.lessons = state.lessons.map((l) =>
      String(l.id) === String(id) ? { ...l, ...lesson, id: Number(id), category: cat } : l
    )
    savePreviewState(state)
    return state.lessons.find((l) => String(l.id) === String(id))
  }
}

export const deleteLesson = async (id) => {
  try {
    return (await api.delete(`/lessons/${id}`)).data
  } catch {
    const state = loadPreviewState()
    state.lessons = state.lessons.filter((l) => String(l.id) !== String(id))
    state.progressList = state.progressList.filter((p) => String(p.lessonId) !== String(id))
    savePreviewState(state)
    return null
  }
}

export const getDashboard = async (learnerId = 'default') => {
  try {
    return { ...(await api.get('/dashboard', { params: { learnerId } })).data, offline: false }
  } catch {
    const state = loadPreviewState()
    const lessons = state.lessons
    const progressMap = {}
    state.progressList.forEach((p) => { progressMap[p.lessonId] = p })

    const completedCount = state.progressList.filter((p) => p.completed).length
    const bookmarkedCount = state.progressList.filter((p) => p.bookmarked).length
    const totalLessons = lessons.length
    const completionPercent = totalLessons > 0 ? Math.round((completedCount * 100) / totalLessons) : 0
    const totalXp = state.profile.totalXp || 0
    const level = Math.floor(totalXp / 150) + 1
    const xpInCurrentLevel = totalXp % 150

    const categoryProgress = FALLBACK_CATEGORIES.map((c) => {
      const catLessons = lessons.filter((l) => String(l.category?.id) === String(c.id))
      const catDone = catLessons.filter((l) => progressMap[l.id]?.completed).length
      const pct = catLessons.length ? Math.round((catDone * 100) / catLessons.length) : 0
      return { ...c, totalLessons: catLessons.length, completedLessons: catDone, percent: pct }
    })

    return {
      offline: true,
      profile: state.profile,
      level,
      xpInCurrentLevel,
      xpForNextLevel: 150,
      totalLessons,
      completedLessons: completedCount,
      bookmarkedLessons: bookmarkedCount,
      completionPercent,
      categoryProgress,
      progressList: state.progressList,
      recentQuizAttempts: state.recentQuizAttempts,
      spotlightLesson: lessons[0] || null
    }
  }
}

export const completeLesson = async (lessonId, learnerId = 'default') => {
  try {
    return (await api.post('/progress/complete', { lessonId, learnerId })).data
  } catch {
    const state = loadPreviewState()
    const lesson = state.lessons.find((l) => String(l.id) === String(lessonId))
    let prog = state.progressList.find((p) => String(p.lessonId) === String(lessonId))
    const newlyCompleted = !prog?.completed
    if (!prog) {
      prog = { lessonId: Number(lessonId), completed: true, bookmarked: false, practiceCount: 1, masteryScore: 100 }
      state.progressList.push(prog)
    } else {
      prog.completed = true
      prog.practiceCount = (prog.practiceCount || 0) + 1
      prog.masteryScore = 100
    }
    const xpEarned = newlyCompleted ? (lesson?.xpReward || 25) : 10
    state.profile.totalXp = (state.profile.totalXp || 0) + xpEarned
    state.profile.todayMinutes = (state.profile.todayMinutes || 0) + (lesson?.estimatedMinutes || 5)
    savePreviewState(state)
    return {
      completed: true,
      newlyCompleted,
      xpEarned,
      totalXp: state.profile.totalXp,
      currentStreak: state.profile.currentStreak,
      todayMinutes: state.profile.todayMinutes
    }
  }
}

export const toggleBookmark = async (lessonId, learnerId = 'default') => {
  try {
    return (await api.post('/progress/bookmark', { lessonId, learnerId })).data
  } catch {
    const state = loadPreviewState()
    let prog = state.progressList.find((p) => String(p.lessonId) === String(lessonId))
    if (!prog) {
      prog = { lessonId: Number(lessonId), completed: false, bookmarked: true, practiceCount: 0, masteryScore: 0 }
      state.progressList.push(prog)
    } else {
      prog.bookmarked = !prog.bookmarked
    }
    savePreviewState(state)
    return { lessonId: Number(lessonId), bookmarked: prog.bookmarked }
  }
}

export const logPractice = async (lessonId, minutes = 2, learnerId = 'default') => {
  try {
    return (await api.post('/progress/practice', { lessonId, minutes, learnerId })).data
  } catch {
    const state = loadPreviewState()
    let prog = state.progressList.find((p) => String(p.lessonId) === String(lessonId))
    if (!prog) {
      prog = { lessonId: Number(lessonId), completed: false, bookmarked: false, practiceCount: 1, masteryScore: 25 }
      state.progressList.push(prog)
    } else {
      prog.practiceCount = (prog.practiceCount || 0) + 1
      prog.masteryScore = Math.min(100, (prog.masteryScore || 0) + 25)
    }
    const xpEarned = 15
    state.profile.totalXp = (state.profile.totalXp || 0) + xpEarned
    state.profile.todayMinutes = (state.profile.todayMinutes || 0) + minutes
    savePreviewState(state)
    return {
      xpEarned,
      totalXp: state.profile.totalXp,
      practiceCount: prog.practiceCount,
      masteryScore: prog.masteryScore,
      todayMinutes: state.profile.todayMinutes
    }
  }
}

export const updateProfile = async (payload) => {
  try {
    return (await api.post('/progress/profile', { learnerId: 'default', ...payload })).data
  } catch {
    const state = loadPreviewState()
    state.profile = { ...state.profile, ...payload }
    savePreviewState(state)
    return state.profile
  }
}

export const getQuiz = async (params = {}) => {
  try {
    return (await api.get('/quiz', { params })).data
  } catch {
    const list = params.categoryId
      ? FALLBACK_QUIZ.filter((q) => String(q.category?.id) === String(params.categoryId))
      : [...FALLBACK_QUIZ]
    return list.sort(() => Math.random() - 0.5)
  }
}

export const submitQuiz = async (payload) => {
  try {
    return (await api.post('/quiz/submit', { learnerId: 'default', ...payload })).data
  } catch {
    const state = loadPreviewState()
    const score = Number(payload.score) || 0
    const totalQuestions = Number(payload.totalQuestions) || 1
    const xpEarned = score * 20 + (score === totalQuestions && totalQuestions > 0 ? 30 : 0)
    const attempt = {
      id: Date.now(),
      score,
      totalQuestions,
      xpEarned,
      categoryName: payload.categoryName || 'Mixed Challenge'
    }
    state.recentQuizAttempts = [attempt, ...(state.recentQuizAttempts || [])].slice(0, 10)
    state.profile.totalXp = (state.profile.totalXp || 0) + xpEarned
    state.profile.todayMinutes = (state.profile.todayMinutes || 0) + 3
    savePreviewState(state)
    return {
      score,
      totalQuestions,
      xpEarned,
      totalXp: state.profile.totalXp,
      accuracy: totalQuestions > 0 ? Math.round((score * 100) / totalQuestions) : 0
    }
  }
}

export default api
