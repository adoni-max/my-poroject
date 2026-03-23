'use client'

import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { locales, localeNames, type Locale } from '@/lib/i18n'
import { Globe } from 'lucide-react'

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-xl text-[10px] uppercase font-black tracking-[0.2em] hover:bg-white/5 transition-colors text-white/60 hover:text-white"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
      >
        <Globe className="w-4 h-4" />
        {localeNames[locale]}
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 mt-2 py-2 bg-[#111312] border border-white/10 rounded-xl shadow-xl min-w-[180px] z-50"
        >
          {locales.map((loc) => (
            <li key={loc} role="option" aria-selected={locale === loc}>
              <button
                type="button"
                onClick={() => {
                  setLocale(loc as Locale)
                  setOpen(false)
                }}
                className={`w-full px-4 py-3 text-left text-sm font-bold transition-colors ${
                  locale === loc
                    ? 'bg-white/10 text-[#10b981]'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`}
              >
                {localeNames[loc as Locale]}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
