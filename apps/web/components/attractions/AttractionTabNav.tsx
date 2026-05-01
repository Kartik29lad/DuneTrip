'use client'

import { useState, useEffect } from 'react'

interface Tab {
  id: string
  label: string
}

interface Props {
  tabs: Tab[]
}

export default function AttractionTabNav({ tabs }: Props) {
  const [activeTab, setActiveTab ] = useState(tabs[0]?.id || '')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Tab highlighting logic
      const sectionOffsets = tabs.map(tab => {
        const el = document.getElementById(tab.id)
        return { id: tab.id, offset: el ? el.offsetTop - 120 : 0 }
      })

      const currentSection = sectionOffsets.reduce((acc, section) => {
        if (currentScrollY >= section.offset) {
          return section.id
        }
        return acc
      }, tabs[0]?.id || '')

      setActiveTab(currentSection)

      // Scroll progress logic
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (currentScrollY / totalHeight) * 100
      setScrollProgress(progress)

      // Smart-Hide navbar logic
      if (currentScrollY > lastScrollY && currentScrollY > 600) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [tabs, lastScrollY])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      window.scrollTo({
        top: el.offsetTop - 80,
        behavior: 'smooth'
      })
    }
  }

  return (
    <div className={`sticky top-0 z-[60] w-full transition-all duration-500 bg-navy/60 backdrop-blur-xl border-b border-white/[0.05] overflow-x-auto no-scrollbar py-1 ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      {/* Scroll Progress Bar */}
      <div 
        className="absolute top-0 left-0 h-[2px] bg-gold shadow-[0_0_10px_rgba(201,168,76,0.8)] transition-all duration-100 ease-out z-[70]"
        style={{ width: `${scrollProgress}%` }}
      />
      
      <div className="max-w-7xl mx-auto px-6 sm:px-12">
        <div className="flex items-center gap-10 py-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => scrollTo(tab.id)}
              className={`group relative py-1 text-[10px] font-black uppercase tracking-[0.25em] whitespace-nowrap transition-all duration-500 ${
                activeTab === tab.id ? 'text-gold' : 'text-sand/40 hover:text-sand'
              }`}
            >
              {tab.label}
              <div className={`absolute -bottom-1 left-0 h-[2px] bg-gold transition-all duration-500 ease-out ${
                activeTab === tab.id ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-1/2 group-hover:opacity-30'
              }`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
