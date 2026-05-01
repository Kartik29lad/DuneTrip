import React, { InputHTMLAttributes, forwardRef } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?:     string
  error?:     string
  hint?:      string
  leftIcon?:  React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, rightIcon, fullWidth = true, className = '', ...rest },
  ref
) {
  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label className="text-sand/50 text-xs uppercase tracking-wider mb-1.5 block">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sand/30 pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          className={`
            input-field
            ${leftIcon  ? 'pl-10' : ''}
            ${rightIcon ? 'pr-10' : ''}
            ${error     ? 'border-red-500/50 focus:border-red-500' : ''}
            ${className}
          `.trim().replace(/\s+/g, ' ')}
          {...rest}
        />
        {rightIcon && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sand/30">
            {rightIcon}
          </div>
        )}
      </div>
      {error && <p className="text-red-400/70 text-xs mt-1">{error}</p>}
      {hint && !error && <p className="text-sand/30 text-xs mt-1">{hint}</p>}
    </div>
  )
})
