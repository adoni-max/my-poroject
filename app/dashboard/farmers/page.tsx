'use client'

import { useState, useMemo } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { 
  Search, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Sprout, 
  ChevronRight,
  Filter,
  Users,
  ShieldCheck,
  Award
} from 'lucide-react'
import Image from 'next/image'

const MOCK_FARMERS = [
  { id: 1, name: 'Abebe Bikila', location: 'Arsi Zone', crop: 'Maize & Coffee', experience: '12 Years', contact: '+251 91 123 4567', email: 'abebe.b@agrinexus.et', rating: 4.8, status: 'Active' },
  { id: 2, name: 'Fatuma Roba', location: 'Bale Zone', crop: 'Wheat', experience: '8 Years', contact: '+251 92 234 5678', email: 'fatuma.r@agrinexus.et', rating: 4.9, status: 'Active' },
  { id: 3, name: 'Haile Gebrselassie', location: 'Shewa Zone', crop: 'Teff', experience: '15 Years', contact: '+251 93 345 6789', email: 'haile.g@agrinexus.et', rating: 5.0, status: 'Active' },
  { id: 4, name: 'Derartu Tulu', location: 'Oromia Region', crop: 'Barley', experience: '10 Years', contact: '+251 94 456 7890', email: 'derartu.t@agrinexus.et', rating: 4.7, status: 'Inactive' },
  { id: 5, name: 'Kenenisa Bekele', location: 'Sidama Zone', crop: 'Coffee', experience: '6 Years', contact: '+251 95 567 8901', email: 'kenenisa.b@agrinexus.et', rating: 4.6, status: 'Active' },
]

export default function FarmersPage() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const filteredFarmers = useMemo(() => {
    return MOCK_FARMERS.filter(f => 
       (f.name.toLowerCase().includes(search.toLowerCase()) || f.crop.toLowerCase().includes(search.toLowerCase())) &&
       (filter === 'All' || f.status === filter)
    )
  }, [search, filter])

  return (
    <div className="w-full space-y-10 pb-12 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-[#10b981]" />
            <span className="text-[10px] font-black tracking-[0.3em] text-[#707973] uppercase">{t('farmersApp.titleBadge')}</span>
          </div>
          <h1 className="text-5xl font-black text-[#0f5238] font-display tracking-tight leading-none">{t('farmersApp.title')}</h1>
          <p className="text-[#a0a8a3] font-bold mt-4 max-w-lg text-sm">
            {t('farmersApp.title')}
          </p>
        </div>
        
        <div className="bg-white p-2 rounded-2xl border border-[#eceeed] flex items-center shadow-sm w-full md:w-96">
           <Search className="w-4 h-4 text-[#b3cdbd] ml-4" />
           <input 
             type="text" 
             placeholder={t('farmersApp.search')} 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="flex-1 bg-transparent px-4 py-2 text-sm font-bold outline-none placeholder:text-[#b3cdbd]"
           />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-9 space-y-6">
           {filteredFarmers.map(farmer => (
             <div key={farmer.id} className="bg-white rounded-[2.5rem] p-8 border border-[#eceeed] shadow-sm hover:border-[#10b981] transition-all flex flex-col md:flex-row items-center gap-8 group">
                <div className="w-24 h-24 rounded-3xl bg-[#f8faf9] flex items-center justify-center relative overflow-hidden shrink-0 border border-[#eceeed] group-hover:scale-105 transition-transform">
                   <User className="w-10 h-10 text-[#0f5238]" />
                   <div className="absolute inset-0 bg-gradient-to-tr from-[#0f5238]/5 to-transparent" />
                </div>
                
                <div className="flex-1 space-y-4 text-center md:text-left">
                   <div className="flex flex-col md:flex-row items-center gap-4">
                      <h3 className="text-2xl font-black font-display text-[#191c1c]">{farmer.name}</h3>
                      <div className="flex gap-2">
                         <span className="px-3 py-1 bg-[#dcfce7] text-[#0f5238] text-[8px] font-black uppercase tracking-widest rounded-full">{farmer.status}</span>
                         <span className="px-3 py-1 bg-[#f8faf9] text-[#707973] text-[8px] font-black uppercase tracking-widest rounded-full border border-[#eceeed]">{farmer.experience} Exp</span>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-2 justify-center md:justify-start">
                         <MapPin className="w-3 h-3 text-[#b3cdbd]" />
                         <span className="text-xs font-bold text-[#707973]">{farmer.location}</span>
                      </div>
                      <div className="flex items-center gap-2 justify-center md:justify-start">
                         <Sprout className="w-3 h-3 text-[#10b981]" />
                         <span className="text-xs font-bold text-[#707973]">{farmer.crop}</span>
                      </div>
                      <div className="flex items-center gap-2 justify-center md:justify-start">
                         <Award className="w-3 h-3 text-yellow-500" />
                         <span className="text-xs font-bold text-[#191c1c]">{farmer.rating} / 5.0</span>
                      </div>
                   </div>
                </div>
                
                <div className="flex gap-3 shrink-0">
                   <button className="p-4 rounded-2xl bg-[#f8faf9] border border-[#eceeed] hover:bg-white hover:border-[#191c1c] transition-all">
                      <Phone className="w-4 h-4 text-[#191c1c]" />
                   </button>
                   <button className="p-4 rounded-2xl bg-[#f8faf9] border border-[#eceeed] hover:bg-white hover:border-[#191c1c] transition-all">
                      <Mail className="w-4 h-4 text-[#191c1c]" />
                   </button>
                   <button className="bg-[#191c1c] text-white px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all">
                      View Profile
                   </button>
                </div>
             </div>
           ))}
        </div>

        <div className="col-span-12 lg:col-span-3 space-y-8">
           <div className="bg-[#0f5238] p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden">
              <h3 className="text-xl font-black font-display mb-6">Expertise Focus</h3>
              <div className="space-y-4">
                 {['Coffee Producers', 'Cereal Specialists', 'Livestock Experts', 'Soil Scientists'].map(cat => (
                   <button key={cat} className="w-full flex items-center justify-between p-4 bg-white/10 rounded-2xl border border-white/10 hover:bg-white/20 transition-all group">
                      <span className="text-[10px] font-black uppercase tracking-widest">{cat}</span>
                      <ChevronRight className="w-3 h-3 opacity-50 group-hover:translate-x-1 transition-transform" />
                   </button>
                 ))}
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-[#eceeed] shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                 <ShieldCheck className="w-5 h-5 text-[#10b981]" />
                 <h3 className="text-xl font-black text-[#0f5238] font-display">Verification</h3>
              </div>
              <p className="text-xs font-bold text-[#707973] leading-relaxed mb-6">
                 All producers in this directory are vetted through our decentralized certification protocol.
              </p>
              <button className="w-full py-4 bg-[#f8faf9] rounded-2xl border-2 border-dashed border-[#eceeed] text-[10px] font-black uppercase tracking-widest text-[#707973] hover:bg-white transition-all">
                 Apply for Verification
              </button>
           </div>
        </div>
      </div>
    </div>
  )
}
