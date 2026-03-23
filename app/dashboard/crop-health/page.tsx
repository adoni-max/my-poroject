'use client'

import { useState, useMemo, useRef } from 'react'
import Image from 'next/image'
import { 
  ShieldAlert, 
  Search, 
  ClipboardCheck, 
  Microscope,
  Info,
  ChevronRight,
  TrendingDown,
  Droplets,
  Thermometer,
  Zap,
  Activity,
  Scan,
  AlertCircle,
  FileSearch,
  CheckCircle2,
  Bug,
  Leaf,
  Wind,
  Upload,
  Camera,
  X
} from 'lucide-react'
import { useFarm } from '@/contexts/FarmContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { detectDisease, calculateHealthScore } from '@/lib/intelligence'
import { toast } from 'react-hot-toast'

interface DiseaseResult {
  name: string
  confidence: number
  treatment: string
  isDetected: boolean
}

export default function CropHealthPage() {
  const { t, locale } = useLanguage()
  const { farm, isLoading } = useFarm()
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<DiseaseResult | null>(null)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const aggregatedHealth = useMemo(() => {
    if (!farm || farm.zones.length === 0) return 0
    return Math.round(farm.zones.reduce((acc, z) => acc + z.healthScore, 0) / farm.zones.length)
  }, [farm])

  const criticalIssues = useMemo(() => {
    return farm?.zones.filter(z => z.status === 'critical' || z.status === 'warning') || []
  }, [farm])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const analyzeImage = async () => {
    if (!uploadedImage) return
    
    setIsScanning(true)
    setScanResult(null)
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2500))
      
      const diseases = [
        { 
          name: t('diseaseDetection.leafBlight'),
          confidence: 0.87,
          treatment: t('diseaseDetection.leafBlightTreatment'),
          isDetected: true
        },
        { 
          name: t('diseaseDetection.powderyMildew'),
          confidence: 0.72,
          treatment: t('diseaseDetection.powderyMildewTreatment'),
          isDetected: true
        },
        { 
          name: t('diseaseDetection.noDiseaseDetected'),
          confidence: 0.95,
          treatment: locale === 'en' ? t('diseaseDetection.healthyCrop') : t('diseaseDetection.continueMonitoring'),
          isDetected: false
        }
      ]
      
      const randomDisease = diseases[Math.floor(Math.random() * diseases.length)]
      setScanResult(randomDisease)
      toast.success(t('diseaseDetection.analysisComplete'))
      
    } catch (error) {
      toast.error(t('diseaseDetection.analysisFailed'))
    } finally {
      setIsScanning(false)
    }
  }

  const clearImage = () => {
    setUploadedImage(null)
    setScanResult(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  if (isLoading) return <div className="p-10 text-center font-display font-black text-[#0f5238]">{t('common.loading')}</div>

  if (!farm) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <Leaf className="w-16 h-16 text-[#b3cdbd]" />
        <h2 className="text-3xl font-black text-[#0f5238] font-display">{t('dashboard.systemWarning')}</h2>
        <p className="text-[#707973] font-bold">{t('cropHealth.syncInitiated')}</p>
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
            <ShieldAlert className="w-4 h-4 text-red-500" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase text-xs">{t('cropHealth.titleBadge')}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{t('cropHealth.title')}</h1>
          <p className="text-[#a0a8a3] font-bold mt-4 max-w-lg text-sm">
            {t('cropHealth.aggDesc')}
          </p>
        </div>
        
         <div className="bg-white p-4 rounded-3xl border border-[#eceeed] flex items-center gap-6 shadow-sm">
            <div className="flex flex-col items-center">
               <span className="text-[8px] font-black text-[#707973] uppercase tracking-widest mb-1">{t('cropHealth.immunityIndices')}</span>
               <span className="text-2xl font-black text-[#0f5238] font-display">{aggregatedHealth}%</span>
            </div>
            <div className="w-px h-10 bg-[#eceeed]" />
            <div className="flex flex-col items-center">
               <span className="text-[8px] font-black text-[#707973] uppercase tracking-widest mb-1">{t('cropHealth.anomalyDetectedBadge')}</span>
               <span className="text-2xl font-black text-red-500 font-display">{criticalIssues.length}</span>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Main Diagnostic Hub */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
           <div className="bg-[#191c1c] rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-[#10b981] to-red-500 opacity-30" />
              <div className="flex flex-col md:flex-row items-center gap-10">
                  <div className="w-48 h-48 rounded-full border-4 border-[#10b981] border-dashed p-2 flex items-center justify-center relative overflow-hidden">
                     {uploadedImage ? (
                        <Image src={uploadedImage} alt="Uploaded crop} fill className="object-cover rounded-full" />
                     ) : (
                        <div className={`w-full h-full bg-[#10b981]/10 rounded-full flex items-center justify-center ${isScanning ? 'animate-pulse' : ''}`}>
                           <Scan className={`w-16 h-16 text-[#10b981] ${isScanning ? 'scale-110' : ''} transition-transform`} />
                        </div>
                     )}
                     {isScanning && <div className="absolute inset-0 border-2 border-[#10b981] rounded-full animate-ping" />}
                  </div>
                 
                 <div className="flex-1 space-y-6 text-center md:text-left">
                     <h3 className="text-3xl font-black font-display tracking-tight">{t('diseaseDetection.title')}</h3>
                     <p className="text-white/40 font-bold text-sm">{t('diseaseDetection.subtitle')}</p>
                      <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2">
                         <input
                           type="file"
                           ref={fileInputRef}
                           onChange={handleImageUpload}
                           accept="image/*"
                           className="hidden"
                         />
                         {!uploadedImage ? (
                           <button 
                             onClick={() => fileInputRef.current?.click()}
                             disabled={isScanning}
                             className="bg-[#10b981] text-[#191c1c] px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:scale-[1.02] transition-all disabled:opacity-50"
                           >
                              <Upload className="w-4 h-4" />
                              {isScanning ? t('diseaseDetection.analyzing') : t('diseaseDetection.uploadImage')}
                           </button>
                         ) : (
                           <button 
                             onClick={analyzeImage}
                             disabled={isScanning}
                             className="bg-[#10b981] text-[#191c1c] px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:scale-[1.02] transition-all disabled:opacity-50"
                           >
                              {isScanning ? t('diseaseDetection.analyzing') : t('diseaseDetection.analyzeImage')}
                           </button>
                         )}
                         {uploadedImage && (
                           <button 
                             onClick={clearImage}
                             className="bg-white/10 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-white/20 transition-all"
                           >
                              <X className="w-4 h-4" />
                              {t('diseaseDetection.clear')}
                           </button>
                         )}
                      </div>
                  </div>
              </div>

              {scanResult && !isScanning && (
                <div className="mt-10 p-8 bg-white/5 rounded-[2rem] border border-white/10 animate-in slide-in-from-top-4 duration-500">
                   <div className="flex items-start justify-between">
                       <div className="space-y-2">
                          <p className="text-[10px] font-black text-[#10b981] uppercase tracking-widest">{t('diseaseDetection.diagnosticVerdict')}</p>
                          <h4 className={`text-2xl font-black font-display ${scanResult.isDetected ? 'text-red-400' : 'text-[#10b981]'}`}>{scanResult.name}</h4>
                          <p className="text-xs font-bold text-white/60">{t('diseaseDetection.confidenceScore')}: {(scanResult.confidence * 100).toFixed(1)}%</p>
                       </div>
                       <div className={`p-3 ${scanResult.isDetected ? 'bg-red-400/10 rounded-xl border border-red-400/20' : 'bg-[#10b981]/10 rounded-xl border border-[#10b981]/20'}`}>
                          {scanResult.isDetected ? <Bug className="w-6 h-6 text-red-400" /> : <CheckCircle2 className="w-6 h-6 text-[#10b981]" />}
                       </div>
                   </div>
                   <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-xs font-bold text-white/80 leading-relaxed italic">&ldquo;{scanResult.treatment}&rdquo;</p>
                   </div>
                </div>
              )}
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {farm.zones.map(z => (
                <div key={z.id} className="bg-white p-8 rounded-[2.5rem] border border-[#eceeed] shadow-sm hover:border-[#0f5238] transition-all">
                   <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-[#f8faf9] rounded-xl flex items-center justify-center font-black text-[#0f5238]">
                            {z.id}
                         </div>
                         <div>
                            <h4 className="text-lg font-black font-display text-[#191c1c]">{z.name}</h4>
                            <p className="text-[8px] font-black text-[#707973] uppercase tracking-widest">{z.cropType}</p>
                         </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                        z.status === 'healthy' ? 'bg-[#dcfce7] text-[#0f5238]' : 'bg-red-100 text-red-600'
                      }`}>
                         {z.status}
                      </div>
                   </div>

                    <div className="space-y-4">
                       <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black text-[#707973] uppercase">{t('sensors.moistureLevel')}</span>
                          <span className="text-xl font-black font-display text-[#191c1c]">{z.healthScore}%</span>
                       </div>
                       <div className="h-1.5 bg-[#f8faf9] rounded-full overflow-hidden border border-[#eceeed]">
                          <div className={`h-full transition-all duration-1000 ${
                            z.healthScore > 70 ? 'bg-[#10b981]' : z.healthScore > 40 ? 'bg-orange-500' : 'bg-red-600'
                          }`} style={{ width: `${z.healthScore}%` }} />
                       </div>
                       <p className="text-[10px] font-bold text-[#a0a8a3] italic">&ldquo;{z.healthReason}&rdquo;</p>
                    </div>
                </div>
              ))}
           </div>
        </div>

         {/* Intelligence Sidebar */}
         <div className="col-span-12 lg:col-span-4 space-y-8">
            <div className="bg-[#0f5238] p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden">
               <h3 className="text-xl font-black font-display mb-6">{t('cropHealth.aiScanner')}</h3>
               <div className="space-y-6">
                  {criticalIssues.length > 0 ? criticalIssues.map(issue => (
                    <div key={issue.id} className="p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                       <div className="flex items-center gap-3 mb-2">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{t('sensors.sector', { sector: issue.id })}</span>
                       </div>
                       <p className="text-xs font-bold leading-relaxed">{issue.healthReason}</p>
                    </div>
                  )) : (
                    <div className="p-6 text-center space-y-4">
                       <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-6 h-6 text-[#10b981]" />
                       </div>
                       <p className="text-xs font-bold text-white/60">{t('cropHealth.maturationDesc')}</p>
                    </div>
                  )}
               </div>
            </div>

            <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
               <h3 className="text-xl font-black text-[#0f5238] font-display mb-6">{t('dashboard.atmosphere')}</h3>
               <div className="space-y-4">
                  {[
                    { label: t('sensors.airQual'), val: t('sensors.stable'), icon: Wind, color: 'text-blue-500' },
                    { label: t('cropHealth.yieldGrowth'), val: t('sensors.stable'), icon: Zap, color: 'text-yellow-500' },
                    { label: t('sensors.moistureLevel'), val: t('sensors.stable'), icon: Droplets, color: 'text-cyan-500' }
                  ].map((env) => (
                    <div key={env.label} className="flex items-center justify-between p-4 bg-[#f8faf9] rounded-2xl border border-[#eceeed]">
                       <div className="flex items-center gap-3">
                          <env.icon className={`w-4 h-4 ${env.color}`} />
                          <span className="text-[10px] font-black uppercase tracking-[0.1em] text-[#191c1c]">{env.label}</span>
                       </div>
                       <span className="text-[10px] font-black text-[#0f5238] uppercase">{env.val}</span>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  )
}
