'use client'

import { useCallback, useEffect, useState, useRef } from 'react'

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  })
  return res.json()
}

interface MediaAsset {
  _id: string
  filename: string
  url: string
  alt: string
  caption?: string
  tags: string[]
  createdAt: string
}

export default function MediaPage() {
  const [media, setMedia] = useState<MediaAsset[]>([])
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [altText, setAltText] = useState('')
  const [tags, setTags] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(true)

  const loadMedia = useCallback(async () => {
    setLoading(true)
    const res = await apiFetch('/api/media?limit=100')
    if (res.success) setMedia(res.data)
    setLoading(false)
  }, [])

  const uploadMedia = async () => {
    if (!selectedFile) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', selectedFile)
      fd.append('alt', altText)
      fd.append('tags', tags)
      const res = await fetch('/api/media', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.success) {
        setMedia(prev => [data.data, ...prev])
        setSelectedFile(null)
        setAltText('')
        setTags('')
        if (fileRef.current) fileRef.current.value = ''
      }
    } catch {
      // ignore
    }
    setUploading(false)
  }

  const deleteMedia = async (id: string) => {
    const res = await fetch(`/api/media?id=${id}`, { method: 'DELETE' })
    const data = await res.json()
    if (data.success) setMedia(prev => prev.filter(m => m._id !== id))
  }

  useEffect(() => {
    loadMedia()
  }, [loadMedia])

  return (
    <div className="admin-page animate-fadeUp space-y-6">
      <div className="page-header">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold mb-1.5" style={{ color: 'rgba(201,168,76,0.7)' }}>
            Media Library
          </p>
          <h1 className="font-display text-4xl text-sand leading-none mb-1">Site Media</h1>
          <p className="text-sm" style={{ color: 'rgba(240,230,208,0.4)' }}>
            Upload and manage images for homepage, sections, OG images. Cloudinary-powered.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={loadMedia} className="btn-secondary py-2 px-5">
            Refresh
          </button>
        </div>
      </div>

      <section className="glass rounded-xl2 border border-gold/15 p-6">
        <h2 className="font-display text-2xl text-sand mb-6">Upload New Image</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs uppercase tracking-wider text-sand/50 mb-2">File</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
              className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-gold/10 file:text-gold hover:file:bg-gold/20 file:cursor-pointer border border-gold/15 rounded-xl px-4 py-3 bg-white/5 text-sand"
            />
            {selectedFile && (
              <p className="text-xs mt-1" style={{ color: 'rgba(240,230,208,0.6)' }}>{selectedFile.name}</p>
            )}
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-sand/50 mb-2">Alt Text</label>
            <input
              type="text"
              value={altText}
              onChange={e => setAltText(e.target.value)}
              placeholder="Describe the image..."
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-sand/50 mb-2">Tags (comma sep)</label>
            <input
              type="text"
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="hero, banner, homepage"
              className="input-field"
            />
          </div>
        </div>
        <button
          onClick={uploadMedia}
          disabled={!selectedFile || uploading}
          className="mt-4 btn-primary px-8 py-3"
        >
          {uploading ? 'Uploading...' : 'Upload Image'}
        </button>
      </section>

      <section className="glass rounded-xl2 border border-gold/15 p-6">
        {loading ? (
          <div className="text-center py-20 text-sand/40">Loading media…</div>
        ) : media.length === 0 ? (
          <div className="text-center py-20 text-sand/40">
            <p className="text-2xl mb-4">🖼️</p>
            <p>No media yet. Upload your first image!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {media.map(m => (
              <div key={m._id} className="group relative rounded-xl overflow-hidden bg-white/5 border border-gold/10 hover:border-gold/30 transition-all">
                <img src={m.url} alt={m.alt} className="w-full h-48 object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-3 left-3 right-3 text-white text-xs">
                  <p className="font-medium truncate">{m.filename}</p>
                  <p className="opacity-75">{m.tags.join(', ')}</p>
                </div>
                <button
                  onClick={() => deleteMedia(m._id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-red-500/90 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center transition-all"
                >
                  ×
                </button>
                <button
                  className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 bg-gold/90 hover:bg-gold text-sand-dark w-8 h-8 rounded-full flex items-center justify-center transition-all text-xs font-bold"
                  onClick={() => navigator.clipboard?.writeText(JSON.stringify({ url: m.url, alt: m.alt, caption: m.caption }))}
                  title="Copy JSON"
                >
                  📋
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
