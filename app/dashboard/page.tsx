'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import { useLanguage } from '@/contexts/LanguageContext'
import { useFarm } from '@/contexts/FarmContext'
import { toast } from 'react-hot-toast'
import { 
  TrendingUp, 
  Droplets, 
  Thermometer, 
  CheckCircle2,
  ArrowUpRight,
  Map as MapIcon,
  Activity,
  Layers,
  Leaf,
  Cpu,
  Zap,
  ChevronRight,
  MousePointer2,
  RefreshCcw,
  Lightbulb
} from 'lucide-react'

const FarmCube = dynamic(() => import('@/components/Dashboard/FarmCube'), { ssr: false })

export default function DashboardPage() {
  const { t } = useLanguage()
  const { farm, isLoading: farmLoading } = useFarm()
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null)

  const selectedZone = useMemo(() => {
    return farm?.zones.find(z => z.id === selectedZoneId)
  }, [farm, selectedZoneId])


  const stats = useMemo(() => {
    if (!farm) return null
    const avgMoisture = farm.zones.reduce((acc, z) => acc + z.soilMoisture, 0) / farm.zones.length
    const avgTemp = farm.zones.reduce((acc, z) => acc + z.temperature, 0) / farm.zones.length
    const totalYield = farm.zones.reduce((acc, z) => acc + z.predictedYield, 0)
    const criticalZones = farm.zones.filter(z => z.status === 'critical').length
    
    return { avgMoisture, avgTemp, totalYield, criticalZones }
  }, [farm])

  const insights = useMemo(() => {
    if (!farm) return []
    const list = []
    
    const lowMoistureZones = farm.zones.filter(z => z.soilMoisture < 40)
    if (lowMoistureZones.length > 0) {
      list.push({
        title: `Moisture Deficit in ${lowMoistureZones.map(z => z.id).join(', ')}`,
        desc: `Zone ${lowMoistureZones[0].id} has low moisture -> yield may drop by 15%`,
        type: 'warning'
      })
    }
    
    const highYieldZones = farm.zones.filter(z => z.predictedYield > 2000)
    if (highYieldZones.length > 0) {
      list.push({
        title: 'Optimized Yield Projection',
        desc: `Irrigating Zone ${highYieldZones[0].id} could increase revenue by 10%`,
        type: 'success'
      })
    }

    const sensorAlert = farm.zones.some(z => z.sensorCount === 0)
    if (sensorAlert) {
      list.push({
        title: 'Sensor Coverage Gap',
        desc: 'Sensor coverage is insufficient in some sectors. Add nodes to improve telemetry precision.',
        type: 'info'
      })
    }

    return list
  }, [farm])

  if (farmLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('dashboardMain.syncingGrid')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <MapIcon className="w-16 h-16 text-[#b3cdbd]" />
        <div className="text-center">
          <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('dashboardMain.gridOffline')}</h2>
          <p className="text-[#707973] font-bold mt-2">{t('dashboardMain.initializeFarm')}</p>
        </div>
        <a href="/dashboard/farm" className="bg-[#0f5238] text-white px-8 py-3 rounded-2xl font-black font-display text-sm shadow-xl shadow-[#0f5238]/20">
          {t('dashboardMain.goToFarmManagement')}
        </a>
      </div>
    )
  }

  return (
    <div className="w-full space-y-8 pb-12 relative">
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#10b981]/5 rounded-full blur-[100px] pointer-events-none -z-10" />
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-6 mb-10">
        <div>
           <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
              <span className="text-[10px] font-bold tracking-[0.2em] text-[#10b981] uppercase font-display">{farm.name} {t('dashboardMain.telemetryActive')}</span>
           </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#191c1c] font-display tracking-tight leading-none">
            {t('dashboard.globalHarvestControl')}
          </h1>
        </div>
        <div className="flex gap-4">
           <button className="bg-white/80 backdrop-blur-md text-[#191c1c] border border-white px-8 py-3.5 rounded-[1.25rem] font-bold font-display text-[13px] hover:shadow-lg transition-all shadow-[0_4px_20px_rgb(0,0,0,0.04)] hidden sm:block">
             {t('dashboard.fullInventory')}
           </button>
           <button className="bg-[#0f5238] text-white px-8 py-3.5 rounded-[1.25rem] font-bold text-[13px] hover:bg-black transition-all shadow-xl shadow-[#0f5238]/20 flex items-center gap-2 font-display">
             <Zap className="w-4 h-4" />
             {t('dashboard.deploySensors')}
           </button>
        </div>
      </div>

      {/* Main Vision Hub (3D Cube) */}
      <section className="relative w-full aspect-video md:aspect-[21/9] bg-[#191c1c] rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white group">
        <div className="absolute inset-0 opacity-20 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #10b981 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        
        <div className="absolute inset-0 flex items-center justify-center">
          <FarmCube onSelectZone={(id) => setSelectedZoneId(id)} />
        </div>

        {/* Overlay UI */}
        <div className="absolute top-10 left-10 z-20">
           <div className="bg-black/50 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/10">
              <p className="text-[10px] font-black text-[#10b981] uppercase tracking-[0.3em] mb-1">{t('dashboard.spatialNode')}</p>
              <h2 className="text-2xl font-black text-white font-display">{t('dashboard.farmNexus')}</h2>
           </div>
        </div>

        <div className="absolute top-10 right-10 z-20 flex flex-col gap-3">
           <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2 border border-white/20">
              <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">{t('dashboardMain.globalSync')}</span>
           </div>
        </div>

        {/* Selected Zone Brief */}
        <AnimatePresence>
          {selectedZone && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="absolute right-10 bottom-10 z-30 w-80 bg-white rounded-[2.5rem] p-8 shadow-2xl border border-gray-100"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#0f5238] flex items-center justify-center text-white">
                  <Cpu className="w-5 h-5" />
                </div>
                <button onClick={() => setSelectedZoneId(null)} className="text-gray-400 hover:text-black">
                   <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <h4 className="text-xl font-black text-[#191c1c] font-display mb-1">{t('dashboardMain.zone')} {selectedZone.id}</h4>
              <p className="text-xs font-bold text-[#707973] uppercase tracking-widest mb-6">{selectedZone.cropType} {t('dashboardMain.integration')}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-[#f8faf9] rounded-2xl">
                   <p className="text-[9px] font-black text-[#a0aab2] uppercase mb-1">{t('dashboardMain.moisture')}</p>
                   <p className="text-lg font-black font-display text-[#0f5238]">{selectedZone.soilMoisture}%</p>
                </div>
                <div className="p-4 bg-[#f8faf9] rounded-2xl">
                   <p className="text-[9px] font-black text-[#a0aab2] uppercase mb-1">{t('dashboardMain.yield')}</p>
                   <p className="text-lg font-black font-display text-[#10b981]">{selectedZone.predictedYield}T</p>
                </div>
              </div>

              <a href={`/dashboard/farm`} className="w-full bg-[#191c1c] text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-[11px] uppercase tracking-widest hover:bg-black transition-all">
                 {t('dashboardMain.enterNode')}
                 <ArrowUpRight className="w-4 h-4" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="absolute bottom-10 left-10 pointer-events-none">
           <div className="flex items-center gap-4 text-white/50">
              <MousePointer2 className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">{t('dashboardMain.dragToRotate')}</span>
           </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-500">
          <div className="flex justify-between items-start mb-6">
            <div className="w-12 h-12 rounded-[1.25rem] bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
              <Thermometer className="w-6 h-6" />
            </div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded-lg">
              <TrendingUp className="w-3 h-3" /> {t('dashboardMain.average')}
            </span>
          </div>
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a0aab2] mb-1">{t('dashboardMain.atmosphere')}</h3>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-light font-display text-[#191c1c] tracking-tight">{stats?.avgTemp.toFixed(1)}</p>
              <span className="text-lg font-bold text-[#a0aab2]">°C</span>
            </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-500">
          <div className="flex justify-between items-start mb-6">
            <div className="w-12 h-12 rounded-[1.25rem] bg-[#a3c4f3]/10 flex items-center justify-center text-[#a3c4f3] border border-[#a3c4f3]/20">
              <Droplets className="w-6 h-6" />
            </div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#10b981] bg-white px-2 py-1 rounded-lg border border-gray-100 shadow-sm">
              {t('dashboardMain.optimal')}
            </span>
          </div>
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a0aab2] mb-1">{t('dashboardMain.soilHydration')}</h3>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-light font-display text-[#191c1c] tracking-tight">{stats?.avgMoisture.toFixed(1)}</p>
              <span className="text-lg font-bold text-[#a0aab2]">%</span>
            </div>
          </div>
        </div>

        <div className="bg-[#191c1c] text-white p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform duration-500">
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="w-12 h-12 rounded-[1.25rem] bg-white/10 flex items-center justify-center text-[#10b981] border border-white/20 backdrop-blur-md">
              <Cpu className="w-6 h-6" />
            </div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-white/20 backdrop-blur-md px-2 py-1 rounded-lg border border-white/20">
              {t('dashboardMain.operational')}
            </span>
          </div>
          <div className="relative z-10">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50 mb-1">{t('dashboardMain.sensorNodes')}</h3>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-light font-display tracking-tight text-white">
                {farm.zones.reduce((acc, z) => acc + z.sensorCount, 0)}
                <span className="text-lg text-white/50 ml-1">Live</span>
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#10b981] text-white p-8 rounded-[2.5rem] border border-[#10b981]/50 shadow-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform duration-500">
          <div className="absolute bottom-[-20%] right-[-10%] opacity-20 transform -rotate-12 group-hover:scale-110 transition-transform duration-700">
            <Leaf className="w-48 h-48" />
          </div>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="w-12 h-12 rounded-[1.25rem] bg-white/20 flex items-center justify-center text-white border border-white/30 backdrop-blur-md">
              <Activity className="w-6 h-6" />
            </div>
            <span className="flex items-center gap-1 text-[11px] font-bold text-white bg-white/20 px-2 py-1 rounded-lg border border-white/30">
              <TrendingUp className="w-3 h-3" /> {t('dashboardMain.predicted')}
            </span>
          </div>
          <div className="relative z-10">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b1f0ce] mb-1">{t('dashboardMain.yieldVolume')}</h3>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-light font-display tracking-tight text-white">{stats?.totalYield.toLocaleString()}</p>
              <span className="text-lg font-bold text-[#b1f0ce]">{t('dashboardMain.tons')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        
        {/* Dynamic Farm Map */}
        <div className="col-span-1 lg:col-span-2 bg-white/60 backdrop-blur-xl rounded-[3rem] p-10 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col relative group">
          <div className="flex justify-between items-start z-10 mb-8 border-b border-gray-100 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                 <MapIcon className="w-4 h-4 text-[#10b981]" />
                 <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight">{t('dashboardMain.interactiveZoneMatrix')}</h3>
              </div>
              <p className="text-[11px] font-bold text-[#a0aab2] uppercase tracking-widest">{t('dashboardMain.realTimeData')}</p>
            </div>
            <button 
              onClick={() => {
                toast.loading(t('dashboard.syncing'))
                setTimeout(() => {
                   toast.success(t('dashboardMain.matrixRecalibrated'))
                }, 1000)
              }}
              className="px-5 py-2.5 bg-white rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border border-gray-100 flex items-center gap-2 shadow-sm text-[#191c1c] hover:shadow-md transition-shadow"
            >
               <RefreshCcw className="w-3 h-3 text-[#10b981]" />
               {t('dashboard.recalibrateMap')}
            </button>
          </div>

          <div className="relative flex-1 min-h-[400px] w-full mt-4 flex items-center justify-center overflow-hidden bg-[#f1f5f9] rounded-[2rem] border border-white shadow-inner">
            <div className="absolute inset-0 bg-white/40" />
            <div className="relative w-full h-full max-w-[500px] max-h-[400px] p-12" style={{ transform: 'rotateX(45deg) rotateZ(0deg)', transformStyle: 'preserve-3d' }}>
              
              {/* Dynamic Grid Layout */}
              <div className={`grid grid-cols-2 ${farm.zones.length > 3 ? 'grid-cols-3' : ''} gap-4 w-full h-full`}>
                {farm.zones.map((zone, i) => (
                  <div 
                    key={zone.id} 
                    className={`bg-white/80 border border-white rounded-[1.5rem] relative group/cell cursor-pointer hover:bg-[#10b981]/20 transition-all shadow-xl hover:-translate-y-2`}
                    style={{ 
                      boxShadow: '0 20px 40px -10px rgba(0,0,0,0.05)',
                      transform: 'translateZ(20px)'
                    }}
                  >
                    <div className="absolute top-4 left-4 font-black font-display text-[#0f5238] text-sm">{zone.id}</div>
                    <div className="absolute bottom-4 right-4 text-[10px] font-bold text-[#707973]">{zone.cropType}</div>
                    
                    {/* Sensors */}
                    {Array.from({ length: zone.sensorCount }).map((_, si) => (
                      <div key={si} className="absolute" style={{ 
                        top: `${20 + si * 15}%`, 
                        left: `${40 + (si % 2) * 20}%` 
                      }}>
                        <div className="w-3 h-3 bg-[#10b981] rounded-full shadow-[0_0_15px_#10b981] animate-pulse" />
                      </div>
                    ))}
                    
                    {zone.status === 'critical' && (
                       <div className="absolute inset-0 bg-red-500/5 animate-pulse rounded-[1.5rem]" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute bottom-6 left-6 p-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white flex gap-6">
               <div>
                  <span className="block text-[9px] font-bold text-[#a0aab2] uppercase tracking-[0.2em] mb-1">Precision View</span>
                  <span className="block text-lg font-light text-[#191c1c] font-display">{farm.zones.length} ACTIVE ZONES</span>
               </div>
               <div className="w-px h-8 bg-gray-200" />
               <div>
                  <span className="block text-[9px] font-bold text-[#a0aab2] uppercase tracking-[0.2em] mb-1">Status</span>
                  <span className="block text-lg font-light text-[#10b981] font-display flex items-center gap-2">
                    SYNCED <div className="w-1.5 h-1.5 bg-[#10b981] rounded-full animate-bounce" />
                  </span>
               </div>
            </div>
          </div>
        </div>

        {/* AI Insight Engine & Timeline */}
        <div className="col-span-1 flex flex-col gap-6">
          <div className="bg-[#191c1c] text-white p-8 rounded-[2.5rem] border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.2)] flex-1 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#10b981]/10 rounded-full blur-3xl pointer-events-none" />
            <h3 className="text-xl font-light font-display tracking-tight mb-6 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-[#ffb347]" />
              AI Guidance System
            </h3>
            
            <div className="space-y-4 relative z-10">
              {insights.map((insight, i) => (
                <div key={i} className="bg-white/5 border border-white/10 p-5 rounded-2xl group hover:bg-white/10 transition-all cursor-default">
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${insight.type === 'warning' ? 'text-orange-400' : insight.type === 'success' ? 'text-[#10b981]' : 'text-blue-400'}`}>
                      {insight.type === 'warning' ? 'Critical Delta' : insight.type === 'success' ? 'Opportunity' : 'Coverage Note'}
                    </span>
                    <ChevronRight className="w-3 h-3 text-white/20 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">{insight.title}</h4>
                  <p className="text-[11px] font-bold text-white/50 leading-relaxed">{insight.desc}</p>
                </div>
              ))}
              
              {insights.length === 0 && (
                 <div className="text-center py-10">
                    <CheckCircle2 className="w-10 h-10 text-[#10b981] mx-auto mb-4 opacity-20" />
                    <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Systems Nominal</p>
                 </div>
              )}
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-xl font-light font-display text-[#191c1c] tracking-tight mb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#10b981]" />
              Harvest Timeline
            </h3>
            <p className="text-[11px] font-bold text-[#a0aab2] uppercase tracking-widest leading-relaxed mb-6">
              Predictive growth mapping
            </p>

            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-[#10b981] before:to-[#eceeed]">
               <div className="relative flex items-center group">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-[#10b981] text-white shadow shadow-[#10b981]/40 shrink-0 z-10" />
                  <div className="ml-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex-1">
                     <span className="text-[9px] font-bold text-[#10b981] uppercase tracking-[0.2em] mb-1">Current Phase</span>
                     <span className="text-[13px] font-bold text-[#191c1c]">Vegetative Sprout</span>
                  </div>
               </div>
               <div className="relative flex items-center group">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-[#eceeed] shrink-0 z-10" />
                  <div className="ml-4 p-4 flex-1">
                     <span className="text-[9px] font-bold text-[#a0aab2] uppercase tracking-[0.2em] mb-1">Est. 14 Days</span>
                     <span className="text-[13px] font-bold text-[#a0aab2]">Early Bloom State</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zone Revenue Summary */}
      <section className="bg-white/60 backdrop-blur-xl rounded-[3rem] p-10 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] mt-6">
        <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-100">
          <div>
            <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight">Revenue Stream Mapping</h3>
            <p className="text-[11px] font-bold text-[#a0aab2] uppercase tracking-widest">Zone-specific economic potential</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {farm.zones.map((zone, i) => (
            <div key={i} className="flex flex-col bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-16 h-16 bg-[#10b981]/5 rounded-bl-3xl group-hover:scale-150 transition-transform" />
               <div className="flex justify-between items-center mb-4 relative z-10">
                 <span className="text-[12px] font-black uppercase tracking-widest text-[#707973]">Zone {zone.id}</span>
                 <ArrowUpRight className="w-3 h-3 text-[#10b981]" />
               </div>
               <span className="text-2xl font-light font-display text-[#191c1c] relative z-10">${zone.revenue.toLocaleString()}</span>
               <p className="text-[9px] font-bold text-[#b3cdbd] mt-2 uppercase tracking-widest relative z-10">Market Potential</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
