import React from 'react'
import { SelectField, SelectFieldProps, SelectOption } from './SelectField'

const DEFAULT_STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-blue-400',
  driver_assigned: 'bg-purple-400',
  driver_arriving: 'bg-amber-300',
  in_progress: 'bg-gold',
  completed: 'bg-emerald-400',
  cancelled: 'bg-red-400',
  active: 'bg-emerald-400',
  inactive: 'bg-gray-400',
  pending: 'bg-amber-300',
  draft: 'bg-sand',
}

export interface StatusOption extends SelectOption {
  tone?: string
}

export interface StatusSelectProps
  extends Omit<SelectFieldProps, 'options'> {
  options: StatusOption[]
  toneMap?: Record<string, string>
}

export function StatusSelect({
  options,
  value,
  toneMap,
  placeholder = 'Select status',
  leftIcon,
  ...rest
}: StatusSelectProps) {
  const selected = options.find(option => option.value === value)
  const tone =
    (selected && (toneMap?.[selected.value] || selected.tone)) ||
    (selected ? DEFAULT_STATUS_COLORS[selected.value] : undefined) ||
    'bg-sand/60'

  const statusDot = (
    <span className={`w-2.5 h-2.5 rounded-full inline-flex ${tone}`} />
  )

  return (
    <SelectField
      value={value}
      options={options}
      placeholder={placeholder}
      leftIcon={leftIcon ?? (selected ? statusDot : undefined)}
      {...rest}
    />
  )
}
