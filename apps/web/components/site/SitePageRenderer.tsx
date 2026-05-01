import Image from 'next/image'
import Link from 'next/link'
import { ReactNode } from 'react'
import FAQAccordion from '@/components/site/FAQAccordion'
import HelpFAQSearch, { type HelpFaqSection } from '@/components/site/HelpFAQSearch'
import SupportDock, { type SupportContact } from '@/components/site/SupportDock'
import { PublicSitePage } from '@/services/siteContentService'

type SiteSection = {
  sectionKey?: string
  sectionType?: string
  eyebrow?: string
  title?: string
  subtitle?: string
  body?: string
  isVisible?: boolean
  sortOrder?: number
  stats?: Array<{ label?: string; value?: string; note?: string }>
  items?: Array<{
    title?: string
    description?: string
    icon?: string
    badge?: string
    isVisible?: boolean
    sortOrder?: number
  }>
  resources?: Array<{
    title?: string
    description?: string
    href?: string
    badge?: string
    fileType?: string
  }>
  logos?: Array<{
    label?: string
    description?: string
    image?: string
    href?: string
    sortOrder?: number
  }>
  faqs?: Array<{ question?: string; answer?: string }>
  promotions?: Array<{ title?: string; detail?: string; code?: string }>
  ctaPrimary?: { label?: string; href?: string; openInNewTab?: boolean }
  ctaSecondary?: { label?: string; href?: string; openInNewTab?: boolean }
  image?: { url?: string }
  teamMembers?: Array<{
    name?: string
    role?: string
    bio?: string
    avatar?: string
    sortOrder?: number
  }>
  timeline?: Array<{
    date?: string
    title?: string
    description?: string
    badge?: string
    sortOrder?: number
  }>
  milestones?: Array<{
    date?: string
    title?: string
    description?: string
    badge?: string
    sortOrder?: number
  }>
  testimonials?: Array<{
    quote?: string
    author?: string
    role?: string
    avatar?: string
    sortOrder?: number
  }>
}

interface SitePageRendererProps {
  page: PublicSitePage
  childrenAfterHero?: ReactNode
  supportContacts?: SupportContact[]
}

const sectionSort = (a?: SiteSection, b?: SiteSection) => {
  const left = a?.sortOrder ?? 0
  const right = b?.sortOrder ?? 0
  return left - right
}

const visibleSections = (sections?: PublicSitePage['sections']): SiteSection[] => {
  return ((sections ?? []) as SiteSection[])
    .filter(section => section?.isVisible !== false)
    .sort(sectionSort)
}

const renderEyebrow = (label?: string) => {
  if (!label) return null
  return (
    <p className="text-[11px] uppercase tracking-[0.3em] text-gold/70 mb-2">{label}</p>
  )
}

const renderActions = (section: SiteSection) => {
  const actions = [
    { action: section.ctaPrimary, variant: 'primary' },
    { action: section.ctaSecondary, variant: 'secondary' },
  ]

  return (
    <div className="flex flex-wrap items-center gap-3 justify-center">
      {actions.map(({ action, variant }) => {
        const href = appendTrackingParams(action?.href ?? '', section.sectionKey, variant)
        if (!action?.label || !href) return null
        return (
          <Link
            key={`${section.sectionKey ?? section.title ?? 'action'}-${variant}`}
            href={href}
            target={action.openInNewTab ? '_blank' : undefined}
            aria-label={buildAriaLabel(action.label, section.sectionKey, variant)}
            data-cta={`${section.sectionKey ?? 'section'}-${variant}`}
            className={
              variant === 'primary'
                ? 'btn-primary flex-1 text-center'
                : 'btn-secondary flex-1 text-center'
            }
          >
            {action.label}
          </Link>
        )
      })}
    </div>
  )
}

const heroBackground = (section: SiteSection) => {
  if (!section.image?.url) {
    return {
      backgroundImage:
        'radial-gradient(circle at top, rgba(201,168,76,0.25), rgba(10,22,40,0.5))',
    }
  }
  return undefined
}

const appendTrackingParams = (href: string, sectionKey?: string, variant?: string) => {
  if (!href) return undefined
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return href

  try {
    const target = new URL(href, 'https://dunetrip.ae')
    target.searchParams.set('utm_source', 'sitepage')
    target.searchParams.set('utm_medium', 'cta')
    target.searchParams.set(
      'utm_campaign',
      `${sectionKey ?? 'section'}-${variant ?? 'cta'}`
    )
    if (href.startsWith('/')) {
      return `${target.pathname}${target.search}${target.hash}`
    }
    return target.toString()
  } catch {
    return href
  }
}

const buildAriaLabel = (label?: string, sectionKey?: string, variant?: string) => {
  if (!label) return undefined
  const section = sectionKey?.replace(/[^a-z0-9]/gi, ' ') ?? 'section'
  const action = variant?.toLowerCase() ?? 'cta'
  return `${label} (${section} ${action})`
}

const getSectionId = (section: SiteSection, index: number) => {
  return section.sectionKey ?? `${section.sectionType ?? 'section'}-${index}`
}

const renderParagraphs = (body: string) => {
  const lines = body.split('\n')
    .map(line => line.trim())
    .filter(Boolean)

  if (!lines.length) return null

  const isList = lines.every(line => line.startsWith('- ') || line.startsWith('* '))
  if (isList) {
    return (
      <ul className="list-disc list-inside space-y-2 text-sand/70 text-sm leading-relaxed">
        {lines.map((line, idx) => (
          <li key={idx}>{line.replace(/^[-*]\s*/, '')}</li>
        ))}
      </ul>
    )
  }

  return (
    <div className="text-sand/70 space-y-3 text-sm leading-relaxed">
      {lines.map((line, idx) => (
        <p key={idx}>{line}</p>
      ))}
    </div>
  )
}

const renderSection = (section: SiteSection, index: number) => {
  const sectionId = getSectionId(section, index)
  const heading = (
    <div className="text-center md:text-left space-y-2 mb-5">
      {renderEyebrow(section.eyebrow)}
      {section.title ? (
        <h2 className="font-display text-3xl text-sand">{section.title}</h2>
      ) : null}
      {section.subtitle ? (
        <p className="text-sand/60 text-sm max-w-3xl">{section.subtitle}</p>
      ) : null}
    </div>
  )

  switch (section.sectionType) {
    case 'feature-grid': {
      const gridItems = (section.items ?? [])
        .filter(item => item?.isVisible !== false)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!gridItems.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-8"
        >
          {heading}
          <div className="grid gap-5 sm:grid-cols-2">
            {gridItems.map(item => (
              <article
                key={item?.title ?? Math.random()}
                className="rounded-2xl border border-gold/10 bg-navy/40 p-5 space-y-3"
              >
                {item?.icon ? (
                  <span className="text-gold text-2xl block">{item.icon}</span>
                ) : null}
                {item?.badge ? (
                  <span className="inline-flex items-center justify-center rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-gold">
                    {item.badge}
                  </span>
                ) : null}
                {item?.title ? (
                  <p className="font-semibold text-sand text-lg">{item.title}</p>
                ) : null}
                {item?.description ? (
                  <p className="text-sand/60 text-sm leading-relaxed">{item.description}</p>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'step-grid': {
      const steps = (section.items ?? [])
        .filter(item => item?.isVisible !== false)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!steps.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map(item => (
              <article
                key={item?.title ?? item?.badge ?? Math.random()}
                className="rounded-2xl border border-gold/10 bg-navy/40 p-5 space-y-3"
              >
                {item?.badge ? (
                  <span className="text-gold text-xs tracking-[0.2em] uppercase">{item.badge}</span>
                ) : null}
                {item?.icon ? (
                  <span className="text-3xl block">{item.icon}</span>
                ) : null}
                {item?.title ? (
                  <p className="font-semibold text-sand text-lg">{item.title}</p>
                ) : null}
                {item?.description ? (
                  <p className="text-sand/60 text-sm leading-relaxed">{item.description}</p>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'cta-banner':
    case 'listing-intro': {
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-10 shadow-deep text-center space-y-6"
        >
          {renderEyebrow(section.eyebrow)}
          {section.title ? (
            <h2 className="font-display text-3xl text-sand">
              {section.title}
            </h2>
          ) : null}
          {section.subtitle ? (
            <p className="text-sand/60 text-sm max-w-3xl mx-auto">{section.subtitle}</p>
          ) : null}
          {renderActions(section)}
        </section>
      )
    }
    case 'rich-text': {
      const body = section.body ?? ''
      const rendered = renderParagraphs(body)
      if (!rendered) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          {rendered}
        </section>
      )
    }
    case 'resource-grid': {
      const resources = (section.resources ?? []).filter(resource => resource?.title || resource?.description)
      if (!resources.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="grid gap-5 sm:grid-cols-2">
            {resources.map(resource => (
              <article
                key={resource.title ?? resource.href ?? Math.random()}
                className="rounded-2xl border border-gold/10 bg-navy/30 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-sand text-lg">{resource.title}</p>
                  {resource.fileType ? (
                    <span className="text-[10px] uppercase tracking-[0.3em] text-gold/70">
                      {resource.fileType}
                    </span>
                  ) : null}
                </div>
                {resource.badge ? (
                  <span className="inline-flex rounded-full border border-gold/20 px-3 py-1 text-xs uppercase tracking-[0.3em] text-gold/70">
                    {resource.badge}
                  </span>
                ) : null}
                {resource.description ? (
                  <p className="text-sand/60 text-sm leading-relaxed">{resource.description}</p>
                ) : null}
                {resource.href ? (
                  <Link
                    href={resource.href}
                    className="text-xs font-semibold uppercase tracking-[0.4em] text-gold/90 hover:text-gold"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download guide
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'logo-wall': {
      const logos = (section.logos ?? [])
        .filter(logo => logo?.label || logo?.description)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!logos.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {logos.map(logo => (
              <article
                key={`${logo.label ?? logo.href ?? Math.random()}`}
                className="flex flex-col items-center justify-between rounded-2xl border border-gold/10 bg-navy/30 p-5 text-center"
              >
                {logo.image ? (
                  <Image
                    src={logo.image}
                    alt={logo.label ?? 'Media logo'}
                    width={120}
                    height={60}
                    className="h-16 w-auto object-contain"
                  />
                ) : (
                  <p className="font-semibold text-sand text-lg">{logo.label}</p>
                )}
                {logo.description ? (
                  <p className="text-sand/60 text-xs mt-3">{logo.description}</p>
                ) : null}
                {logo.href ? (
                  <Link
                    href={logo.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 text-[11px] uppercase tracking-[0.4em] text-gold/90 hover:text-gold"
                  >
                    Learn more
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'faq': {
      const faqs = section.faqs ?? []
      if (!faqs.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <FAQAccordion items={faqs} />
        </section>
      )
    }
    case 'promo-list': {
      const promotions = section.promotions ?? []
      if (!promotions.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="space-y-3">
            {promotions.map(promo => (
              <article
                key={promo.title ?? promo.code}
                className="rounded-2xl border border-gold/10 bg-navy/30 p-5 flex items-center justify-between gap-4"
              >
                <div>
                  {promo.title ? (
                    <p className="font-semibold text-sand">{promo.title}</p>
                  ) : null}
                  {promo.detail ? (
                    <p className="text-sand/70 text-sm mt-1">{promo.detail}</p>
                  ) : null}
                </div>
                {promo.code ? (
                  <span className="text-gold text-xs font-semibold px-3 py-1 rounded-full border border-gold/30 bg-gold/5">
                    {promo.code}
                  </span>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'timeline': {
      const entries = (section.timeline ?? section.milestones ?? [])
        .filter(entry => entry?.title || entry?.description)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!entries.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="space-y-6">
            {entries.map((entry, idx) => (
              <article
                key={`${entry.title ?? entry.date ?? idx}`}
                className="flex gap-5"
              >
                <div className="flex flex-col items-center text-center text-[11px] uppercase tracking-[0.3em] text-gold/70">
                  <span className="min-w-[70px] text-xs font-semibold text-gold">
                    {entry.date}
                  </span>
                  <span
                    className="mt-2 h-3 w-3 rounded-full border border-gold/40 bg-navy/60"
                    aria-hidden="true"
                  />
                  <span
                    className="mt-3 h-16 w-px bg-gold/30"
                    aria-hidden="true"
                    style={{ visibility: idx === entries.length - 1 ? 'hidden' : 'visible' }}
                  />
                </div>
                <div className="space-y-2">
                  {entry.title ? (
                    <p className="text-lg font-semibold text-sand">{entry.title}</p>
                  ) : null}
                  {entry.description ? (
                    <p className="text-sand/60 text-sm leading-relaxed max-w-3xl">
                      {entry.description}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'testimonials': {
      const testimonials = (section.testimonials ?? [])
        .filter(item => item?.quote)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!testimonials.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="grid gap-5 md:grid-cols-2">
            {testimonials.map(testimonial => (
              <article
                key={`${testimonial.author ?? testimonial.role ?? testimonial.quote}`}
                className="rounded-3xl border border-gold/10 bg-gradient-to-br from-navy/40 to-navy/60 p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
              >
                {testimonial.quote ? (
                  <p className="text-sand/70 text-base leading-relaxed">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                ) : null}
                <div className="flex items-center gap-3">
                  {testimonial.avatar ? (
                    <Image
                      src={testimonial.avatar}
                      alt={testimonial.author ?? 'Reviewer'}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-gold/20" />
                  )}
                  <div className="space-y-0.5">
                    {testimonial.author ? (
                      <p className="font-semibold text-sand">{testimonial.author}</p>
                    ) : null}
                    {testimonial.role ? (
                      <p className="text-xs uppercase tracking-[0.3em] text-sand/60">
                        {testimonial.role}
                      </p>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'team': {
      const members = (section.teamMembers ?? [])
        .filter(member => member?.name)
        .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      if (!members.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep space-y-6"
        >
          {heading}
          <div className="grid gap-5 md:grid-cols-2">
            {members.map(member => (
              <article
                key={`${member.name ?? member.role}`}
                className="flex gap-5 rounded-[28px] border border-gold/10 bg-navy/30 p-5"
              >
                <div className="flex-shrink-0">
                  {member.avatar ? (
                    <Image
                      src={member.avatar}
                      alt={member.name ?? 'Team member'}
                      width={96}
                      height={96}
                      className="h-24 w-24 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-full bg-gold/10" />
                  )}
                </div>
                <div className="space-y-1">
                  {member.name ? (
                    <p className="text-lg font-semibold text-sand">{member.name}</p>
                  ) : null}
                  {member.role ? (
                    <p className="text-xs uppercase tracking-[0.3em] text-sand/70">
                      {member.role}
                    </p>
                  ) : null}
                  {member.bio ? (
                    <p className="text-sand/60 text-sm leading-relaxed">{member.bio}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      )
    }
    case 'stats': {
      const stats = section.stats ?? []
      if (!stats.length) return null
      return (
        <section
          id={sectionId}
          key={sectionId}
          className="glass rounded-[36px] border border-gold/15 p-7 shadow-deep"
        >
          {heading}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map(stat => (
              <article key={stat.label} className="rounded-2xl border border-gold/10 bg-navy/30 p-5">
                {stat.value ? (
                  <p className="font-display text-3xl text-sand">{stat.value}</p>
                ) : null}
                {stat.label ? (
                  <p className="text-sand/60 text-sm mt-2">{stat.label}</p>
                ) : null}
                {stat.note ? (
                  <p className="text-sand/40 text-xs mt-1">{stat.note}</p>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      )
    }
    default:
      return null
  }
}

const sanitizePhone = (value?: string) => value?.replace(/[^\d+]/g, '') ?? ''
const formatPhoneForLink = (value?: string) => {
  const digits = sanitizePhone(value)
  if (!digits) return ''
  return digits.startsWith('+') ? digits : `+${digits}`
}

function resolveSupportValue(
  contacts: SupportContact[] | undefined,
  type: 'email' | 'phone' | 'whatsapp' | 'link'
): string {
  const visibleContacts = (contacts ?? [])
    .filter(contact => !!contact?.value && contact?.isVisible !== false)
    .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
  return visibleContacts.find(contact => contact?.type === type)?.value?.trim?.() ?? ''
}

const ConciergeBanner = ({ supportContacts }: { supportContacts?: SupportContact[] }) => {
  const email = resolveSupportValue(supportContacts, 'email') || 'Dunetrip84@gmail.com'
  const phone = resolveSupportValue(supportContacts, 'phone') || '+91 7069135322'
  const chat = resolveSupportValue(supportContacts, 'link') || '/support/chat'

  const emailHref = email ? `mailto:${email}` : ''
  const phoneHref = phone ? `tel:${formatPhoneForLink(phone)}` : ''

  return (
    <section className="glass rounded-[36px] border border-gold/15 p-10 shadow-deep text-center space-y-5">
      <p className="text-xs tracking-[0.4em] uppercase text-gold/60">Concierge Line</p>
      <h2 className="font-display text-3xl text-sand">Need help with your booking?</h2>
      <p className="text-sand/70 text-sm max-w-3xl mx-auto">
        Message our support team for booking changes, flight updates, or special requests.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        {emailHref ? (
          <a
            href={emailHref}
            className="btn-primary flex-1 text-center"
            aria-label="Email support"
            data-cta="support-email"
          >
            Message support
          </a>
        ) : null}
        {phoneHref ? (
          <a
            href={phoneHref}
            className="btn-secondary flex-1 text-center"
            aria-label="Call support"
            data-cta="support-phone"
          >
            Call support
          </a>
        ) : null}
        {chat ? (
          <Link
            href={chat}
            className="btn-secondary flex-1 text-center"
            aria-label="Chat with support"
            data-cta="support-chat"
          >
            Live chat
          </Link>
        ) : null}
      </div>
    </section>
  )
}

const FAQSidebar = ({ sections }: { sections: { title?: string; id: string }[] }) => (
  <aside className="sticky top-20 hidden space-y-4 rounded-2xl border border-gold/10 bg-navy/30 p-5 text-sm text-sand/80 lg:block">
    <p className="text-xs uppercase tracking-[0.4em] text-gold/60">Quick jumps</p>
    <nav className="space-y-2">
      {sections.map(section => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="block rounded-2xl border border-transparent px-4 py-2 transition-colors hover:border-gold/40 hover:bg-navy/50"
        >
          {section.title ?? section.id}
        </a>
      ))}
    </nav>
  </aside>
)

const HeroBlock = ({ section }: { section: SiteSection }) => {
  const heroItems = (section.items ?? []).filter(item => item?.isVisible !== false)
  const heroStats = (section.stats ?? []).filter(stat => stat?.label && stat?.value)
  const imageUrl = section.image?.url

  return (
    <section
      className="relative overflow-hidden"
      style={{
        ...(heroBackground(section) ?? {
          background:
            'radial-gradient(circle at top, rgba(201,168,76,0.25), transparent 35%), #071027',
        }),
        color: '#f0e6d0',
      }}
    >
      {imageUrl ? (
        <div className="pointer-events-none absolute inset-0">
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-navy/60 to-navy-dark/80" />
        </div>
      ) : null}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-28">
        <div className="glass relative rounded-[52px] border border-gold/20 bg-gradient-to-b from-navy/70 to-navy-dark p-10 shadow-[0_20px_80px_rgba(0,0,0,0.35)]">
          {renderEyebrow(section.eyebrow)}
          {section.title ? (
            <p className="font-display text-4xl sm:text-5xl md:text-6xl text-sand leading-tight whitespace-pre-line">
              {section.title}
            </p>
          ) : null}
          {section.subtitle ? (
            <p className="text-sand/70 text-sm sm:text-base mt-5 max-w-3xl">
              {section.subtitle}
            </p>
          ) : null}
          {renderActions(section)}
          {heroItems.length > 0 && (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {heroItems.map(item => (
                <span
                  key={item?.title}
                  className="px-4 py-2 rounded-full border border-gold/20 text-xs font-semibold uppercase tracking-[0.3em] text-sand/80 bg-navy/40"
                >
                  {item?.title}
                </span>
              ))}
            </div>
          )}
          {heroStats.length > 0 && (
            <div className="mt-10 grid gap-5 sm:grid-cols-3 text-center">
              {heroStats.map(stat => (
                <div key={stat.label} className="rounded-2xl border border-gold/10 bg-navy/40 p-4">
                  <p className="text-2xl font-semibold text-sand">{stat.value}</p>
                  <p className="text-xs uppercase tracking-[0.3em] text-sand/60 mt-2">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function SitePageRenderer({ page, childrenAfterHero, supportContacts }: SitePageRendererProps) {
  const sections = visibleSections(page.sections)
  const heroSection = sections.find(section => section.sectionType === 'hero')
  const otherSections = sections.filter(section => section.sectionType !== 'hero')
  const sectionsWithIndex = otherSections.map((section, index) => ({ section, index }))
  const normalizedRoute = (page.routePath ?? page.pageKey ?? '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .toLowerCase()
  const showConciergeBanner = ['/about', '/help'].includes(normalizedRoute)
  const showSupportDock = ['/about', '/help'].includes(normalizedRoute)
const faqSections = sectionsWithIndex.filter(({ section }) => section.sectionType === 'faq')
const showFaqSidebar = normalizedRoute === '/help' && faqSections.length > 0
const helpFaqSections = faqSections
  .map(({ section, index }) => ({
      id: getSectionId(section, index),
      title: section.title,
      faqs: section.faqs ?? [],
    }))
    .filter(section => section.faqs.length > 0)
  const showHelpFaqSearch = normalizedRoute === '/help' && helpFaqSections.length > 0

const bodyContent = (
  <>
    {showHelpFaqSearch ? <HelpFAQSearch sections={helpFaqSections} /> : null}
    {childrenAfterHero}
    {sectionsWithIndex.map(({ section, index }) => renderSection(section, index))}
    {showConciergeBanner ? <ConciergeBanner supportContacts={supportContacts} /> : null}
  </>
)

  const structuredData = (() => {
    const base = {
      '@context': 'https://schema.org',
      '@type': ['/help', '/about'].includes(normalizedRoute) ? 'WebPage' : 'WebPage',
      name: page.title,
      description:
        page.seo?.description ?? page.summary ?? `Official content for ${page.title}`,
      url: `https://dunetrip.ae${normalizedRoute || '/'}`,
    }

    if (normalizedRoute === '/help' && helpFaqSections.length) {
      return {
        ...base,
        '@type': 'FAQPage',
        mainEntity: helpFaqSections.flatMap(section =>
          section.faqs.map(faq => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          }))
        ),
      }
    }

    if (normalizedRoute === '/about') {
      return {
        ...base,
        '@type': 'AboutPage',
        about: {
          '@type': 'Organization',
          name: 'DuneTrip',
          url: 'https://dunetrip.ae',
        },
      }
    }

    return base
  })()
  const faqNavItems = faqSections.map(({ section, index }) => ({
    id: getSectionId(section, index),
    title: section.title,
  }))

  return (
    <main className="bg-navy text-sand">
      {heroSection ? <HeroBlock section={heroSection} /> : null}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {showFaqSidebar ? (
          <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
            <FAQSidebar sections={faqNavItems} />
            <div className="space-y-12 -mt-12 pb-20">{bodyContent}</div>
          </div>
        ) : (
          <div className="space-y-12 -mt-12 pb-20">{bodyContent}</div>
        )}
      </div>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {showSupportDock ? <SupportDock contacts={supportContacts} /> : null}
    </main>
  )
}
