'use client'

import { useState } from 'react'
import Image from 'next/image'

export interface Section {
  title: string
  content: string
  image?: string
}

interface SectionBuilderProps {
  sections: Section[]
  onChange: (sections: Section[]) => void
  onUploadImage: (file: File) => Promise<string | null>
}

export default function SectionBuilder({ sections = [], onChange, onUploadImage }: SectionBuilderProps) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null)

  const addSection = () => {
    onChange([...sections, { title: '', content: '', image: '' }])
  }

  const removeSection = (idx: number) => {
    onChange(sections.filter((_, i) => i !== idx))
  }

  const updateSection = (idx: number, field: keyof Section, value: string) => {
    const next = [...sections]
    next[idx] = { ...next[idx], [field]: value }
    onChange(next)
  }

  const handleImageUpload = async (idx: number, file: File) => {
    setUploadingIdx(idx)
    const url = await onUploadImage(file)
    if (url) updateSection(idx, 'image', url)
    setUploadingIdx(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'rgba(240,230,208,0.4)' }}>
          Storytelling Sections
        </label>
        <button 
          type="button"
          onClick={addSection}
          className="text-[10px] font-bold px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold hover:bg-gold/20 transition-all uppercase tracking-widest"
        >
          + Add Section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
          <p className="text-xs text-sand/20 font-medium">No storytelling sections defined.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((s, idx) => (
            <div key={idx} className="glass p-4 rounded-xl border-white/5 space-y-3 relative group">
              <button 
                type="button" 
                onClick={() => removeSection(idx)}
                className="absolute top-3 right-3 w-6 h-6 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
              >
                ×
              </button>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_120px] gap-4">
                <div className="space-y-3">
                  <input 
                    type="text" 
                    value={s.title} 
                    onChange={e => updateSection(idx, 'title', e.target.value)}
                    placeholder="Section Title (e.g., The Desert Experience)" 
                    className="input-field"
                  />
                  <textarea 
                    value={s.content} 
                    onChange={e => updateSection(idx, 'content', e.target.value)}
                    placeholder="Detailed narrative for this section..." 
                    className="input-field resize-none"
                    rows={3}
                  />
                </div>

                <div className="relative group/img">
                  <div 
                    className="w-full h-full min-h-[100px] rounded-lg overflow-hidden border border-white/5 bg-white/[0.02] flex items-center justify-center cursor-pointer relative"
                    onClick={() => {
                      const input = document.createElement('input')
                      input.type = 'file'
                      input.accept = 'image/*'
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) handleImageUpload(idx, file)
                      }
                      input.click()
                    }}
                  >
                    {s.image ? (
                      <Image src={s.image} alt="Section" fill className="object-cover" />
                    ) : (
                      <div className="text-center p-2">
                        <span className="text-lg opacity-30">{uploadingIdx === idx ? '⌛' : '📷'}</span>
                        <p className="text-[8px] text-sand/40 font-bold uppercase tracking-tighter mt-1">
                          {uploadingIdx === idx ? 'UPLOADING' : 'ADD IMAGE'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
