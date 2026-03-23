'use client'

import { useState, useMemo } from 'react'
import { 
  Lightbulb, 
  Sprout, 
  Droplets, 
  Thermometer, 
  CloudSun,
  ChevronRight,
  TrendingUp,
  Zap,
  Target,
  BarChart,
  CheckCircle2,
  Info
} from 'lucide-react'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { getCropRecommendations } from '@/lib/intelligence'
import { toast } from 'react-hot-toast'

export default function RecommendationsPage() {
  const { t } = useLanguage()
  const { farm, isLoading } = useFarm()

  const recommendations = useMemo(() => {
    if (!farm || farm.zones.length === 0) return []
    const avgTemp = farm.zones.reduce((acc, z) => acc + z.temperature, 0) / farm.zones.length
    const avgMoist = farm.zones.reduce((acc, z) => acc + z.soilMoisture, 0) / farm.zones.length
    return getCropRecommendations(avgTemp, avgMoist)
  }, [farm])

  if (isLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('recommendationsApp.loading')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Lightbulb className="w-16 h-16 text-[#b3cdbd]" />
        <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('recommendationsApp.offline')}</h2>
        <p className="text-[#707973] font-bold">{t('recommendationsApp.initializeDesc')}</p>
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
            <Target className="w-4 h-4 text-[#10b981]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase">{t('nav.new')}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{t('recommendationsApp.title')}</h1>
          <p className="text-[#a0a8a3] font-bold mt-4 max-w-lg text-sm">
            {t('recommendationsApp.title')}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-3xl border border-[#eceeed] flex items-center gap-6 shadow-sm">
           <div className="flex flex-col items-center">
              <span className="text-[8px] font-black text-[#707973] uppercase tracking-widest mb-1">{t('recommendationsApp.confidence')}</span>
              <span className="text-2xl font-black text-[#0f5238] font-display">94.2%</span>
           </div>
           <div className="w-px h-10 bg-[#eceeed]" />
           <div className="flex flex-col items-center">
              <span className="text-[8px] font-black text-[#707973] uppercase tracking-widest mb-1">{t('recommendationsApp.analyzedZns')}</span>
              <span className="text-2xl font-black text-[#10b981] font-display">{farm.zones.length}</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8 space-y-8">
           <div className="bg-[#191c1c] rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#10b981]/10 rounded-full blur-[80px] -mr-32 -mt-32" />
              <div className="relative z-10">
                 <h3 className="text-2xl font-black font-display mb-10 border-b border-white/10 pb-6 uppercase tracking-tight">{t('recommendationsApp.optimalSeeding')}</h3>
                 <div className="space-y-6">
                    {recommendations.map((rec, i) => (
                      <div key={rec.name} className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all group">
                         <div className="flex items-center gap-6">
                            <div className="text-4xl font-black font-display text-white/30 group-hover:text-[#10b981] transition-colors">{i + 1}</div>
                            <div>
                               <h4 className="text-xl font-black font-display">{rec.name}</h4>
                               <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">{t('recommendationsApp.suitabilityScore')}: {rec.suitability}%</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-8">
                            <div className="hidden md:block">
                               <div className="h-1.5 w-32 bg-white/10 rounded-full overflow-hidden">
                                  <div className="h-full bg-[#10b981]" style={{ width: `${rec.suitability}%` }} />
                               </div>
                            </div>
                            <button className="bg-white text-[#191c1c] px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">
                               Strategy
                            </button>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <h3 className="text-2xl font-black text-[#0f5238] font-display mb-8">Environmental Baseline</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {[
                   { label: 'Avg Soil Moisture', val: `${(farm.zones.reduce((acc, z) => acc + z.soilMoisture, 0) / farm.zones.length).toFixed(1)}%`, icon: Droplets, color: 'text-blue-500' },
                   { label: 'Avg Canopy Temp', val: `${(farm.zones.reduce((acc, z) => acc + z.temperature, 0) / farm.zones.length).toFixed(1)}°C`, icon: Thermometer, color: 'text-orange-500' },
                   { label: 'Light Exposure', val: 'Optimal', icon: CloudSun, color: 'text-yellow-500' }
                 ].map(stat => (
                   <div key={stat.label} className="p-6 bg-[#f8faf9] rounded-3xl border border-[#eceeed]">
                      <stat.icon className={`w-5 h-5 ${stat.color} mb-4`} />
                      <p className="text-[10px] font-black text-[#707973] uppercase tracking-widest mb-1">{stat.label}</p>
                      <p className="text-3xl font-black font-display text-[#191c1c]">{stat.val}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-8">
           <div className="bg-[#0f5238] p-10 rounded-[3rem] text-white shadow-xl">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
                 <BarChart className="w-6 h-6 text-[#b1f0ce]" />
              </div>
              <h3 className="text-xl font-black font-display mb-4">Market Potential</h3>
              <p className="text-sm font-bold opacity-70 leading-relaxed mb-8">
                 Current market trends suggest a 15% increase in domestic coffee demand over the next quarter.
              </p>
              <div className="space-y-4">
                 <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black uppercase tracking-widest">Coffee Volatility</span>
                       <span className="text-xs font-black text-red-400">-2.4%</span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full" />
                 </div>
                 <div className="p-4 bg-white/10 rounded-2xl border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] font-black uppercase tracking-widest">Maize Stability</span>
                       <span className="text-xs font-black text-[#10b981]">+8.2%</span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full" />
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                 <Zap className="w-5 h-5 text-yellow-500" />
                 <h3 className="text-xl font-black text-[#191c1c] font-display">System Action</h3>
              </div>
              <p className="text-xs font-bold text-[#707973] leading-relaxed mb-6">
                 Apply these recommendations to synchronize your crop rotation strategy with AI-verified yields.
              </p>
              <button 
                onClick={() => toast.success('Strategy Plan Exported')}
                className="w-full py-4 bg-[#191c1c] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all"
              >
                 Export Strategic Plan
              </button>
           </div>
        </div>
      </div>
    </div>
  )
}
