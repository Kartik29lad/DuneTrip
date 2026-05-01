import React from 'react'
import { SelectField, SelectFieldProps } from './SelectField'

export interface FilterSelectProps extends Omit<SelectFieldProps, 'size'> {
  pill?: boolean
}

export function FilterSelect({
  pill = true,
  className = '',
  placeholder = 'Filter',
  fullWidth = false,
  ...rest
}: FilterSelectProps) {
  const rounded = pill ? 'rounded-full' : ''
  const visual =
    'bg-transparent border border-[rgba(201,168,76,0.35)] text-sand/80 ' +
    'hover:border-[rgba(201,168,76,0.7)] focus:border-[rgba(201,168,76,0.9)] ' +
    'focus:shadow-[0_0_0_3px_rgba(201,168,76,0.18)]'

  return (
    <SelectField
      size="sm"
      fullWidth={fullWidth}
      placeholder={placeholder}
      className={`${visual} ${rounded} ${className}`.trim()}
      {...rest}
    />
  )
}
