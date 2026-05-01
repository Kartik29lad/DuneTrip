'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { LayoutGrid, List } from 'lucide-react'

export interface Column<T> {
  key: keyof T | string
  label: string
  render?: (row: T) => React.ReactNode
  className?: string
}

export interface StatCard {
  label: string
  value: number | string
  color?: 'gold' | 'green' | 'blue' | 'red' | 'purple' | 'orange' | 'sand'
  icon?: string
}

export interface FilterPreset {
  label: string
  key: string
}

interface DataTableProps<T extends { _id: string }> {
  columns: Column<T>[]
  data: T[]
  loading: boolean
  error?: string | null
  emptyMessage?: string
  emptyIcon?: string
  onRowClick?: (row: T) => void
  total?: number
  page?: number
  onPageChange?: (p: number) => void
  limit?: number
  sortableKeys?: string[]
  sortKey?: string
  sortDir?: 'asc' | 'desc'
  onSort?: (key: string) => void
  // Phase 2 additions
  stats?: StatCard[]
  filterPresets?: FilterPreset[]
  activePreset?: string
  onPresetChange?: (key: string) => void
  onRefresh?: () => void
  liveRefresh?: boolean
  liveInterval?: number // seconds, default 60
  csvFilename?: string
  selectedIds?: Set<string>
  onSelectAll?: (checked: boolean) => void
  onSelectRow?: (id: string, checked: boolean) => void
  title?: string
  // Multi-Layout support
  renderGridItem?: (row: T) => React.ReactNode
  defaultView?: 'list' | 'grid'
}

const STAT_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  gold:   { bg: 'rgba(201,168,76,0.1)',  border: 'rgba(201,168,76,0.3)',  text: '#e4c06e', glow: 'rgba(201,168,76,0.12)' },
  green:  { bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.3)',   text: '#86efac', glow: 'rgba(34,197,94,0.08)' },
  blue:   { bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.3)',  text: '#93c5fd', glow: 'rgba(96,165,250,0.08)' },
  red:    { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   text: '#fca5a5', glow: 'rgba(239,68,68,0.08)' },
  purple: { bg: 'rgba(168,85,247,0.1)',  border: 'rgba(168,85,247,0.3)',  text: '#d8b4fe', glow: 'rgba(168,85,247,0.08)' },
  orange: { bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.3)',  text: '#fdba74', glow: 'rgba(249,115,22,0.08)' },
  sand:   { bg: 'rgba(240,230,208,0.1)', border: 'rgba(240,230,208,0.3)', text: '#f0e6d0', glow: 'rgba(240,230,208,0.12)' },
}

/**
 * Fallback grid item for when no custom renderer is provided
 */
function DefaultGridCard<T extends { _id: string }>({ row, columns, onRowClick }: { row: T, columns: Column<T>[], onRowClick?: (row: T) => void }) {
  return (
    <div 
      onClick={() => onRowClick?.(row)}
      className={`glass-dark p-6 rounded-[2rem] border border-white/5 space-y-4 hover:border-gold/30 hover:bg-gold/5 transition-all group ${onRowClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex justify-between items-start">
        <div className="w-10 h-10 rounded-2xl bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-all">
          <span className="text-xl font-bold">{(row as any).name?.[0] || (row as any)._id?.[0]}</span>
        </div>
        <div className="text-[9px] uppercase tracking-widest text-sand/20 font-black">Record Profile</div>
      </div>
      <div className="space-y-2">
        {columns.slice(0, 3).map(col => (
          <div key={col.key as string}>
            <p className="text-[10px] uppercase tracking-tighter text-sand/40 font-bold">{col.label}</p>
            <div className="text-sand-light text-sm truncate">
              {col.render ? col.render(row) : String((row as any)[col.key] ?? '—')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DataTable<T extends { _id: string }>({
  columns,
  data,
  loading,
  error,
  emptyMessage = 'No data found.',
  emptyIcon = '📑',
  onRowClick,
  total = 0,
  page = 1,
  onPageChange,
  limit = 15,
  sortableKeys,
  sortKey,
  sortDir = 'asc',
  onSort,
  stats,
  filterPresets,
  activePreset,
  onPresetChange,
  onRefresh,
  liveRefresh = false,
  liveInterval = 60,
  csvFilename = 'export',
  selectedIds,
  onSelectAll,
  onSelectRow,
  title,
  renderGridItem,
  defaultView = 'list',
}: DataTableProps<T>) {
  const totalPages = Math.ceil(total / limit)
  const [isLive, setIsLive] = useState(liveRefresh)
  const [countdown, setCountdown] = useState(liveInterval)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Layout preference persistence
  const [view, setView] = useState<'list' | 'grid'>(defaultView)
  const STORAGE_KEY = `dt_view_${title || 'default'}`

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as any
    if (saved === 'list' || saved === 'grid') setView(saved)
  }, [STORAGE_KEY])

  const toggleView = (v: 'list' | 'grid') => {
    setView(v)
    localStorage.setItem(STORAGE_KEY, v)
  }

  // Live refresh countdown
  useEffect(() => {
    if (isLive && onRefresh) {
      intervalRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            onRefresh()
            return liveInterval
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setCountdown(liveInterval)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [isLive, onRefresh, liveInterval])

  // CSV Export
  const exportCSV = useCallback(() => {
    const headers = columns.filter(c => c.key !== 'actions').map(c => c.label)
    const rows = data.map(row =>
      columns
        .filter(c => c.key !== 'actions')
        .map(c => {
          const val = (row as Record<string, unknown>)[c.key as string]
          return `"${String(val ?? '').replace(/"/g, '""')}"`
        })
        .join(',')
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${csvFilename}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [columns, data, csvFilename])

  const allSelected = data.length > 0 && selectedIds && data.every(r => selectedIds.has(r._id))
  const hasBulkSelect = !!(selectedIds && onSelectAll && onSelectRow)

  const effectiveColumns = hasBulkSelect
    ? [{ key: '__select__', label: '' } as Column<T>, ...columns]
    : columns

  return (
    <div className="animate-fadeUp space-y-4">

      {/* ── Stat Cards ── */}
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl px-4 py-3 border border-white/5 bg-white/[0.02] flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-xl skeleton grayscale opacity-20" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-12 skeleton rounded" />
                  <div className="h-3 w-16 skeleton rounded opacity-50" />
                </div>
              </div>
            ))
          ) : (
            stats.map((s, i) => {
              const c = STAT_COLORS[s.color ?? 'gold'] || STAT_COLORS.gold
              return (
                <div
                  key={i}
                  className="rounded-2xl px-4 py-3 flex items-center gap-3 transition-all hover:-translate-y-0.5"
                  style={{ background: c.bg, border: `1px solid ${c.border}`, boxShadow: `0 0 20px ${c.glow}` }}
                >
                  {s.icon && <span className="text-2xl">{s.icon}</span>}
                  <div>
                    <p className="text-lg font-bold font-display leading-none" style={{ color: c.text }}>{s.value}</p>
                    <p className="text-[10px] uppercase tracking-widest mt-0.5" style={{ color: 'rgba(240,230,208,0.45)' }}>{s.label}</p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* ── Filter Presets ── */}
      {filterPresets && filterPresets.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-bold uppercase tracking-widest text-sand/20 mr-1">Quick View:</span>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-7 w-20 skeleton rounded-full opacity-20"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))
          ) : (
            filterPresets.map(p => (
              <button
                key={p.key}
                onClick={() => onPresetChange?.(p.key)}
                className={`filter-pill ${activePreset === p.key ? 'active' : ''}`}
              >
                {p.label}
              </button>
            ))
          )}
        </div>
      )}

      {/* ── Table Wrapper ── */}
      <div className="admin-table-wrapper">
        {/* Table Top Bar */}
        <div className="admin-table-top">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-gold/80 shadow-[0_0_8px_rgba(201,168,76,0.6)]" />
            <p className="text-[11px] uppercase tracking-[0.16em]" style={{ color: 'rgba(240,230,208,0.4)' }}>
              {title ?? 'DuneTrip Data View'}
            </p>
            {!loading && !error && total > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-gold/10 border border-gold/20 text-gold/70">
                {total} {total === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>

          {/* Top-right actions */}
          <div className="flex items-center gap-2">
            {/* Bulk count */}
            {hasBulkSelect && selectedIds && selectedIds.size > 0 && (
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-gold/15 border border-gold/30 text-gold font-bold">
                {selectedIds.size} selected
              </span>
            )}

            {/* CSV Export */}
            {data.length > 0 && (
              <button
                onClick={exportCSV}
                title="Export CSV"
                className="flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-xl border border-white/10 text-sand/50 hover:text-gold hover:border-gold/30 transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                CSV
              </button>
            )}

            {/* Live Refresh toggle */}
            {onRefresh && (
              <button
                onClick={() => setIsLive(l => !l)}
                title={isLive ? `Live — refreshing in ${countdown}s` : 'Enable live refresh'}
                className={`flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-xl border transition-all ${
                  isLive
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-white/10 text-sand/40 hover:border-gold/20 hover:text-sand/60'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-sand/20'}`} />
                {isLive ? `Live ${countdown}s` : 'Live'}
              </button>
            )}

            {/* Layout Toggle */}
            <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/5 ml-1">
              <button
                onClick={() => toggleView('list')}
                title="List View"
                className={`w-7 h-7 flex items-center justify-center rounded-lg transition-all ${view === 'list' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/20' : 'text-sand/40 hover:text-sand/70'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => toggleView('grid')}
                title="Grid View"
                className={`w-7 h-7 flex items-center justify-center rounded-lg transition-all ${view === 'grid' ? 'bg-gold text-navy-dark shadow-lg shadow-gold/20' : 'text-sand/40 hover:text-sand/70'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            {/* Manual Refresh */}
            {onRefresh && (
              <button
                onClick={() => { onRefresh(); setCountdown(liveInterval) }}
                title="Refresh"
                className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/10 text-sand/40 hover:text-gold hover:border-gold/30 transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* content area */}
        {view === 'grid' && !error && data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fadeUp pb-8">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="glass-dark h-48 rounded-[2rem] border border-white/5 skeleton opacity-20" />
              ))
            ) : (
              data.map(row => (
                <div key={row._id} className="animate-fadeUp">
                  {renderGridItem 
                    ? renderGridItem(row) 
                    : <DefaultGridCard row={row} columns={columns} onRowClick={onRowClick} />
                  }
                </div>
              ))
            )}
          </div>
        ) : (
          /* Table Scroller (List View) */
          <div className="admin-table-scroller overflow-x-auto" style={{ overflowY: 'visible' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  {effectiveColumns.map(col => {
                    if (col.key === '__select__') {
                      return (
                        <th key="__select__" className="w-10 text-center">
                          <input
                            type="checkbox"
                            checked={!!allSelected}
                            onChange={e => onSelectAll?.(e.target.checked)}
                            className="w-4 h-4 accent-gold rounded"
                            aria-label="Select all"
                          />
                        </th>
                      )
                    }
                    return (
                      <th key={col.key as string} className={col.className ?? ''}>
                        {sortableKeys?.includes(col.key as string) && onSort ? (
                          <button
                            className="flex items-center gap-1 text-left w-full hover:text-gold/100 transition-colors"
                            onClick={() => onSort(col.key as string)}
                          >
                            <span>{col.label}</span>
                            {sortKey === col.key && (
                              <span className="text-[11px] text-gold" aria-hidden>{sortDir === 'asc' ? '↑' : '↓'}</span>
                            )}
                          </button>
                        ) : col.label}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: limit > 12 ? 10 : 8 }).map((_, i) => (
                    <tr key={i} className="border-b border-white/[0.02]">
                      {effectiveColumns.map((col, ci) => (
                        <td key={col.key as string} className="py-4 px-4 overflow-hidden">
                          <div
                            className={`skeleton h-4 rounded-md transition-all ${ci === 0 ? 'w-full' : 'w-2/3'} ${i % 2 === 0 ? 'opacity-30' : 'opacity-20'}`}
                            style={{
                              maxWidth: ci === 0 ? '240px' : '120px',
                              minWidth: ci === 0 ? '120px' : '60px',
                              width: ci === 0 ? `${70 + (i * 13) % 30}%` : `${50 + (i * 17) % 40}%`,
                              animationDelay: `${i * 0.05}s`
                            }}
                          />
                          {ci === 0 && (
                            <div className="mt-2 h-2.5 w-24 skeleton rounded-md opacity-10" style={{ animationDelay: `${i * 0.05 + 0.1}s` }} />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : error ? (
                  <tr>
                    <td colSpan={effectiveColumns.length} className="py-16 text-center">
                      <p className="text-4xl mb-3">⚠️</p>
                      <p className="text-red-400/80 text-sm font-medium">{error}</p>
                      {onRefresh && (
                        <button onClick={onRefresh} className="mt-4 text-xs px-4 py-2 rounded-xl border border-red-400/30 text-red-400/70 hover:text-red-400 hover:border-red-400/50 transition-all">
                          Retry
                        </button>
                      )}
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={effectiveColumns.length} className="py-20 text-center">
                      <p className="text-5xl mb-4 opacity-40">{emptyIcon}</p>
                      <p className="text-sand/40 text-sm font-medium">{emptyMessage}</p>
                      <p className="text-sand/20 text-xs mt-1">Try adjusting your filters</p>
                    </td>
                  </tr>
                ) : (
                  data.map(row => (
                    <tr
                      key={row._id}
                      onClick={() => onRowClick?.(row)}
                      className={`${onRowClick ? 'clickable' : ''} group/row transition-all`}
                      style={{ position: 'relative' }}
                    >
                      {effectiveColumns.map(col => {
                        if (col.key === '__select__') {
                          return (
                            <td key="__select__" className="w-10 text-center" onClick={e => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={selectedIds?.has(row._id) ?? false}
                                onChange={e => onSelectRow?.(row._id, e.target.checked)}
                                className="w-4 h-4 accent-gold rounded"
                                aria-label={`Select row`}
                              />
                            </td>
                          )
                        }
                        return (
                          <td key={col.key as string} className={col.className ?? ''}>
                            {col.render
                              ? col.render(row)
                              : String((row as Record<string, unknown>)[col.key as string] ?? '—')}
                          </td>
                        )
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && onPageChange && (
          <div className="flex items-center justify-between border-t border-gold/10 px-5 py-3">
            <p className="text-xs text-sand/30">
              Showing {((page - 1) * limit) + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="pagination-btn"
              >
                ‹
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const p = totalPages <= 5
                  ? i + 1
                  : page <= 3
                    ? i + 1
                    : page >= totalPages - 2
                      ? totalPages - 4 + i
                      : page - 2 + i
                return (
                  <button
                    key={p}
                    onClick={() => onPageChange(p)}
                    className={`pagination-btn ${p === page ? 'active' : ''}`}
                  >
                    {p}
                  </button>
                )
              })}
              <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
                className="pagination-btn"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
