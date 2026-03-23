'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import { toast } from 'react-hot-toast'
import { 
  Warehouse, 
  TrendingUp, 
  Thermometer, 
  Droplets, 
  ShieldCheck, 
  ChevronRight,
  Activity,
  Sprout as SproutIcon,
  LayoutGrid,
  MapPin,
  Maximize2,
  Trash2,
  Clock,
  Droplet,
  Terminal,
  AlertTriangle,
  CloudRain,
  Gauge,
  Sun
} from 'lucide-react'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { useSearchParams } from 'next/navigation'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts'
import { formatDateTime } from '@/lib/api'

export default function FarmManagementPage() {
  const { t } = useLanguage()
  const { farm, createFarm, resetFarm, isLoading, updateZone, triggerIrrigation, weather } = useFarm()
  const searchParams = useSearchParams()
  const zoneId = searchParams.get('zone')
  
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    size: 0,
    crops: ['Maize'],
    location: '',
    targetYield: 1000 // New field
  })

  const selectedZone = useMemo(() => 
    farm?.zones.find(z => z.id === zoneId) || farm?.zones[0],
  [farm, zoneId])

  const chartData = useMemo(() => {
    if (!selectedZone?.sensorLog) return []
    return [...selectedZone.sensorLog].reverse().map(log => ({
      time: new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      value: log.value,
      type: log.sensor_type
    }))
  }, [selectedZone])

  const moistureData = chartData.filter(d => d.type === 'soil_moisture')
  const tempData = chartData.filter(d => d.type === 'temperature')
  const lightData = chartData.filter(d => d.type === 'light')
  const pressureData = chartData.filter(d => d.type === 'pressure')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.size || !formData.location) {
      return
    }
    // Pass targetYield to createFarm
    createFarm(formData.name, formData.size, formData.crops, formData.location, formData.targetYield)
    setIsCreating(false)
  }

  if (isLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('farmManagement.syncing')}</div>

  if (!farm && !isCreating) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="w-24 h-24 bg-[#0f5238] rounded-[2rem] flex items-center justify-center shadow-2xl shadow-[#0f5238]/20">
          <Warehouse className="w-12 h-12 text-white" />
        </div>
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight">{t('farmManagement.systemOffline')}</h1>
          <p className="text-[#707973] font-bold max-w-sm">{t('farmManagement.initializeDesc')}</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-[#0f5238] text-white px-10 py-4 rounded-2xl font-black font-display text-sm shadow-xl shadow-[#0f5238]/20 hover:scale-[0.98] transition-all flex items-center gap-3"
        >
          <Activity className="w-5 h-5" />
          {t('farmManagement.initializeBtn')}
        </button>
      </div>
    )
  }

  if (isCreating) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-[3rem] p-12 shadow-sm border border-[#eceeed] animate-in slide-in-from-bottom-8 duration-700">
        <h2 className="text-3xl font-black text-[#0f5238] font-display mb-8">{t('farmManagement.setup')}</h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          <input 
            type="text" 
            placeholder={t('farmManagement.farmName')}
            className="w-full bg-[#f8faf9] border border-[#eceeed] rounded-2xl px-6 py-4 font-bold"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
          <input 
            type="text" 
            placeholder={t('farmManagement.location')}
            className="w-full bg-[#f8faf9] border border-[#eceeed] rounded-2xl px-6 py-4 font-bold"
            value={formData.location}
            onChange={e => setFormData({...formData, location: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-6">
            <input 
              type="number" 
              placeholder={t('farmManagement.area')}
              className="w-full bg-[#f8faf9] border border-[#eceeed] rounded-2xl px-6 py-4 font-bold"
              value={formData.size || ''}
              onChange={e => setFormData({...formData, size: Number(e.target.value)})}
            />
            <select 
              className="w-full bg-[#f8faf9] border border-[#eceeed] rounded-2xl px-6 py-4 font-bold"
              value={formData.crops[0]}
              onChange={e => setFormData({...formData, crops: [e.target.value]})}
            >
              <option>{t('commonUI.maize')}</option>
              <option>{t('commonUI.coffee')}</option>
              <option>{t('commonUI.tomato')}</option>
            </select>
          </div>
          <input 
            type="number" 
            placeholder={t('farmManagement.targetYield')}
            className="w-full bg-[#f8faf9] border border-[#eceeed] rounded-2xl px-6 py-4 font-bold"
            value={formData.targetYield || ''}
            onChange={e => setFormData({...formData, targetYield: Number(e.target.value)})}
          />
          <button type="submit" className="w-full bg-[#0f5238] text-white py-4 rounded-2xl font-black font-display uppercase tracking-widest">
            {t('farmManagement.deploy')}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="w-full space-y-10 pb-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-[#10b981]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase">{t('farmManagement.liveBiosphere')}: {t('commonUI.node')} {selectedZone?.id}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{selectedZone?.name}</h1>
          <div className="flex items-center gap-4 mt-4 text-[10px] font-black uppercase tracking-widest">
             <div className="p-2 bg-white border border-[#eceeed] rounded-xl flex items-center gap-2">
               <MapPin className="w-3 h-3 text-[#10b981]" /> {farm?.location}
             </div>
             <div className="p-2 bg-[#dcfce7] text-[#0f5238] rounded-xl flex items-center gap-2">
               <SproutIcon className="w-3 h-3" /> {selectedZone?.cropType}
             </div>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => triggerIrrigation(selectedZone!.id)}
            className="bg-[#0f5238] text-white px-8 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-[#0f5238]/20 flex items-center gap-3 hover:scale-105 transition-all"
          >
            <Droplets className="w-4 h-4" /> Trigger Hydration
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Core Metrics Visualizer */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Moisture', val: selectedZone?.soilMoisture, unit: '%', icon: Droplets, color: 'text-blue-500' },
              { label: 'Temperature', val: selectedZone?.temperature, unit: '°C', icon: Thermometer, color: 'text-orange-500' },
              { label: 'Light', val: selectedZone?.lightLevel, unit: '%', icon: Sun, color: 'text-yellow-500' },
              { label: 'Pressure', val: selectedZone?.pressure, unit: 'hPa', icon: Gauge, color: 'text-emerald-500' }
            ].map((m) => (
              <div key={m.label} className="bg-white p-6 rounded-[2rem] border border-[#eceeed] shadow-sm group hover:border-[#10b981] transition-all">
                <p className="text-[8px] font-black text-[#707973] uppercase tracking-[0.2em] mb-4">{m.label}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-black font-display text-[#191c1c]">{m.val?.toFixed(1)}</span>
                  <span className="text-xs font-bold text-[#b3cdbd]">{m.unit}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#191c1c] rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#10b981] to-transparent" />
              <div className="flex items-center justify-between mb-8">
                 <div>
                    <h3 className="text-xl font-black text-white font-display">{t('farmManagement.telemetryHub')}</h3>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">{t('farmManagement.realTimePropagation', { node: selectedZone?.id || '' })}</p>
                 </div>
                 {weather && (
                   <div className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10">
                     <CloudRain className="w-4 h-4 text-[#10b981]" />
                     <span className="text-[10px] font-black text-white uppercase tracking-widest">{t('farmManagement.precipitationForecast')}: {weather.daily.precipitation_sum[0]}mm</span>
                   </div>
                 )}
              </div>

             <div className="h-[350px] w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={moistureData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                    <XAxis dataKey="time" stroke="#ffffff33" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis stroke="#ffffff33" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#191c1c', border: '1px solid #ffffff14', borderRadius: '12px', fontSize: '10px' }}
                      itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#10b981" 
                      fillOpacity={1} 
                      fill="url(#colorValue)" 
                      strokeWidth={3}
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Intelligence Sidebar */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
           <div className={`p-10 rounded-[3rem] shadow-xl relative overflow-hidden transition-all ${
             selectedZone?.status === 'critical' ? 'bg-red-600' : 
             selectedZone?.status === 'warning' ? 'bg-orange-500' : 'bg-[#0f5238]'
           }`}>
              <div className="absolute -right-10 -bottom-10 opacity-20 transform rotate-12">
                 <ShieldCheck className="w-40 h-40 text-white" />
              </div>
              <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em] mb-2">Node Vitality Index</p>
              <div className="flex items-baseline gap-2 text-white mb-6">
                 <span className="text-6xl font-black font-display tracking-tighter">{selectedZone?.healthScore}</span>
                 <span className="text-xl font-bold opacity-50">%</span>
              </div>
              <div className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                 <p className="text-xs font-bold text-white leading-relaxed">{selectedZone?.healthReason}</p>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <h3 className="text-xl font-black text-[#0f5238] font-display mb-6 flex items-center gap-2">
                <Terminal className="w-5 h-5" /> Local Log
              </h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                 {selectedZone?.sensorLog?.slice(0, 15).map((log, i) => (
                   <div key={i} className="flex justify-between items-center p-3 bg-[#f8faf9] rounded-xl border border-[#eceeed] text-[10px] font-mono">
                      <div>
                        <span className="text-[#10b981] font-black uppercase">{log.sensor_type}</span>
                        <p className="text-[#707973] mt-0.5">{new Date(log.created_at).toLocaleTimeString()}</p>
                      </div>
                      <span className="text-[#191c1c] font-black">{log.value.toFixed(2)}</span>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <h3 className="text-xl font-black text-[#0f5238] font-display mb-4">Spatial Comparison</h3>
              <div className="space-y-4">
                 {farm?.zones.map(z => (
                   <div key={z.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-[#f8faf9] cursor-pointer" onClick={() => window.history.pushState({}, '', `?zone=${z.id}`)}>
                      <div className="flex items-center gap-3">
                         <div className={`w-2 h-2 rounded-full ${z.status === 'healthy' ? 'bg-[#10b981]' : 'bg-red-500'}`} />
                         <span className="text-xs font-black uppercase text-[#191c1c]">Node {z.id}</span>
                      </div>
                      <span className="text-xs font-black text-[#707973]">{z.healthScore}%</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}

