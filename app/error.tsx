'use client'

import { useEffect } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <html>
      <body className="bg-[#f8faf9] min-h-screen flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-[2rem] p-10 shadow-xl border border-[#eceeed] text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-black text-[#191c1c] font-display mb-3">Something went wrong</h2>
          <p className="text-[#707973] mb-8">
            An unexpected error occurred. Please try again or return to the homepage.
          </p>
          {error.digest && (
            <p className="text-xs text-[#b3cdbd] mb-6 font-mono bg-[#f8faf9] p-2 rounded">
              Error: {error.digest}
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={reset}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0f5238] text-white rounded-xl font-bold hover:bg-[#0e4832] transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try again
            </button>
            <Link
              href="/"
              className="flex items-center justify-center gap-2 px-6 py-3 border border-[#eceeed] text-[#707973] rounded-xl font-bold hover:bg-[#f8faf9] transition-colors"
            >
              <Home className="w-4 h-4" />
              Go home
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
