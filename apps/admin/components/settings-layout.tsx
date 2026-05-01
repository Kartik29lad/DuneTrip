import { type KeyboardEvent, type ReactNode } from 'react'

export type SectionNavItem = {
  id: string
  label: string
  description: string
}

type SettingsNavProps = {
  sections: SectionNavItem[]
  activeId: string
  onSelect: (id: string) => void
  orientation?: 'horizontal' | 'vertical'
}

export function SettingsNav({
  sections,
  activeId,
  onSelect,
  orientation = 'vertical',
}: SettingsNavProps) {
  const isHorizontal = orientation === 'horizontal'
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const forward = isHorizontal ? event.key === 'ArrowRight' : event.key === 'ArrowDown'
    const backward = isHorizontal ? event.key === 'ArrowLeft' : event.key === 'ArrowUp'
    if (!forward && !backward) return
    event.preventDefault()
    const currentIndex = sections.findIndex(section => section.id === activeId)
    const normalized = currentIndex === -1 ? 0 : currentIndex
    const nextIndex =
      (normalized + (forward ? 1 : sections.length - 1)) % sections.length
    onSelect(sections[nextIndex].id)
  }

  return (
    <nav
      aria-label="Site sections"
      role="tablist"
      onKeyDown={handleKeyDown}
      className={`glass rounded-xl border border-gold/15 bg-navy/60 p-4 shadow-deep ${
        isHorizontal
          ? 'flex gap-2 overflow-x-auto pb-3 scrollbar-none'
          : 'flex flex-col gap-3'
      }`}
    >
      {sections.map(section => {
        const isActive = activeId === section.id
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onSelect(section.id)}
            aria-current={isActive ? 'true' : undefined}
            aria-label={`Jump to ${section.label}`}
            className={`flex flex-col text-left transition ${
              isActive
                ? 'border border-gold/30 bg-gold/5 px-3 py-2 rounded-2xl text-sand outline-none ring-2 ring-gold/40'
                : 'px-2 py-1 text-sand/60 hover:text-sand hover:border-gold/40 hover:bg-navy/50 rounded-2xl border border-transparent focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-navy focus-visible:border-gold'
            }`}
          >
            <span className="text-xs font-semibold uppercase tracking-wider">{section.label}</span>
            {!isHorizontal ? (
              <span className="text-[10px] text-sand/60">{section.description}</span>
            ) : null}
          </button>
        )
      })}
    </nav>
  )
}

type SettingsCardProps = {
  id?: string
  eyebrow: string
  title: string
  children: ReactNode
  isActive?: boolean
}

export function SettingsCard({
  id,
  eyebrow,
  title,
  children,
  isActive = true,
}: SettingsCardProps) {
  if (!isActive) return null
  return (
    <section id={id} className="glass rounded-xl2 border border-gold/15 p-5 space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.16em] mb-1" style={{ color: 'rgba(201,168,76,0.72)' }}>
          {eyebrow}
        </p>
        <h2 className="font-display text-2xl text-sand">{title}</h2>
      </div>
      {children}
    </section>
  )
}
