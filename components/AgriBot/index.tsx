'use client'

import { useState, useRef, useEffect } from 'react'
import { askAI, getSensorLabel, getSensorUnit, type SensorReading } from '@/lib/api'
import { useLanguage } from '@/contexts/LanguageContext'
import { useFarm } from '@/contexts/FarmContext'
import { 
  MessageSquare, 
  Send, 
  X, 
  Bot, 
  User as UserIcon, 
  Sparkles,
  Zap,
  Mic,
  MicOff
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Message {
  role: 'user' | 'ai'
  text: string
  timestamp: Date
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  start: () => void
  stop: () => void
}
export default function AgriBot() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sensor, setSensor] = useState<SensorReading | null>(null)
  const [listening, setListening] = useState(false)
  const [isProcessingVoice, setIsProcessingVoice] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const { farm } = useFarm()

  useEffect(() => {
    // Build context from farm data (includes live Node A data)
    if (farm?.zones) {
      const zoneA = farm.zones.find(z => z.id === 'A')
      if (zoneA) {
        setSensor({
          sensor_type: 'multi',
          value: 0,
          node_id: 'A',
          created_at: new Date().toISOString()
        } as any)
      }
    }

    // Load chat history from localStorage
    const saved = localStorage.getItem('agrisense_chat_history')
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
        setMessages(parsed)
      } catch (e) {
        console.error('Failed to parse chat history', e)
        setMessages([{
          role: 'ai',
          text: t('agribot.welcome'),
          timestamp: new Date(),
        }])
      }
    } else {
      setMessages([{
        role: 'ai',
        text: t('agribot.welcome'),
        timestamp: new Date(),
      }])
    }
  }, [farm?.zones, t])

  const initializeWelcome = () => {
    const hour = new Date().getHours()
    let greeting = t('agribot.welcome')
    
    // Optional: Add time-based prefix if we want to be more dynamic
    // For now, let's just make sure we have at least one message if history is empty
    setMessages([{
      role: 'ai',
      text: greeting,
      timestamp: new Date(),
    }])
  }

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('agrisense_chat_history', JSON.stringify(messages))
    }
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userText = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: userText, timestamp: new Date() }])
    setLoading(true)

    let context = t('agribot.noSensor')
    
    if (farm?.zones) {
      const zoneData = farm.zones.map(z => {
        const status = z.status === 'healthy' ? '✓' : z.status === 'warning' ? '⚠' : '✗'
        return `Zone ${z.id}: ${z.cropType} - Temp: ${z.temperature}°C, Moisture: ${z.soilMoisture}%, Humidity: ${z.humidity}%, Light: ${z.lightLevel}%, Status: ${status}, Health: ${z.healthScore}%`
      }).join('\n')
      context = `Farm: ${farm.name}\n${zoneData}\nWeather: ${farm.weather ? `${farm.weather.current?.temperature}°C, ${farm.weather.current?.humidity}% humidity` : 'Unavailable'}`
    }

    const response = await askAI(userText, context)
    setMessages((prev) => [...prev, { role: 'ai', text: response, timestamp: new Date() }])
    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const startVoiceInput = () => {
    if (listening || loading) return

    const SR =
      (window as typeof window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as typeof window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition

    if (!SR) {
      toast.error('Voice input is not supported in this browser. Use Chrome or Edge.')
      return
    }

    const SpeechRecognitionClass = SR as new () => SpeechRecognitionLike
    const recognition = new SpeechRecognitionClass()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    let finalTranscript = ''

    recognition.onstart = () => {
      setListening(true)
      toast.success(t('agribot.voiceStarted'))
    }

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || '')
        .join('')
      finalTranscript = transcript
      setInput(transcript)
    }

    recognition.onerror = () => {
      setListening(false)
      toast.error(t('agribot.micError'))
    }

    recognition.onend = async () => {
      setListening(false)
      recognitionRef.current = null
      const text = finalTranscript.trim()
      if (!text) return
      setInput(text)
      setIsProcessingVoice(true)
      await sendMessage()
      setIsProcessingVoice(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopVoiceInput = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  return (
    <>
      {/* FAB Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-10 right-10 bg-[#0f5238] text-white h-16 w-16 rounded-[2rem] shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 group border-b-4 border-black/20"
        title="AgriBot Intelligence"
      >
        {open ? (
          <X className="w-7 h-7" />
        ) : (
          <MessageSquare className="w-7 h-7 fill-white/10" />
        )}
        {!open && (
          <div className="absolute -top-1 -right-1 bg-white text-[#0f5238] text-[9px] font-black w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-[#0f5238]">
            AI
          </div>
        )}
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-32 right-10 w-[420px] max-h-[640px] bg-white rounded-[2.5rem] shadow-[0_32px_96px_-12px_rgba(0,0,0,0.15)] border border-[#eceeed] flex flex-col overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-8 duration-300">
          {/* Header */}
          <div className="bg-[#0f5238] px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
                <Bot className="w-6 h-6 text-[#b1f0ce]" />
              </div>
              <div>
                <p className="text-white font-black text-sm font-display tracking-tight">AgriBot</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-[#10b981] rounded-full animate-pulse"></span>
                  <p className="text-[#95d4b3] text-[10px] font-bold uppercase tracking-widest">{t('agribot.activeIntelligence')}</p>
                </div>
              </div>
            </div>
            {sensor && (
              <div className="text-right flex flex-col items-end">
                <p className="text-[9px] text-[#95d4b3] uppercase tracking-widest font-black">{t('sensors.titleBadge')}</p>
                <div className="flex items-center gap-1.5 text-white text-xs font-black bg-white/5 px-2 py-1 rounded-lg">
                  <Zap className="w-3 h-3 text-[#b1f0ce]" />
                  {sensor.value}{getSensorUnit(sensor.sensor_type)}
                </div>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#f8faf9] max-h-[420px] scrollbar-hide">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'ai' ? 'bg-[#0f5238] text-white' : 'bg-white text-[#0f5238] border border-[#eceeed]'}`}>
                  {msg.role === 'ai' ? <Sparkles className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[85%] px-5 py-4 rounded-[1.5rem] text-sm font-medium leading-[1.6] shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-[#0f5238] text-white rounded-tr-sm'
                      : 'bg-white text-[#191c1c] border border-[#eceeed] rounded-tl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isProcessingVoice && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#0f5238] text-white shrink-0 shadow-sm flex items-center justify-center">
                  <Mic className="w-4 h-4 animate-pulse" />
                </div>
                <div className="bg-white border border-[#eceeed] px-5 py-4 rounded-[1.5rem] rounded-tl-sm shadow-sm">
                  <p className="text-xs font-bold text-[#0f5238] animate-pulse uppercase tracking-widest">Processing Voice Input...</p>
                </div>
              </div>
            )}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#0f5238] flex items-center justify-center text-white shrink-0 shadow-sm">
                  <Sparkles className="w-4 h-4 animate-spin-slow" />
                </div>
                <div className="bg-white border border-[#eceeed] px-6 py-4 rounded-[1.5rem] rounded-tl-sm shadow-sm flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0f5238] animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0f5238] animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0f5238] animate-bounce" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Panel */}
          <div className="p-6 bg-white border-t border-[#f2f4f3]">
            <div className="flex gap-3 bg-[#f8faf9] rounded-2xl p-2 border border-[#eceeed] transition-all focus-within:ring-4 focus-within:ring-[#0f5238]/5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('agribot.placeholder')}
                className="flex-1 bg-transparent px-4 py-2.5 text-sm text-[#191c1c] placeholder:text-[#b3cdbd] outline-none font-bold"
              />
              <button
                onClick={listening ? stopVoiceInput : startVoiceInput}
                disabled={loading}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all active:scale-95 shrink-0 border ${
                  listening
                    ? 'bg-red-500 text-white border-red-500'
                    : 'bg-white text-[#0f5238] border-[#eceeed] hover:bg-[#f2f4f3]'
                }`}
                title={listening ? 'Stop voice input' : 'Start voice input'}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className="w-11 h-11 bg-[#0f5238] text-white rounded-xl flex items-center justify-center hover:bg-[#0e4832] disabled:opacity-40 transition-all active:scale-95 shadow-md shadow-[#0f5238]/20 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-[#b3cdbd] font-black text-center mt-4 tracking-widest uppercase">{t('agribot.secured')}</p>
          </div>
        </div>
      )}
    </>
  )
}
