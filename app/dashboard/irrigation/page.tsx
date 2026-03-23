'use client'

import { useState, useMemo } from 'react'
import { 
  Droplets, 
  Droplet,
  CloudRain, 
  Wind, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  TrendingDown,
  Activity,
  Zap,
  Waves,
  Gauge,
  Clock,
  Settings,
  ShieldCheck,
  Settings2
} from 'lucide-react'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { getIrrigationAdvice } from '@/lib/intelligence'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'
import Image from 'next/image'

export default function IrrigationPage() {
  const { t } = useLanguage()
  const { farm, isLoading, triggerIrrigation, weather } = useFarm()

  const advice = useMemo(() => {
    if (!farm || farm.zones.length === 0) return null
    const avgMoist = farm.zones.reduce((acc, z) => acc + z.soilMoisture, 0) / farm.zones.length
    return getIrrigationAdvice(avgMoist, weather)
  }, [farm, weather])

  if (isLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('irrigationCtrl.loading')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Waves className="w-16 h-16 text-[#b3cdbd]" />
        <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('irrigationCtrl.offline')}</h2>
        <p className="text-[#707973] font-bold">{t('irrigationCtrl.initializeDesc')}</p>
        <a href="/dashboard/farm" className="bg-[#0f5238] text-white px-8 py-3 rounded-2xl font-black font-display text-sm">{t('dashboard.recalibrate')}</a>
      </div>
    )
  }

  return (
    <div className="w-full space-y-10 pb-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-4 h-4 text-[#10b981]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase text-xs">{t('irrigationCtrl.titleBadge')}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{t('irrigationCtrl.title')}</h1>
        </div>
        
        <div className="flex gap-4">
           {farm.zones.map(z => (
             <button 
               key={z.id}
               onClick={() => {
                 triggerIrrigation(z.id)
                 toast.success(`${t('commonUI.zone')} ${z.name} Pulse Deployed`, {
                   style: { borderRadius: '12px', background: '#191c1c', color: '#fff' }
                 })
               }}
               className="bg-[#0f5238] text-white px-6 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-[#0f5238]/10 hover:scale-105 transition-all flex items-center gap-2"
             >
                <Zap className="w-3 h-3" /> {t('commonUI.zone')} {z.name}
             </button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Recommendation Hub */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
           <div className={`p-12 rounded-[3.5rem] relative overflow-hidden shadow-2xl transition-all ${
             advice?.action === 'Water Now' ? 'bg-[#0f5238]' : 
             advice?.action === 'Delay' ? 'bg-orange-600' : 'bg-[#191c1c]'
           }`}>
              <div className="absolute -right-20 -bottom-20 opacity-10">
                 <Droplets className="w-64 h-64 text-white" />
              </div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                 <div className="w-40 h-40 rounded-[2.5rem] bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                    <Droplet className="w-20 h-20 text-white animate-bounce" />
                 </div>
                 
                 <div className="flex-1 space-y-4 text-center md:text-left text-white">
                    <p className="text-[10px] uppercase font-black tracking-[0.3em] opacity-60">System Recommendation</p>
                    <h2 className="text-5xl font-black font-display tracking-tighter uppercase">{advice?.action}</h2>
                    <div className="p-5 bg-white/10 rounded-2xl border border-white/10">
                       <p className="text-sm font-bold opacity-90 leading-relaxed font-mono">
                          {advice?.reason}
                       </p>
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <h3 className="text-2xl font-black text-[#0f5238] font-display mb-8">Hydration Matrix</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {farm.zones.map(z => (
                   <div key={z.id} className="p-6 bg-[#f8faf9] rounded-[2.5rem] border border-[#eceeed] group hover:border-[#0f5238] transition-all">
                      <div className="flex justify-between items-center mb-4">
                         <span className="text-[10px] font-black uppercase tracking-widest text-[#707973]">Sector {z.name}</span>
                         <div className={`w-2 h-2 rounded-full ${z.soilMoisture < 40 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                      </div>
                      <div className="flex items-baseline gap-1 mb-4">
                         <span className="text-4xl font-black font-display text-[#191c1c]">{z.soilMoisture.toFixed(1)}%</span>
                         <span className="text-[10px] font-black text-[#b3cdbd]">VMC</span>
                      </div>
                      <div className="h-1.5 bg-[#eceeed] rounded-full overflow-hidden">
                         <div className="h-full bg-[#10b981]" style={{ width: `${z.soilMoisture}%` }} />
                      </div>
                      <p className="mt-4 text-[8px] font-black uppercase text-[#707973] tracking-widest leading-loose">
                         Last Hydrated:<br />
                         <span className="text-[#191c1c]">{z.lastIrrigation ? new Date(z.lastIrrigation).toLocaleTimeString() : 'No Data'}</span>
                      </p>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Sidebar Controls */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
           <div className="bg-[#191c1c] p-10 rounded-[3rem] text-white shadow-xl border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                 <Wind className="w-20 h-20" />
              </div>
              <h3 className="text-xl font-black font-display mb-6">Pressure Sync</h3>
              <div className="space-y-6">
                 {farm.zones.map(z => (
                   <div key={z.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                      <div>
                         <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">Node {z.id}</p>
                         <p className="text-lg font-black font-display">{z.pressure} <span className="text-[8px] opacity-40">hPa</span></p>
                      </div>
                      <div className="text-right">
                         <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">Humidity</p>
                         <p className="text-lg font-black font-display text-[#10b981]">{z.humidity}%</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <h3 className="text-xl font-black text-[#0f5238] font-display mb-6">System Health</h3>
              <div className="space-y-4">
                 {[
                   { label: 'Flow Consistency', val: '98%', status: 'nominal' },
                   { label: 'Valve Latency', val: '12ms', status: 'optimal' },
                   { label: 'Leak Detection', val: 'None', status: 'secure' }
                 ].map((stat) => (
                   <div key={stat.label} className="flex justify-between items-center p-4 bg-[#f8faf9] rounded-2xl border border-[#eceeed]">
                      <div>
                         <p className="text-[8px] font-black text-[#707973] uppercase tracking-widest">{stat.label}</p>
                         <p className="text-sm font-black text-[#191c1c]">{stat.val}</p>
                      </div>
                      <span className="text-[8px] font-black uppercase text-[#10b981] tracking-tighter">{stat.status}</span>
                   </div>
                 ))}
              </div>
              <button 
                onClick={() => toast.success('Recalibration Sequence Initiated')}
                className="w-full mt-6 py-4 rounded-2xl border-2 border-dashed border-[#eceeed] text-[10px] font-black uppercase tracking-widest text-[#707973] hover:bg-[#f8faf9] transition-all"
              >
                 Recalibrate Hydraulic Core
              </button>
           </div>
        </div>
      </div>
    </div>
  )
}
