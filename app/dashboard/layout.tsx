'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { getSupabase } from '@/lib/supabase'
import { useFarm } from '@/contexts/FarmContext'
import type { User } from '@supabase/supabase-js'
import AgriBot from '@/components/AgriBot'
import LanguageSwitcherHeader from '@/components/LanguageSwitcher/Header'
import { 
  LayoutDashboard, 
  Warehouse, 
  Zap, 
  Droplets, 
  Sprout, 
  CloudSun, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  Bell,
  LineChart,
  BarChart3, // Added
  Users, // Added
  Lightbulb, // Added
  Globe,
  ShoppingCart,
  Calendar,
  Settings,
  User as UserIcon
} from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { toast } from 'react-hot-toast'
const defaultNavKeys = [
  { key: 'nav.dashboard', href: '/dashboard', icon: LayoutDashboard },
  { key: 'nav.farmManagement', href: '/dashboard/farm', icon: Warehouse },
  { key: 'nav.analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { key: 'nav.farmers', href: '/dashboard/farmers', icon: Users },
  { key: 'nav.recommendations', href: '/dashboard/recommendations', icon: Lightbulb },
  { key: 'nav.sensorsHub', href: '/dashboard/sensors', icon: Zap, isNew: true },
  { key: 'nav.irrigation', href: '/dashboard/irrigation', icon: Droplets },
  { key: 'nav.cropHealth', href: '/dashboard/crop-health', icon: Sprout, isNew: true },
  { key: 'nav.market', href: '/dashboard/market', icon: ShoppingCart }, // Added
  { key: 'nav.calendar', href: '/dashboard/calendar', icon: Calendar }, // Added
  { key: 'nav.weatherMaps', href: '/dashboard/weather', icon: CloudSun },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t } = useLanguage()
  const { farm } = useFarm()
  const [user, setUser] = useState<User | null>(null)
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    const supabase = getSupabase()
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
      setUserEmail(data.user?.email || '')
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setUserEmail(session?.user?.email || '')
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    const supabase = getSupabase()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const avatar = userEmail ? userEmail[0].toUpperCase() : 'A'

  return (
    <div className="min-h-screen bg-[#f8faf9] font-body flex flex-col text-[#191c1c]">
      {/* Top Navigation Bar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-[#eceeed] sticky top-0 z-40">
        <div className="flex items-center justify-between px-6 md:px-10 h-16">
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-[#0f5238] rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 shadow-sm">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-black text-[#064e3b] tracking-tighter font-display">{t('common.brand')}</span>
            </Link>
            <nav className="hidden lg:flex gap-8 items-center font-display text-sm font-bold tracking-tight">
              <Link href="/dashboard" className={pathname === '/dashboard' ? 'text-[#047857] border-b-2 border-[#059669] pb-1' : 'text-[#707973] hover:text-[#064e3b] transition-colors'}>{t('nav.overview')}</Link>
              <Link href="/dashboard/analytics" className={pathname === '/dashboard/analytics' ? 'text-[#047857] border-b-2 border-[#059669] pb-1' : 'text-[#707973] hover:text-[#064e3b] transition-colors'}>{t('nav.analytics')}</Link>
              <Link href="/dashboard/weather" className={pathname === '/dashboard/weather' ? 'text-[#047857] border-b-2 border-[#059669] pb-1' : 'text-[#707973] hover:text-[#064e3b] transition-colors'}>{t('nav.liveMap')}</Link>
            </nav>
          </div>
          
          <div className="flex items-center gap-6">
            <LanguageSwitcherHeader />
            <button 
              onClick={() => toast.success('Notifications encrypted and synced.')}
              className="relative p-2 text-[#707973] hover:text-[#0f5238] hover:bg-[#f2f4f3] rounded-full transition-all"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-[#eceeed]">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-[#191c1c] font-display leading-tight">{userEmail.split('@')[0]}</p>
                <p className="text-[10px] font-bold text-[#707973] uppercase tracking-wider">{t('dashboard.enterprisePlan')}</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-[#0f5238] text-white flex items-center justify-center text-sm font-black font-display shadow-inner">
                {avatar}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Side Navigation */}
        <aside className="w-64 bg-white border-r border-[#eceeed] hidden md:flex flex-col py-8 px-4 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
          <div className="mb-6 px-4">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#b3cdbd]">{t('dashboard.precisionControl')}</p>
          </div>
          <nav className="space-y-1.5 flex-1">
            {defaultNavKeys.map((item) => {
              const active = pathname === item.href
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all group ${
                    active
                      ? 'bg-[#0f5238] text-white shadow-lg shadow-[#0f5238]/10'
                      : 'text-[#707973] hover:bg-[#f8faf9] hover:text-[#0f5238]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#b1f0ce]' : 'text-[#b3cdbd] group-hover:text-[#0f5238]'}`} />
                    {t(item.key)}
                  </div>
                </Link>
              )
            })}

            {/* Dynamic Zones Section */}
            {farm && (
              <div className="pt-6 mt-6 border-t border-[#eceeed]/50">
                 <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#b3cdbd] px-4 mb-4">Neural Nodes</p>
                 <div className="space-y-1">
                    {farm.zones.map((zone) => {
                    const isActive = searchParams.get('zone') === zone.id
                    const isNodeA = zone.id === 'A'
                    
                    return (
                      <Link
                        key={zone.id}
                        href={`/dashboard/farm?zone=${zone.id}`}
                        className={`flex flex-col gap-1 px-4 py-3 rounded-2xl transition-all group ${
                          isActive 
                          ? 'bg-[#0f5238] text-white shadow-lg shadow-[#0f5238]/20' 
                          : 'text-[#707973] hover:bg-[#f8faf9]'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-3">
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              zone.status === 'healthy' ? 'bg-[#10b981]' : 
                              zone.status === 'warning' ? 'bg-orange-400' : 'bg-red-400'
                            } ${isNodeA ? 'animate-pulse' : ''}`} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Node {zone.id}</span>
                          </div>
                          {isNodeA && (
                            <span className="text-[8px] font-black bg-white/10 px-1.5 py-0.5 rounded text-[#10b981] animate-pulse">LIVE</span>
                          )}
                        </div>
                        
                        {isNodeA && (
                          <div className={`flex items-center gap-3 mt-1 pl-4.5 ${isActive ? 'text-white/60' : 'text-[#b3cdbd]'} font-mono text-[9px]`}>
                            <span>{zone.soilMoisture}% RH</span>
                            <span>•</span>
                            <span>{zone.temperature}°C</span>
                          </div>
                        )}
                      </Link>
                    )
                  })}
                 </div>
              </div>
            )}
          </nav>
          
          <div className="mt-auto pt-8 border-t border-[#eceeed] space-y-1.5">
            <button 
              onClick={() => toast.success('Support center protocols coming soon!')}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-[#707973] hover:bg-[#f8faf9] hover:text-[#0f5238] transition-all w-full text-left"
            >
              <HelpCircle className="w-4 h-4 text-[#b3cdbd]" />
              {t('nav.supportCenter')}
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-[#5c4138] hover:bg-red-50 hover:text-red-600 transition-all"
            >
              <LogOut className="w-4 h-4" />
              {t('nav.signOut')}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-10 lg:p-12 overflow-auto min-w-0 bg-[#f8faf9]">
          <div className="max-w-[1440px] mx-auto">
            {children}
          </div>
          <AgriBot />
        </main>
      </div>
    </div>
  )
}
