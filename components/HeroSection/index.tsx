'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'react-hot-toast'
import { Sprout, ArrowRight, LogIn, Activity, Wind, CloudSun, Leaf, Crosshair } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { getLatestByType } from '@/lib/api'

const navKeys = [
  { key: 'nav.services', href: '#services' },
  { key: 'nav.products', href: '#products' },
  { key: 'nav.solutions', href: '#solutions' },
]

interface SensorData {
  temperature: number | null
  humidity: number | null
  soil_moisture: number | null
}

export default function HeroSection() {
  const { t } = useLanguage()
  const [isLoaded, setIsLoaded] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const [sensors, setSensors] = useState<SensorData>({ temperature: null, humidity: null, soil_moisture: null })
  const dashboardPreviewHref = '/login?next=%2Fdashboard'

  useEffect(() => {
    setIsLoaded(true)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { threshold: 0.5 }
    )

    document.querySelectorAll('section[id]').forEach((section) => {
      observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    async function fetchSensorData() {
      try {
        const [temp, hum, moisture] = await Promise.all([
          getLatestByType('temperature', 'A'),
          getLatestByType('humidity', 'A'),
          getLatestByType('soil_moisture', 'A')
        ])
        setSensors({
          temperature: temp?.value ?? null,
          humidity: hum?.value ?? null,
          soil_moisture: moisture?.value ?? null
        })
      } catch (e) {
        console.warn('Failed to fetch sensor data:', e)
      }
    }
    fetchSensorData()
  }, [])

  return (
    <section id="hero" className="relative w-full bg-[#f8faf9] overflow-hidden pt-6">
      {/* Background Soft Gradients */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-[#10b981]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[800px] h-[800px] bg-[#0f5238]/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[800px] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />

      {/* Navigation */}
      <nav className="relative z-30 px-6 lg:px-16 py-4 flex items-center justify-between max-w-[100rem] mx-auto">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-[14px] bg-[#0f5238] flex items-center justify-center transition-all duration-500 group-hover:scale-105 group-hover:shadow-[0_0_20px_rgba(15,82,56,0.3)] shadow-sm">
            <Sprout className="w-5 h-5 text-[#b1f0ce]" />
          </div>
          <span className="text-2xl font-black text-[#191c1c] tracking-tighter font-display">{t('common.brand')}</span>
        </div>

        <div className="hidden md:flex items-center gap-10 bg-white/60 backdrop-blur-xl px-10 py-3 rounded-full border border-white shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
          {navKeys.map((item) => (
            <a
              key={item.key}
              href={item.href}
              onClick={(e) => {
                const target = document.querySelector(item.href)
                if (!target) {
                  e.preventDefault()
                  toast.success(`${t(item.key)} section coming soon!`)
                }
              }}
              className={`text-[11px] font-bold transition-colors uppercase tracking-[0.2em] ${
                activeSection === item.href.replace('#', '') 
                  ? 'text-[#0f5238] border-b-2 border-[#10b981]' 
                  : 'text-[#707973] hover:text-[#0f5238]'
              }`}
            >
              {t(item.key)}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/signup" className="text-[11px] font-bold text-[#707973] hover:text-[#0f5238] transition-colors uppercase tracking-[0.2em] px-4 py-2">{t('nav.register')}</Link>
          <Link href="/login">
            <button 
              className="px-8 py-3.5 bg-[#191c1c] text-white text-[11px] font-bold rounded-full hover:bg-[#0f5238] transition-all shadow-xl hover:shadow-[0_8px_30px_rgba(15,82,56,0.2)] flex items-center gap-2 uppercase tracking-[0.2em]"
              aria-label="Sign In to your account"
            >
              <LogIn className="w-4 h-4 text-[#b1f0ce]" />
              {t('nav.signIn')}
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Text Content */}
      <div className="relative z-20 flex flex-col items-center justify-center text-center px-4 pt-32 pb-24 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isLoaded ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/60 backdrop-blur-md text-[#0f5238] rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-10 border border-white shadow-[0_4px_20px_rgb(0,0,0,0.04)]"
        >
          <div className="relative w-2 h-2 flex items-center justify-center">
             <div className="w-2 h-2 bg-[#10b981] rounded-full absolute" />
             <div className="w-2 h-2 bg-[#10b981] rounded-full absolute animate-ping" />
          </div>
          {t('hero.badge')}
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl lg:text-[6.5rem] font-light text-[#191c1c] font-display leading-[0.95] mb-8 tracking-tighter"
        >
          {t('hero.title').split('\n').map((line, i) => (
            <span key={i} className="block">{line}</span>
          ))}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-lg md:text-xl text-[#707973] max-w-3xl mx-auto mb-16 leading-relaxed font-medium"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row gap-6 items-center justify-center w-full sm:w-auto"
        >
          <Link href="/signup" className="group flex items-center gap-4 px-10 py-5 bg-[#0f5238] text-white rounded-[2rem] text-[13px] font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-[0_20px_40px_rgba(15,82,56,0.3)] w-full sm:w-auto justify-center hover:scale-105">
            {t('hero.executeSetup')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href={dashboardPreviewHref} prefetch={false} className="group flex items-center gap-4 px-10 py-5 bg-white/60 backdrop-blur-md border border-white rounded-[2rem] text-[13px] font-bold text-[#191c1c] hover:bg-white transition-all shadow-[0_4px_20px_rgb(0,0,0,0.04)] uppercase tracking-[0.2em] w-full sm:w-auto justify-center hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
            <Activity className="w-4 h-4 text-[#10b981] group-hover:rotate-180 transition-transform duration-700" />
            {t('hero.systemPreview')}
          </Link>
        </motion.div>
      </div>

      {/* Hero Image Section - Completely Redesigned into a floating control center */}
      <div className="relative w-full px-6 lg:px-16 max-w-[100rem] mx-auto h-[60vh] md:h-[75vh] mb-20">
        <div className="w-full h-full rounded-[4rem] overflow-hidden relative border border-white/50 shadow-[0_30px_100px_rgba(15,82,56,0.15)] group group-hover:shadow-[0_30px_120px_rgba(15,82,56,0.2)] transition-shadow duration-1000">
          
          <Image
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Intelligent Farming Interface"
            fill
            className="object-cover transition-transform duration-[3000ms] group-hover:scale-105 opacity-90"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081310]/80 via-transparent to-transparent pointer-events-none" />
          
          {/* Main Overlay Frame */}
          <div className="absolute inset-4 md:inset-8 border border-white/20 rounded-[3rem] pointer-events-none" />

          {/* Floating Widget: Environmental Scan */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isLoaded ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-12 right-12 bg-white/10 backdrop-blur-2xl p-6 rounded-[2rem] border border-white/20 shadow-2xl w-[280px] hidden md:block"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-xl bg-[#10b981]/20 flex items-center justify-center">
                <CloudSun className="w-4 h-4 text-[#b1f0ce]" />
              </div>
              <div>
                <span className="block text-[8px] font-bold text-[#b1f0ce] uppercase tracking-widest leading-none">Sector E</span>
                <span className="block text-sm font-light text-white font-display mt-0.5">Atmosphere</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#a0aab2]">{t('hero.temp')}</span>
                <span className="text-xl font-light font-display text-white">
                  {sensors.temperature !== null ? sensors.temperature.toFixed(1) : '--'}<span className="text-xs text-[#a0aab2] ml-0.5">°C</span>
                </span>
              </div>
              <div className="flex justify-between items-end border-b border-white/10 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#a0aab2]">{t('hero.humidity')}</span>
                <span className="text-xl font-light font-display text-[#10b981]">
                  {sensors.humidity !== null ? sensors.humidity.toFixed(0) : '--'}<span className="text-xs text-[#10b981]/50 ml-0.5">%</span>
                </span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#a0aab2]">{t('hero.moisture')}</span>
                <span className="text-xl font-light font-display text-[#a3c4f3]">
                  {sensors.soil_moisture !== null ? sensors.soil_moisture.toFixed(0) : '--'}<span className="text-xs text-[#a3c4f3]/50 ml-0.5">%</span>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Floating Widget: Biological Status */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={isLoaded ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-12 left-12 bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] border border-white shadow-[0_20px_40px_rgba(0,0,0,0.1)] w-[260px] hidden lg:block"
          >
            <div className="flex items-center gap-3 mb-4">
               <div className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
               <h4 className="text-[10px] font-bold text-[#191c1c] uppercase tracking-widest leading-none">{t('hero.activeStream')}</h4>
            </div>
            <h3 className="text-3xl font-light font-display text-[#191c1c] leading-tight mb-4">Stable <br/>Biosphere</h3>
            <div className="w-full h-1 bg-gray-200 rounded-full mb-2">
               <div className="w-[94%] h-full bg-[#10b981] rounded-full shadow-[0_0_10px_#10b981]" />
            </div>
            <span className="text-[9px] font-bold text-[#a0aab2] uppercase tracking-widest">Aggregate Score 94%</span>
          </motion.div>

          {/* Central Holographic Target HUD */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40 mix-blend-screen hidden sm:block">
            <div className="w-[300px] h-[300px] rounded-full border border-white flex flex-col items-center justify-center relative">
               <div className="absolute inset-0 border-[0.5px] border-white rounded-full animate-[spin_30s_linear_infinite] border-t-transparent border-b-transparent" />
               <Crosshair className="w-12 h-12 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" strokeWidth={1} />
               <span className="absolute -top-6 text-[8px] font-mono text-white tracking-[0.3em]">LOC: 48°52&apos;N 12°38&apos;E</span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  )
}
