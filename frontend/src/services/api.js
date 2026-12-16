import axios from 'axios'
import { FALLBACK_CATEGORIES, FALLBACK_LESSONS, FALLBACK_QUIZ } from '../data/fallbackData'

const STORAGE_KEY_PREFIX = 'sb_preview_state_v2_'
const AUTH_TOKEN_KEY = 'sb_auth_token'
const AUTH_USER_KEY = 'sb_auth_user'
const LOCAL_USERS_KEY = 'sb_local_users_v1'

const defaultApiUrl =
  typeof window !== 'undefined' && window.location.port === '5173'
    ? 'http://localhost:8080/api'
    : '/api'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  headers: { 'Content-Type': 'application/json' },
  timeout: 4500
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getActiveLearnerId() {
  const user = getStoredUser()
  return user?.learnerId || 'default'
}

export function setAuthSession(token, user) {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token)
  if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(AUTH_USER_KEY)
}

function getStorageKey(learnerId) {
  return `${STORAGE_KEY_PREFIX}${learnerId || 'default'}`
}

function getInitialPreviewState(user = null) {
  return {
    profile: {
      learnerId: user?.learnerId || 'default',
      displayName: user?.displayName || 'Alex',
      preferredLanguage: user?.preferredLanguage || 'ISL',
      uiLanguage: user?.uiLanguage || localStorage.getItem('sb-ui-lang') || 'en',
      totalXp: user ? 50 : 120,
      currentStreak: user ? 1 : 3,
      dailyGoalMinutes: 15,
      todayMinutes: user ? 0 : 5
    },
    lessons: FALLBACK_LESSONS,
    progressList: user
      ? []
      : [{ lessonId: 1, completed: true, bookmarked: true, practiceCount: 1, masteryScore: 100 }],
    recentQuizAttempts: []
  }
}

function loadPreviewState(learnerId = getActiveLearnerId()) {
  const key = getStorageKey(learnerId)
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      const init = getInitialPreviewState(getStoredUser())
      localStorage.setItem(key, JSON.stringify(init))
      return init
    }
    return JSON.parse(raw)
  } catch {
    return getInitialPreviewState(getStoredUser())
  }
}

function savePreviewState(state, learnerId = getActiveLearnerId()) {
  try {
    localStorage.setItem(getStorageKey(learnerId), JSON.stringify(state))
  } catch {
    // ignore storage quota errors
  }
}

export function resetPreviewState() {
  const learnerId = getActiveLearnerId()
  const init = getInitialPreviewState(getStoredUser())
  savePreviewState(init, learnerId)
  return init
}

export const registerUser = async (payload) => {
  try {
    const { data } = await api.post('/auth/register', payload)
    setAuthSession(data.token, data.user)
    return { ...data, offline: false }
  } catch (err) {
    if (err.response) {
      throw new Error(err.response.data?.message || 'Registration failed.')
    }
    // Offline fallback account creation
    const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]')
    const email = String(payload.email || '').trim().toLowerCase()
    if (users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists.')
    }
    const user = {
      id: Date.now(),
      learnerId: `local-${Date.now()}`,
      email,
      displayName: payload.displayName.trim(),
      preferredLanguage: payload.preferredLanguage || 'ISL',
      uiLanguage: payload.uiLanguage || 'en'
    }
    users.push({ ...user, password: payload.password })
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
    const token = `local-token-${Date.now()}`
    setAuthSession(token, user)
    savePreviewState(getInitialPreviewState(user), user.learnerId)
    return { token, user, offline: true }
  }
}

export const loginUser = async (payload) => {
  try {
    const { data } = await api.post('/auth/login', payload)
    setAuthSession(data.token, data.user)
    return { ...data, offline: false }
  } catch (err) {
    if (err.response) {
      throw new Error(err.response.data?.message || 'Invalid email or password.')
    }
    const users = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]')
    const email = String(payload.email || '').trim().toLowerCase()
    const match = users.find((u) => u.email === email && u.password === payload.password)
    if (!match) {
      throw new Error('Backend offline and no local preview account matched.')
    }
    const { password: _p, ...user } = match
    const token = `local-token-${Date.now()}`
    setAuthSession(token, user)
    return { token, user, offline: true }
  }
}

export const fetchCurrentUser = async () => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)
  if (!token) return null
  try {
    const { data } = await api.get('/auth/me')
    if (data?.user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user))
      return data.user
    }
    return null
  } catch (err) {
    if (err.response?.status === 401) {
      clearAuthSession()
      return null
    }
    return getStoredUser()
  }
}

export const logoutUser = async () => {
  try {
    await api.post('/auth/logout')
  } catch {
    // ignore offline errors on logout
  } finally {
    clearAuthSession()
  }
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

export const getDashboard = async (learnerId = getActiveLearnerId()) => {
  try {
    return { ...(await api.get('/dashboard', { params: { learnerId } })).data, offline: false }
  } catch {
    const state = loadPreviewState(learnerId)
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

export const completeLesson = async (lessonId, learnerId = getActiveLearnerId()) => {
  try {
    return (await api.post('/progress/complete', { lessonId, learnerId })).data
  } catch {
    const state = loadPreviewState(learnerId)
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
    savePreviewState(state, learnerId)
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

export const toggleBookmark = async (lessonId, learnerId = getActiveLearnerId()) => {
  try {
    return (await api.post('/progress/bookmark', { lessonId, learnerId })).data
  } catch {
    const state = loadPreviewState(learnerId)
    let prog = state.progressList.find((p) => String(p.lessonId) === String(lessonId))
    if (!prog) {
      prog = { lessonId: Number(lessonId), completed: false, bookmarked: true, practiceCount: 0, masteryScore: 0 }
      state.progressList.push(prog)
    } else {
      prog.bookmarked = !prog.bookmarked
    }
    savePreviewState(state, learnerId)
    return { lessonId: Number(lessonId), bookmarked: prog.bookmarked }
  }
}

export const logPractice = async (lessonId, minutes = 2, xp = 15, learnerId = getActiveLearnerId()) => {
  try {
    return (await api.post('/progress/practice', { lessonId, minutes, xp, learnerId })).data
  } catch {
    const state = loadPreviewState(learnerId)
    let prog = state.progressList.find((p) => String(p.lessonId) === String(lessonId))
    if (!prog) {
      prog = { lessonId: Number(lessonId), completed: false, bookmarked: false, practiceCount: 1, masteryScore: 25 }
      state.progressList.push(prog)
    } else {
      prog.practiceCount = (prog.practiceCount || 0) + 1
      prog.masteryScore = Math.min(100, (prog.masteryScore || 0) + 25)
    }
    state.profile.totalXp = (state.profile.totalXp || 0) + xp
    state.profile.todayMinutes = (state.profile.todayMinutes || 0) + minutes
    savePreviewState(state, learnerId)
    return {
      xpEarned: xp,
      totalXp: state.profile.totalXp,
      practiceCount: prog.practiceCount,
      masteryScore: prog.masteryScore,
      todayMinutes: state.profile.todayMinutes
    }
  }
}

export const updateProfile = async (payload) => {
  const learnerId = getActiveLearnerId()
  try {
    return (await api.post('/progress/profile', { learnerId, ...payload })).data
  } catch {
    const state = loadPreviewState(learnerId)
    state.profile = { ...state.profile, ...payload }
    savePreviewState(state, learnerId)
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
  const learnerId = getActiveLearnerId()
  try {
    return (await api.post('/quiz/submit', { learnerId, ...payload })).data
  } catch {
    const state = loadPreviewState(learnerId)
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
    savePreviewState(state, learnerId)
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
