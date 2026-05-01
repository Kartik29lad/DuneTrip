import React, { forwardRef, InputHTMLAttributes, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DatePicker } from './DatePicker'

export interface DateFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  hint?: string
  error?: string
  fullWidth?: boolean
  type?: 'date' | 'datetime-local' | 'time'
  leftIcon?: React.ReactNode
  usePopup?: boolean
}

const calendarGlyph = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="5" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M3 10h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(
    {
      label,
      hint,
      error,
      fullWidth = true,
      type = 'date',
      className = '',
      leftIcon,
      usePopup = true,
      onChange,
      value,
      ...rest
    },
    ref
  ) {
  const paddingLeft = leftIcon ? 'pl-10' : 'pl-3.5'
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null)
  const portalContentRef = useRef<HTMLDivElement | null>(null)
  const [position, setPosition] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 })

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!wrapperRef.current) return
      const target = e.target as Node
      if (portalContentRef.current && portalContentRef.current.contains(target)) return
      if (!wrapperRef.current.contains(target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const node = document.getElementById('dt-datepicker-portal') || (() => {
        const el = document.createElement('div')
        el.id = 'dt-datepicker-portal'
        document.body.appendChild(el)
        return el
      })()
      setPortalNode(node)
    }
  }, [])

  useEffect(() => {
    const updatePosition = () => {
      if (!open || !wrapperRef.current) return
      const rect = wrapperRef.current.getBoundingClientRect()
      setPosition({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      })
    }
    updatePosition()
    if (!open) return
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open])

    const valueString = typeof value === 'string' ? value : undefined
    const effectivePlaceholder =
      rest.placeholder ??
      (type === 'datetime-local' ? 'dd/mm/yyyy hh:mm' : type === 'date' ? 'dd/mm/yyyy' : '')

    const displayValue = useMemo(() => {
      if (!valueString) return ''
      if (type === 'datetime-local') {
        const d = new Date(valueString)
        if (Number.isNaN(d.getTime())) return valueString
        return new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(d)
      }
      if (type === 'date') {
        const d = new Date(valueString)
        if (Number.isNaN(d.getTime())) return valueString
        return new Intl.DateTimeFormat('en-GB', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }).format(d)
      }
      return valueString
    }, [valueString, type])
    const minString = typeof rest.min === 'string'
      ? rest.min
      : typeof rest.min === 'number'
        ? String(rest.min)
        : undefined
    const maxString = typeof rest.max === 'string'
      ? rest.max
      : typeof rest.max === 'number'
        ? String(rest.max)
        : undefined

    return (
      <div className={fullWidth ? 'w-full' : ''} ref={wrapperRef}>
        {label && (
          <label className="text-sand/50 text-xs uppercase tracking-wider mb-1.5 block">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand/40 pointer-events-none">
              {leftIcon}
            </div>
          )}
          {/* hidden actual value for forms */}
          {usePopup && (
            <input type="hidden" name={rest.name} value={valueString ?? ''} />
          )}
          <input
            ref={ref}
            type={usePopup ? 'text' : type}
            value={usePopup ? displayValue : valueString}
            className={`
              input-field
              pr-11
              ${paddingLeft}
              ${error ? 'border-red-500/60 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.2)]' : ''}
              ${className}
            `.trim().replace(/\s+/g, ' ')}
            onFocus={() => { if (usePopup) setOpen(true) }}
            onChange={onChange}
            inputMode={type === 'time' ? 'numeric' : 'text'}
            readOnly={usePopup}
            placeholder={effectivePlaceholder}
            {...rest}
          />
          <button
            type="button"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/45 hover:text-sand transition-colors"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle calendar"
          >
            {calendarGlyph}
          </button>
          {usePopup && open && type !== 'time' && portalNode && createPortal(
            <div
              ref={portalContentRef}
              style={{
                position: 'fixed',
                top: position.top,
                left: position.left,
                zIndex: 9999,
                width: position.width,
              }}
            >
              <DatePicker
                value={valueString}
                onChange={(next) => {
                  const synthetic = {
                    target: { value: next ?? '' },
                  } as unknown as React.ChangeEvent<HTMLInputElement>
                  onChange?.(synthetic)
                  setOpen(false)
                }}
                mode={type === 'datetime-local' ? 'datetime' : 'date'}
                min={minString}
                max={maxString}
              />
            </div>,
            portalNode
          )}
        </div>
        {error && <p className="text-red-400/80 text-xs mt-1">{error}</p>}
        {hint && !error && <p className="text-sand/40 text-xs mt-1">{hint}</p>}
      </div>
    )
  }
)
