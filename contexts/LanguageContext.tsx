'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Locale } from '@/lib/i18n'
import { defaultLocale, isValidLocale } from '@/lib/i18n'
import enMessages from '@/messages/en.json'

const COOKIE_NAME = 'NEXT_LOCALE'
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60 // 1 year

type Messages = Record<string, unknown>

interface LanguageContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, params?: Record<string, string | number>) => string
  messages: Messages | null
  isLoading: boolean
}

const LanguageContext = createContext<LanguageContextType | null>(null)

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
  return match ? decodeURIComponent(match[2]) : undefined
}

function setCookie(name: string, value: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${COOKIE_MAX_AGE};SameSite=Lax`
}

function getNested(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split('.')
  let current: unknown = obj
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return typeof current === 'string' ? current : undefined
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale)
  const [messages, setMessages] = useState<Messages | null>(enMessages as Messages)
  const [isLoading, setIsLoading] = useState(false)

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    setCookie(COOKIE_NAME, newLocale)
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrisense_language', newLocale)
    }
    // Trigger message reload
    import(`@/messages/${newLocale}.json`)
      .then((m) => setMessages(m.default))
      .catch(() => setMessages(null))
  }, [])

  useEffect(() => {
    const storedCookie = getCookie(COOKIE_NAME)
    const storedLS = typeof window !== 'undefined' ? localStorage.getItem('agrisense_language') : null
    const stored = storedCookie || storedLS
    const initialLocale = (stored && isValidLocale(stored) ? stored : defaultLocale) as Locale
    setLocaleState(initialLocale)

    if (initialLocale === 'en') {
      setMessages(enMessages as Messages)
      setCookie(COOKIE_NAME, initialLocale)
      return
    }

    import(`@/messages/${initialLocale}.json`)
      .then((m) => {
        setMessages(m.default as Messages)
        setCookie(COOKIE_NAME, initialLocale)
      })
      .catch(() => setMessages(enMessages as Messages))
  }, [])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      if (!messages) return key
      const value = getNested(messages as Record<string, unknown>, key)
      if (value == null) return key
      if (params) {
        return value.replace(/\{(\w+)\}/g, (_, k) =>
          params[k] !== undefined ? String(params[k]) : `{${k}}`
        )
      }
      return value
    },
    [messages]
  )

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, messages, isLoading }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
