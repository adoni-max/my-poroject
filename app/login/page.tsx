'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Image from 'next/image'
import { useLanguage } from '@/contexts/LanguageContext'

export default function LoginPage() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = getSupabase()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) {
      setError(authError.message)
      toast.error(authError.message)
      setLoading(false)
    } else {
      toast.success(t('loginPage.accessGranted'))
      const nextPath = searchParams.get('next')
      const safeNext = nextPath && nextPath.startsWith('/') ? nextPath : '/dashboard'
      router.push(safeNext)
      router.refresh()
    }
  }

  return (
    <div className="bg-[#f8faf9] font-body text-[#191c1c] min-h-screen flex flex-col relative">
      {/* Background Layer */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#f8faf9]">
        <div className="absolute top-0 right-0 w-2/3 h-full opacity-10 bg-gradient-to-bl from-[#0f5238] to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 opacity-5 bg-gradient-to-tr from-[#5c4138] to-transparent pointer-events-none" />
        <Image
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
          alt="Aerial farm view"
          fill
          className="object-cover opacity-[0.03] mix-blend-multiply"
        />
      </div>

      <main className="flex-grow flex items-center justify-center p-6 relative z-10 w-full pt-16 md:pt-6">
        <div className="w-full max-w-[1100px] flex flex-col md:flex-row bg-[#f2f4f3] rounded-3xl overflow-hidden shadow-2xl shadow-black/5 ring-1 ring-black/5">
          {/* Left Branding Side */}
          <div className="hidden md:flex flex-col justify-between p-12 lg:p-16 w-1/2 bg-[#0f5238] relative overflow-hidden">
            <div className="relative z-20">
              <Link href="/" className="text-white font-display font-black text-3xl tracking-tighter mb-2 block hover:opacity-90 transition-opacity">
                {t('common.brand')}
              </Link>
              <div className="text-[#95d4b3] font-body text-[10px] uppercase tracking-[0.2em] font-bold opacity-90 mt-1">
                {t('common.tagline')}
              </div>
            </div>
            <div className="relative z-20 mt-20 md:mt-auto">
              <h1 className="font-display font-medium text-4xl lg:text-5xl text-white tracking-tight leading-[1.15] mb-6">
                {t('loginPage.cultivatingPrecision')}
              </h1>
              <div className="flex items-center gap-4">
                <div className="h-[2px] w-12 bg-[#b1f0ce]" />
                <p className="text-[#95d4b3] text-sm max-w-[280px]">
                  {t('loginPage.accessFarmVital')}
                </p>
              </div>
            </div>
            <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#2d6a4f] rounded-full blur-[100px] opacity-40 pointer-events-none" />
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#4c6457] rounded-full blur-[80px] opacity-30 pointer-events-none" />
          </div>

          {/* Right Login Form */}
          <div className="w-full md:w-1/2 bg-white p-8 sm:p-12 lg:p-16 flex flex-col justify-center relative">
            <div className="md:hidden flex items-center justify-between mb-12">
              <span className="text-2xl font-display font-black text-[#0f5238]">{t('common.brand')}</span>
            </div>

            <div className="mb-10 text-center md:text-left">
              <h2 className="font-display font-semibold text-3xl text-[#0f5238] tracking-tight mb-2">{t('login.welcomeBack')}</h2>
              <p className="text-[#404943] text-sm">{t('login.signInToDashboard')}</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="email" className="font-body text-xs font-bold uppercase tracking-widest text-[#707973] block ml-1">
                  {t('login.emailAddress')}
                </label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3cdbd] group-focus-within:text-[#0f5238] transition-colors" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('login.emailPlaceholder')}
                      className="w-full pl-12 pr-4 py-4 bg-[#f8faf9] border-none rounded-xl text-[#191c1c] placeholder:text-[#aab5af] focus:ring-2 focus:ring-[#0f5238]/30 transition-all text-sm outline-none font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-end ml-1">
                    <label htmlFor="password" className="font-body text-xs font-bold uppercase tracking-widest text-[#707973] block">
                      {t('login.password')}
                    </label>
                    <Link href="/forgot-password" className="text-xs font-bold text-[#0f5238] hover:text-[#2d6a4f] transition-colors">
                      {t('login.forgotPassword')}
                    </Link>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3cdbd] group-focus-within:text-[#0f5238] transition-colors" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-12 py-4 bg-[#f8faf9] border-none rounded-xl text-[#191c1c] placeholder:text-[#aab5af] focus:ring-2 focus:ring-[#0f5238]/30 transition-all text-sm outline-none font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b3cdbd] hover:text-[#0f5238] transition-colors focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0f5238] hover:bg-[#0e4832] disabled:opacity-60 text-white py-4 rounded-xl font-display font-bold text-lg shadow-sm hover:shadow-md active:scale-[0.98] transition-all mt-4 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5 text-white/80" />
                    {t('login.authenticating')}
                  </>
                ) : t('login.loginButton')}
              </button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-[#404943] text-sm font-medium">
                {t('login.noAccount')}{' '}
                <Link href="/signup" className="text-[#0f5238] font-bold hover:underline decoration-[#0f5238]/30 underline-offset-4 ml-1">
                  {t('nav.signUp')}
                </Link>
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-[#f2f4f3] flex flex-wrap items-center justify-center gap-4 opacity-30 grayscale">
              <span className="font-display font-black text-[10px] tracking-widest uppercase text-[#191c1c]">{t('login.trustedBy')}</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-8 mt-auto px-6 lg:px-12 z-10 border-t border-[#e2e8f0]/40">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-[9px] tracking-[0.15em] uppercase text-gray-400 font-bold">
            {t('loginPage.copyright')}
          </p>
        </div>
      </footer>
    </div>
  )
}
