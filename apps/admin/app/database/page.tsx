'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Modal from '@/components/ui/Modal'

async function apiFetch(path: string) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
  return res.json()
}

interface CollectionSummary {
  name: string
  count: number
}

interface DbDoc {
  _id?: string
  [key: string]: unknown
}

interface PaginationState {
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

const EMPTY_PAGINATION: PaginationState = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
}

export default function AdminDatabasePage() {
  const [collections, setCollections] = useState<CollectionSummary[]>([])
  const [selectedCollection, setSelectedCollection] = useState('')
  const [documents, setDocuments] = useState<DbDoc[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationState>(EMPTY_PAGINATION)
  const [selectedDoc, setSelectedDoc] = useState<DbDoc | null>(null)

  const loadCollections = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFetch('/api/database')
      const nextCollections = res.data?.collections ?? []
      setCollections(nextCollections)
      if (!selectedCollection && nextCollections.length > 0) {
        setSelectedCollection(nextCollections[0].name)
      }
    } catch {
      setError('Failed to load database collections')
    } finally {
      setLoading(false)
    }
  }, [selectedCollection])

  const loadDocuments = useCallback(async () => {
    if (!selectedCollection) return
    setLoading(true)
    setError(null)
    try {
      const res = await apiFetch(`/api/database?collection=${encodeURIComponent(selectedCollection)}&page=${page}&limit=20`)
      setCollections(res.data?.collections ?? [])
      setDocuments(res.data?.documents ?? [])
      setPagination(res.data?.pagination ?? EMPTY_PAGINATION)
    } catch {
      setError('Failed to load collection data')
    } finally {
      setLoading(false)
    }
  }, [page, selectedCollection])

  useEffect(() => { loadCollections() }, [loadCollections])
  useEffect(() => { loadDocuments() }, [loadDocuments])
  useEffect(() => { setPage(1) }, [selectedCollection])

  const selectedSummary = collections.find(item => item.name === selectedCollection)

  const previewKeys = useMemo(() => {
    const firstDoc = documents[0]
    if (!firstDoc) return []
    return Object.keys(firstDoc).slice(0, 6)
  }, [documents])

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="page-header">
        <div>
          <p className="admin-kicker mb-1.5">Database Explorer</p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">All Collections</h1>
          <p className="admin-subtle text-sm">
            Read-only visibility into every collection and document in MongoDB.
          </p>
        </div>
        <div className="admin-toolbar">
          <div className="admin-chip">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{collections.length} collections</span>
          </div>
          {selectedSummary && (
            <div className="admin-chip">
              <span className="text-gold">{selectedSummary.name}</span>
              <span>{selectedSummary.count} docs</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[280px_minmax(0,1fr)] gap-6">
        <div className="admin-panel p-4 space-y-2">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs uppercase tracking-[0.16em] text-sand/30">Collections</p>
            <button onClick={loadCollections} className="btn-secondary text-xs py-1.5 px-3">Refresh</button>
          </div>
          {collections.map(collection => {
            const active = selectedCollection === collection.name
            return (
              <button
                key={collection.name}
                onClick={() => setSelectedCollection(collection.name)}
                className="w-full text-left rounded-xl px-3.5 py-3 transition-all"
                style={{
                  background: active ? 'linear-gradient(135deg, rgba(201,168,76,0.16) 0%, rgba(201,168,76,0.08) 100%)' : 'rgba(255,255,255,0.02)',
                  border: `1px solid ${active ? 'rgba(201,168,76,0.28)' : 'rgba(201,168,76,0.08)'}`,
                  color: active ? '#c9a84c' : 'rgba(240,230,208,0.7)',
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{collection.name}</span>
                  <span className="text-xs opacity-75">{collection.count}</span>
                </div>
              </button>
            )
          })}
        </div>

        <div className="space-y-4">
          <div className="admin-panel p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-sand/30">Selected Collection</p>
                <h2 className="font-display text-2xl text-sand">{selectedCollection || 'Choose a collection'}</h2>
              </div>
              {selectedSummary && (
                <div className="admin-chip">
                  <span className="text-gold">{selectedSummary.count}</span>
                  <span>Total documents</span>
                </div>
              )}
            </div>
          </div>

          <div className="admin-panel p-4">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
              </div>
            ) : error ? (
              <div className="py-12 text-center text-red-300">{error}</div>
            ) : documents.length === 0 ? (
              <div className="py-12 text-center text-sand/40">No documents found in this collection.</div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc, index) => (
                  <button
                    key={String(doc._id ?? index)}
                    onClick={() => setSelectedDoc(doc)}
                    className="w-full text-left rounded-xl p-4 transition-all"
                    style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(201,168,76,0.08)' }}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <p className="text-sm font-semibold text-sand truncate">{String(doc._id ?? `Document ${index + 1}`)}</p>
                      <span className="text-[11px] uppercase tracking-[0.16em] text-gold">View JSON</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {previewKeys.map(key => (
                        <div key={key} className="rounded-lg px-3 py-2" style={{ background: 'rgba(255,255,255,0.02)' }}>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-sand/30 mb-1">{key}</p>
                          <p className="text-xs text-sand/75 break-words">
                            {typeof doc[key] === 'object' ? JSON.stringify(doc[key]) : String(doc[key] ?? '—')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-sand/35">Page {pagination.page} of {pagination.totalPages}</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={!pagination.hasPrevPage} className="btn-secondary text-xs py-1.5 px-3">
                  Prev
                </button>
                <button onClick={() => setPage(p => p + 1)} disabled={!pagination.hasNextPage} className="btn-secondary text-xs py-1.5 px-3">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={!!selectedDoc} onClose={() => setSelectedDoc(null)} title="Document JSON" size="xl">
        <pre className="overflow-auto rounded-xl p-4 text-xs leading-6"
          style={{
            background: 'rgba(3,8,20,0.65)',
            border: '1px solid rgba(201,168,76,0.1)',
            color: 'rgba(240,230,208,0.82)',
            maxHeight: '65vh',
          }}>
          {selectedDoc ? JSON.stringify(selectedDoc, null, 2) : ''}
        </pre>
      </Modal>
    </div>
  )
}
