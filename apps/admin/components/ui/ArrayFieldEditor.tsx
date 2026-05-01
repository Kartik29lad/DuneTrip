'use client'

import React from 'react'

interface Field {
  key: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'boolean'
  options?: { value: string; label: string }[]
  placeholder?: string
}

interface Props {
  label: string
  items: any[]
  fields: Field[]
  onChange: (items: any[]) => void
  newItemTemplate: any
}

export default function ArrayFieldEditor({ label, items = [], fields, onChange, newItemTemplate }: Props) {
  const addItem = () => {
    onChange([...items, { ...newItemTemplate }])
  }

  const removeItem = (index: number) => {
    const next = [...items]
    next.splice(index, 1)
    onChange(next)
  }

  const updateItem = (index: number, key: string, value: any) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return
    if (direction === 'down' && index === items.length - 1) return
    
    const next = [...items]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    const [movedItem] = next.splice(index, 1)
    next.splice(targetIndex, 0, movedItem)
    
    // Auto-update sortOrder if present
    const updated = next.map((item, i) => ({ ...item, sortOrder: i }))
    onChange(updated)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="label-sm">{label}</label>
        <button 
          onClick={addItem}
          className="text-[10px] uppercase tracking-widest text-gold hover:text-sand transition-colors font-bold flex items-center gap-1"
        >
          <span>+ Add Item</span>
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="glass-dark border border-gold/10 rounded-lg p-4 relative group">
            <div className="absolute -left-2 top-1/2 -translate-y-1/2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
               <button onClick={() => moveItem(index, 'up')} className="bg-navy border border-gold/20 rounded p-0.5 text-gold hover:bg-gold/10">▲</button>
               <button onClick={() => moveItem(index, 'down')} className="bg-navy border border-gold/20 rounded p-0.5 text-gold hover:bg-gold/10">▼</button>
            </div>

            <button 
              onClick={() => removeItem(index)}
              className="absolute -right-2 -top-2 w-6 h-6 rounded-full bg-red-500/80 text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-500"
            >
              &times;
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map(field => (
                <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                  <label className="text-[10px] uppercase tracking-wider text-sand/30 mb-1 block">{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea 
                      className="input-field text-xs" 
                      rows={2}
                      value={item[field.key] || ''} 
                      onChange={e => updateItem(index, field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  ) : field.type === 'select' ? (
                    <select 
                      className="input-field text-xs"
                      value={item[field.key] || ''}
                      onChange={e => updateItem(index, field.key, e.target.value)}
                    >
                      {field.options?.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : field.type === 'boolean' ? (
                    <input 
                      type="checkbox" 
                      checked={!!item[field.key]} 
                      onChange={e => updateItem(index, field.key, e.target.checked)}
                    />
                  ) : (
                    <input 
                      className="input-field text-xs" 
                      type="text"
                      value={item[field.key] || ''} 
                      onChange={e => updateItem(index, field.key, e.target.value)}
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sand/20 text-xs italic text-center py-4 border border-dashed border-gold/10 rounded-lg">No items added yet.</p>
        )}
      </div>
    </div>
  )
}
