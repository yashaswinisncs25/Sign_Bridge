import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from '../i18n/translations'

const LanguageContext = createContext(null)

function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj)
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('sb-ui-lang')
    return TRANSLATIONS[saved] ? saved : 'en'
  })

  const setLang = useCallback((nextLang) => {
    const safe = TRANSLATIONS[nextLang] ? nextLang : 'en'
    setLangState(safe)
    localStorage.setItem('sb-ui-lang', safe)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = useCallback(
    (key, vars = {}) => {
      const val = getByPath(TRANSLATIONS[lang], key) ?? getByPath(TRANSLATIONS.en, key) ?? key
      if (typeof val !== 'string') return val
      return Object.entries(vars).reduce(
        (str, [k, v]) => str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v)),
        val
      )
    },
    [lang]
  )

  const currentLangMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0],
    [lang]
  )

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      languages: SUPPORTED_LANGUAGES,
      speechLocale: currentLangMeta.speechLocale,
      currentLangMeta
    }),
    [lang, setLang, t, currentLangMeta]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return ctx
}
