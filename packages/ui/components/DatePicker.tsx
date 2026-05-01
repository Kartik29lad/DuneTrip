import React, { useEffect, useMemo, useRef, useState } from 'react'
import ReactDOM from 'react-dom'

type Mode = 'date' | 'datetime'

export interface DatePickerProps {
  value?: string | null
  onChange: (next: string | null) => void
  mode?: Mode
  min?: string
  max?: string
  portalContainer?: HTMLElement | null
}

function TimeSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: number
  onChange: (v: number) => void
  options: number[]
  ariaLabel: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return
      if (!ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => setOpen(o => !o)}
        className="bg-white/5 border border-gold/25 rounded-lg px-2 py-1 text-sand text-sm focus:border-gold focus:outline-none flex items-center gap-1 min-w-[56px] justify-between"
      >
        <span>{String(value).padStart(2, '0')}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" className="text-sand/50">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-0 mt-1 w-full max-h-52 overflow-y-auto rounded-lg border border-gold/25 bg-[rgba(10,22,40,0.98)] shadow-[0_12px_32px_rgba(0,0,0,0.35)] z-[2000]">
          {options.map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt)
                setOpen(false)
              }}
              className={`w-full text-left px-3 py-1.5 text-sm transition ${
                opt === value ? 'bg-gold text-navy font-semibold' : 'text-sand hover:bg-white/5'
              }`}
            >
              {String(opt).padStart(2, '0')}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function formatLocalDate(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatLocalDateTime(date: Date, hours: number, minutes: number) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(hours).padStart(2, '0')
  const mm = String(minutes).padStart(2, '0')
  return `${y}-${m}-${d}T${hh}:${mm}`
}

function formatLabel(date: Date) {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date)
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function DatePicker({ value, onChange, mode = 'date', min, max, portalContainer }: DatePickerProps) {
  const initial = value ? new Date(value) : new Date()
  const [cursor, setCursor] = useState<Date>(
    Number.isNaN(initial.getTime()) ? new Date() : initial
  )
  const initialHours = !value ? new Date().getHours() : isNaN(initial.getTime()) ? 12 : initial.getHours()
  const initialMinutes = !value ? 0 : isNaN(initial.getTime()) ? 0 : initial.getMinutes()
  const [hours, setHours] = useState<number>(initialHours)
  const [minutes, setMinutes] = useState<number>(initialMinutes - (initialMinutes % 5))

  const selectedDate = useMemo(() => {
    if (!value) return null
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }, [value])

  const grid = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const firstDay = new Date(year, month, 1).getDay() // 0=Sun
    const total = daysInMonth(year, month)
    const cells: { label: number; date: Date; currentMonth: boolean }[] = []
    // prev month tail
    const prevMonthDays = daysInMonth(year, month - 1)
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevMonthDays - i
      cells.push({ label: day, date: new Date(year, month - 1, day), currentMonth: false })
    }
    // current month
    for (let day = 1; day <= total; day++) {
      cells.push({ label: day, date: new Date(year, month, day), currentMonth: true })
    }
    // next month head to fill 42 cells
    const needed = 42 - cells.length
    for (let day = 1; day <= needed; day++) {
      cells.push({ label: day, date: new Date(year, month + 1, day), currentMonth: false })
    }
    return cells
  }, [cursor])

  const withinBounds = (d: Date) => {
    if (min && d < new Date(min)) return false
    if (max && d > new Date(max)) return false
    return true
  }

  const emit = (d: Date) => {
    if (!withinBounds(d)) return
    const localDate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours, minutes, 0, 0)
    const payload = mode === 'datetime'
      ? formatLocalDateTime(localDate, localDate.getHours(), localDate.getMinutes())
      : formatLocalDate(localDate)
    onChange(payload)
  }

  const pickerBody = (
    <div className="rounded-2xl border border-[rgba(201,168,76,0.25)] bg-[rgba(10,22,40,0.96)] shadow-[0_24px_64px_rgba(0,0,0,0.45),0_0_0_1px_rgba(201,168,76,0.2)] backdrop-blur-xl p-3 w-72 relative z-[1200]">
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="text-sand/60 hover:text-sand transition-colors px-2 py-1 rounded-lg hover:bg-white/5"
          aria-label="Previous month"
        >
          ‹
        </button>
        <div className="text-sand font-semibold text-sm">{formatLabel(cursor)}</div>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="text-sand/60 hover:text-sand transition-colors px-2 py-1 rounded-lg hover:bg-white/5"
          aria-label="Next month"
        >
          ›
        </button>
      </div>
      {mode === 'datetime' && (
        <div className="flex items-center justify-between text-xs text-sand/60 mb-2 border-b border-[rgba(201,168,76,0.12)] pb-2">
          <span className="uppercase tracking-wide text-sand/40">Time</span>
          <div className="flex items-center gap-2">
            <TimeSelect
              value={hours}
              onChange={setHours}
              options={Array.from({ length: 24 }).map((_, h) => h)}
              ariaLabel="Hour"
            />
            <span className="text-sand/40">:</span>
            <TimeSelect
              value={minutes}
              onChange={setMinutes}
              options={[0,5,10,15,20,25,30,35,40,45,50,55]}
              ariaLabel="Minutes"
            />
          </div>
        </div>
      )}
      <div className="grid grid-cols-7 text-[11px] uppercase tracking-wide text-sand/40 mb-1">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-center py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map(({ label, date, currentMonth }) => {
          const disabled = !withinBounds(date)
          const isSelected = selectedDate && isSameDay(date, selectedDate)
          const isToday = isSameDay(date, new Date())
          return (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => emit(date)}
              disabled={disabled}
              className={`
                h-9 rounded-lg text-sm transition-all
                ${isSelected ? 'bg-gold text-navy font-semibold shadow-gold' : ''}
                ${!isSelected && isToday ? 'border border-gold/40 text-gold' : ''}
                ${!isSelected && !isToday ? 'text-sand/70' : ''}
                ${!currentMonth ? 'text-sand/30' : ''}
                ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-white/5'}
              `.trim().replace(/\s+/g, ' ')}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div className="flex items-center justify-between mt-3 text-xs text-sand/60">
        <button
          type="button"
          onClick={() => onChange(null)}
          className="hover:text-gold transition-colors"
        >
          Clear
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              const now = new Date()
              setCursor(now)
              emit(now)
            }}
            className="hover:text-gold transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => emit(cursor)}
            className="text-gold hover:text-sand transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  )

  if (portalContainer) {
    return ReactDOM.createPortal(pickerBody, portalContainer)
  }
  return pickerBody
}
