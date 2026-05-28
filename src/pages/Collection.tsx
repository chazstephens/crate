import { useState, useEffect, useCallback, useRef } from 'react'
import { Library, ChevronDown, SortAsc, Disc3, Shuffle, X, LayoutGrid, Rows3 } from 'lucide-react'
import { fetchCollection } from '../lib/discogs'
import { useCredentials } from '../contexts/CredentialsContext'
import { AlbumCard } from '../components/AlbumCard'
import { RecordSpinner } from '../components/RecordSpinner'
import { RandomPicker } from '../components/RandomPicker'
import { ShelfView } from '../components/ShelfView'
import type { CollectionEntry } from '../lib/types'

const SORT_OPTIONS = [
  { value: 'added',  label: 'Date Added' },
  { value: 'artist', label: 'Artist'     },
  { value: 'title',  label: 'Title'      },
  { value: 'year',   label: 'Year'       },
] as const

const FORMAT_FILTERS  = ['All', 'LP', '12"', '7"', 'CD', 'Cassette']
const DECADE_FILTERS  = ['All', '60s', '70s', '80s', '90s', '00s', '10s', '20s']

function decadeToRange(d: string): [number, number] {
  const map: Record<string, [number, number]> = {
    '60s': [1960, 1969], '70s': [1970, 1979], '80s': [1980, 1989],
    '90s': [1990, 1999], '00s': [2000, 2009], '10s': [2010, 2019],
    '20s': [2020, 2029],
  }
  return map[d] ?? [0, 9999]
}

type SortKey = (typeof SORT_OPTIONS)[number]['value']

export function CollectionPage() {
  const { credentials } = useCredentials()
  const username = credentials.username

  const [releases,     setReleases]     = useState<CollectionEntry[]>([])
  const [loading,      setLoading]      = useState(false)
  const [loadingMore,  setLoadingMore]  = useState(false)
  const [error,        setError]        = useState<string | null>(null)
  const [page,         setPage]         = useState(1)
  const [totalPages,   setTotalPages]   = useState(1)
  const [totalItems,   setTotalItems]   = useState(0)
  const [sort,         setSort]         = useState<SortKey>('added')
  const [sortOrder,    setSortOrder]    = useState<'asc' | 'desc'>('desc')

  // Filters
  const [formatFilter, setFormatFilter] = useState('All')
  const [decadeFilter, setDecadeFilter] = useState('All')
  const [genreFilter,  setGenreFilter]  = useState('All')
  const [search,       setSearch]       = useState('')

  // Random picker
  const [showPicker,   setShowPicker]   = useState(false)
  // View mode
  const [viewMode,     setViewMode]     = useState<'grid' | 'shelf'>('grid')

  const sentinelRef = useRef<HTMLDivElement>(null)

  const load = useCallback(
    async (pg: number, append = false) => {
      if (!username) return
      if (pg === 1) setLoading(true); else setLoadingMore(true)
      setError(null)
      try {
        const data = await fetchCollection(username, pg, 48, sort as any, sortOrder)
        setReleases(prev => append ? [...prev, ...data.releases] : data.releases)
        setTotalPages(data.pagination.pages)
        setTotalItems(data.pagination.items)
        setPage(pg)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Failed to load collection')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [username, sort, sortOrder]
  )

  useEffect(() => { setReleases([]); setPage(1); load(1) }, [load])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting && !loadingMore && page < totalPages) load(page + 1, true) },
      { rootMargin: '200px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [load, loadingMore, page, totalPages])

  // Derive genre list from loaded records
  const allGenres = Array.from(
    new Set(releases.flatMap(r => [...(r.basic_information.genres ?? []), ...(r.basic_information.styles ?? [])]))
  ).sort()

  // Apply all filters
  const filtered = releases.filter(r => {
    const info = r.basic_information

    if (formatFilter !== 'All' &&
        !info.formats?.some(f => f.name.toLowerCase().includes(formatFilter.toLowerCase())))
      return false

    if (decadeFilter !== 'All' && info.year) {
      const [lo, hi] = decadeToRange(decadeFilter)
      if (info.year < lo || info.year > hi) return false
    }

    if (genreFilter !== 'All') {
      const tags = [...(info.genres ?? []), ...(info.styles ?? [])]
      if (!tags.includes(genreFilter)) return false
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      const title  = info.title.toLowerCase()
      const artist = info.artists?.map(a => a.name).join(' ').toLowerCase() ?? ''
      if (!title.includes(q) && !artist.includes(q)) return false
    }

    return true
  })

  const hasActiveFilter = formatFilter !== 'All' || decadeFilter !== 'All' || genreFilter !== 'All' || search.trim()

  const clearFilters = () => {
    setFormatFilter('All')
    setDecadeFilter('All')
    setGenreFilter('All')
    setSearch('')
  }

  if (!username) {
    return (
      <div className="empty-state" style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}>
        <Disc3 size={48} color="var(--text-muted)" strokeWidth={1} style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)' }}>No username configured.</p>
        <p style={{ fontSize: '0.85rem', marginTop: 4 }}>Open Settings to connect your Discogs account.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: 'calc(var(--nav-height) + 1.5rem) 1.5rem 3rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <Library size={18} color="var(--accent)" />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>
              Collection
            </h1>
          </div>
          {totalItems > 0 && (
            <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
              {filtered.length !== releases.length
                ? `${filtered.length.toLocaleString()} of ${totalItems.toLocaleString()} records`
                : `${totalItems.toLocaleString()} records`}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {releases.length > 0 && (
            <button
              className="btn btn-ghost"
              style={{ padding: '0.4rem 0.9rem', gap: '0.4rem', fontSize: '0.82rem' }}
              onClick={() => setShowPicker(true)}
              title="Random record"
            >
              <Shuffle size={14} /> Random
            </button>
          )}

          {/* View toggle */}
          {releases.length > 0 && (
            <button
              className="btn btn-ghost"
              style={{ padding: '0.4rem 0.7rem' }}
              onClick={() => setViewMode(v => v === 'grid' ? 'shelf' : 'grid')}
              title={viewMode === 'grid' ? 'Switch to shelf view' : 'Switch to grid view'}
            >
              {viewMode === 'grid' ? <Rows3 size={14} /> : <LayoutGrid size={14} />}
            </button>
          )}

          {/* Sort select */}
          <div style={{ position: 'relative' }}>
            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortKey)}
              style={{ appearance: 'none', background: 'var(--bg-elevated)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '0.4rem 2rem 0.4rem 0.75rem', color: 'var(--text-secondary)', fontSize: '0.82rem', fontFamily: "'IBM Plex Sans', sans-serif", cursor: 'pointer', outline: 'none' }}
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={12} style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          </div>

          <button
            className="btn btn-ghost"
            style={{ padding: '0.4rem 0.7rem', fontSize: '0.8rem' }}
            onClick={() => setSortOrder(o => o === 'asc' ? 'desc' : 'asc')}
            title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
          >
            <SortAsc size={14} style={{ transform: sortOrder === 'desc' ? 'scaleY(-1)' : undefined }} />
          </button>
        </div>
      </div>

      {/* ── Filter strips ─────────────────────────────────── */}
      {/* Format */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase', minWidth: 52 }}>Format</span>
        {FORMAT_FILTERS.map(f => (
          <button key={f} className={`filter-chip${formatFilter === f ? ' active' : ''}`} onClick={() => setFormatFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Decade */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase', minWidth: 52 }}>Decade</span>
        {DECADE_FILTERS.map(d => (
          <button key={d} className={`filter-chip${decadeFilter === d ? ' active' : ''}`} onClick={() => setDecadeFilter(d)}>{d}</button>
        ))}
      </div>

      {/* Genre (dynamic) */}
      {allGenres.length > 0 && (
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase', minWidth: 52 }}>Genre</span>
          <button className={`filter-chip${genreFilter === 'All' ? ' active' : ''}`} onClick={() => setGenreFilter('All')}>All</button>
          {allGenres.slice(0, 12).map(g => (
            <button key={g} className={`filter-chip${genreFilter === g ? ' active' : ''}`} onClick={() => setGenreFilter(g)}>{g}</button>
          ))}
        </div>
      )}

      {/* Search + clear */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', alignItems: 'center' }}>
        <div className="input-icon-wrap" style={{ maxWidth: 380, flex: 1 }}>
          <svg className="icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input type="text" className="input" placeholder="Search your collection…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {hasActiveFilter && (
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', gap: '0.35rem', padding: '0.4rem 0.8rem' }} onClick={clearFilters}>
            <X size={13} /> Clear filters
          </button>
        )}
      </div>

      {loading && <RecordSpinner label="Loading collection…" />}

      {error && (
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {!loading && (
        <>
          {filtered.length === 0 && !error ? (
            <div className="empty-state">
              <Disc3 size={48} color="var(--text-muted)" strokeWidth={1} style={{ margin: '0 auto 1rem' }} />
              <p style={{ color: 'var(--text-secondary)' }}>
                {hasActiveFilter ? 'No records match your filters.' : 'No records in collection.'}
              </p>
              {hasActiveFilter && <button className="btn btn-ghost" style={{ marginTop: '1rem' }} onClick={clearFilters}>Clear filters</button>}
            </div>
          ) : viewMode === 'shelf' ? (
            <ShelfView entries={filtered} />
          ) : (
            <div className="album-grid">
              {filtered.map((entry, i) => <AlbumCard key={entry.instance_id} entry={entry} index={i} variant="collection" />)}
            </div>
          )}
          <div ref={sentinelRef} style={{ height: 40 }} />
          {loadingMore && (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
              <RecordSpinner size={36} label="Loading more…" />
            </div>
          )}
        </>
      )}

      {/* Random picker modal */}
      {showPicker && (
        <RandomPicker entries={releases} onClose={() => setShowPicker(false)} />
      )}
    </div>
  )
}
