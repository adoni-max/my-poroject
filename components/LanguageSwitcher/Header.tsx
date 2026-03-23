'use client'

import { useState, useRef, useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { locales, localeNames, type Locale } from '@/lib/i18n'
import { Globe } from 'lucide-react'

export default function LanguageSwitcherHeader() {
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
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[#707973] hover:text-[#0f5238] hover:bg-[#f8faf9] transition-colors"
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
          className="absolute top-full right-0 mt-2 py-2 bg-white border border-[#eceeed] rounded-xl shadow-xl min-w-[160px] z-50"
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
                    ? 'bg-[#0f5238]/10 text-[#0f5238]'
                    : 'text-[#404943] hover:bg-[#f8faf9]'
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
