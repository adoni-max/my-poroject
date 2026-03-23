'use client'

import Link from 'next/link'
import { toast } from 'react-hot-toast'
import { Sprout, Facebook, Twitter, Linkedin } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="bg-[#111312] text-white py-24 px-4 md:px-8 lg:px-16 overflow-hidden relative">
      <div className="max-w-[80rem] mx-auto">
        <div className="flex flex-col items-center text-center mb-24">
           <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-medium leading-tight mb-8">
             {t('footer.title').split('\n').map((line, i) => (
               <span key={i}>{line}{i === 0 && <br />}</span>
             ))}
           </h2>
           <div className="flex items-center gap-2 p-1.5 bg-white/5 border border-white/10 rounded-full max-w-md w-full backdrop-blur-sm">
             <input type="email" placeholder={t('footer.emailPlaceholder')} className="bg-transparent border-0 ring-0 focus:outline-none focus:ring-0 text-sm px-4 flex-1 text-white placeholder-white/40" />
             <Link href="/signup">
               <button className="px-6 py-2.5 bg-[#10b981] text-white text-[13px] font-bold rounded-full hover:bg-[#059669] transition-colors flex items-center gap-2">
                 {t('footer.getStarted')}
                 <span>→</span>
               </button>
             </Link>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 pt-12 border-t border-white/10">
          {/* Brand Col */}
          <div className="md:col-span-5">
            <Link href="/" className="flex items-center gap-2.5 mb-6 cursor-pointer hover:opacity-90 transition-opacity group">
              <div className="w-10 h-10 rounded-xl bg-[#10b981] flex items-center justify-center shadow-lg shadow-[#10b981]/10 group-hover:scale-105 transition-transform">
                <Sprout className="w-5 h-5 text-[#064e3b]" />
              </div>
              <span className="text-2xl font-black font-display text-white tracking-tighter">{t('common.brand')}</span>
            </Link>
            <p className="text-white/40 text-xs leading-relaxed max-w-sm mb-8">
              {t('footer.description')}
            </p>
            <div className="flex gap-3 items-center">
               <LanguageSwitcher />
               <button 
                onClick={() => toast.success('Social link coming soon!')}
                className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all text-white/60 hover:text-[#10b981] shadow-sm"
              >
                 <Facebook className="w-4 h-4" />
               </button>
               <button 
                onClick={() => toast.success('Social link coming soon!')}
                className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all text-white/60 hover:text-[#10b981] shadow-sm"
              >
                 <Linkedin className="w-4 h-4" />
               </button>
               <button 
                onClick={() => toast.success('Social link coming soon!')}
                className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white/5 transition-all text-white/60 hover:text-[#10b981] shadow-sm"
              >
                 <Twitter className="w-4 h-4" />
               </button>
            </div>
          </div>

          {/* Links Cols */}
          <div className="md:col-span-7 grid grid-cols-2 lg:grid-cols-4 gap-8 text-[11px] font-medium tracking-wide">
            <div>
              <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-[9px]">{t('footer.product')}</h4>
              <ul className="space-y-4 text-white/50">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">{t('nav.dashboard')}</Link></li>
                <li><Link href="/dashboard/sensors" className="hover:text-white transition-colors">{t('nav.sensorsHub')}</Link></li>
                <li><Link href="/dashboard/analytics" className="hover:text-white transition-colors">{t('nav.analytics')}</Link></li>
                <li><Link href="/dashboard/irrigation" className="hover:text-white transition-colors">{t('nav.irrigation')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-[9px]">{t('footer.account')}</h4>
              <ul className="space-y-4 text-white/50">
                <li><Link href="/login" className="hover:text-white transition-colors">{t('nav.login')}</Link></li>
                <li><Link href="/signup" className="hover:text-white transition-colors">{t('nav.signUp')}</Link></li>
                <li><Link href="/forgot-password" className="hover:text-white transition-colors">{t('nav.resetPassword')}</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">{t('nav.dashboard')}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-[9px]">{t('footer.resources')}</h4>
              <ul className="space-y-4 text-white/50">
                <li><button onClick={() => toast.success('Community hub coming soon!')} className="hover:text-white transition-colors">{t('footer.community')}</button></li>
                <li><button onClick={() => toast.success('Guides coming soon!')} className="hover:text-white transition-colors">{t('footer.guides')}</button></li>
                <li><button onClick={() => toast.success('Help Center coming soon!')} className="hover:text-white transition-colors">{t('footer.helpCenter')}</button></li>
                <li><button onClick={() => toast.success('API Docs coming soon!')} className="hover:text-white transition-colors">{t('footer.apiDocs')}</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-[9px]">{t('footer.legal')}</h4>
              <ul className="space-y-4 text-white/50">
                <li><button onClick={() => toast.success('Privacy Policy coming soon!')} className="hover:text-white transition-colors">{t('footer.privacyPolicy')}</button></li>
                <li><button onClick={() => toast.success('Terms of Service coming soon!')} className="hover:text-white transition-colors">{t('footer.termsOfService')}</button></li>
                <li><button onClick={() => toast.success('Cookie settings coming soon!')} className="hover:text-white transition-colors">{t('footer.cookieSettings')}</button></li>
                <li><button onClick={() => toast.success('Security details coming soon!')} className="hover:text-white transition-colors">{t('footer.securityDetails')}</button></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-24 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-white/30 text-[10px] uppercase tracking-widest font-bold">
            © {new Date().getFullYear()} AgriSense Global Intelligence. All Rights Reserved.
          </p>
          <div className="flex gap-8 text-[10px] uppercase tracking-widest font-bold text-white/30">
            <button onClick={() => toast.success('Status: Operational')} className="hover:text-[#10b981] transition-colors flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
              System Status
            </button>
            <p>v4.0.2 Stable</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
