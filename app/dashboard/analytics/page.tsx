'use client'

import { useEffect, useState, useMemo } from 'react'
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts'
import { 
  BarChart3, TrendingUp, Activity, Calendar, 
  Download, Filter, Zap, Thermometer, ChevronRight, Mic,
  DollarSign, Sprout
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'
import VoiceAI from '@/components/VoiceAI'

const COLORS = ['#0f5238', '#10b981', '#2d6a4f', '#52b788', '#b1f0ce']

const TOOLTIP_STYLE = {
  borderRadius: '16px', border: 'none',
  boxShadow: '0 10px 30px -5px rgba(0,0,0,0.12)',
  fontWeight: '800', fontSize: '12px',
  background: '#ffffff',
}

export default function AnalyticsPage() {
  const { t } = useLanguage()
  const { farm, isLoading: farmLoading } = useFarm()
  const [showVoice, setShowVoice] = useState(false)

  const stats = useMemo(() => {
    if (!farm) return null
    const totalYield = farm.zones.reduce((acc, z) => acc + z.predictedYield, 0)
    const totalTargetYield = farm.zones.reduce((acc, z) => acc + z.targetYield, 0)
    const yieldGap = totalTargetYield - totalYield
    const totalRevenue = farm.zones.reduce((acc, z) => acc + z.revenue, 0)
    const avgMoisture = farm.zones.reduce((acc, z) => acc + z.soilMoisture, 0) / farm.zones.length
    const avgTemp = farm.zones.reduce((acc, z) => acc + z.temperature, 0) / farm.zones.length
    return { totalYield, totalTargetYield, yieldGap, totalRevenue, avgMoisture, avgTemp }
  }, [farm])

  const zoneData = useMemo(() => {
    if (!farm) return []
    return farm.zones.map(z => ({
      name: `Zone ${z.id}`,
      yield: z.predictedYield,
      target: z.targetYield,
      revenue: z.revenue,
      moisture: z.soilMoisture
    }))
  }, [farm])

  const cropDistribution = useMemo(() => {
    if (!farm) return []
    const dist: Record<string, number> = {}
    farm.zones.forEach(z => {
      dist[z.cropType] = (dist[z.cropType] || 0) + z.size
    })
    return Object.entries(dist).map(([name, value]) => ({ name, value }))
  }, [farm])

  if (farmLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('analytics.loading')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <BarChart3 className="w-16 h-16 text-[#b3cdbd]" />
        <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('analytics.offline')}</h2>
        <p className="text-[#707973] font-bold">{t('analytics.initialize')}</p>
        <a href="/dashboard/farm" className="bg-[#0f5238] text-white px-8 py-3 rounded-2xl font-black font-display text-sm">{t('dashboard.recalibrate')}</a>
      </div>
    )
  }

  return (
    <div className="w-full space-y-10 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-[#0f5238]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase font-display">{t('analytics.titleBadge')}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{t('analytics.titleMain')}</h1>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => setShowVoice(v => !v)}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black font-display text-xs uppercase tracking-widest transition-all border shadow-sm ${showVoice ? 'bg-[#0f5238] text-white border-[#0f5238] shadow-[#0f5238]/20 shadow-xl' : 'bg-white text-[#0f5238] border-[#eceeed] hover:bg-[#f8faf9]'}`}
          >
            <Mic className="w-4 h-4" />
            Voice AI
          </button>
          <button
            onClick={() => toast.success('Exporting harvest manifest...')}
            className="bg-[#0f5238] text-white px-8 py-3 rounded-2xl font-black font-display text-sm shadow-xl shadow-[#0f5238]/20 hover:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Protocol
          </button>
        </div>
      </header>

      {showVoice && <VoiceAI onClose={() => setShowVoice(false)} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Yield Performance', val: `${stats?.totalYield.toLocaleString()} / ${stats?.totalTargetYield.toLocaleString()}`, icon: Sprout, detail: `Gap: ${stats?.yieldGap.toLocaleString()} Tons`, color: stats?.yieldGap! > 0 ? 'text-orange-600' : 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Aggregate Revenue', val: `$${stats?.totalRevenue.toLocaleString()}`, icon: DollarSign, detail: 'Projected market cap', color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Avg Soil Hydration', val: `${stats?.avgMoisture.toFixed(1)}%`, icon: Zap, detail: 'Saturation index', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Thermal Profile', val: `${stats?.avgTemp.toFixed(1)}°C`, icon: Thermometer, detail: 'Within optimal range', color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white rounded-[2rem] p-8 shadow-sm border border-[#eceeed] group hover:border-[#0f5238]/30 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${kpi.bg} ${kpi.color}`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <TrendingUp className="w-4 h-4 text-[#10b981]" />
            </div>
            <p className="text-[10px] font-black text-[#707973] uppercase tracking-widest mb-1">{kpi.label}</p>
            <p className="text-3xl font-black font-display text-[#191c1c] tracking-tight">{kpi.val}</p>
            <p className="text-[10px] font-bold text-[#b3cdbd] mt-2 uppercase tracking-wide">{kpi.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Yield and Revenue per Zone */}
        <div className="col-span-12 lg:col-span-8 bg-white rounded-[3rem] p-10 shadow-sm border border-[#eceeed]">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-2xl font-black text-[#0f5238] font-display">Zone Performance Matrix</h3>
              <p className="text-xs text-[#707973] font-bold uppercase tracking-widest mt-1">Yield vs Revenue Segmentation</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={zoneData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barGap={12}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f2f4f3" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: '#b3cdbd' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fontWeight: 700, fill: '#b3cdbd' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="yield" name="Actual Yield" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="target" name="Target Yield" fill="#b3cdbd" radius={[6, 6, 0, 0]} />
              <Bar dataKey="revenue" name="Revenue ($)" fill="#0f5238" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Crop Distribution Pie */}
        <div className="col-span-12 lg:col-span-4 bg-white rounded-[3rem] p-10 shadow-sm border border-[#eceeed] flex flex-col">
          <h3 className="text-2xl font-black text-[#0f5238] font-display mb-2">Area Allocation</h3>
          <p className="text-xs text-[#707973] font-bold uppercase tracking-widest mb-8">Crop diversity by hectares</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={cropDistribution}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={90}
                paddingAngle={8}
                dataKey="value"
                strokeWidth={0}
              >
                {cropDistribution.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-4 mt-auto pt-8 border-t border-[#f2f4f3]">
            {cropDistribution.map((d, i) => (
              <div key={i} className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                <span className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  {d.name}
                </span>
                <span className="text-[#191c1c]">{d.value} ha</span>
              </div>
            ))}
          </div>
        </div>

        {/* Moisture Variance Overlay */}
        <div className="col-span-12 bg-white rounded-[3rem] p-10 shadow-sm border border-[#eceeed]">
          <div className="flex items-center gap-3 mb-8">
             <Activity className="w-5 h-5 text-[#10b981]" />
             <h3 className="text-2xl font-black text-[#0f5238] font-display">Hydration Signal Propagation</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={zoneData}>
              <defs>
                <linearGradient id="gMoisture" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f2f4f3" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: '#b3cdbd' }} />
              <YAxis tick={{ fontSize: 10, fontWeight: 700, fill: '#b3cdbd' }} domain={[0, 100]} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="moisture" name="Soil Moisture (%)" stroke="#3b82f6" strokeWidth={3} fill="url(#gMoisture)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
