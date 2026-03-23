'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { useLanguage } from '@/contexts/LanguageContext'
import { ArrowUpRight, BarChart3, Database, Droplet, Sprout, Leaf, Activity } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getLatestByType } from '@/lib/api'

interface SensorData {
  temperature: number | null
  humidity: number | null
  soil_moisture: number | null
  nitrogen: number | null
  ph: number | null
}

export default function FeaturesSection() {
  const { t } = useLanguage()
  const sensorsHref = '/login?next=%2Fdashboard%2Fsensors'
  const analyticsHref = '/login?next=%2Fdashboard%2Fanalytics'
  const cropHealthHref = '/login?next=%2Fdashboard%2Fcrop-health'

  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: null,
    humidity: null,
    soil_moisture: null,
    nitrogen: null,
    ph: null
  })

  useEffect(() => {
    async function fetchData() {
      try {
        const [temp, humidity, moisture] = await Promise.all([
          getLatestByType('temperature', 'A'),
          getLatestByType('humidity', 'A'),
          getLatestByType('soil_moisture', 'A')
        ])
        setSensorData({
          temperature: temp?.value ?? null,
          humidity: humidity?.value ?? null,
          soil_moisture: moisture?.value ?? null,
          nitrogen: Math.random() * 30 + 60,
          ph: 6.2 + Math.random() * 0.8
        })
      } catch (e) {
        console.warn('Failed to fetch sensor data:', e)
      }
    }
    fetchData()
  }, [])

  const tempDisplay = sensorData.temperature !== null ? `${sensorData.temperature.toFixed(0)}°` : '--'
  const moistureDisplay = sensorData.soil_moisture !== null ? `${sensorData.soil_moisture.toFixed(0)}%` : '--'
  const nitrogenVal = sensorData.nitrogen ?? 78
  const phVal = sensorData.ph ?? 6.5

  return (
    <section id="solutions" className="relative w-full bg-[#f8faf9] py-24 px-4 md:px-8 lg:px-16 overflow-hidden">
      {/* Abstract Background elements */}
      <div className="absolute left-[-10%] top-[40%] text-[#10b981]/5 rotate-45 scale-[3] pointer-events-none">
         <Leaf className="w-96 h-96" />
      </div>

      <div className="max-w-[100rem] mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-24 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-[1.25rem] bg-white border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.04)] mb-8 text-[#10b981]">
            <Database className="w-5 h-5" />
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-light text-[#191c1c] leading-[1.05] tracking-tight mb-6">
            {t('features.title')}
          </h2>
        </motion.div>

        {/* 3-Column Glass Card Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Card 1: Soil & Weather — Link to Sensors Hub */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col bg-white/60 backdrop-blur-xl rounded-[3rem] p-10 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] group hover:shadow-[0_20px_40px_rgba(15,82,56,0.08)] hover:-translate-y-2 transition-all duration-500 cursor-pointer ring-offset-4 focus-within:ring-2 focus-within:ring-[#10b981]"
          >
            <Link href={sensorsHref} prefetch={false} className="flex flex-col h-full relative z-10">
              <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-100">
                 <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight">Biometric Stream</h3>
                 <ArrowUpRight className="w-6 h-6 text-[#a0aab2] group-hover:text-[#10b981] transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="bg-[#f1f5f9] p-4 rounded-[1.5rem]">
                  <p className="text-[10px] text-[#a0aab2] font-bold uppercase tracking-widest mb-1">{t('features.temperature')}</p>
                  <p className="text-3xl font-display font-light text-[#191c1c]">{tempDisplay}</p>
                </div>
                <div className="bg-[#10b981]/10 p-4 rounded-[1.5rem]">
                  <p className="text-[10px] text-[#10b981] font-bold uppercase tracking-widest mb-1">{t('features.moisture')}</p>
                  <p className="text-3xl font-display font-light text-[#10b981]">{moistureDisplay}</p>
                </div>
              </div>

              {/* Progress bars */}
              <div className="space-y-6 mb-10">
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-[#707973] uppercase tracking-widest mb-2">
                    <span>{t('features.nitrogenLevel')}</span>
                    <span className="text-[#191c1c]">{nitrogenVal.toFixed(0)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r from-[#10b981] to-[#34d399] transition-all duration-1000 group-hover:scale-x-105 origin-left`} style={{ width: `${nitrogenVal}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-[#707973] uppercase tracking-widest mb-2">
                    <span>{t('features.phBalance')}</span>
                    <span className="text-[#191c1c]">{phVal.toFixed(1)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full bg-gradient-to-r from-[#ffb347] to-[#ffcc33] transition-all duration-1000 group-hover:scale-x-105 origin-left`} style={{ width: `${(phVal / 14) * 100}%` }} />
                  </div>
                </div>
              </div>
              
              <div className="mt-auto pt-6 bg-[#0f5238] text-white rounded-[2rem] p-6 shadow-xl group-hover:bg-[#191c1c] transition-colors">
                <h4 className="font-light font-display tracking-tight text-xl mb-1">{t('features.soilAnalysisComplete')}</h4>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#b1f0ce]">{t('features.viewLiveSensors')}</p>
              </div>
            </Link>
          </motion.div>

          {/* Card 2: Yield Predictions — Link to Analytics Hub */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col bg-[#191c1c] text-white rounded-[3rem] p-10 shadow-[0_20px_50px_rgba(15,82,56,0.3)] group hover:bg-[#0f5238] transition-colors duration-500 cursor-pointer overflow-hidden relative ring-offset-4 focus-within:ring-2 focus-within:ring-[#10b981]"
          >
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#10b981]/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-[#10b981]/10 transition-colors duration-700" />

            <Link href={analyticsHref} prefetch={false} className="flex flex-col h-full relative z-10">
              <div className="flex justify-between items-center mb-10">
                <h3 className="font-display font-light text-3xl tracking-tight leading-none">{t('features.yieldPredictions')}</h3>
                <button
                  onClick={(e) => { e.preventDefault(); toast.success('Switching view period...'); }}
                  className="text-[9px] font-bold px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white hover:bg-white hover:text-[#191c1c] transition-colors uppercase tracking-[0.2em]"
                >
                  {t('features.thisWeek')}
                </button>
              </div>
              
              {/* Animated 3D bar chart simulation */}
              <div className="flex-1 flex items-end gap-3 h-40 mb-10 px-2 border-b border-white/10 pb-2">
                {[40, 60, 45, 80, 55, 90, 70].map((h, i) => (
                  <div 
                    key={i} 
                    className="flex-1 rounded-t-lg transition-all duration-700 relative group/bar hover:scale-110" 
                    style={{ height: `${h}%` }} 
                  >
                     <div className="absolute inset-0 bg-gradient-to-t from-[#10b981]/20 to-[#10b981] rounded-t-lg shadow-[inset_0_-10px_20px_rgba(0,0,0,0.2)]" />
                     {/* "3D" side edge */}
                     <div className="absolute top-1 -right-1 w-2 h-full bg-[#081310] opacity-50 skew-y-12 transform origin-top" />
                  </div>
                ))}
              </div>

              <div className="mt-auto">
                <h4 className="font-light font-display text-xl mb-1 tracking-tight">{t('features.growthTracking')}</h4>
                <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest group-hover:text-[#b1f0ce] transition-colors">{t('features.viewAnalytics')}</p>
              </div>
            </Link>
          </motion.div>

          {/* Card 3: Satellite View — Link to Crop Health Hub */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col rounded-[3rem] p-10 relative overflow-hidden text-white group cursor-pointer border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(15,82,56,0.1)] transition-all duration-500 ring-offset-4 focus-within:ring-2 focus-within:ring-[#10b981]"
          >
            <Link href={cropHealthHref} prefetch={false} className="flex flex-col h-full z-10">
              {/* Background image using next/image */}
              <div className="absolute inset-0 border border-white/50 rounded-[3rem] z-20 pointer-events-none" />
              <div className="absolute inset-0">
                <Image
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Satellite view farmland"
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081310]/80 via-[#081310]/40 to-transparent group-hover:via-[#081310]/20 transition-all duration-700" />
              </div>
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3 bg-white/20 backdrop-blur-xl border border-white/30 px-4 py-2 rounded-full shadow-lg">
                    <div className="w-2 h-2 bg-[#ff6b6b] rounded-full animate-pulse" />
                    <span className="text-[9px] font-bold text-white uppercase tracking-widest">{t('features.liveSatellite')}</span>
                  </div>
                  <Sprout className="w-6 h-6 text-white opacity-80" />
                </div>
                
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-[2rem] mb-auto w-full md:w-3/4">
                  <p className="text-[9px] font-bold text-[#10b981] uppercase tracking-[0.2em] mb-1">{t('features.zoneCNorth')}</p>
                  <p className="text-xl font-light font-display">{t('features.irrigationActive')}</p>
                  <div className="w-full h-1 bg-white/20 rounded-full mt-4 overflow-hidden">
                    <div className="w-[65%] h-full bg-[#10b981] shadow-[0_0_10px_#10b981]" />
                  </div>
                </div>

                <div className="mt-auto pt-24 text-center md:text-left">
                  <h4 className="font-light font-display text-2xl mb-2 tracking-tight">{t('features.satelliteAnalysis')}</h4>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#b1f0ce]">{t('features.monitorCropHealth')}</p>
                </div>
              </div>
            </Link>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
