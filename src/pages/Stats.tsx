import { useState, useEffect, useCallback } from 'react'
import { BarChart2, Disc3, TrendingUp, Globe, Tag, DollarSign, RefreshCw } from 'lucide-react'
import { fetchCollection, fetchMarketplaceStats } from '../lib/discogs'
import { useCredentials } from '../contexts/CredentialsContext'
import { RecordSpinner } from '../components/RecordSpinner'
import type { CollectionEntry } from '../lib/types'

// ─── Chart helpers ────────────────────────────────────────────────

function DonutChart({ data, size = 180 }: { data: { label: string; count: number; color: string }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.count, 0)
  if (total === 0) return null
  const cx = size / 2, cy = size / 2, r = size * 0.38, stroke = size * 0.14
  let angle = -90

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {data.map((seg, i) => {
        const pct = seg.count / total
        const sweep = pct * 360
        const startRad = (angle * Math.PI) / 180
        const endRad = ((angle + sweep) * Math.PI) / 180
        const x1 = cx + r * Math.cos(startRad)
        const y1 = cy + r * Math.sin(startRad)
        const x2 = cx + r * Math.cos(endRad)
        const y2 = cy + r * Math.sin(endRad)
        const large = sweep > 180 ? 1 : 0
        const path = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
        angle += sweep
        return (
          <path
            key={i}
            d={path}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeLinecap="butt"
            opacity={0.9}
          />
        )
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fill="var(--text-primary)" fontSize={size * 0.16} fontWeight={700} fontFamily="IBM Plex Sans, sans-serif">{total}</text>
      <text x={cx} y={cy + size * 0.1} textAnchor="middle" fill="var(--text-muted)" fontSize={size * 0.08} fontFamily="IBM Plex Mono, monospace">records</text>
    </svg>
  )
}

function HorizBar({ label, count, max, color }: { label: string; count: number; max: number; color: string }) {
  const pct = max > 0 ? (count / max) * 100 : 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-secondary)', minWidth: 30, textAlign: 'right' }}>{label}</span>
      <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 4, transition: 'width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
      </div>
      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-muted)', minWidth: 28 }}>{count}</span>
    </div>
  )
}

const GENRE_COLORS = ['#eab308','#f97316','#f43f5e','#a855f7','#3b82f6','#06b6d4','#10b981','#84cc16','#ec4899','#8b5cf6']

// ─── Main page ────────────────────────────────────────────────────
export function StatsPage() {
  const { credentials } = useCredentials()
  const username = credentials.username

  const [allReleases, setAllReleases] = useState<CollectionEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingValue, setLoadingValue] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalItems, setTotalItems] = useState(0)
  const [valueLoaded, setValueLoaded] = useState(0)
  const [totalValue, setTotalValue] = useState(0)
  const [valueCurrency, setValueCurrency] = useState('USD')

  // Load ALL collection pages for stats
  const loadAll = useCallback(async () => {
    if (!username) return
    setLoading(true)
    setError(null)
    try {
      const first = await fetchCollection(username, 1, 100, 'added', 'desc')
      let all = [...first.releases]
      setTotalItems(first.pagination.items)
      const pages = first.pagination.pages
      for (let p = 2; p <= Math.min(pages, 20); p++) {
        const next = await fetchCollection(username, p, 100, 'added', 'desc')
        all = [...all, ...next.releases]
      }
      setAllReleases(all)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load stats')
    } finally {
      setLoading(false)
    }
  }, [username])

  useEffect(() => { loadAll() }, [loadAll])

  // Load marketplace values progressively
  const loadValues = async () => {
    if (loadingValue || allReleases.length === 0) return
    setLoadingValue(true)
    setValueLoaded(0)
    setTotalValue(0)
    let total = 0
    let loaded = 0
    let currency = 'USD'
    for (const r of allReleases) {
      try {
        const stats = await fetchMarketplaceStats(r.id)
        if (stats.median_price) {
          total += stats.median_price.value
          currency = stats.median_price.currency
        }
      } catch { /* skip */ }
      loaded++
      setValueLoaded(loaded)
      setTotalValue(total)
      setValueCurrency(currency)
      // Small delay to respect rate limits
      await new Promise(res => setTimeout(res, 250))
    }
    setLoadingValue(false)
  }

  // ─── Derived stats ────────────────────────────────────────────
  const genreMap = new Map<string, number>()
  const decadeMap = new Map<string, number>()
  const labelMap = new Map<string, number>()
  const artistMap = new Map<string, number>()
  const formatMap = new Map<string, number>()

  for (const r of allReleases) {
    const info = r.basic_information
    const tags = [...(info.genres ?? []), ...(info.styles ?? [])]
    tags.forEach(g => genreMap.set(g, (genreMap.get(g) ?? 0) + 1))

    if (info.year) {
      const decade = `${Math.floor(info.year / 10) * 10}s`
      decadeMap.set(decade, (decadeMap.get(decade) ?? 0) + 1)
    }

    info.labels?.forEach(l => labelMap.set(l.name, (labelMap.get(l.name) ?? 0) + 1))
    info.artists?.forEach(a => {
      const name = a.name.replace(/\s*\(\d+\)$/, '')
      artistMap.set(name, (artistMap.get(name) ?? 0) + 1)
    })
    info.formats?.forEach(f => formatMap.set(f.name, (formatMap.get(f.name) ?? 0) + 1))
  }

  const topGenres = Array.from(genreMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const topDecades = ['1950s','1960s','1970s','1980s','1990s','2000s','2010s','2020s']
    .map(d => ({ label: d.replace('s', ''), count: decadeMap.get(d) ?? 0 }))
    .filter(d => d.count > 0)
  const topLabels = Array.from(labelMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const topArtists = Array.from(artistMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const topFormats = Array.from(formatMap.entries()).sort((a, b) => b[1] - a[1])

  const donutData = topGenres.slice(0, 8).map((g, idx) => ({
    label: g[0], count: g[1], color: GENRE_COLORS[idx % GENRE_COLORS.length]
  }))

  const maxDecade = Math.max(...topDecades.map(d => d.count), 1)
  const maxLabel = Math.max(...topLabels.map(l => l[1]), 1)
  const maxArtist = Math.max(...topArtists.map(a => a[1]), 1)

  if (!username) return (
    <div className="empty-state" style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}>
      <BarChart2 size={48} color="var(--text-muted)" strokeWidth={1} style={{ margin: '0 auto 1rem' }} />
      <p style={{ color: 'var(--text-secondary)' }}>Configure your username to view stats.</p>
    </div>
  )

  return (
    <div style={{ padding: 'calc(var(--nav-height) + 1.5rem) 1.5rem 4rem', maxWidth: 1200, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
          <BarChart2 size={18} color="var(--accent)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Stats</h1>
        </div>
        <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
          {allReleases.length > 0
            ? `Analysed ${allReleases.length.toLocaleString()} of ${totalItems.toLocaleString()} records`
            : 'Loading your collection data…'}
        </p>
      </div>

      {loading && <RecordSpinner label="Crunching your collection…" />}
      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444', marginBottom: '1.5rem' }}>{error}</div>
      )}

      {!loading && allReleases.length > 0 && (
        <>
          {/* ── Hero stat row ──────────────────────────────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { icon: Disc3,      label: 'Total Records',  value: totalItems.toLocaleString() },
              { icon: Globe,      label: 'Countries',      value: new Set(allReleases.map(r => r.basic_information.country ?? '').filter(Boolean)).size },
              { icon: Tag,        label: 'Labels',         value: labelMap.size },
              { icon: TrendingUp, label: 'Artists',        value: artistMap.size },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} style={{ background: 'var(--bg-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: '1.25rem 1rem', textAlign: 'center' }}>
                <Icon size={20} color="var(--accent)" style={{ margin: '0 auto 0.5rem' }} />
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>{value}</div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* ── Collection Value ────────────────────────────── */}
          <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                <DollarSign size={16} color="var(--accent)" /> Collection Value
              </h2>
              {!loadingValue && (
                <button className="btn btn-ghost" style={{ fontSize: '0.8rem', gap: '0.4rem' }} onClick={loadValues}>
                  <RefreshCw size={13} /> {valueLoaded > 0 ? 'Refresh' : 'Load values'}
                </button>
              )}
            </div>

            {loadingValue ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                  <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--bg-elevated)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${allReleases.length > 0 ? (valueLoaded / allReleases.length) * 100 : 0}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.3s ease' }} />
                  </div>
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {valueLoaded}/{allReleases.length}
                  </span>
                </div>
                <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Running total: {valueCurrency} {totalValue.toFixed(2)}
                </p>
              </div>
            ) : valueLoaded > 0 ? (
              <div>
                <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.04em', marginBottom: '0.25rem' }}>
                  {valueCurrency} {totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Median marketplace price across {valueLoaded} records
                </p>
              </div>
            ) : (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Fetch Discogs marketplace prices to estimate your collection's value. This makes one API call per record.
              </p>
            )}
          </div>

          {/* ── 2-col grid: Genre donut + Decade bars ──────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>

            {/* Genre donut */}
            <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>Genres & Styles</h2>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <DonutChart data={donutData} size={160} />
                <div style={{ flex: 1, minWidth: 140 }}>
                  {donutData.map((g) => (
                    <div key={g.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: g.color, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.label}</span>
                      <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.7rem', color: 'var(--text-muted)' }}>{g.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Decade bars */}
            <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>By Decade</h2>
              {topDecades.length > 0
                ? topDecades.map(d => <HorizBar key={d.label} label={d.label} count={d.count} max={maxDecade} color="var(--accent)" />)
                : <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No year data available.</p>}
            </div>
          </div>

          {/* ── 2-col grid: Top Labels + Top Artists ──────── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                <Tag size={14} color="var(--accent)" /> Top Labels
              </h2>
              {topLabels.map(([label, count]) => <HorizBar key={label} label={label.slice(0, 18)} count={count} max={maxLabel} color="#a855f7" />)}
            </div>

            <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.25rem' }}>
                <TrendingUp size={14} color="var(--accent)" /> Most-Collected Artists
              </h2>
              {topArtists.map(([artist, count]) => <HorizBar key={artist} label={artist.slice(0, 18)} count={count} max={maxArtist} color="#06b6d4" />)}
            </div>
          </div>

          {/* ── Format breakdown ────────────────────────────── */}
          {topFormats.length > 0 && (
            <div style={{ background: 'var(--bg-surface)', borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)', padding: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                <Disc3 size={14} color="var(--accent)" /> Formats
              </h2>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {topFormats.map(([fmt, count]) => (
                  <div key={fmt} style={{ textAlign: 'center', background: 'var(--bg-elevated)', borderRadius: 12, padding: '0.75rem 1.25rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.04em' }}>{count}</div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{fmt}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
