'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

export default function MissionSection() {
  const { t } = useLanguage()
  return (
    <section id="products" className="relative w-full bg-[#f8faf9] py-20 px-4 md:px-8 lg:px-16 overflow-hidden">
      <div className="max-w-[90rem] mx-auto">
        {/* Mission Text Grid */}
        <div className="flex flex-col md:flex-row gap-8 lg:gap-20 items-start mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="md:w-1/3"
          >
            <h3 className="text-[#10b981] font-semibold text-sm tracking-wide">
              {t('mission.heading')}
            </h3>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="md:w-2/3"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-medium text-[#191c1c] leading-tight tracking-tight">
              {t('mission.title')}
            </h2>
          </motion.div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-gray-200 mb-16" />

        {/* Logos Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="flex flex-wrap items-center justify-between gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500"
        >
          {['Nutrien', 'Yara', 'The Climate Corp', 'CNH', 'Cargill', 'Syngenta'].map((logo, index) => (
            <div key={index} className="flex items-center justify-center">
              <span className="text-lg md:text-xl font-display font-bold text-[#191c1c]">{logo}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
