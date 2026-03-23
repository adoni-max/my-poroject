'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import { getMarketData, type MarketData } from '@/lib/api'
import { 
  TrendingUp, 
  TrendingDown, 
  Globe, 
  RefreshCcw, 
  ArrowUpRight, 
  BarChart3, 
  LineChart,
  Zap
} from 'lucide-react'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'

export default function MarketPage() {
  const { t } = useLanguage()
  const [marketData, setMarketData] = useState<MarketData[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchData = async () => {
    setLoading(true)
    const data = await getMarketData()
    setMarketData(data)
    setLastUpdated(new Date())
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000) // update every 30s
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#10b981] uppercase font-display">Global Commodities Live</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-[#191c1c] font-display tracking-tight leading-none">
            Market Intelligence
          </h1>
          <p className="text-[#707973] font-bold mt-2">Real-time trade telemetry and price indices.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-white/50 backdrop-blur-md p-2 rounded-2xl border border-white">
           <div className="px-4 py-2">
              <p className="text-[9px] font-black text-[#a0aab2] uppercase tracking-widest">Last Update</p>
              <p className="text-xs font-bold text-[#191c1c]">{lastUpdated.toLocaleTimeString()}</p>
           </div>
           <button 
             onClick={fetchData}
             className="bg-[#0f5238] text-white p-3 rounded-xl hover:bg-black transition-all shadow-lg shadow-[#0f5238]/20"
           >
             <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>
      </div>

      {/* Market Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {marketData.map((item) => (
          <div key={item.symbol} className="bg-white/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-500">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-[1.25rem] bg-[#0f5238]/5 flex items-center justify-center text-[#0f5238] border border-[#0f5238]/10 font-display font-black text-sm">
                {item.symbol}
              </div>
              <span className={`flex items-center gap-1 text-[11px] font-bold ${item.change >= 0 ? 'text-[#10b981] bg-[#10b981]/10' : 'text-red-500 bg-red-500/10'} px-2 py-1 rounded-lg`}>
                {item.change >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {Math.abs(item.change)}%
              </span>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#a0aab2] mb-1">{item.name} / USD</h3>
              <div className="flex items-baseline gap-2">
                <p className="text-4xl font-light font-display text-[#191c1c] tracking-tight">${item.price}</p>
                <span className="text-lg font-bold text-[#a0aab2]">MT</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#191c1c] rounded-[3rem] p-10 border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#10b981]/5 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="flex justify-between items-center mb-10 relative z-10">
            <div>
              <h3 className="text-2xl font-light font-display text-white tracking-tight flex items-center gap-3">
                <LineChart className="w-6 h-6 text-[#10b981]" />
                Price Action Overview
              </h3>
              <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest mt-1">12-Hour Micro-Trend Variance</p>
            </div>
            <div className="flex gap-2">
               <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-white uppercase tracking-widest hover:bg-white/10">1H</button>
               <button className="px-4 py-2 bg-[#10b981] rounded-lg text-[10px] font-bold text-white uppercase tracking-widest">12H</button>
               <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-white uppercase tracking-widest hover:bg-white/10">1D</button>
            </div>
          </div>

          <div className="h-[400px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketData[0]?.history || []}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="timestamp" 
                  hide 
                />
                <YAxis 
                  domain={['auto', 'auto']} 
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#ffffff30', fontSize: 10, fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#191c1c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem' }}
                  itemStyle={{ color: '#10b981' }}
                  labelStyle={{ display: 'none' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPrice)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar Insights */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[3rem] p-10 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-2xl font-light font-display text-[#191c1c] tracking-tight mb-8 border-b border-gray-100 pb-6 flex items-center gap-3">
             <BarChart3 className="w-5 h-5 text-[#10b981]" />
             Predictive Arbitrage
          </h3>
          
          <div className="space-y-6">
            <div className="p-6 bg-[#f8faf9] rounded-2xl border border-gray-100 relative group overflow-hidden">
               <div className="absolute top-0 right-0 w-12 h-12 bg-[#10b981]/5 rounded-bl-[1.5rem] group-hover:scale-150 transition-transform" />
               <p className="text-[10px] font-black text-[#10b981] uppercase tracking-[0.2em] mb-2">Wheat Alert</p>
               <h4 className="text-lg font-bold text-[#191c1c] mb-1">Bullish Spike Detected</h4>
               <p className="text-xs text-[#707973] leading-relaxed">Local scarcity in Zone C likely to drive 3.2% increase in regional market price within 48 hours.</p>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-gray-100 relative group overflow-hidden shadow-sm">
               <p className="text-[10px] font-black text-[#a0aab2] uppercase tracking-[0.2em] mb-2">Market Sentiment</p>
               <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                     <div className="h-full bg-[#10b981] w-[75%]" />
                  </div>
                  <span className="text-xs font-black text-[#191c1c]">75% BULL</span>
               </div>
               <p className="text-[11px] text-[#707973] font-bold">Accumulation phase for high-moisture crops currently active.</p>
            </div>

            <button className="w-full bg-[#191c1c] text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-[11px] uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-black/5">
                Export Data Protocol
                <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 p-6 rounded-3xl bg-gradient-to-br from-[#0f5238] to-[#10b981] text-white overflow-hidden relative">
             <Globe className="absolute -bottom-4 -right-4 w-24 h-24 opacity-20 rotate-12" />
             <p className="text-[9px] font-black uppercase tracking-[0.3em] mb-1">Live Feed</p>
             <h4 className="text-sm font-bold mb-3">Trade Nexus Active</h4>
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span className="text-[10px] font-bold">Syncing with Ethiopia Commodity Exchange...</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
