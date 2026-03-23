'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, X, Volume2, Loader2, Sprout } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { askAI } from '@/lib/api'
import { useFarm } from '@/contexts/FarmContext'

interface Message {
  role: 'user' | 'ai'
  text: string
  ts: Date
}

interface VoiceAIProps {
  onClose?: () => void
}

// ─── Browser API types ────────────────────────────────────────────────────────
interface SpeechRecognition extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
  onresult: ((event: { results: { transcript: string; isFinal?: boolean }[][] }) => void) | null
  start: () => void
  stop: () => void
}

export default function VoiceAI({ onClose }: VoiceAIProps) {
  const [listening, setListening] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [speaking, setSpeaking] = useState(false)
  const [supported, setSupported] = useState(true)
  const [volume, setVolume] = useState(0)
  const { farm } = useFarm()

  const recogRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const animRef  = useRef<number | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Check browser support
  useEffect(() => {
    const SR = (window as typeof window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      || (window as typeof window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    if (!SR) {
      setSupported(false)
      toast.error('Voice recognition is not supported in this browser. Try Chrome or Edge.')
    }
    synthRef.current = window.speechSynthesis
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Animate volume bar when listening
  useEffect(() => {
    if (listening) {
      const tick = () => {
        setVolume(Math.abs(Math.sin(Date.now() / 200)) * 80 + 20)
        animRef.current = requestAnimationFrame(tick)
      }
      animRef.current = requestAnimationFrame(tick)
    } else {
      if (animRef.current) cancelAnimationFrame(animRef.current)
      setVolume(0)
    }
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [listening])

  const speak = useCallback((text: string) => {
    if (!synthRef.current) return
    synthRef.current.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 1
    utterance.volume = 1
    // Prefer a natural-sounding voice
    const voices = synthRef.current.getVoices()
    const preferred = voices.find(v =>
      v.name.includes('Google') || v.name.includes('Natural') || v.lang.startsWith('en')
    )
    if (preferred) utterance.voice = preferred
    utterance.onstart = () => setSpeaking(true)
    utterance.onend   = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    synthRef.current.speak(utterance)
  }, [])

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel()
    setSpeaking(false)
  }, [])

  const startListening = useCallback(() => {
    if (!supported) return
    const SR = (window as typeof window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition
      || (window as typeof window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    if (!SR) return

    stopSpeaking()
    const SpeechRecognitionClass = SR as new () => SpeechRecognition
    const recognition = new SpeechRecognitionClass()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setListening(true)
      setTranscript('')
    }

    recognition.onresult = (event: { results: { transcript: string; isFinal?: boolean }[][] }) => {
      const interimTranscript = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('')
      setTranscript(interimTranscript)
    }

    recognition.onend = async () => {
      setListening(false)
      const finalTranscript = transcript.trim() || ''
      if (!finalTranscript) return

      const userMsg: Message = { role: 'user', text: finalTranscript, ts: new Date() }
      setMessages(prev => [...prev, userMsg])
      setTranscript('')
      setProcessing(true)

      try {
        let context = 'You are an expert agricultural AI assistant. Answer questions about crop management, soil conditions, irrigation, weather, and farm analytics. Be concise, practical, and professional.'
        
        if (farm?.zones) {
          const zoneData = farm.zones.map(z => 
            `Zone ${z.id}: ${z.cropType} - Temp: ${z.temperature}°C, Moisture: ${z.soilMoisture}%, Humidity: ${z.humidity}%, Health: ${z.healthScore}%`
          ).join(', ')
          context = `Farm data: ${zoneData}. ${context}`
        }
        
        const response = await askAI(finalTranscript, context)
        const aiMsg: Message = { role: 'ai', text: response, ts: new Date() }
        setMessages(prev => [...prev, aiMsg])
        speak(response)
      } catch {
        toast.error('AI service unavailable')
      } finally {
        setProcessing(false)
      }
    }

    recognition.onerror = () => {
      setListening(false)
      toast.error('Microphone error. Please try again.')
    }

    recogRef.current = recognition
    recognition.start()
  }, [supported, transcript, speak, stopSpeaking, farm?.zones])

  const stopListening = useCallback(() => {
    recogRef.current?.stop()
    setListening(false)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: -12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full bg-gradient-to-br from-[#0f5238] via-[#1a6b47] to-[#0a3d28] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-[#0f5238]/30 border border-[#0f5238]/40"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-10 py-6 border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
            <Sprout className="w-6 h-6 text-[#b1f0ce]" />
          </div>
          <div>
            <p className="text-white font-black font-display tracking-tight">AgriSense Voice AI</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${listening ? 'bg-red-400 animate-ping' : speaking ? 'bg-yellow-400 animate-pulse' : processing ? 'bg-blue-400 animate-pulse' : 'bg-[#10b981] animate-pulse'}`} />
              <p className="text-[10px] font-bold text-[#95d4b3] uppercase tracking-widest">
                {listening ? 'Listening...' : speaking ? 'Speaking...' : processing ? 'Processing...' : 'Ready'}
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-white hover:bg-white/20 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-0">
        {/* Left: Controls */}
        <div className="w-72 p-8 flex flex-col items-center justify-center gap-6 border-r border-white/10">
          {/* Main mic button */}
          <div className="relative">
            {/* Pulse rings when listening */}
            {listening && (
              <>
                <motion.div
                  className="absolute inset-0 rounded-full bg-white/10"
                  animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full bg-white/10"
                  animate={{ scale: [1, 1.9], opacity: [0.3, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
                />
              </>
            )}
            <button
              onClick={listening ? stopListening : startListening}
              disabled={!supported || processing}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-2xl disabled:opacity-50 active:scale-95 ${
                listening
                  ? 'bg-red-500 shadow-red-500/40 hover:bg-red-600'
                  : 'bg-white shadow-white/20 hover:bg-white/90'
              }`}
            >
              {listening
                ? <MicOff className="w-10 h-10 text-white" />
                : <Mic className="w-10 h-10 text-[#0f5238]" />
              }
            </button>
          </div>

          {/* Volume bar */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#10b981] rounded-full"
              animate={{ width: `${volume}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest text-center leading-relaxed">
            {listening ? 'Release to send' : 'Tap mic to speak'}
          </p>

          {/* Stop speaking */}
          {speaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center gap-2 px-5 py-2.5 bg-yellow-400/20 border border-yellow-400/30 text-yellow-300 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-yellow-400/30 transition-all"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Stop
            </button>
          )}

          {/* Live transcript */}
          {transcript && (
            <div className="w-full bg-white/10 rounded-2xl p-4 border border-white/10">
              <p className="text-[10px] text-[#95d4b3] uppercase tracking-widest mb-1 font-bold">Hearing:</p>
              <p className="text-white text-sm font-medium italic">&ldquo;{transcript}&rdquo;</p>
            </div>
          )}
        </div>

        {/* Right: Chat history */}
        <div className="flex-1 flex flex-col min-h-[320px] max-h-[420px]">
          <div className="flex-1 overflow-y-auto p-8 space-y-4 scrollbar-hide">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-4 opacity-40">
                <Mic className="w-12 h-12 text-white" />
                <p className="text-white text-sm font-bold text-center leading-relaxed">
                  Ask anything about your farm.<br />
                  <span className="text-[#95d4b3] text-xs">Try: &ldquo;What&apos;s the optimal irrigation schedule for maize?&rdquo;</span>
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-[10px] font-black ${msg.role === 'ai' ? 'bg-[#10b981] text-white' : 'bg-white text-[#0f5238]'}`}>
                  {msg.role === 'ai' ? 'AI' : 'ME'}
                </div>
                <div className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-sm font-medium leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-white/20 text-white rounded-tr-sm border border-white/10'
                    : 'bg-white/10 text-[#dcfce7] rounded-tl-sm border border-white/10'
                }`}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
            {processing && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-xl bg-[#10b981] flex items-center justify-center shrink-0 text-[10px] font-black text-white">AI</div>
                <div className="bg-white/10 border border-white/10 px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-[#10b981] animate-spin" />
                  <span className="text-[#95d4b3] text-sm font-bold">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="px-8 py-4 border-t border-white/10">
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest text-center">Secured Voice Protocol · Gemini AI · Web Speech API</p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
