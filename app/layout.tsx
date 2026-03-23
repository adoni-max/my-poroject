import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { FarmProvider } from '@/contexts/FarmContext'
import BackToTop from '@/components/BackToTop'
import ScrollProgress from '@/components/ScrollProgress'
import AgriBot from '@/components/AgriBot'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'AgriSense - Harvesting Intelligence | AI-Powered Agriculture',
  description: 'Transform your farming with AI-driven insights, predictive analytics, and smart irrigation systems. Join 50K+ farms worldwide.',
  keywords: ['agriculture', 'AI', 'farming', 'irrigation', 'analytics', 'sustainability', 'AgriSense'],
  authors: [{ name: 'AgriSense Team' }],
  openGraph: { 
    title: 'AgriSense - AI-Powered Agriculture', 
    description: 'Transform your farming with AI-driven insights.',
    url: 'https://agrisense.io',
    siteName: 'AgriSense',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200',
        width: 1200,
        height: 630,
        alt: 'AgriSense Platform Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AgriSense - AI-Powered Agriculture',
    description: 'Transform your farming with AI-driven insights, predictive analytics, and smart irrigation systems.',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#0f5238',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${manrope.variable} font-sans antialiased bg-[#f8faf9] text-[#191c1c]`}>
        <LanguageProvider>
          <FarmProvider>
            <ScrollProgress />
            {children}
            <AgriBot />
            <BackToTop />
            <Toaster position="bottom-right" />
          </FarmProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}
