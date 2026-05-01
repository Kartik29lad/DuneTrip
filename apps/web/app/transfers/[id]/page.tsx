'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { api } from '@/lib/api-client'
import { TransferBooking } from '@/hooks/useData'
import { SkeletonBookingCard } from '@/components/ui/SkeletonLoader'
import { useToast } from '@/context/ToastContext'

const STATUS_STEPS = ['scheduled','driver_assigned','driver_arriving','in_progress','completed']
const STATUS_LABELS: Record<string, string> = {
  scheduled:       'Booking Confirmed',
  driver_assigned: 'Driver Assigned',
  driver_arriving: 'Driver En Route',
  in_progress:     'Transfer In Progress',
  completed:       'Completed',
  cancelled:       'Cancelled',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border badge-${status}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

function JourneyTimeline({ status }: { status: string }) {
  const steps = [
    { key: 'scheduled', label: 'Booked', icon: '📋' },
    { key: 'driver_assigned', label: 'Confirmed', icon: '🤝' },
    { key: 'driver_arriving', label: 'Arriving', icon: '🚗' },
    { key: 'in_progress', label: 'Trip Live', icon: '✨' },
    { key: 'completed', label: 'Arrived', icon: '🏁' },
  ]
  const currentIdx = steps.findIndex(s => s.key === status)
  const isCancelled = status === 'cancelled'

  if (isCancelled) return (
    <div className="mt-8 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-center">
      <p className="text-red-400 font-bold uppercase tracking-widest text-xs">Trip Cancelled</p>
    </div>
  )

  return (
    <div className="mt-10 relative px-2">
      <div className="absolute top-4 left-0 right-0 h-0.5 bg-white/5" />
      <div 
        className="absolute top-4 left-0 h-0.5 bg-gold-gradient transition-all duration-1000" 
        style={{ width: `${Math.max(0, (currentIdx / (steps.length - 1)) * 100)}%` }} 
      />
      
      <div className="relative flex justify-between">
        {steps.map((step, idx) => {
          const isActive = idx <= currentIdx
          const isCurrent = idx === currentIdx
          return (
            <div key={step.key} className="flex flex-col items-center gap-3">
              <div 
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm z-10 transition-all duration-500 border-2
                  ${isCurrent ? 'bg-navy border-gold scale-125 shadow-[0_0_15px_rgba(201,168,76,0.5)]' : 
                    isActive ? 'bg-gold border-gold text-navy' : 'bg-navy border-white/10 text-sand/20'}`}
              >
                {step.icon}
                {isCurrent && <div className="absolute inset-0 rounded-full bg-gold/20 animate-ping" />}
              </div>
              <div className="text-center">
                <p className={`text-[10px] font-bold uppercase tracking-tighter sm:tracking-widest transition-colors duration-500
                  ${isCurrent ? 'text-gold' : isActive ? 'text-gold/60' : 'text-sand/20'}`}>
                  {step.label}
                </p>
                {isCurrent && (
                  <p className="text-[8px] text-emerald-400 font-bold uppercase mt-1 animate-pulse hidden sm:block">Live Now</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function escapeHtml(value: unknown) {
  const safe = String(value ?? '')
  return safe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatDateTime(value: string) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('en-AE', {
    dateStyle: 'full',
    timeStyle: 'short',
  })
}

function formatMoney(value: number, currency: string) {
  return `${currency} ${value.toFixed(2)}`
}

function buildReceiptHtml(booking: TransferBooking) {
  const rideTypeName = (booking.rideTypeId as { name?: string })?.name ?? 'Private Transfer'
  const driverName = (booking.driverId as { name?: string })?.name ?? 'Assigned at dispatch'
  const issuedAt = formatDateTime(new Date().toISOString())
  const paymentStatus = booking.status === 'completed' ? 'Paid' : 'Pending'

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DuneTrip Receipt ${escapeHtml(booking.bookingRef)}</title>
  <style>
    :root {
      --navy: #0a1628;
      --navy-light: #f8f7f2;
      --navy-mid: #ece7dc;
      --gold: #b8933c;
      --gold-light: #caa95e;
      --gold-dark: #9d7b31;
      --sand: #1f2530;
      --sand-light: #2b313d;
      --sand-soft: rgba(31,37,48,0.62);
      --line: rgba(184,147,60,0.22);
      --panel: rgba(255,255,255,0.92);
      --glass-bg: rgba(255,255,255,0.9);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "DM Sans", "Segoe UI", Arial, sans-serif;
      background:
        radial-gradient(circle at top left, rgba(184,147,60,0.10), transparent 22%),
        radial-gradient(circle at top right, rgba(184,147,60,0.06), transparent 28%),
        #fdfcf8;
      color: var(--sand);
      padding: 28px 18px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt {
      max-width: 900px;
      margin: 0 auto;
      border: 1px solid rgba(184,147,60,0.24);
      border-radius: 28px;
      padding: 30px;
      background:
        linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.96)),
        #fff;
      box-shadow:
        0 22px 60px rgba(31,37,48,0.10),
        inset 0 1px 0 rgba(255,255,255,0.8);
      position: relative;
      overflow: hidden;
    }
    .receipt::before {
      content: '';
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at top left, rgba(184,147,60,0.05), transparent 28%),
        radial-gradient(circle at bottom right, rgba(184,147,60,0.03), transparent 26%);
      pointer-events: none;
    }
    .receipt > * {
      position: relative;
      z-index: 1;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--line);
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 2px 0;
    }
    .brand img { height: 34px; width: auto; }
    .brand h1 {
      margin: 0;
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: 31px;
      letter-spacing: 0.03em;
      color: var(--gold-dark);
      font-weight: 600;
    }
    .brand-copy {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .brand-copy .eyebrow {
      margin: 0;
      color: var(--gold);
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.18em;
      font-weight: 800;
    }
    .brand-copy .subtext {
      margin: 0;
      font-size: 12px;
      color: var(--sand-soft);
      line-height: 1.45;
      max-width: 30ch;
    }
    .meta {
      text-align: right;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }
    .meta .meta-line {
      margin: 0;
      font-size: 12px;
      color: var(--sand-soft);
    }
    .receipt-id {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: #fff;
      color: var(--sand);
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-weight: 700;
      white-space: nowrap;
    }
    .receipt-id span {
      color: var(--gold);
      font-weight: 800;
    }
    .title {
      margin: 24px 0 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      flex-wrap: wrap;
    }
    .title-copy {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .title-copy .section-label {
      margin: 0;
      color: var(--gold);
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.18em;
      font-weight: 800;
    }
    .title h2 {
      margin: 0;
      font-family: "Cormorant Garamond", Georgia, serif;
      font-size: 38px;
      line-height: 1;
      color: var(--sand);
      font-weight: 600;
    }
    .pill {
      border: 1px solid var(--line);
      background: rgba(184,147,60,0.08);
      color: var(--gold-dark);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.11em;
      border-radius: 999px;
      padding: 7px 12px;
      font-weight: 700;
    }
    .title-note {
      margin: 0;
      font-size: 12px;
      color: var(--sand-soft);
      line-height: 1.5;
      max-width: 34ch;
    }
    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-top: 18px;
    }
    .detail-card {
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 16px;
      background: var(--panel);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .detail-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(10,22,40,0.08);
    }
    .detail-head h3 {
      margin: 0;
      color: var(--gold-dark);
      font-size: 11px;
      letter-spacing: 0.09em;
      text-transform: uppercase;
    }
    .detail-head .mini-tag {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 4px 9px;
      font-size: 10px;
      color: var(--gold);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      background: rgba(184,147,60,0.06);
      white-space: nowrap;
    }
    .detail-stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
    }
    .detail-row + .detail-row {
      padding-top: 12px;
      border-top: 1px dashed rgba(10,22,40,0.08);
    }
    .label {
      font-size: 10px;
      color: var(--sand-soft);
      text-transform: uppercase;
      letter-spacing: 0.11em;
      margin-bottom: 4px;
    }
    .value {
      font-size: 14px;
      color: var(--sand);
      margin-top: 0;
      line-height: 1.45;
      font-weight: 600;
    }
    .detail-copy {
      min-width: 0;
    }
    .detail-meta {
      text-align: right;
      color: var(--sand-soft);
      font-size: 12px;
      line-height: 1.45;
      max-width: 18ch;
    }
    .location-value {
      font-size: 14px;
      color: var(--sand);
      margin-top: 0;
      line-height: 1.45;
      font-weight: 700;
    }
    .location-address {
      margin-top: 4px;
      font-size: 12px;
      color: var(--sand-soft);
      line-height: 1.5;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .summary-chip {
      border: 1px solid rgba(184,147,60,0.16);
      border-radius: 14px;
      padding: 12px;
      background: rgba(255,255,255,0.92);
    }
    .summary-chip .label { margin-bottom: 6px; }
    .summary-chip .value { font-size: 13px; }
    .route {
      position: relative;
      display: grid;
      gap: 12px;
      margin: 8px 0 0;
      padding-left: 18px;
    }
    .route::before {
      content: '';
      position: absolute;
      left: 5px;
      top: 8px;
      bottom: 8px;
      width: 1px;
      border-left: 1px dashed rgba(184,147,60,0.55);
    }
    .route-stop {
      position: relative;
    }
    .route-stop::before {
      content: '';
      position: absolute;
      left: -18px;
      top: 6px;
      width: 9px;
      height: 9px;
      border-radius: 999px;
      background: #fff;
      border: 2px solid var(--gold);
      box-shadow: 0 0 0 4px rgba(184,147,60,0.10);
    }
    .route-stop.destination::before {
      background: var(--gold);
    }
    .route-stop .label { margin-bottom: 3px; }
    .billing-card {
      margin-top: 20px;
      border: 1px solid var(--line);
      border-radius: 18px;
      overflow: hidden;
      background: #fff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .billing-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      border-bottom: 1px solid rgba(10,22,40,0.08);
    }
    .billing-head h3 {
      margin: 0;
      color: var(--gold-dark);
      font-size: 11px;
      letter-spacing: 0.11em;
      text-transform: uppercase;
    }
    .billing-head .status {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(184,147,60,0.18);
      background: rgba(184,147,60,0.08);
      color: var(--gold-dark);
      font-size: 10px;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      font-weight: 800;
      white-space: nowrap;
    }
    .billing-body {
      padding: 14px 16px 16px;
    }
    .billing-note {
      margin: 0 0 12px;
      color: var(--sand-soft);
      font-size: 12px;
      line-height: 1.5;
    }
    .price-table {
      border: 1px solid rgba(184,147,60,0.16);
      border-radius: 16px;
      overflow: hidden;
      background: #fff;
    }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 14px;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(184,147,60,0.12);
      font-size: 14px;
    }
    .row:last-child { border-bottom: none; }
    .row .row-label {
      color: var(--sand);
      font-weight: 500;
    }
    .row .row-value {
      color: var(--sand-light);
      font-weight: 700;
      white-space: nowrap;
    }
    .row.subtle {
      background: rgba(255,255,255,0.02);
      color: var(--sand-soft);
      font-size: 13px;
    }
    .row.total {
      background: linear-gradient(90deg, rgba(184,147,60,0.10), rgba(184,147,60,0.04));
      color: var(--sand);
      font-weight: 700;
      font-size: 17px;
    }
    .total-amount {
      font-size: 18px;
      letter-spacing: 0.01em;
    }
    .footer {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--line);
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 16px;
      font-size: 11px;
      color: var(--sand-soft);
      align-items: end;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .footer .thanks {
      margin: 0;
      color: var(--sand);
      font-size: 12px;
      line-height: 1.6;
    }
    .footer .support {
      justify-self: end;
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .footer .support strong {
      color: var(--gold-dark);
      text-transform: uppercase;
      letter-spacing: 0.11em;
      font-size: 10px;
    }
    .footer .support span {
      line-height: 1.5;
    }
    .seal {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
      padding: 7px 11px;
      border: 1px solid rgba(184,147,60,0.20);
      border-radius: 999px;
      background: rgba(184,147,60,0.06);
      color: var(--gold-dark);
      font-size: 10px;
      letter-spacing: 0.11em;
      text-transform: uppercase;
      font-weight: 800;
    }
    @media (max-width: 760px) {
      body { padding: 14px; }
      .receipt { padding: 18px; border-radius: 18px; }
      .details-grid { grid-template-columns: 1fr; }
      .summary-grid { grid-template-columns: 1fr; }
      .detail-row { flex-direction: column; }
      .detail-meta { text-align: left; max-width: none; }
      .footer { grid-template-columns: 1fr; }
      .footer .support { justify-self: start; text-align: left; }
      .title h2 { font-size: 30px; }
    }
    @media print {
      @page {
        size: auto;
        margin: 4mm;
      }
      body {
        padding: 0;
        background: #fff;
      }
      .receipt {
        max-width: 100%;
        border-radius: 0;
        margin: 0;
        box-shadow: none;
        min-height: auto;
        border-color: rgba(201,168,76,0.16);
        padding: 8px;
      }
      .header {
        padding-bottom: 8px;
        gap: 12px;
      }
      .brand img { height: 28px; }
      .brand h1 { font-size: 24px; }
      .brand-copy .eyebrow,
      .brand-copy .subtext {
        display: none;
      }
      .meta { gap: 4px; }
      .meta .meta-line {
        font-size: 10px;
      }
      .receipt-id {
        padding: 6px 10px;
        font-size: 10px;
      }
      .title-copy .section-label {
        font-size: 9px;
      }
      .title {
        margin: 10px 0 6px;
      }
      .title h2 {
        font-size: 24px;
      }
      .title-note,
      .detail-meta {
        display: none;
      }
      .details-grid {
        gap: 6px;
        margin-top: 6px;
      }
      .detail-card {
        padding: 8px;
      }
      .detail-head {
        margin-bottom: 6px;
        padding-bottom: 5px;
      }
      .detail-head h3,
      .detail-head .mini-tag {
        font-size: 9px;
      }
      .detail-stack {
        gap: 6px;
      }
      .summary-chip {
        padding: 7px;
      }
      .route {
        gap: 6px;
        margin-top: 3px;
      }
      .billing-card {
        margin-top: 6px;
      }
      .billing-body {
        padding: 7px 9px 8px;
      }
      .billing-note {
        margin-bottom: 6px;
        font-size: 9px;
      }
      .price-table .row {
        padding: 5px 7px;
        font-size: 11px;
      }
      .row.total {
        font-size: 12px;
      }
      .total-amount {
        font-size: 13px;
      }
      .footer {
        margin-top: 6px;
        padding-top: 6px;
        gap: 6px;
        grid-template-columns: 1fr;
      }
      .footer .thanks {
        font-size: 9px;
        line-height: 1.25;
      }
      .footer .support {
        display: none;
      }
      .seal {
        margin-top: 4px;
        padding: 4px 7px;
        font-size: 7px;
      }
    }
  </style>
</head>
<body>
  <main class="receipt">
    <header class="header">
      <div class="brand">
        <img src="/dunetrip_logo_full.svg" alt="DuneTrip" />
        <div class="brand-copy">
          <p class="eyebrow">Premium travel receipt</p>
          <h1>DuneTrip</h1>
          <p class="subtext">Official booking receipt for your transfer reservation and trip summary.</p>
        </div>
      </div>
      <div class="meta">
        <p class="meta-line">Issued: ${escapeHtml(issuedAt)}</p>
        <div class="receipt-id">Receipt <span>#${escapeHtml(booking.bookingRef)}</span></div>
      </div>
    </header>

    <div class="title">
      <div class="title-copy">
        <p class="section-label">Document</p>
        <h2>Transfer Receipt</h2>
      </div>
      <span class="pill">Payment ${escapeHtml(paymentStatus)}</span>
    </div>
    <p class="title-note">This receipt summarizes the confirmed booking, trip details, and payment status for your record.</p>

    <section class="details-grid">
      <article class="detail-card">
        <div class="detail-head">
          <h3>Guest Summary</h3>
          <span class="mini-tag">Party details</span>
        </div>
        <div class="detail-stack">
          <div class="summary-grid">
            <div class="summary-chip">
              <div class="label">Passengers</div>
              <div class="value">${booking.passengerCount} guest(s)</div>
            </div>
            <div class="summary-chip">
              <div class="label">Luggage</div>
              <div class="value">${booking.luggageCount} bag(s)</div>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-copy">
              <div class="label">Vehicle Class</div>
              <div class="value">${escapeHtml(rideTypeName)}</div>
            </div>
            <div class="detail-meta">Comfort category selected for this transfer</div>
          </div>
          <div class="detail-row">
            <div class="detail-copy">
              <div class="label">Driver</div>
              <div class="value">${escapeHtml(driverName)}</div>
            </div>
            <div class="detail-meta">${booking.driverId ? escapeHtml(booking.driverId.phone) : 'Assigned at dispatch'}</div>
          </div>
        </div>
      </article>

      <article class="detail-card">
        <div class="detail-head">
          <h3>Journey Details</h3>
          <span class="mini-tag">Route summary</span>
        </div>
        <div class="route">
          <div class="route-stop">
            <div class="label">Pickup</div>
            <div class="location-value">${escapeHtml(booking.pickupLocation.name)}</div>
            <div class="location-address">${escapeHtml(booking.pickupLocation.address)}</div>
          </div>
          <div class="route-stop destination">
            <div class="label">Destination</div>
            <div class="location-value">${escapeHtml(booking.destination.name)}</div>
            <div class="location-address">${escapeHtml(booking.destination.address)}</div>
          </div>
        </div>
        <div class="detail-stack" style="margin-top: 16px;">
          <div class="detail-row">
            <div class="detail-copy">
              <div class="label">Pickup Time</div>
              <div class="value">${escapeHtml(formatDateTime(booking.pickupTime))}</div>
            </div>
            <div class="detail-meta">Scheduled transfer time</div>
          </div>
          <div class="detail-row">
            <div class="detail-copy">
              <div class="label">Booking Status</div>
              <div class="value">${escapeHtml(STATUS_LABELS[booking.status] ?? booking.status)}</div>
            </div>
            <div class="detail-meta">Current booking state</div>
          </div>
        </div>
      </article>
    </section>

    <section class="billing-card">
      <div class="billing-head">
        <h3>Payment Summary</h3>
        <span class="status">${escapeHtml(paymentStatus)}</span>
      </div>
      <div class="billing-body">
        <p class="billing-note">Below is the final charge for this transfer. The concierge service is included in your booking total.</p>
        <section class="price-table">
          <div class="row">
            <span class="row-label">Transfer Fare</span>
            <span class="row-value">${escapeHtml(formatMoney(booking.price, booking.currency || 'AED'))}</span>
          </div>
          <div class="row subtle">
            <span class="row-label">Concierge Service</span>
            <span class="row-value">Included</span>
          </div>
          <div class="row total">
            <span class="row-label">Total Charged</span>
            <span class="row-value total-amount">${escapeHtml(formatMoney(booking.price, booking.currency || 'AED'))}</span>
          </div>
        </section>
      </div>
    </section>

    <footer class="footer">
      <div>
        <p class="thanks">Thank you for choosing DuneTrip premium transfer services. We appreciate the chance to host your journey and we're here if you need support.</p>
        <div class="seal">Verified booking record</div>
      </div>
      <div class="support">
        <strong>Support</strong>
        <span>concierge@dunetrip.ae</span>
        <span>+971 50 000 0000</span>
        <span>dunetrip.ae</span>
      </div>
    </footer>
  </main>
</body>
</html>`
}

export default function TransferDetailPage() {
  const params      = useParams()
  const searchParams = useSearchParams()
  const isSuccess   = searchParams.get('success') === '1'
  const { success: toastSuccess, error: toastError } = useToast()

  const [booking,  setBooking]  = useState<TransferBooking | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)
  const [isSendingReceipt, setIsSendingReceipt] = useState(false)

  useEffect(() => {
    if (!params.id) return
    api.get<{ success: boolean; data: TransferBooking }>(`/api/transfers/${params.id}`)
      .then(r  => setBooking(r.data))
      .catch(e => setError(e.message))
      .finally(()=> setLoading(false))
  }, [params.id])

  if (loading) return (
    <div className="min-h-screen bg-navy pt-28 pb-16 px-4 max-w-3xl mx-auto">
      <SkeletonBookingCard />
    </div>
  )

  if (error || !booking) return (
    <div className="min-h-screen bg-navy flex items-center justify-center">
      <div className="text-center">
        <p className="text-sand/50 mb-4">{error ?? 'Booking not found'}</p>
        <Link href="/dashboard/bookings" className="btn-secondary px-6 py-2.5">← My Bookings</Link>
      </div>
    </div>
  )

  const handleSendReceipt = async () => {
    if (isSendingReceipt) return
    setIsSendingReceipt(true)
    try {
      const res = await api.post<{ success: boolean; message: string; data: { sentTo: string } }>(
        `/api/transfers/${booking._id}/receipt`,
        {}
      )
      toastSuccess(res.message || 'Receipt sent to your email')
    } catch (e) {
      toastError(e instanceof Error ? e.message : 'Failed to send receipt')
    } finally {
      setIsSendingReceipt(false)
    }
  }

  return (
    <div className="min-h-screen bg-navy pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">

        {/* Success banner */}
        {isSuccess && (
          <div className="glass rounded-xl p-5 border border-emerald-500/30 bg-emerald-500/8 mb-6 animate-fadeUp flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xl flex-shrink-0">✓</div>
            <div>
              <p className="text-emerald-300 font-semibold">Booking Confirmed!</p>
              <p className="text-emerald-300/60 text-sm">Your transfer has been successfully booked. Check your email for details.</p>
            </div>
          </div>
        )}

        {/* Booking Ref Header */}
        <div className="glass-dark rounded-xl3 border border-gold/20 p-6 lg:p-8 mb-6 animate-fadeUp">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div>
              <p className="text-sand/40 text-xs uppercase tracking-wider mb-1">Booking Reference</p>
              <p className="font-display text-2xl text-gold tracking-widest">{booking.bookingRef}</p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <JourneyTimeline status={booking.status} />
        </div>

        {/* Concierge Action Hub */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 animate-fadeUp">
          <a href="https://wa.me/971500000000" target="_blank" className="glass rounded-xl p-4 flex items-center gap-4 hover:border-emerald-500/40 transition-all group">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-xl">💬</div>
            <div>
              <p className="text-sand font-bold text-sm group-hover:text-emerald-400 transition-colors">WhatsApp Concierge</p>
              <p className="text-sand/40 text-[10px] uppercase font-bold tracking-widest">24/7 Priority Support</p>
            </div>
          </a>
          <button
            type="button"
            onClick={handleSendReceipt}
            disabled={isSendingReceipt}
            className="glass rounded-xl p-4 flex items-center gap-4 hover:border-gold/40 transition-all group disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-xl">🧾</div>
            <div>
              <p className="text-sand font-bold text-sm">{isSendingReceipt ? 'Sending Receipt...' : 'Email Receipt'}</p>
              <p className="text-sand/40 text-[10px] uppercase font-bold tracking-widest">Sent to your inbox</p>
            </div>
          </button>
        </div>

        {/* Transfer Details */}
        <div className="glass rounded-xl2 border border-gold/15 p-6 mb-6 animate-fadeUp">
          <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-5">Transfer Details</p>
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-gold/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </div>
              <div>
                <p className="text-sand/40 text-xs uppercase mb-0.5">Pickup</p>
                <p className="text-sand font-medium">{booking.pickupLocation.name}</p>
                <p className="text-sand/50 text-sm">{booking.pickupLocation.address}</p>
              </div>
            </div>

            <div className="ml-4 border-l border-dashed border-gold/20 pl-4 py-1 relative">
              <div className="absolute -left-[5px] top-0 bottom-0 w-2 flex flex-col items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-gold/30" />
                <div className="flex-1 w-px border-l border-dashed border-gold/20" />
                <div className="w-1.5 h-1.5 rounded-full bg-gold/30" />
              </div>
              <p className="text-sand/40 text-xs">
                {new Date(booking.pickupTime).toLocaleString('en-AE', { dateStyle: 'full', timeStyle: 'short' })}
              </p>
              {booking.flightNumber && (
                <p className="text-gold/70 text-xs mt-0.5 font-bold tracking-wide">✈ Flight {booking.flightNumber}</p>
              )}
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-gold/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>
              </div>
              <div>
                <p className="text-sand/40 text-xs uppercase mb-0.5">Destination</p>
                <p className="text-sand font-medium">{booking.destination.name}</p>
                <p className="text-sand/50 text-sm">{booking.destination.address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trip Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 animate-fadeUp">
          {[
            { label: 'Vehicle',     value: (booking.rideTypeId as { name?: string })?.name ?? '—' },
            { label: 'Passengers',  value: `${booking.passengerCount} pax` },
            { label: 'Luggage',     value: `${booking.luggageCount} bags` },
            { label: 'Total Price', value: `AED ${booking.price.toFixed(2)}` },
          ].map(item => (
            <div key={item.label} className="glass rounded-xl p-4 text-center">
              <p className="text-sand/40 text-xs uppercase tracking-wider mb-1">{item.label}</p>
              <p className={`font-display text-lg ${item.label === 'Total Price' ? 'text-gold' : 'text-sand'}`}>{item.value}</p>
            </div>
          ))}
        </div>

        {/* Driver Info */}
        {booking.driverId && (
          <div className="glass rounded-xl3 border border-gold/15 p-6 lg:p-8 mb-6 animate-fadeUp overflow-hidden relative">
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-gold/10 text-gold text-[10px] font-bold uppercase tracking-[0.2em] rounded-bl-xl border-l border-b border-gold/20">
              Verified Driver
            </div>
            <p className="text-gold text-xs uppercase tracking-widest font-bold mb-6">Your DuneTrip Professional</p>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gold/10 flex items-center justify-center text-3xl border border-gold/20 overflow-hidden shadow-2xl">
                  {(booking.driverId as any)?.avatar ? (
                    <img src={(booking.driverId as any).avatar} className="w-full h-full object-cover" alt="driver" />
                  ) : '👤'}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-navy border-2 border-gold flex items-center justify-center text-gold shadow-lg">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                </div>
              </div>
              <div className="flex-1 text-center sm:text-left space-y-4">
                <div>
                  <h3 className="text-2xl font-display text-sand mb-1">{(booking.driverId as any)?.name}</h3>
                  <p className="text-gold font-bold text-xs uppercase tracking-widest bg-gold/5 px-2 py-0.5 rounded inline-block">Chief Op·Specialist</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-sand/30 tracking-widest">Contact</p>
                    <p className="text-sm text-sand font-mono">{(booking.driverId as any)?.phone || '+971 -- --- ----'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-sand/30 tracking-widest">Rating</p>
                    <p className="text-sm text-sand">⭐ 4.9 <span className="opacity-30 text-[10px]">(84 trips)</span></p>
                  </div>
                </div>
                <div className="pt-2">
                   <a href={`tel:${(booking.driverId as any)?.phone}`} className="btn-secondary py-2 px-6 text-xs inline-flex items-center gap-2">
                     <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                     Call Driver
                   </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 animate-fadeUp">
          <Link href="/dashboard/bookings" className="btn-secondary flex-1 text-center py-3">
            ← All Bookings
          </Link>
          <Link href="/transfers/book" className="btn-primary flex-1 text-center py-3">
            Book Another Transfer
          </Link>
        </div>
      </div>
    </div>
  )
}



