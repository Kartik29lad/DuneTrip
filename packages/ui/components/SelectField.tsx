import React, { SelectHTMLAttributes, forwardRef } from 'react'

export interface SelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string
  hint?: string
  error?: string
  fullWidth?: boolean
  placeholder?: string
  options?: SelectOption[]
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_CLASSES: Record<NonNullable<SelectFieldProps['size']>, string> = {
  sm: 'h-10 text-sm',
  md: 'h-11 text-base',
  lg: 'h-12 text-base',
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      label,
      hint,
      error,
      fullWidth = true,
      placeholder,
      options,
      leftIcon,
      rightIcon,
      size = 'md',
      className = '',
      children,
      disabled,
      ...rest
    },
    ref
  ) {
    const paddingLeft = leftIcon ? 'pl-10' : 'pl-3.5'
    const paddingRight = rightIcon ? 'pr-16' : 'pr-11'
    const disabledClass = disabled ? 'opacity-50 cursor-not-allowed' : ''

    return (
      <div className={fullWidth ? 'w-full' : ''}>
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
          <select
            ref={ref}
            disabled={disabled}
            className={`
              input-field appearance-none pr-3
              ${SIZE_CLASSES[size]}
              ${paddingLeft}
              ${paddingRight}
              ${error ? 'border-red-500/60 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(248,113,113,0.2)]' : ''}
              ${disabledClass}
              ${className}
            `.trim().replace(/\s+/g, ' ')}
            {...rest}
          >
            {placeholder && (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}
            {options
              ? options.map(option => (
                  <option key={option.value} value={option.value} disabled={option.disabled}>
                    {option.label}
                  </option>
                ))
              : children}
          </select>
          {rightIcon && (
            <div className="absolute right-9 top-1/2 -translate-y-1/2 text-sand/40 pointer-events-none">
              {rightIcon}
            </div>
          )}
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/45 pointer-events-none">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        {error && <p className="text-red-400/80 text-xs mt-1">{error}</p>}
        {hint && !error && <p className="text-sand/40 text-xs mt-1">{hint}</p>}
      </div>
    )
  }
)
