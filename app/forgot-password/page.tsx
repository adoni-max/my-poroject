'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { getSupabase } from '@/lib/supabase'
import { Mail, ArrowLeft, Loader2, ArrowRight, CheckCircle } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = getSupabase()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback`,
    })
    if (resetError) {
      setError(resetError.message)
      toast.error(resetError.message)
      setLoading(false)
    } else {
      setSent(true)
      setLoading(false)
      toast.success('Reset link sent! Check your inbox.')
    }
  }

  return (
    <div className="bg-[#f8faf9] font-body text-[#191c1c] min-h-screen flex flex-col relative overflow-hidden">
      <main className="flex-grow flex items-center justify-center p-6 relative z-10 w-full pt-16 md:pt-6">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#b1f0ce]/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-[#b3cdbd]/30 blur-[120px] rounded-full pointer-events-none" />

        <div className="w-full max-w-[1100px] grid md:grid-cols-2 bg-[#f2f4f3] rounded-3xl overflow-hidden shadow-2xl shadow-black/5 ring-1 ring-black/5 relative z-10">
          {/* Branding Side */}
          <div className="hidden md:flex flex-col justify-between p-12 lg:p-16 bg-[#2d6a4f] relative overflow-hidden">
            <div className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Farm landscape"
                fill
                className="object-cover opacity-20"
              />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-12">
                <CheckCircle className="w-8 h-8 text-[#b1f0ce]" />
                <Link href="/" className="text-2xl font-black text-white tracking-tighter font-display hover:opacity-90">AgriSense</Link>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-white leading-tight font-display tracking-tight mb-6 mt-16">
                Protecting your<br />digital harvest.
              </h2>
              <p className="text-[#a8e7c5] text-lg font-medium max-w-sm opacity-90">
                Even the most seasoned cultivators lose their way. We&apos;re here to help you get back to monitoring your fields.
              </p>
            </div>
            <div className="relative z-10 mt-auto pt-24">
              <div className="flex gap-4 items-center">
                <div className="h-[1px] w-12 bg-[#b1f0ce]/30" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b1f0ce]/70 font-body">The Digital Cultivator</span>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="p-8 md:p-12 lg:p-16 bg-white flex flex-col justify-center relative">
            {sent ? (
              <div className="text-center">
                <div className="w-20 h-20 bg-[#dcfce7] rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail className="w-10 h-10 text-[#0f5238]" />
                </div>
                <h1 className="text-2xl font-bold text-[#0f5238] mb-3 font-display">Check your email</h1>
                <p className="text-[#404943] text-sm mb-8">
                  We sent a reset link to <strong>{email}</strong>. Check your inbox and follow the instructions.
                </p>
                <Link href="/login" className="inline-flex items-center gap-2 text-[#0f5238] font-bold hover:text-[#2d6a4f] transition-colors font-display text-sm">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-10">
                  <h1 className="text-3xl font-bold text-[#191c1c] mb-3 font-display tracking-tight">Forgot password?</h1>
                  <p className="text-[#404943] text-sm font-medium leading-relaxed">
                    Enter the email address associated with your farm account and we&apos;ll send a reset link.
                  </p>
                </div>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleReset} className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest text-[#707973] font-body ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#b3cdbd] group-focus-within:text-[#0f5238] transition-colors" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@farm-estate.com"
                        required
                        className="block w-full pl-12 pr-4 py-4 bg-[#f8faf9] border-none rounded-2xl focus:ring-2 focus:ring-[#0f5238]/30 transition-all text-[#191c1c] placeholder:text-[#aab5af] text-sm font-medium outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 px-6 bg-gradient-to-r from-[#0f5238] to-[#2d6a4f] text-white font-bold rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-[0.98] font-display tracking-wide flex items-center justify-center gap-2 group mt-2 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin w-5 h-5 text-white/80" />
                        Sending&hellip;
                      </>
                    ) : (
                      <>
                        Reset Password
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-12 pt-8 border-t border-[#e1e3e2] text-center">
                  <Link href="/login" className="inline-flex items-center gap-2 text-[#0f5238] font-bold hover:text-[#2d6a4f] transition-colors font-display text-sm">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
