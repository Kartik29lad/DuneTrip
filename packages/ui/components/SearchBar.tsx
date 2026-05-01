'use client'

import { useState, useRef } from 'react'

export interface SearchBarProps {
  placeholder?: string
  value?:       string
  onChange?:    (value: string) => void
  onSearch?:    (value: string) => void
  className?:   string
  autoFocus?:   boolean
}

export function SearchBar({
  placeholder = 'Search…',
  value:      controlledValue,
  onChange,
  onSearch,
  className = '',
  autoFocus  = false,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const value = controlledValue ?? internalValue

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    if (controlledValue === undefined) setInternalValue(v)
    onChange?.(v)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') onSearch?.(value)
  }

  function clear() {
    if (controlledValue === undefined) setInternalValue('')
    onChange?.('')
    inputRef.current?.focus()
  }

  return (
    <div className={`relative ${className}`}>
      {/* Search icon */}
      <svg
        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sand/30 pointer-events-none"
        fill="none" viewBox="0 0 24 24" stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="input-field pl-10 pr-9"
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={clear}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/30 hover:text-sand/60 transition-colors"
          aria-label="Clear search"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
