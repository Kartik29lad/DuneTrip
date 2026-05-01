import React from 'react'

interface Highlight {
  text: string
  icon?: string
  isVisible?: boolean
  sortOrder?: number
}

interface Props {
  highlights: Highlight[]
}

export default function HotelHighlights({ highlights }: Props) {
  const visibleHighlights = highlights
    .filter(h => h.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

  if (visibleHighlights.length === 0) return null

  return (
    <div id="highlights" className="space-y-12">
      <div className="flex items-center gap-6">
        <h2 className="font-display text-4xl text-sand-light tracking-luxury whitespace-nowrap">Signature Highlights</h2>
        <div className="flex-1 h-px bg-gold/10" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleHighlights.map((highlight, index) => (
          <div key={index} className="glass-card group">
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center border border-gold/20 transition-all duration-500 group-hover:bg-gold/20 group-hover:scale-110">
                <span className="text-2xl">{highlight.icon || '✨'}</span>
              </div>
              <div className="flex-1">
                <p className="text-sand/90 text-lg leading-snug font-medium group-hover:text-sand transition-colors">
                  {highlight.text}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
