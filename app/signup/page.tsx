'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getSupabase } from '@/lib/supabase'
import { User, Mail, Lock, Home, Users, Settings, ShieldCheck, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Image from 'next/image'

export default function SignUpPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('owner')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const roles = [
    { id: 'owner', label: 'Farm Owner', icon: Home },
    { id: 'manager', label: 'Manager', icon: Users },
    { id: 'laborer', label: 'Laborer', icon: Settings },
    { id: 'consultant', label: 'Consultant', icon: ShieldCheck },
  ]

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = getSupabase()

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      toast.error(signUpError.message)
      setLoading(false)
      return
    }

    // Create initial profile
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email,
        crops: ['maize'],
        location: 'Addis Ababa',
        onboarding_completed: true,
        sms_alerts_enabled: true,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' })
    }

    if (data.session) {
      toast.success('Account created successfully!')
      router.push('/dashboard')
      router.refresh()
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl p-12 text-center shadow-xl">
          <div className="w-20 h-20 bg-[#dcfce7] rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-10 h-10 text-[#0f5238]" />
          </div>
          <h2 className="text-2xl font-display font-bold text-[#0f5238] mb-3">Check your email</h2>
          <p className="text-[#404943] mb-8">We&apos;ve sent a confirmation link to <strong>{email}</strong>. Click it to activate your AgriSense account.</p>
          <Link href="/login" className="inline-block px-8 py-3 bg-[#0f5238] text-white font-bold rounded-xl hover:bg-[#0e4832] transition-colors">
            Back to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#f8faf9] font-body text-[#191c1c] min-h-screen flex items-center justify-center p-4 md:p-8 relative">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden bg-[#f2f4f3] rounded-[2rem] shadow-sm relative z-10">
        {/* Left Editorial Content */}
        <div className="lg:col-span-5 relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-[#0f5238] text-white">
          <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
            <Image
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
              alt="Farm"
              fill
              className="object-cover grayscale brightness-150 mix-blend-overlay"
            />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-12">
              <CheckCircle2 className="w-6 h-6 text-[#b1f0ce]" />
              <Link href="/" className="font-display font-black text-2xl tracking-tighter text-[#b1f0ce] hover:opacity-90">AgriSense</Link>
            </div>
            <h1 className="font-display text-5xl font-extrabold tracking-tight leading-[1.05] mb-6">
              Cultivating the <span className="text-[#b1f0ce]">Digital Frontier.</span>
            </h1>
            <p className="text-[#a8e7c5]/80 text-lg max-w-sm font-medium">
              Join a network of modern land stewards leveraging high-precision data to grow the future.
            </p>
          </div>
          <div className="relative z-10 pt-16">
            <p className="text-[10px] font-body tracking-widest uppercase opacity-50 font-bold">© 2026 AgriSense Smart Systems</p>
          </div>
        </div>

        {/* Right Sign Up Form */}
        <div className="lg:col-span-7 bg-white p-8 md:p-12 lg:p-16 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <span className="font-display font-black text-xl tracking-tighter text-[#0f5238]">AgriSense</span>
            </div>
            <header className="mb-10">
              <h2 className="font-display text-3xl font-bold text-[#191c1c] mb-2 tracking-tight">Create Account</h2>
              <p className="text-[#404943] font-medium text-sm">Start managing your farm with intelligence.</p>
            </header>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSignUp} className="space-y-6">
              <div className="space-y-1.5">
                <label htmlFor="full_name" className="block text-xs font-body font-bold uppercase tracking-wider text-[#404943] ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#707973] group-focus-within:text-[#0f5238] transition-colors" />
                  <input
                    id="full_name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Johnathan Miller"
                    className="w-full pl-12 pr-4 py-4 bg-[#f2f4f3] border-none rounded-xl focus:ring-2 focus:ring-[#0f5238]/20 focus:bg-[#f8faf9] transition-all placeholder:text-[#bfc9c1] text-[#191c1c] font-medium text-sm outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-xs font-body font-bold uppercase tracking-wider text-[#404943] ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#707973] group-focus-within:text-[#0f5238] transition-colors" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@agrisense.io"
                    className="w-full pl-12 pr-4 py-4 bg-[#f2f4f3] border-none rounded-xl focus:ring-2 focus:ring-[#0f5238]/20 focus:bg-[#f8faf9] transition-all placeholder:text-[#bfc9c1] text-[#191c1c] font-medium text-sm outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-xs font-body font-bold uppercase tracking-wider text-[#404943] ml-1">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#707973] group-focus-within:text-[#0f5238] transition-colors" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    minLength={6}
                    className="w-full pl-12 pr-4 py-4 bg-[#f2f4f3] border-none rounded-xl focus:ring-2 focus:ring-[#0f5238]/20 focus:bg-[#f8faf9] transition-all placeholder:text-[#bfc9c1] text-[#191c1c] font-medium text-sm outline-none"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="block text-xs font-body font-bold uppercase tracking-wider text-[#404943] ml-1">Professional Role</label>
                <div className="grid grid-cols-2 gap-3">
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`p-4 rounded-xl font-medium text-sm flex items-center gap-3 border-2 transition-all
                        ${role === r.id
                          ? 'border-[#0f5238] bg-[#0f5238]/5 text-[#0f5238]'
                          : 'border-transparent bg-[#f2f4f3] text-[#404943] hover:bg-[#e1e3e2]'}`}
                    >
                      <r.icon className="w-5 h-5" />
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-[#0f5238] to-[#2d6a4f] text-white font-display font-bold py-4 rounded-xl shadow-lg shadow-[#0f5238]/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin w-5 h-5" />
                      Creating account…
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-center text-[#404943] text-sm font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-[#0f5238] font-bold hover:underline">Login here</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
