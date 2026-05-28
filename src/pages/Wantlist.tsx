import { useState, useEffect, useCallback } from 'react'
import { Heart, Disc3 } from 'lucide-react'
import { fetchWantlist } from '../lib/discogs'
import { useCredentials } from '../contexts/CredentialsContext'
import { AlbumCard } from '../components/AlbumCard'
import { RecordSpinner } from '../components/RecordSpinner'
import type { WantlistEntry } from '../lib/types'

export function WantlistPage() {
  const { credentials } = useCredentials()
  const username = credentials.username

  const [wants, setWants] = useState<WantlistEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(
    async (pg: number, append = false) => {
      if (!username) return
      if (pg === 1) setLoading(true)
      else setLoadingMore(true)
      setError(null)
      try {
        const data = await fetchWantlist(username, pg, 48)
        setWants(prev => (append ? [...prev, ...data.wants] : data.wants))
        setTotalPages(data.pagination.pages)
        setTotalItems(data.pagination.items)
        setPage(pg)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Failed to load wantlist')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [username]
  )

  useEffect(() => {
    setWants([])
    load(1)
  }, [load])

  const filtered = wants.filter(w => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    const title = w.basic_information.title.toLowerCase()
    const artist = w.basic_information.artists?.map(a => a.name).join(' ').toLowerCase() ?? ''
    return title.includes(q) || artist.includes(q)
  })

  if (!username) {
    return (
      <div className="empty-state" style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}>
        <Disc3 size={48} color="var(--text-muted)" strokeWidth={1} style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)' }}>No username configured.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: 'calc(var(--nav-height) + 1.5rem) 1.5rem 3rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
          <Heart size={18} color="var(--accent)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Wantlist
          </h1>
        </div>
        {totalItems > 0 && (
          <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
            {totalItems.toLocaleString()} records
          </p>
        )}
      </div>

      {/* Search */}
      <div className="input-icon-wrap" style={{ marginBottom: '1.5rem', maxWidth: 400 }}>
        <svg className="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          className="input"
          placeholder="Search your wantlist…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading && <RecordSpinner label="Loading wantlist…" />}

      {error && (
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {!loading && (
        <>
          {filtered.length === 0 && !error ? (
            <div className="empty-state">
              <Heart size={48} color="var(--text-muted)" strokeWidth={1} style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: 'var(--text-secondary)' }}>
                {search ? 'No results match your search.' : 'Your wantlist is empty.'}
              </p>
            </div>
          ) : (
            <div className="album-grid">
              {filtered.map((entry, i) => (
                <AlbumCard key={entry.id} entry={entry} index={i} variant="wantlist" />
              ))}
            </div>
          )}

          {page < totalPages && !loadingMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
              <button className="btn btn-ghost" onClick={() => load(page + 1, true)}>
                Load more
              </button>
            </div>
          )}

          {loadingMore && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
              <RecordSpinner size={36} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
