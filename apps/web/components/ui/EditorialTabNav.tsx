'use client'

import { useState, useEffect, useRef } from 'react'

interface Tab {
  id: string
  label: string
}

interface Props {
  tabs: Tab[]
}

/**
 * EditorialTabNav - A shared navigation component for long-form editorial pages.
 * Features scroll-tracking highlight, a cinematic progress bar, and smart-hide logic.
 */
export default function EditorialTabNav({ tabs }: Props) {
  const [activeTab, setActiveTab ] = useState(tabs[0]?.id || '')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isVisible, setIsVisible] = useState(true)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      
      // Tab highlighting logic based on section offsets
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

      // Cinematic scroll progress bar logic
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = (currentScrollY / totalHeight) * 100
      setScrollProgress(progress)

      // Smart-Hide navbar logic: Hide on scroll down after a threshold, show on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 600) {
        setIsVisible(false)
      } else {
        setIsVisible(true)
      }
      lastScrollY.current = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [tabs])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      const offset = el.offsetTop - 100
      window.scrollTo({
        top: offset,
        behavior: 'smooth'
      })
    }
  }

  if (tabs.length === 0) return null

  return (
    <div className={`sticky top-4 z-[60] w-full transition-all duration-500 overflow-x-auto no-scrollbar px-4 sm:px-6 ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      {/* Cinematic Scroll Progress Bar */}
      <div 
        className="absolute top-0 left-0 h-[2px] bg-gold shadow-[0_0_15px_rgba(201,168,76,0.9)] transition-all duration-150 ease-out z-[70] rounded-full"
        style={{ width: `${scrollProgress}%` }}
      />
      
      <div className="max-w-7xl mx-auto">
        <div className="glass-dark border border-gold/10 bg-navy/70 backdrop-blur-2xl rounded-[1.75rem] px-4 sm:px-6 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.18)]">
          <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto no-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => scrollTo(tab.id)}
                className={`group relative px-4 sm:px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.22em] whitespace-nowrap transition-all duration-300 border ${
                  activeTab === tab.id ? 'text-gold' : 'text-sand/40 hover:text-sand'
                }`}
                style={{
                  background: activeTab === tab.id ? 'rgba(201,168,76,0.08)' : 'transparent',
                  borderColor: activeTab === tab.id ? 'rgba(201,168,76,0.28)' : 'transparent',
                  boxShadow: activeTab === tab.id ? '0 10px 30px rgba(201,168,76,0.08)' : 'none',
                }}
              >
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
