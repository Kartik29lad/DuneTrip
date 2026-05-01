import { listRideTypes } from '@/services/rideTypeService'
import { getPublicSiteSettings } from '@/services/siteContentService'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing | DuneTrip',
  description: 'Transparent transfer pricing, surcharges, and fees for every ride type.',
}

export default async function PricingPage() {
  const [rideTypes, settings] = await Promise.all([
    listRideTypes(),
    getPublicSiteSettings(),
  ])

  const transferConfig = settings.transferConfig

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-sand">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.18em] text-sand/50 mb-2">Pricing</p>
        <h1 className="text-3xl sm:text-4xl font-display text-sand">Transparent transfer pricing</h1>
        <p className="text-sand/60 mt-2">
          Base fares, per-kilometer rates, and surcharges for every ride type. All amounts in {transferConfig.supportedCurrencies?.[0]?.value ?? 'AED'}.
        </p>
      </div>

      <div className="grid gap-4">
        {rideTypes.map((rt: any) => (
          <div key={rt._id} className="glass-dark p-4 rounded-xl border border-gold/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-sand/45">Ride Type</p>
                <h2 className="text-xl font-semibold text-sand">{rt.name}</h2>
                {rt.description ? <p className="text-sand/60 text-sm mt-1">{rt.description}</p> : null}
              </div>
              <span className="px-2 py-1 rounded-md border border-gold/30 text-gold text-xs font-semibold">
                {rt.pricingRule?.currency ?? 'AED'}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <PricingRow label="Base price" value={rt.pricingRule?.basePrice} />
              <PricingRow label="Per km" value={rt.pricingRule?.pricePerKm} />
              <PricingRow label="Minimum fare" value={rt.pricingRule?.minimumPrice} />
              <PricingRow label="Airport surcharge" value={rt.pricingRule?.airportSurcharge} />
              <PricingRow label="Night surcharge" value={rt.pricingRule?.nightSurcharge} />
              <PricingRow label="Wait fee / 15 min" value={rt.pricingRule?.waitFeePer15} />
              <PricingRow label="Meet & greet" value={rt.pricingRule?.meetAndGreetFee} />
              <PricingRow label="Extra luggage / bag" value={rt.pricingRule?.extraLuggageFeePerBag} />
            </div>
            {rt.features?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {rt.features.map((f: string) => (
                  <span key={f} className="px-2 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-sand/70">
                    {f}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-10 glass-dark p-4 rounded-xl border border-gold/15 text-sm text-sand/70">
        <p className="font-semibold text-sand mb-2">Notes & surcharges</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Minimum advance booking: {transferConfig.minimumAdvanceHours ?? 0} hours.</li>
          <li>Passenger limit: {transferConfig.passengerLimit ?? 0}, luggage limit: {transferConfig.luggageLimit ?? 0} (varies by vehicle).</li>
          {transferConfig.helperText ? <li>{transferConfig.helperText}</li> : null}
        </ul>
      </div>
    </div>
  )
}

function PricingRow({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-lg bg-white/3 border border-white/5 px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.14em] text-sand/45 mb-1">{label}</p>
      <p className="text-sand font-semibold">{value !== undefined ? value : '—'}</p>
    </div>
  )
}
