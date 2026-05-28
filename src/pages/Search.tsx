import { useState, useCallback, useRef } from 'react'
import { Search as SearchIcon, Disc3 } from 'lucide-react'
import { searchDiscogs } from '../lib/discogs'
import { AlbumCard } from '../components/AlbumCard'
import { RecordSpinner } from '../components/RecordSpinner'
import type { SearchResult } from '../lib/types'

const TYPE_FILTERS = [
  { value: 'release', label: 'Releases' },
  { value: 'master', label: 'Masters' },
  { value: 'artist', label: 'Artists' },
] as const

type SearchType = (typeof TYPE_FILTERS)[number]['value']

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<SearchType>('release')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalItems, setTotalItems] = useState(0)
  const [searched, setSearched] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  const doSearch = useCallback(
    async (q: string, pg: number, t: SearchType, append = false) => {
      if (!q.trim()) return
      if (pg === 1) setLoading(true)
      else setLoadingMore(true)
      setError(null)
      try {
        const data = await searchDiscogs(q, pg, t)
        setResults(prev => (append ? [...prev, ...data.results] : data.results))
        setTotalPages(data.pagination.pages)
        setTotalItems(data.pagination.items)
        setPage(pg)
        setSearched(true)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Search failed')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    []
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setResults([])
    doSearch(query, 1, type, false)
  }

  return (
    <div style={{ padding: 'calc(var(--nav-height) + 1.5rem) 1.5rem 3rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
          <SearchIcon size={18} color="var(--accent)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
            Search
          </h1>
        </div>
        <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
          Discogs database
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: '1.25rem', display: 'flex', gap: '0.75rem', maxWidth: 640 }}>
        <div className="input-icon-wrap" style={{ flex: 1 }}>
          <SearchIcon size={15} className="icon" />
          <input
            ref={inputRef}
            type="text"
            className="input"
            placeholder="Artist, album, label…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={!query.trim() || loading}>
          Search
        </button>
      </form>

      {/* Type filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TYPE_FILTERS.map(f => (
          <button
            key={f.value}
            className={`filter-chip${type === f.value ? ' active' : ''}`}
            onClick={() => {
              setType(f.value)
              if (searched) doSearch(query, 1, f.value, false)
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Result count */}
      {totalItems > 0 && !loading && (
        <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '1rem', letterSpacing: '0.04em' }}>
          {totalItems.toLocaleString()} results
        </p>
      )}

      {loading && <RecordSpinner label="Searching…" />}

      {error && (
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {!loading && !searched && (
        <div className="empty-state">
          <Disc3 size={64} color="var(--text-muted)" strokeWidth={0.75} style={{ margin: '0 auto 1.5rem' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 500 }}>Search the Discogs database</p>
          <p style={{ fontSize: '0.85rem', marginTop: 8, color: 'var(--text-muted)' }}>Find releases, masters, and artists</p>
        </div>
      )}

      {!loading && searched && results.length === 0 && !error && (
        <div className="empty-state">
          <p style={{ color: 'var(--text-secondary)' }}>No results for "{query}"</p>
        </div>
      )}

      {results.length > 0 && !loading && (
        <>
          <div className="album-grid">
            {results.map((r, i) => (
              <AlbumCard key={`${r.id}-${r.type}`} entry={r} index={i} variant="search" />
            ))}
          </div>

          {page < totalPages && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
              {loadingMore ? (
                <RecordSpinner size={36} />
              ) : (
                <button className="btn btn-ghost" onClick={() => doSearch(query, page + 1, type, true)}>
                  Load more results
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
