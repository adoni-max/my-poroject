'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getSupabase } from '@/lib/supabase'
import { 
  SensorReading, 
  getLatestSensor, 
  getSensorHistory, 
  AgriculturalSimulator,
  getWeather,
  DEFAULT_LAT,
  DEFAULT_LON,
  WeatherForecast
} from '@/lib/api'
import { calculateHealthScore, getIrrigationAdvice, HealthMetrics } from '@/lib/intelligence'

export interface Zone {
  id: string
  name: string
  size: number
  cropType: string
  status: 'healthy' | 'warning' | 'critical'
  soilMoisture: number
  temperature: number
  lightLevel: number
  humidity: number
  pressure: number
  sensorCount: number
  predictedYield: number
  targetYield: number
  revenue: number
  healthScore: number
  healthReason: string
  alerts: string[]
  sensorLog?: SensorReading[]
  lastSync?: string
  lastIrrigation?: string
}

export interface Farm {
  id: string
  name: string
  size: number
  location: string
  cropTypes: string[]
  zones: Zone[]
  createdAt: string
}

interface FarmContextType {
  farm: Farm | null
  createFarm: (name: string, size: number, crops: string[], location: string, targetYield: number) => void
  updateZone: (zoneId: string, updates: Partial<Zone>) => void
  triggerIrrigation: (zoneId: string) => void
  resetFarm: () => void
  isLoading: boolean
  weather: WeatherForecast | null
}

const FarmContext = createContext<FarmContextType | undefined>(undefined)

const STORAGE_KEY = 'agrisense_farm_data'

async function saveFarmToSupabase(farm: Farm, userId: string) {
  const supabase = getSupabase()
  const farmData = {
    ...farm,
    zones: farm.zones.map(z => ({ ...z, sensorLog: [] }))
  }
  
  const { error } = await supabase
    .from('farm_data')
    .upsert({ 
      id: userId, 
      user_id: userId,
      data: farmData, 
      updated_at: new Date().toISOString() 
    }, { onConflict: 'id' })
  
  if (error) console.error('Failed to save farm to Supabase:', error)
}

async function loadFarmFromSupabase(userId: string): Promise<Farm | null> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('farm_data')
    .select('data')
    .eq('user_id', userId)
    .maybeSingle()
  
  if (error || !data) return null
  return data.data as Farm
}

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const [farm, setFarm] = useState<Farm | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [weather, setWeather] = useState<WeatherForecast | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  // Get user on mount
  useEffect(() => {
    const supabase = getSupabase()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null)
    })
    
    return () => subscription.unsubscribe()
  }, [])

  // Load farm when userId is available
  useEffect(() => {
    if (userId) {
      loadFarmFromSupabase(userId).then(saved => {
        if (saved) setFarm(saved)
      }).catch(() => {
        const localSaved = localStorage.getItem(STORAGE_KEY)
        if (localSaved) {
          try { setFarm(JSON.parse(localSaved)) } catch {}
        }
      }).finally(() => setIsLoading(false))
    } else {
      const localSaved = localStorage.getItem(STORAGE_KEY)
      if (localSaved) {
        try { setFarm(JSON.parse(localSaved)) } catch {}
      }
      setIsLoading(false)
    }

    getWeather().then(setWeather).catch(console.error)
  }, [userId])

  // Live Update Loop
  useEffect(() => {
    if (!farm) return

    const sync = async () => {
      const updatedZones = await Promise.all(farm.zones.map(async (z) => {
        // Node A is "Real-Time"
        if (z.id === 'A') {
          const latestReadings = await getLatestSensor(z.id)
          if (latestReadings && latestReadings.length > 0) {
            const updates: Partial<Zone> = {
              sensorLog: [...latestReadings, ...(z.sensorLog || [])].slice(0, 50)
            }
            for (const latest of latestReadings) {
              if (latest.sensor_type === 'soil_moisture') updates.soilMoisture = latest.value
              if (latest.sensor_type === 'temperature') updates.temperature = latest.value
              if (latest.sensor_type === 'pressure') updates.pressure = latest.value
              if (latest.sensor_type === 'light') updates.lightLevel = latest.value
              if (latest.sensor_type === 'humidity') updates.humidity = latest.value
            }
            
            const health = calculateHealthScore(
                updates.soilMoisture ?? z.soilMoisture,
                updates.temperature ?? z.temperature,
                updates.lightLevel ?? z.lightLevel,
                updates.humidity ?? z.humidity
            )
            
            return { 
                ...z, 
                ...updates,
                status: health.status,
                healthScore: health.score,
                healthReason: health.reason,
                lastSync: new Date().toISOString()
            } as Zone
          }
        }

        // Mock updates for other zones
        const types = ['soil_moisture', 'temperature', 'light', 'humidity', 'pressure']
        const newReadings = types.map(t => AgriculturalSimulator.generateReading(t, z.id))
        
        const latestMoisture = newReadings.find(r => r.sensor_type === 'soil_moisture')?.value ?? z.soilMoisture
        const latestTemp = newReadings.find(r => r.sensor_type === 'temperature')?.value ?? z.temperature
        const latestLight = newReadings.find(r => r.sensor_type === 'light')?.value ?? z.lightLevel
        const latestHumidity = newReadings.find(r => r.sensor_type === 'humidity')?.value ?? z.humidity

        const health = calculateHealthScore(latestMoisture, latestTemp, latestLight, latestHumidity)
        
        return {
          ...z,
          soilMoisture: latestMoisture,
          temperature: latestTemp,
          lightLevel: latestLight,
          humidity: latestHumidity,
          status: health.status,
          healthScore: health.score,
          healthReason: health.reason,
          sensorLog: [...newReadings, ...(z.sensorLog || [])].slice(0, 50),
          lastSync: new Date().toISOString()
        } as Zone
      }))

      setFarm(prev => prev ? { ...prev, zones: updatedZones } : null)
    }

    const interval = setInterval(sync, 10000)
    return () => clearInterval(interval)
  }, [farm, userId])

  const saveFarm = (newFarm: Farm | null) => {
    setFarm(newFarm)
    if (newFarm && userId) {
      saveFarmToSupabase(newFarm, userId)
      const farmWithoutLogs = {
        ...newFarm,
        zones: newFarm.zones.map(z => ({ ...z, sensorLog: [] }))
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(farmWithoutLogs))
    } else if (newFarm) {
      const farmWithoutLogs = {
        ...newFarm,
        zones: newFarm.zones.map(z => ({ ...z, sensorLog: [] }))
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(farmWithoutLogs))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  const createFarm = useCallback((name: string, size: number, crops: string[], location: string, targetYield: number) => {
    const zoneCount = 3
    const zones: Zone[] = []

    for (let i = 0; i < zoneCount; i++) {
      const zoneId = String.fromCharCode(65 + i)
      const crop = crops[i % crops.length]
      
      const history = AgriculturalSimulator.generateHistory(zoneId, 20)
      const latest = history[0]

      zones.push({
        id: zoneId,
        name: `Sector ${zoneId}`,
        size: parseFloat((size / zoneCount).toFixed(1)),
        cropType: crop,
        status: 'healthy',
        soilMoisture: 50,
        temperature: 22,
        lightLevel: 60,
        humidity: 55,
        pressure: 1012,
        sensorCount: 4,
        predictedYield: 0,
        targetYield: targetYield / zoneCount, // Use the new targetYield parameter, divided by zoneCount
        revenue: 0,
        healthScore: 100,
        healthReason: 'Optimal',
        alerts: [], // Added
        sensorLog: history
      })
    }

    const newFarm: Farm = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      size,
      location,
      cropTypes: crops,
      zones,
      createdAt: new Date().toISOString()
    }

    saveFarm(newFarm)
  }, [])

  const updateZone = (zoneId: string, updates: Partial<Zone>) => {
    if (!farm) return
    const newZones = farm.zones.map(z => z.id === zoneId ? { ...z, ...updates } : z)
    saveFarm({ ...farm, zones: newZones })
  }

  const triggerIrrigation = (zoneId: string) => {
    if (!farm) return
    const z = farm.zones.find(z => z.id === zoneId)
    if (!z) return

    // Logic to increase moisture
    const newMoisture = Math.min(100, z.soilMoisture + 15)
    updateZone(zoneId, { 
      soilMoisture: newMoisture, 
      lastIrrigation: new Date().toISOString() 
    })
  }

  const resetFarm = () => saveFarm(null)

  return (
    <FarmContext.Provider value={{ farm, createFarm, updateZone, triggerIrrigation, resetFarm, isLoading, weather }}>
      {children}
    </FarmContext.Provider>
  )
}

export function useFarm() {
  const context = useContext(FarmContext)
  if (context === undefined) {
    throw new Error('useFarm must be used within a FarmProvider')
  }
  return context
}
