'use client'

import Link from 'next/link'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8faf9] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-[2rem] p-10 shadow-xl border border-[#eceeed] text-center">
        <div className="w-20 h-20 bg-[#f8faf9] rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl font-black text-[#0f5238] font-display">404</span>
        </div>
        <h2 className="text-2xl font-black text-[#191c1c] font-display mb-3">Page Not Found</h2>
        <p className="text-[#707973] mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0f5238] text-white rounded-xl font-bold hover:bg-[#0e4832] transition-colors"
          >
            <Home className="w-4 h-4" />
            Go home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-6 py-3 border border-[#eceeed] text-[#707973] rounded-xl font-bold hover:bg-[#f8faf9] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go back
          </button>
        </div>
      </div>
    </div>
  )
}
