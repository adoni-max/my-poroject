'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import { useFarm } from '@/contexts/FarmContext'
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Droplets, 
  Leaf, 
  Clock, 
  AlertCircle,
  Plus
} from 'lucide-react'

interface FarmEvent {
  id: string
  date: Date
  type: 'irrigation' | 'harvest' | 'planting' | 'maintenance'
  title: string
  zoneId: string
}

export default function CalendarPage() {
  const { t } = useLanguage()
  const { farm } = useFarm()
  const [currentDate, setCurrentDate] = useState(new Date())

  const events = useMemo<FarmEvent[]>(() => {
    if (!farm) return []
    const list: FarmEvent[] = []
    
    farm.zones.forEach(zone => {
      // 1. Irrigation event (mocked for tomorrow)
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      list.push({
        id: `irrig-${zone.id}`,
        date: tomorrow,
        type: 'irrigation',
        title: `Irrigation: Zone ${zone.id}`,
        zoneId: zone.id
      })

      // 2. Harvest event (based on timeline)
      const harvestDate = new Date()
      harvestDate.setDate(harvestDate.getDate() + 14) // 14 days out as per logic
      list.push({
        id: `harvest-${zone.id}`,
        date: harvestDate,
        type: 'harvest',
        title: `Projected Harvest: ${zone.cropType}`,
        zoneId: zone.id
      })
    })

    return list
  }, [farm])

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))

  const monthName = currentDate.toLocaleString('default', { month: 'long' })

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="w-4 h-4 text-[#10b981]" />
            <span className="text-[10px] font-black tracking-[0.2em] text-[#10b981] uppercase font-display">{t('calendarApp.titleBadge')}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#191c1c] font-display tracking-tight leading-none">
            {t('calendarApp.title')}
          </h1>
          <p className="text-[#707973] font-bold mt-2">{t('calendarApp.manageCycles')}</p>
        </div>
        
        <div className="flex gap-4">
           <button className="bg-white border border-gray-100 px-6 py-3 rounded-2xl font-bold text-sm hover:shadow-md transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" />
              {t('commonUI.add')}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Calendar Grid */}
        <div className="xl:col-span-3 bg-white rounded-[3rem] p-10 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-100">
             <h3 className="text-2xl font-light font-display text-[#191c1c]">{monthName} {currentDate.getFullYear()}</h3>
             <div className="flex gap-2">
                <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"><ChevronLeft className="w-5 h-5" /></button>
                <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"><ChevronRight className="w-5 h-5" /></button>
             </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-gray-100 rounded-2xl overflow-hidden border border-gray-100">
             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="bg-gray-50 p-4 text-center">
                   <p className="text-[10px] font-black text-[#a0aab2] uppercase tracking-widest">{day}</p>
                </div>
             ))}
             
             {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-white min-h-[120px] p-4 opacity-50" />
             ))}

             {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1
                const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
                const dayEvents = events.filter(e => e.date.toDateString() === dayDate.toDateString())
                const isToday = dayDate.toDateString() === new Date().toDateString()

                return (
                  <div key={day} className={`bg-white min-h-[140px] p-4 border-b border-r border-gray-100 group transition-colors hover:bg-gray-50 ${isToday ? 'bg-[#f0f9f5]/50' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                       <span className={`text-sm font-black font-display ${isToday ? 'bg-[#10b981] text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-[#191c1c]'}`}>
                          {day}
                       </span>
                    </div>
                    <div className="space-y-1">
                       {dayEvents.map(event => (
                          <div key={event.id} className={`text-[9px] font-bold p-1.5 rounded-lg border flex items-center gap-1.5 truncate ${
                             event.type === 'irrigation' ? 'bg-blue-50 border-blue-100 text-blue-600' :
                             event.type === 'harvest' ? 'bg-green-50 border-green-100 text-green-600' :
                             'bg-gray-50 border-gray-100 text-gray-600'
                          }`}>
                             {event.type === 'irrigation' ? <Droplets className="w-2.5 h-2.5" /> : <Leaf className="w-2.5 h-2.5" />}
                             {event.title}
                          </div>
                       ))}
                    </div>
                  </div>
                )
             })}
          </div>
        </div>

        {/* Legend & Summary */}
        <div className="space-y-6">
          <div className="bg-[#191c1c] text-white p-8 rounded-[2.5rem] border border-white/10 shadow-2xl">
             <h3 className="text-xl font-light font-display text-white mb-6 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#10b981]" />
                Upcoming
             </h3>
             <div className="space-y-6">
                {events.slice(0, 3).map(event => (
                  <div key={event.id} className="flex gap-4">
                     <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                        event.type === 'irrigation' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                        event.type === 'harvest' ? 'bg-[#10b981]/10 border-[#10b981]/20 text-[#10b981]' :
                        'bg-white/10 border-white/20 text-white'
                     }`}>
                        {event.type === 'irrigation' ? <Droplets className="w-5 h-5" /> : <Leaf className="w-5 h-5" />}
                     </div>
                     <div>
                        <p className="text-xs font-black text-white/40 uppercase tracking-widest">{event.date.toLocaleDateString()}</p>
                        <h4 className="text-sm font-bold text-white mt-0.5">{event.title}</h4>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
             <h4 className="text-[11px] font-bold text-[#a0aab2] uppercase tracking-[0.2em] mb-4">Event Legend</h4>
             <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs font-bold text-[#707973]">
                   <div className="w-3 h-3 rounded-full bg-blue-500" />
                   Irrigation Cycle
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-[#707973]">
                   <div className="w-3 h-3 rounded-full bg-[#10b981]" />
                   Harvest Window
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-[#707973]">
                   <div className="w-3 h-3 rounded-full bg-yellow-500" />
                   Planting Routine
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-[#707973]">
                   <div className="w-3 h-3 rounded-full bg-gray-400" />
                   Maintenance
                </div>
             </div>
          </div>

          <div className="p-8 rounded-[2.5rem] bg-orange-50 border border-orange-100">
             <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-orange-500 shrink-0" />
                <div>
                   <h4 className="text-sm font-black text-orange-900 uppercase tracking-tight">Weather Alert</h4>
                   <p className="text-xs text-orange-700 font-bold mt-1">High precipitation forecast for next Tuesday. Auto-irrigation suspended.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
