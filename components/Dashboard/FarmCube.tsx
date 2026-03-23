'use client'

import React, { useState, useMemo } from 'react'
import { Zone } from '@/contexts/FarmContext'
import { Cpu, Droplets, Thermometer } from 'lucide-react'

interface FarmCubeProps {
  onSelectZone: (id: string) => void
}

export default function FarmCube({ onSelectZone }: FarmCubeProps) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="grid grid-cols-3 gap-4 p-8">
        {['A', 'B', 'C'].map((zoneId) => (
          <button
            key={zoneId}
            onClick={() => onSelectZone(zoneId)}
            className="w-32 h-32 rounded-3xl bg-[#105238] flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform shadow-lg"
          >
            <Cpu className="w-8 h-8 text-[#10b981]" />
            <span className="text-white font-black text-lg">Node {zoneId}</span>
            <div className="flex items-center gap-3 text-[#10b981] text-xs font-bold">
              <Droplets className="w-3 h-3" />
              <span>--%</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
