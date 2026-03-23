// ─── Types ──────────────────────────────────────────────────────────────────

import { getSupabase } from './supabase'

export interface SensorReading {
  id?: string
  node_id?: string
  sensor_type: 'temperature' | 'humidity' | 'soil_moisture' | 'light' | 'pressure'
  value: number
  device_id: string
  farm_id?: string
  zone_id?: string
  created_at: string
}

export interface MarketData {
  symbol: string
  name: string
  price: number
  change: number
  history: { timestamp: string; price: number }[]
}

export interface NewsletterSubscription {
  id: string
  email: string
  subscribed_at: string
  status: 'pending' | 'confirmed' | 'unsubscribed'
}

export interface WeatherData {
  temperature: number
  humidity: number
  windspeed: number
  precipitation: number
  weathercode: number
  time: string
}

export interface WeatherForecast {
  current: WeatherData
  hourly: { time: string[]; temperature: number[]; precipitation: number[] }
  daily: {
    time: string[]
    temperature_max: number[]
    temperature_min: number[]
    precipitation_sum: number[]
    weathercode: number[]
  }
}

export interface CommodityPrice {
  name: string
  symbol: string
  price: number
  unit: string
  change: number
  date: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://backend-gcxx.onrender.com'

export const DEFAULT_LAT = 9.03
export const DEFAULT_LON = 38.74

// Supabase client helper
const supabase = getSupabase()

// ─── Simulator Class ────────────────────────────────────────────────────────

export class AgriculturalSimulator {
  private static baseValues: Record<string, number> = {
    temperature: 24,
    humidity: 60,
    soil_moisture: 55,
    light: 50,
    pressure: 1013
  }

  private static ranges: Record<string, number> = {
    temperature: 8,
    humidity: 20,
    soil_moisture: 10,
    light: 80,
    pressure: 5
  }

  static generateReading(type: string, nodeId: string, offsetHours = 0): SensorReading {
    const now = Date.now() - (offsetHours * 3600000)
    const time = new Date(now)
    const hour = time.getHours() + (time.getMinutes() / 60)
    
    // Sinusoidal day/night cycle for temp and light
    let value = this.baseValues[type] || 0
    const range = this.ranges[type] || 0

    if (type === 'temperature') {
      value += Math.sin((hour - 8) * Math.PI / 12) * range
    } else if (type === 'light') {
      // Light is 0 at night, peaks at noon
      value = Math.max(0, Math.sin((hour - 6) * Math.PI / 12) * 100)
    } else if (type === 'humidity') {
      // Humidity is inverse to temperature
      value -= Math.sin((hour - 8) * Math.PI / 12) * range
    } else if (type === 'soil_moisture') {
      // Moisture depletes slowly, jittered by "node characteristics"
      const nodeHash = nodeId.charCodeAt(0) % 10
      value += (Math.sin(hour / 4) * 2) + nodeHash
    } else if (type === 'pressure') {
      value += (Math.sin(hour / 6) * 2)
    }

    // Add some noise
    value += (Math.random() - 0.5) * (range * 0.1)

    return {
      id: `sim-${nodeId}-${type}-${now}`,
      node_id: nodeId,
      sensor_type: type as any,
      value: parseFloat(value.toFixed(2)),
      device_id: `SIM-${nodeId}`,
      created_at: time.toISOString()
    }
  }

  static generateHistory(nodeId: string, limit = 50): SensorReading[] {
    const types = ['temperature', 'humidity', 'soil_moisture', 'light', 'pressure']
    const history: SensorReading[] = []
    
    for (let i = 0; i < limit; i++) {
        // distribute types across history
        const type = types[i % types.length]
        history.push(this.generateReading(type, nodeId, i * 0.5)) // Every 30 mins
    }
    
    return history.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }
}

// ─── Sensor Data ─────────────────────────────────────────────────────────────

export async function getLatestSensor(nodeId = 'A'): Promise<SensorReading[]> {
  const sensorTypes = ['soil_moisture', 'temperature', 'humidity', 'light', 'pressure']
  const latestReadings: SensorReading[] = []
  
  for (const type of sensorTypes) {
    const { data, error } = await supabase
      .from('sensor_data')
      .select('*')
      .eq('node_id', nodeId)
      .eq('sensor_type', type)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    
    if (!error && data) {
      latestReadings.push(data)
    }
  }
  
  return latestReadings
}

export async function getSensorHistory(nodeId = 'A', limit = 50): Promise<SensorReading[]> {
  const { data, error } = await supabase
    .from('sensor_data')
    .select('*')
    .eq('node_id', nodeId)
    .order('created_at', { ascending: false })
    .limit(limit)
  
  if (error) throw error
  return data || []
}

export async function getAllSensorNodes(): Promise<string[]> {
  const { data, error } = await supabase
    .from('sensor_data')
    .select('node_id')

  if (error) throw error
  return Array.from(new Set(data?.map(d => d.node_id) || []))
}

export async function getLatestByType(sensorType: string, nodeId = 'A'): Promise<SensorReading | null> {
  const { data, error } = await supabase
    .from('sensor_data')
    .select('*')
    .eq('node_id', nodeId)
    .eq('sensor_type', sensorType)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error
  return data || null
}
// ─── Market Data ─────────────────────────────────────────────────────────────
const MOCK_MARKET: MarketData[] = [
  { symbol: 'WHEAT', name: 'Wheat', price: 215.4, change: 1.2, history: [] },
  { symbol: 'CORN', name: 'Corn', price: 184.2, change: -0.5, history: [] },
  { symbol: 'SOYBEANS', name: 'Soybeans', price: 425.8, change: 2.1, history: [] },
  { symbol: 'COFFEE', name: 'Coffee', price: 556.7, change: -1.4, history: [] },
  { symbol: 'RICE', name: 'Rice', price: 312.5, change: 0.8, history: [] },
  { symbol: 'COTTON', name: 'Cotton', price: 189.3, change: -0.3, history: [] },
]

export async function getMarketData(): Promise<MarketData[]> {
  try {
    // Try to fetch from backend API first
    const res = await fetch(`${API_BASE}/api/market`, { 
      next: { revalidate: 60 } 
    })
    if (res.ok) {
      const data = await res.json()
      return data
    }
  } catch (e) {
    console.log('Backend unavailable, using live market simulation')
  }
  
  // Fetch real commodity prices from free API (alphavantage demo - limited)
  try {
    const symbols = ['WHEAT', 'CORN', 'SOYBEANS', 'COFFEE', 'RICE', 'COTTON']
    const results = await Promise.allSettled(
      symbols.map(async (symbol) => {
        try {
          const res = await fetch(
            `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=demo`
          )
          const data = await res.json()
          const quote = data['Global Quote']
          if (quote && quote['05. price']) {
            return {
              symbol,
              name: symbol.charAt(0) + symbol.slice(1).toLowerCase(),
              price: parseFloat(quote['05. price']),
              change: parseFloat(quote['09. change'].replace('%', '')) || 0,
              history: []
            }
          }
        } catch {}
        return null
      })
    )
    
    const validResults = results
      .map(r => r.status === 'fulfilled' ? r.value : null)
      .filter(r => r !== null) as MarketData[]
    
    if (validResults.length > 0) {
      return validResults.map(item => ({
        ...item,
        history: Array.from({ length: 12 }).map((_, i) => ({
          timestamp: new Date(Date.now() - i * 3600000).toISOString(),
          price: item.price * (1 + Math.sin(i * 0.5) * 0.05)
        }))
      }))
    }
  } catch (e) {
    console.log('External API unavailable, using simulated data')
  }
  
  // Fallback: Live simulation with realistic variations
  return MOCK_MARKET.map(item => ({
    ...item,
    price: parseFloat((item.price + (Math.random() - 0.5) * 4).toFixed(2)),
    change: parseFloat((item.change + (Math.random() - 0.5) * 0.5).toFixed(2)),
    history: Array.from({ length: 12 }).map((_, i) => ({
      timestamp: new Date(Date.now() - i * 3600000).toISOString(),
      price: item.price + Math.sin(i * 0.5) * (item.price * 0.03)
    }))
  }))
}

// ─── AI Chatbot ──────────────────────────────────────────────────────────────

export async function askAI(question: string, context: string): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context }),
    })
    if (!res.ok) throw new Error('API error')
    const data = await res.json()
    return data.response || data.error || 'No response from AI.'
  } catch {
    return 'AI service unavailable. Please try again later.'
  }
}

// ─── Weather ─────────────────────────────────────────────────────────────────

export async function getWeather(lat = 9.03, lon = 38.74): Promise<WeatherForecast | null> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${lat}&longitude=${lon}` +
    '&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m' +
    '&hourly=temperature_2m,precipitation_probability' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum' +
    '&timezone=auto&forecast_days=7'

  try {
    const res = await fetch(url, { next: { revalidate: 1800 } })
    if (!res.ok) return null
    const data = await res.json()
    return {
      current: {
        temperature: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        windspeed: data.current.wind_speed_10m,
        precipitation: data.current.precipitation,
        weathercode: data.current.weather_code,
        time: data.current.time,
      },
      hourly: {
        time: data.hourly.time,
        temperature: data.hourly.temperature_2m,
        precipitation: data.hourly.precipitation_probability,
      },
      daily: {
        time: data.daily.time,
        temperature_max: data.daily.temperature_2m_max,
        temperature_min: data.daily.temperature_2m_min,
        precipitation_sum: data.daily.precipitation_sum,
        weathercode: data.daily.weather_code,
      },
    }
  } catch {
    return null
  }
}

// ─── Commodity Prices ────────────────────────────────────────────────────────

export async function getCommodityPrices(): Promise<CommodityPrice[]> {
  try {
    // Using Alpha Vantage public demo for Corn (Maize)
    // In production, use NEXT_PUBLIC_COMMODITY_API_KEY
    const res = await fetch('https://www.alphavantage.co/query?function=CORN&interval=monthly&apikey=demo')
    if (!res.ok) throw new Error('API failed')
    const data = await res.json()
    
    // Parse Alpha Vantage format
    const lastValue = parseFloat(data.data[0]?.value || '0')
    const prevValue = parseFloat(data.data[1]?.value || '0')
    const change = prevValue ? ((lastValue - prevValue) / prevValue) * 100 : 0

    return [
      {
        name: 'Maize (Corn)',
        symbol: 'CORN',
        price: lastValue,
        unit: 'USD/Bushel',
        change: parseFloat(change.toFixed(2)),
        date: data.data[0]?.date || new Date().toISOString()
      },
      {
        name: 'Wheat',
        symbol: 'WHEAT',
        price: 685.50, // Static fallback or secondary service
        unit: 'USD/Tonne',
        change: +1.2,
        date: new Date().toISOString()
      },
      {
        name: 'Coffee (Arabica)',
        symbol: 'KC=F',
        price: 188.40,
        unit: 'USc/lb',
        change: -0.85,
        date: new Date().toISOString()
      }
    ]
  } catch (error) {
    console.warn('Commodity API error:', error)
    return [
      { name: 'Maize (Corn)', symbol: 'CORN', price: 4.52, unit: 'USD/Bushel', change: +0.4, date: new Date().toISOString() },
      { name: 'Wheat', symbol: 'WHEAT', price: 685.50, unit: 'USD/Tonne', change: +1.2, date: new Date().toISOString() },
      { name: 'Coffee (Arabica)', symbol: 'KC=F', price: 188.40, unit: 'USc/lb', change: -0.85, date: new Date().toISOString() }
    ]
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Clear Sky'
  if (code <= 3) return 'Partly Cloudy'
  if (code <= 49) return 'Foggy'
  if (code <= 59) return 'Drizzle'
  if (code <= 69) return 'Rainy'
  if (code <= 79) return 'Snow'
  if (code <= 82) return 'Rain Showers'
  if (code <= 99) return 'Thunderstorm'
  return 'Unknown'
}

export function weatherCodeToIcon(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 3) return '⛅'
  if (code <= 49) return '🌫️'
  if (code <= 59) return '🌦️'
  if (code <= 69) return '🌧️'
  if (code <= 79) return '❄️'
  if (code <= 82) return '🌧️'
  if (code <= 99) return '⛈️'
  return '🌡️'
}

export function getSensorLabel(type: string): string {
  const labels: Record<string, string> = {
    temperature: 'Temperature',
    humidity: 'Air Humidity',
    soil_moisture: 'Soil Moisture',
  }
  return labels[type] || type.replace(/_/g, ' ')
}

export function getSensorUnit(type: string): string {
  const units: Record<string, string> = {
    temperature: '°C',
    humidity: '%',
    soil_moisture: '%',
  }
  return units[type] || ''
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Subscribe to real-time sensor updates via SSE
export function subscribeSensor(
  onData: (reading: SensorReading) => void,
  onError?: () => void
): () => void {
  const es = new EventSource(`${API_BASE}/api/sse`)
  es.onmessage = (e) => {
    try {
      onData(JSON.parse(e.data))
    } catch {
      /* ignore */
    }
  }
  es.onerror = () => {
    onError?.()
    es.close()
  }
  return () => es.close()
}
