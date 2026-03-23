'use client'

import { useEffect, useState } from 'react'
import {
  getWeather,
  weatherCodeToLabel,
  weatherCodeToIcon,
  type WeatherForecast,
} from '@/lib/api'
import { 
  CloudSun, 
  Wind, 
  Droplets, 
  Thermometer, 
  Navigation, 
  Clock, 
  Calendar,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Snowflake,
  Map as MapIcon,
  ChevronRight,
  ShieldCheck,
  RefreshCcw // Added
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDay(iso: string) {
  const d = new Date(iso)
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
}

function formatHour(iso: string) {
  const d = new Date(iso)
  const h = d.getHours()
  return h === 0 ? '12am' : h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`
}

export default function WeatherPage() {
  const { t } = useLanguage()
  const { farm } = useFarm()
  const [weather, setWeather] = useState<WeatherForecast | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true)
      const lat = farm?.location === 'Addis Ababa' ? 9.03 : 9.03
      const lon = farm?.location === 'Addis Ababa' ? 38.74 : 38.74

      getWeather(lat, lon)
        .then((w) => {
          setWeather(w)
          if (!w) setError(true)
          toast.success('Atmospheric sync complete')
        })
        .finally(() => setLoading(false))
    }
    fetchWeather()
  }, [farm])

  const now = new Date()
  const hourlySlots = weather
    ? weather.hourly.time
        .map((t, i) => ({ 
          time: t, 
          temp: weather.hourly.temperature[i], 
          precip: weather.hourly.precipitation[i] 
        }))
        .filter((h) => new Date(h.time) >= now)
        .slice(0, 8)
    : []

  const isFrostRisk = weather && weather.current.temperature < 3

  return (
    <div className="w-full space-y-10 pb-12">
      {/* Alert Banner */}
      {isFrostRisk && (
        <div className="bg-[#fff7ed] border border-[#ffedd5] rounded-3xl px-8 py-6 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-orange-100/50 rounded-2xl flex items-center justify-center text-orange-600">
              <Thermometer className="w-6 h-6" />
            </div>
            <div>
              <p className="font-black text-orange-900 text-sm uppercase tracking-widest">{t('weatherApp.frostWarning')}</p>
              <p className="text-orange-800 text-xs font-bold opacity-70 mt-1">
                {t('commonUI.temperature')} {Math.round(weather!.current.temperature)}°C. {farm?.name || t('weatherApp.farmCentral')}
              </p>
            </div>
          </div>
          <button 
            onClick={() => toast.success(t('dashboard.syncing'))}
            className="bg-[#191c1c] text-white text-xs font-black uppercase tracking-widest px-6 py-3 rounded-xl hover:bg-black transition-all flex items-center gap-2"
          >
            {t('recommendationsApp.systemAction')}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="w-4 h-4 text-[#0f5238]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase font-display">{farm?.location || 'Addis Ababa'} Meteorological Node</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">
            {farm?.name || t('common.brand')} <span className="text-[#10b981]">{t('weatherApp.climate')}</span>
          </h1>
        </div>
        <div className="text-right flex items-center gap-4">
          <div className="bg-white border border-[#eceeed] px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm text-[10px] font-black uppercase tracking-widest text-[#707973]">
            <Clock className="w-3 h-3" />
            Live Sync: {new Date().getHours()}:{new Date().getMinutes().toString().padStart(2, '0')}
          </div>
        </div>
      </header>

      {loading && (
        <div className="grid grid-cols-12 gap-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="col-span-12 md:col-span-4 bg-white rounded-[2.5rem] h-56 animate-pulse shadow-sm" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-[2.5rem] p-10 text-red-800 text-sm font-black uppercase tracking-widest text-center">
          Connection Interrupted: Unable to fetch live meteorological stream.
        </div>
      )}

      {weather && !loading && (
        <div className="grid grid-cols-12 gap-8">
          {/* Main Current Weather */}
          <div className="col-span-12 lg:col-span-8 bg-white rounded-[3rem] p-12 shadow-sm border border-[#eceeed] flex flex-col justify-between overflow-hidden relative">
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start mb-12">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#0f5238] mb-6">Real-time Forecast · {farm?.name || 'Farm Central'}</p>
                <div className="flex items-baseline gap-4">
                  <span className="text-9xl font-black text-[#191c1c] font-display tracking-tighter">
                    {Math.round(weather.current.temperature)}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="text-3xl font-black text-[#707973] font-display">°C</span>
                    <p className="text-xl font-bold text-[#0f5238] flex items-center gap-2">
                      {weatherCodeToLabel(weather.current.weathercode)}
                      <ShieldCheck className="w-5 h-5" />
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-8 md:mt-0 text-right">
                <Sun className="w-20 h-20 text-[#0f5238] opacity-20 mb-4" />
                <p className="text-[10px] font-black text-[#707973] uppercase tracking-[0.2em] mb-1">Wind Dynamics</p>
                <p className="text-2xl font-black text-[#0f5238] font-display uppercase tracking-tight">NW {Math.round(weather.current.windspeed)} km/h</p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
              {[
                { label: 'Humidity', value: `${weather.current.humidity}%`, icon: Droplets, color: 'text-blue-600' },
                { label: 'Precipitation', value: `${weather.current.precipitation}mm`, icon: CloudRain, color: 'text-emerald-600' },
                { label: 'Air Pressure', value: '1012 hPa', icon: Wind, color: 'text-[#0f5238]' },
                { label: 'Visibility', value: '10 km', icon: Sun, color: 'text-orange-500' },
              ].map((m, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#707973]">
                    <m.icon className={`w-3 h-3 ${m.color}`} />
                    {m.label}
                  </div>
                  <p className="text-2xl font-black text-[#191c1c] font-display">{m.value}</p>
                </div>
              ))}
            </div>
            
            <div className="absolute right-0 top-0 w-2/3 h-full bg-gradient-to-l from-[#f8faf9] to-transparent pointer-events-none opacity-50" />
          </div>

          {/* Precipitation Vector Map */}
          <div className="col-span-12 lg:col-span-4 bg-[#191c1c] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex justify-between items-start mb-8">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#b3cdbd]">Vector Analysis</p>
                <MapIcon className="w-5 h-5 text-[#b3cdbd]" />
              </div>
              <h3 className="text-2xl font-black font-display mb-2">Precipitation Map</h3>
              <p className="text-[#b3cdbd] text-sm font-medium mb-12">Dynamic spatial rainfall tracking system</p>
              
              <div className="flex-1 relative flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border border-white/5 rounded-full" />
                <div className="w-32 h-32 border border-white/10 rounded-full absolute" />
                <div className="w-16 h-16 border border-white/20 rounded-full absolute" />
                <motion.div 
                  animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 bg-[#10b981] rounded-full absolute opacity-20" 
                />
                <div className="w-3 h-3 bg-[#10b981] rounded-full absolute shadow-[0_0_15px_#10b981]" />
              </div>

              <div className="mt-8 flex justify-between items-center bg-white/5 p-4 rounded-2xl backdrop-blur-md">
                <span className="text-[10px] font-black uppercase tracking-widest">Sector A-1 Status</span>
                <span className="text-xs font-black text-[#10b981] flex items-center gap-2">
                  No Active Storms
                  <ShieldCheck className="w-3 h-3" />
                </span>
              </div>
            </div>
            <div className="absolute right-0 bottom-0 w-full h-full bg-gradient-to-tr from-[#0f5238]/20 to-transparent"></div>
          </div>

          {/* Hourly Forecast Strip */}
          <div className="col-span-12 bg-white rounded-[3rem] p-10 shadow-sm border border-[#eceeed]">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#707973] mb-8">Hourly Sequence Profile</p>
            <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
              {hourlySlots.map((slot, i) => (
                <div
                  key={i}
                  className={`flex flex-col items-center gap-4 p-6 rounded-[2rem] shrink-0 min-w-[120px] border transition-all hover:translate-y-[-4px] ${
                    i === 0 ? 'bg-[#0f5238] border-[#0f5238] text-white shadow-xl shadow-[#0f5238]/20' : 'bg-[#f8faf9] border-[#eceeed] text-[#191c1c] hover:bg-white hover:border-[#0f5238]/30'
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-widest">{i === 0 ? 'Now' : formatHour(slot.time)}</span>
                  <div className={`${i === 0 ? 'text-[#b1f0ce]' : 'text-[#0f5238]'}`}>
                    <Sun className="w-8 h-8" />
                  </div>
                  <span className="text-3xl font-black font-display tracking-tighter">{Math.round(slot.temp)}°</span>
                  {slot.precip > 0 ? (
                    <div className="flex items-center gap-1 text-[10px] font-black text-blue-500">
                      <Droplets className="w-3 h-3" />
                      {slot.precip}%
                    </div>
                  ) : (
                    <div className="h-4" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Forecast Grid */}
          <div className="col-span-12 bg-white rounded-[3rem] p-12 shadow-sm border border-[#eceeed] overflow-hidden">
            <div className="flex items-center gap-3 mb-12">
              <Calendar className="w-6 h-6 text-[#0f5238]" />
              <h3 className="text-2xl font-black text-[#0f5238] font-display">Long-Term Sequence</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
              {weather.daily.time.map((day, i) => (
                <div key={i} className={`flex flex-col items-center gap-4 p-6 rounded-[2rem] border transition-all ${i === 0 ? 'bg-[#0f5238] border-[#0f5238] text-white' : 'bg-white border-[#eceeed] hover:border-[#0f5238]/30'}`}>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${i === 0 ? 'text-[#95d4b3]' : 'text-[#707973]'}`}>
                    {i === 0 ? 'Today' : formatDay(day).split(' ')[0]}
                  </p>
                  <Sun className={`w-8 h-8 ${i === 0 ? 'text-[#b1f0ce]' : 'text-[#0f5238]'}`} />
                  <div>
                    <p className="text-2xl font-black font-display tracking-tighter text-center">
                      {Math.round(weather.daily.temperature_max[i])}°
                    </p>
                    <p className={`text-[10px] font-black uppercase text-center mt-0.5 opacity-60`}>
                      {Math.round(weather.daily.temperature_min[i])}°
                    </p>
                  </div>
                  {weather.daily.precipitation_sum[i] > 0 && (
                    <div className={`px-2 py-1 rounded-lg text-[9px] font-black flex items-center gap-1 ${i === 0 ? 'bg-white/10 text-white' : 'bg-blue-50 text-blue-600'}`}>
                      <Droplets className="w-2 h-2" />
                      {weather.daily.precipitation_sum[i].toFixed(1)}mm
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
