import React from 'react'

interface ContactItem {
  label: string
  type: 'phone' | 'email' | 'link' | 'whatsapp'
  value: string
  isVisible?: boolean
  sortOrder?: number
}

interface Props {
  contacts: ContactItem[]
}

export default function HotelContacts({ contacts }: Props) {
  const visibleContacts = (contacts || [])
    .filter(c => c.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))

  if (visibleContacts.length === 0) return null

  const getIcon = (type: string) => {
    switch (type) {
      case 'phone': return '📞'
      case 'email': return '✉️'
      case 'whatsapp': return '💬'
      case 'link': return '🌐'
      default: return '📍'
    }
  }

  const getHref = (contact: ContactItem) => {
    switch (contact.type) {
      case 'phone': return `tel:${contact.value}`
      case 'email': return `mailto:${contact.value}`
      case 'whatsapp': return `https://wa.me/${contact.value.replace(/[^0-9]/g, '')}`
      case 'link': return contact.value.startsWith('http') ? contact.value : `https://${contact.value}`
      default: return '#'
    }
  }

  return (
    <div className="glass rounded-xl p-6 border border-gold/10 space-y-4">
      <h3 className="text-sand/40 text-xs uppercase tracking-widest font-bold">Contact & Social</h3>
      <div className="grid grid-cols-1 gap-3">
        {visibleContacts.map((contact, index) => (
          <a 
            key={index} 
            href={getHref(contact)} 
            target={contact.type === 'link' || contact.type === 'whatsapp' ? '_blank' : undefined}
            rel={contact.type === 'link' || contact.type === 'whatsapp' ? 'noopener noreferrer' : undefined}
            className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 group ${
              contact.type === 'whatsapp' 
                ? 'bg-green-500/10 border-green-500/20 hover:bg-green-500/20 hover:border-green-500/40' 
                : 'bg-gold/5 border-gold/10 hover:bg-gold/10 hover:border-gold/30'
            }`}
          >
            <span className="text-lg">{getIcon(contact.type)}</span>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-sand/40 font-bold">{contact.label}</span>
              <span className={`text-sm font-medium transition-colors ${
                contact.type === 'whatsapp' ? 'text-green-400' : 'text-sand/80 group-hover:text-gold'
              }`}>
                {contact.value}
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
