import HeroSection from '@/components/HeroSection'
import MissionSection from '@/components/MissionSection'
import FeaturesSection from '@/components/FeaturesSection'
import DashboardSection from '@/components/DashboardSection'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f8faf9]">
      <HeroSection />
      <MissionSection />
      <FeaturesSection />
      <DashboardSection />
      <Footer />
    </main>
  )
}
