'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { RefreshCcw, ArrowRight } from 'lucide-react'
import { AreaChart, Area, Tooltip, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { useLanguage } from '@/contexts/LanguageContext'

interface HourlySlot { time: string; temp: number }

export default function DashboardSection() {
  const { t } = useLanguage()
  const [chartData, setChartData] = useState<HourlySlot[]>([])
  const [view, setView] = useState<'week' | 'month'>('week')
  const analyticsHref = '/login?next=%2Fdashboard%2Fanalytics'

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=9.03&longitude=38.74&hourly=temperature_2m&timezone=Africa%2FAddis_Ababa&forecast_days=7'
    )
      .then((r) => r.json())
      .then((d) => {
        const raw: HourlySlot[] = d.hourly.time.map((t: string, i: number) => ({
          time: t.slice(11, 16),
          temp: d.hourly.temperature_2m[i],
        }))
        setChartData(view === 'week' ? raw.slice(0, 48) : raw)
      })
      .catch(() => {
        setChartData(
          Array.from({ length: 48 }, (_, i) => ({
            time: `${String(i % 24).padStart(2, '0')}:00`,
            temp: 18 + Math.sin(i / 3) * 6 + Math.sin(i * 12.9898) * 2,
          }))
        )
      })
  }, [view])

  const latestTemp = chartData.length ? chartData[chartData.length - 1]?.temp : null

  return (
    <section id="services" className="relative w-full bg-[#f8faf9] py-32 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Soft atmospheric background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#10b981]/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#0f5238]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-[90rem] mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24 relative z-10">
        
        {/* Left Side: Text and CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:w-1/3"
        >
          <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-8 border border-white group hover:rotate-12 transition-transform duration-500">
             <RefreshCcw className="text-[#10b981] w-6 h-6" />
          </div>
          <h2 className="text-4xl lg:text-5xl lg:leading-tight font-display font-light text-[#191c1c] mb-8 tracking-tight">
            {t('dashboardSection.title').split('\n').map((line, i) => (
              <span key={i} className="block">{line}</span>
            ))}
          </h2>
          <div className="w-12 h-0.5 bg-[#10b981]/30 mb-8" />
          
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 shadow-sm border border-white mb-10">
            <div className="flex justify-between items-center text-[13px] font-bold mb-4">
               <span className="text-[#a0aab2] uppercase tracking-[0.2em]">{t('dashboardSection.liveTemp')}</span>
               <span className="text-[#191c1c] font-display text-lg">
                 {latestTemp !== null ? `${Math.round(latestTemp)}°C` : '—'}
               </span>
            </div>
            <div className="flex justify-between items-center text-[13px] font-bold">
               <span className="text-[#a0aab2] uppercase tracking-[0.2em]">{t('dashboardSection.sourceStream')}</span>
               <span className="text-[#10b981] flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                 {t('dashboardSection.openMeteo')}
               </span>
            </div>
          </div>
          
          <Link
            href={analyticsHref}
            prefetch={false}
            className="group flex items-center gap-4 px-8 py-4 bg-[#191c1c] text-white rounded-full text-[13px] font-bold uppercase tracking-[0.15em] shadow-xl hover:shadow-2xl hover:bg-[#0f5238] hover:scale-[1.02] transition-all duration-300 w-fit"
          >
            {t('dashboardSection.executeReport')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* Right Side: Live Chart */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="lg:w-2/3 w-full bg-white/80 backdrop-blur-2xl rounded-[3rem] p-10 lg:p-12 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
            <div>
              <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight">{t('dashboardSection.weatherChart')}</h3>
              <p className="text-[#a0aab2] text-xs font-bold uppercase tracking-widest mt-2">{t('dashboardSection.localForecast')}</p>
            </div>
            <div className="flex gap-2 bg-gray-50/80 p-1.5 rounded-full border border-gray-100">
              <button
                onClick={() => setView('week')}
                className={`text-[11px] font-bold transition-all duration-300 px-6 py-2 rounded-full uppercase tracking-wider ${view === 'week' ? 'bg-white text-[#191c1c] shadow-sm' : 'text-[#a0aab2] hover:text-[#191c1c]'}`}
              >
                {t('dashboardSection.week')}
              </button>
              <button
                onClick={() => setView('month')}
                className={`text-[11px] font-bold transition-all duration-300 px-6 py-2 rounded-full uppercase tracking-wider ${view === 'month' ? 'bg-white text-[#191c1c] shadow-sm' : 'text-[#a0aab2] hover:text-[#191c1c]'}`}
              >
                {t('dashboardSection.month')}
              </button>
            </div>
          </div>
          
            <div className="relative h-[320px] w-full mt-4 -mx-2">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tempGradSection" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '13px', fontWeight: '600', background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(8px)', color: '#191c1c' }}
                  />
                  <XAxis dataKey="time" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#a0aab2' }} />
                  <Area
                    type="monotone"
                    dataKey="temp"
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="url(#tempGradSection)"
                    dot={false}
                    activeDot={{ r: 6, fill: '#10b981', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex flex-col justify-end gap-2 px-4 pb-4">
                <div className="flex items-end gap-3 h-full">
                  {[60, 45, 75, 50, 85, 40, 65, 55, 70, 45].map((h, i) => (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 1, delay: i * 0.1, repeat: Infinity, repeatType: 'reverse' }}
                      className="flex-1 bg-gray-100 rounded-t-lg"
                    />
                  ))}
                </div>
                <div className="h-4 bg-gray-50 rounded-full w-full animate-pulse" />
              </div>
            )}

            {/* Floating Info Pill */}
            {latestTemp !== null && (
              <div className="absolute top-[5%] right-[10%] bg-white/90 backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl border border-white/50 pointer-events-none flex flex-col gap-1">
                <span className="text-[#10b981] text-[9px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                  {t('dashboardSection.live')}
                </span>
                <span className="text-2xl font-light font-display text-[#191c1c] tracking-tight">{Math.round(latestTemp)}°C</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
