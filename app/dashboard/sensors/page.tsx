'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { 
  AlertTriangle, 
  Activity, 
  Droplets, 
  Wind, 
  Thermometer, 
  RefreshCcw, 
  Radio,
  CheckCircle2,
  Cpu,
  ChevronRight,
  Database,
  Signal,
  BatteryMedium
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useLanguage } from '@/contexts/LanguageContext'
import { useFarm } from '@/contexts/FarmContext'

// Types
export interface BaseSensor {
  id: string
  name: string
  type: string
  zoneId: string
  unit: string
  status: 'active' | 'inactive' | 'error'
  isCalibrated: boolean
  battery_level: number
  lastUpdated: string
}

export interface EnvironmentSensor extends BaseSensor {
  type: 'environment'
  current_reading: number
  config: { min_threshold: number; max_threshold: number }
  history: Array<{ timestamp: string; value: number }>
}

export interface SoilSensor extends BaseSensor {
  type: 'soil'
  moisture: number
  ph: number
  history: Array<{ timestamp: string; moisture: number; ph: number }>
}

type SensorData = EnvironmentSensor | SoilSensor

// Utils
const pastelMapping: Record<string, { bg: string, text: string, border: string, glow: string }> = {
  temperature: { bg: 'bg-[#ffb347]/10', text: 'text-[#ffb347]', border: 'border-[#ffb347]/30', glow: 'shadow-[0_0_15px_rgba(255,179,71,0.3)]' },
  humidity:    { bg: 'bg-[#a3c4f3]/10', text: 'text-[#a3c4f3]', border: 'border-[#a3c4f3]/30', glow: 'shadow-[0_0_15px_rgba(163,196,243,0.3)]' },
  soil:        { bg: 'bg-[#b1f0ce]/10', text: 'text-[#10b981]', border: 'border-[#10b981]/30', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]' },
  air_quality: { bg: 'bg-[#e2c6ff]/10', text: 'text-[#c78bfa]', border: 'border-[#e2c6ff]/30', glow: 'shadow-[0_0_15px_rgba(226,198,255,0.3)]' },
  default:     { bg: 'bg-[#f1f5f9]/10', text: 'text-[#a0aab2]', border: 'border-[#f1f5f9]/30', glow: 'shadow-[0_0_15px_rgba(241,245,249,0.3)]' },
}

export default function SensorsPage() {
  const { t } = useLanguage()
  const { farm, isLoading: farmLoading } = useFarm()
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)

  // Generate sensors based on farm zones
  const sensors = useMemo(() => {
    if (!farm) return []
    const allSensors: SensorData[] = []
    
    farm.zones.forEach(zone => {
      for (let i = 0; i < zone.sensorCount; i++) {
        const isSoil = i % 2 === 0
        if (isSoil) {
          allSensors.push({
            id: `z${zone.id}-s${i}`,
            name: `Soil Node ${zone.id}-${i+1}`,
            type: 'soil',
            zoneId: zone.id,
            unit: '%',
            status: zone.status === 'critical' && i === 0 ? 'error' : 'active',
            isCalibrated: true,
            battery_level: 70 + Math.random() * 30,
            lastUpdated: new Date().toISOString(),
            moisture: zone.soilMoisture + (Math.random() * 4 - 2),
            ph: 6.5 + (Math.random() * 0.4 - 0.2),
            history: Array.from({ length: 24 }, (_, h) => ({ 
              timestamp: `${h}:00`, 
              value: zone.soilMoisture + Math.random() * 5, 
              moisture: zone.soilMoisture + Math.random() * 5, 
              ph: 6.5 + Math.random() * 0.2 
            }))
          })
        } else {
          allSensors.push({
            id: `z${zone.id}-e${i}`,
            name: `Atmo Node ${zone.id}-${i+1}`,
            type: 'environment',
            zoneId: zone.id,
            unit: '°C',
            status: 'active',
            isCalibrated: true,
            battery_level: 80 + Math.random() * 20,
            lastUpdated: new Date().toISOString(),
            current_reading: zone.temperature + (Math.random() * 2 - 1),
            config: { min_threshold: 15, max_threshold: 35 },
            history: Array.from({ length: 24 }, (_, h) => ({ 
              timestamp: `${h}:00`, 
              value: zone.temperature + Math.random() * 3 
            }))
          })
        }
      }
    })
    return allSensors
  }, [farm])

  useEffect(() => {
    if (farm && farm.zones.length > 0 && !activeZoneId) {
      setActiveZoneId(farm.zones[0].id)
    }
  }, [farm, activeZoneId])

  const filteredSensors = useMemo(() => {
    return sensors.filter(s => s.zoneId === activeZoneId)
  }, [sensors, activeZoneId])

  const hasCriticalAlert = sensors.some(s => s.status === 'error' || s.status === 'inactive')

  if (farmLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('sensorsHub.loading')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Radio className="w-16 h-16 text-[#b3cdbd]" />
        <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('sensorsHub.noSensors')}</h2>
        <p className="text-[#707973] font-bold">{t('sensorsHub.initializeDesc')}</p>
        <a href="/dashboard/farm" className="bg-[#0f5238] text-white px-8 py-3 rounded-2xl font-black font-display text-sm">{t('dashboard.recalibrate')}</a>
      </div>
    )
  }

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-6 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <div className="w-8 h-8 rounded-full bg-white/60 shadow-sm border border-white flex items-center justify-center backdrop-blur-md">
                <Radio className="w-4 h-4 text-[#10b981] animate-pulse" />
             </div>
             <span className="text-[11px] font-bold tracking-[0.2em] text-[#10b981] uppercase font-display">{t('sensorsHub.meshStatus')}</span>
          </div>
           <h1 className="text-4xl md:text-5xl font-black text-[#191c1c] font-display tracking-tight leading-none">
            {t('sensorsHub.sensorTelemetry')}
          </h1>
        </div>
        <button 
          onClick={() => {
            setIsSyncing(true)
            setTimeout(() => {
              setIsSyncing(false)
              toast.success(t('dashboard.syncing'))
            }, 1000)
          }}
          disabled={isSyncing}
          className="bg-white/80 backdrop-blur-md text-[#191c1c] border border-white px-8 py-3.5 rounded-[1.25rem] font-bold font-display text-[13px] hover:shadow-lg transition-all shadow-[0_4px_20px_rgb(0,0,0,0.04)] disabled:opacity-50 flex items-center gap-3 group"
        >
          <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#10b981]' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          {t('sensors.syncNodes')}
        </button>
      </div>

      {/* Zone Selector */}
      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        {farm.zones.map(zone => (
          <button
            key={zone.id}
            onClick={() => setActiveZoneId(zone.id)}
            className={`px-8 py-4 rounded-3xl font-black font-display text-xs uppercase tracking-widest transition-all whitespace-nowrap border-2 ${activeZoneId === zone.id ? 'bg-[#0f5238] text-white border-[#0f5238] shadow-xl shadow-[#0f5238]/20' : 'bg-white text-[#707973] border-[#eceeed] hover:border-[#0f5238]/30'}`}
          >
            Zone {zone.id}: {zone.name}
          </button>
        ))}
      </div>

      <section className="grid grid-cols-12 gap-6 lg:gap-8 items-stretch">
        
        {/* Network Status Overview */}
        <div className="col-span-12 lg:col-span-4 bg-[#191c1c] p-10 rounded-[2.5rem] flex flex-col justify-between text-white shadow-2xl relative overflow-hidden group border border-white/10">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '16px 16px' }} />
          
          <div className="relative z-10 flex items-center justify-between mb-8">
            <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#b1f0ce] font-display">Gateway {activeZoneId}</span>
            <Cpu className="w-5 h-5 text-white/50" />
          </div>
          
          <div className="relative z-10">
            <h4 className="text-3xl font-light font-display leading-tight mb-2">Zone Status</h4>
            <div className="flex items-center gap-3 mb-8">
              <span className={`w-2.5 h-2.5 rounded-full animate-ping ${hasCriticalAlert ? 'bg-red-500' : 'bg-[#10b981]'}`} />
              <span className={`text-sm font-bold uppercase tracking-widest ${hasCriticalAlert ? 'text-red-400' : 'text-[#10b981]'}`}>
                {hasCriticalAlert ? 'Errors Detected' : 'All Clear'}
              </span>
            </div>
            
            <div className="space-y-4">
               <div className="flex justify-between items-center bg-white/5 border border-white/10 p-4 rounded-2xl">
                 <span className="text-xs font-bold text-white/50 uppercase tracking-widest">Active Nodes</span>
                 <span className="font-display text-lg">{filteredSensors.length} / {filteredSensors.length}</span>
               </div>
               <div className="flex justify-between items-center bg-white/5 border border-white/10 p-4 rounded-2xl">
                 <span className="text-xs font-bold text-white/50 uppercase tracking-widest">Signal Strength</span>
                 <span className="font-display text-lg flex items-center gap-2">98% <Signal className="w-4 h-4 text-[#10b981]" /></span>
               </div>
            </div>
          </div>
        </div>
        
        {/* Detailed Visualization */}
        <div className="col-span-12 lg:col-span-8 bg-white/60 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#10b981]/5 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 relative z-10 border-b border-gray-100 pb-6">
            <div>
              <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight">Zone Telemetry</h3>
              <p className="text-[11px] font-bold text-[#a0aab2] uppercase tracking-widest mt-1">Propagation Matrix for Zone {activeZoneId}</p>
            </div>
          </div>
          
          <div className="relative flex-1 min-h-[250px] w-full mt-4 -mx-2 z-10">
            {filteredSensors.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={
                  filteredSensors[0].type === 'soil'
                    ? filteredSensors[0].history.map(h => ({ timestamp: h.timestamp, value: h.moisture }))
                    : filteredSensors[0].history
                } margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold', background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(8px)', color: '#191c1c' }}
                  />
                  <XAxis dataKey="timestamp" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#a0aab2', fontWeight: 700 }} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#10b981"
                    strokeWidth={3}
                    fill="url(#colorValue)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
               <div className="flex items-center justify-center h-full w-full grayscale opacity-20">
                 <Database className="w-12 h-12" />
               </div>
            )}
          </div>
        </div>

      </section>

      {/* Sensor List Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredSensors.map((sensor, i) => {
            const isSoil = sensor.type === 'soil'
            const isError = sensor.status === 'error'
            const colorData = isSoil ? pastelMapping.soil : pastelMapping.temperature
            
            return (
              <motion.div
                key={sensor.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-white rounded-[2rem] p-6 border transition-all hover:shadow-xl ${isError ? 'border-red-200 bg-red-50/30' : 'border-gray-100'}`}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorData.bg} ${colorData.text}`}>
                    {isSoil ? <Droplets className="w-6 h-6" /> : <Thermometer className="w-6 h-6" />}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${isError ? 'bg-red-500 text-white' : 'bg-gray-100 text-[#707973]'}`}>
                      {sensor.status}
                    </span>
                    <div className="flex items-center gap-1 mt-2">
                       <BatteryMedium className={`w-3 h-3 ${sensor.battery_level < 30 ? 'text-red-500' : 'text-[#10b981]'}`} />
                       <span className="text-[10px] font-bold">{Math.round(sensor.battery_level)}%</span>
                    </div>
                  </div>
                </div>
                
                <h3 className="text-xl font-black text-[#191c1c] font-display mb-1">{sensor.name}</h3>
                <p className="text-[10px] font-bold text-[#a0aab2] uppercase tracking-widest mb-6">Node Unit: {sensor.id}</p>
                
                <div className="bg-[#f8faf9] rounded-2xl p-4 flex justify-between items-center border border-gray-100">
                  <span className="text-xs font-bold text-[#707973] uppercase tracking-widest">Reading</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-light font-display text-[#191c1c]">
                      {isSoil ? (sensor as SoilSensor).moisture.toFixed(1) : (sensor as EnvironmentSensor).current_reading.toFixed(1)}
                    </span>
                    <span className="text-xs font-bold text-[#707973]">{sensor.unit}</span>
                  </div>
                </div>
                
                {isError && (
                  <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-xl text-[10px] font-bold flex items-center gap-2">
                    <AlertTriangle className="w-3 h-3" /> Hardware Malfunction Detected
                  </div>
                )}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
