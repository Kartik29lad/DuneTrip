'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SelectOption } from './SelectField'

export interface SearchSelectOption extends SelectOption {
  meta?: string
}

export interface SearchSelectProps {
  options: SearchSelectOption[]
  value?: string | null
  onChange: (value: string | null) => void
  label?: string
  hint?: string
  error?: string
  placeholder?: string
  searchPlaceholder?: string
  fullWidth?: boolean
  disabled?: boolean
  loading?: boolean
  clearable?: boolean
  noResultsText?: string
  searchValue?: string
  onSearchChange?: (query: string) => void
}

export function SearchSelect({
  options,
  value,
  onChange,
  label,
  hint,
  error,
  placeholder = 'Select an option',
  searchPlaceholder = 'Type to search',
  fullWidth = true,
  disabled = false,
  loading = false,
  clearable = true,
  noResultsText = 'No results found',
  searchValue,
  onSearchChange,
}: SearchSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [localQuery, setLocalQuery] = useState('')

  const selected = useMemo(
    () => options.find(option => option.value === value) || null,
    [options, value]
  )

  const query = onSearchChange ? searchValue ?? '' : localQuery
  const setQuery = useCallback(
    (next: string) => {
      if (onSearchChange) {
        onSearchChange(next)
      } else {
        setLocalQuery(next)
      }
    },
    [onSearchChange]
  )

  useEffect(() => {
    if (open) return
    if (selected) {
      setQuery(selected.label)
    } else {
      setQuery('')
    }
  }, [selected, open, setQuery])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = useMemo(() => {
    if (!query) return options
    const lower = query.toLowerCase()
    return options.filter(option =>
      option.label.toLowerCase().includes(lower) ||
      (option.description?.toLowerCase().includes(lower) ?? false) ||
      option.value.toLowerCase().includes(lower) ||
      (option.meta?.toLowerCase().includes(lower) ?? false)
    )
  }, [options, query])

  const handleSelect = (option: SearchSelectOption) => {
    onChange(option.value)
    setQuery(option.label)
    setOpen(false)
  }

  const handleClear = () => {
    onChange(null)
    setQuery('')
    setOpen(false)
  }

  const disabledClass = disabled ? 'opacity-60 cursor-not-allowed' : ''

  return (
    <div className={fullWidth ? 'w-full' : ''} ref={containerRef}>
      {label && (
        <label className="text-sand/50 text-xs uppercase tracking-wider mb-1.5 block">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          className={`
            input-field pr-12
            ${disabledClass}
            ${error ? 'border-red-500/60 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.2)]' : ''}
          `.trim().replace(/\s+/g, ' ')}
          type="text"
          disabled={disabled}
          value={query}
          placeholder={open || selected ? searchPlaceholder : placeholder}
          onFocus={() => {
            setOpen(true)
            if (!selected) setQuery('')
          }}
          onChange={event => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onKeyDown={event => {
            if (event.key === 'Escape') setOpen(false)
          }}
        />
        {clearable && selected && !disabled && (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={handleClear}
            className="absolute right-10 top-1/2 -translate-y-1/2 text-sand/40 hover:text-sand/80 transition-colors"
          >
            &times;
          </button>
        )}
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/45 pointer-events-none">
          {loading ? (
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        {open && !disabled && (
          <div
            className="
              absolute left-0 right-0 mt-2 z-40
              rounded-xl border border-[rgba(201,168,76,0.18)]
              bg-[rgba(10,22,40,0.96)] shadow-gold backdrop-blur
            "
          >
            {options.length > 12 && (
              <div className="px-3 pt-3">
                <input
                  className="input-field h-10 bg-[rgba(255,255,255,0.03)] border-[rgba(201,168,76,0.25)]"
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={event => {
                    setQuery(event.target.value)
                  }}
                  onKeyDown={event => {
                    if (event.key === 'Escape') setOpen(false)
                  }}
                  autoFocus
                />
              </div>
            )}

            <div className="max-h-60 overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-sand/50 text-sm">{noResultsText}</div>
              ) : (
                filtered.map(option => {
                  const isActive = option.value === selected?.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelect(option)}
                      className={`
                        w-full text-left px-3 py-2.5 transition
                        ${isActive ? 'bg-[rgba(201,168,76,0.12)] text-sand' : 'text-sand/80 hover:bg-white/5'}
                      `.trim()}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-col">
                          <span className="font-medium">{option.label}</span>
                          {option.description && (
                            <span className="text-xs text-sand/50">{option.description}</span>
                          )}
                        </div>
                        {option.meta && (
                          <span className="text-[11px] text-sand/45 uppercase tracking-wide">
                            {option.meta}
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
      {error && <p className="text-red-400/80 text-xs mt-1">{error}</p>}
      {hint && !error && <p className="text-sand/40 text-xs mt-1">{hint}</p>}
    </div>
  )
}
