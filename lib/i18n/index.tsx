"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react"
import { ko } from "./ko"
import { en } from "./en"

export type Locale = "ko" | "en"

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends object ? DeepStringify<T[K]> : string
}

export type Translations = DeepStringify<typeof ko>

const translations: Record<Locale, Translations> = { ko, en }

interface I18nContextValue {
  locale: Locale
  t: Translations
  setLocale: (locale: Locale) => void
}

const I18nContext = createContext<I18nContextValue | null>(null)

const STORAGE_KEY = "storypath-locale"

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "ko"
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "ko" || stored === "en") return stored
  const browserLang = navigator.language.slice(0, 2)
  return browserLang === "ko" ? "ko" : "en"
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ko")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setLocaleState(getInitialLocale())
    setMounted(true)
  }, [])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem(STORAGE_KEY, newLocale)
    document.documentElement.lang = newLocale
  }, [])

  if (!mounted) {
    return (
      <I18nContext.Provider
        value={{ locale: "ko", t: translations.ko, setLocale }}
      >
        {children}
      </I18nContext.Provider>
    )
  }

  return (
    <I18nContext.Provider
      value={{ locale, t: translations[locale], setLocale }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error("useI18n must be used within I18nProvider")
  return context
}
