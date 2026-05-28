import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Disc3, ExternalLink, Users } from 'lucide-react'
import { fetchArtist, fetchArtistReleases } from '../lib/discogs'
import { RecordSpinner } from '../components/RecordSpinner'
import type { DiscogsArtistDetail, ArtistReleasesResponse } from '../lib/discogs'

type ReleaseRow = ArtistReleasesResponse['releases'][number]

export function ArtistPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [artist, setArtist] = useState<DiscogsArtistDetail | null>(null)
  const [releases, setReleases] = useState<ReleaseRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [imgErr, setImgErr] = useState(false)
  const [filter, setFilter] = useState<'all' | 'release' | 'master'>('all')

  const artistId = Number(id)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([
      fetchArtist(artistId),
      fetchArtistReleases(artistId, 1, 'year', 'desc'),
    ]).then(([a, r]) => {
      setArtist(a)
      setReleases(r.releases)
      setTotalPages(r.pagination.pages)
      setPage(1)
    }).catch(e => setError(e instanceof Error ? e.message : 'Failed to load artist'))
    .finally(() => setLoading(false))
  }, [id])

  const loadMore = async () => {
    if (loadingMore || page >= totalPages) return
    setLoadingMore(true)
    try {
      const r = await fetchArtistReleases(artistId, page + 1, 'year', 'desc')
      setReleases(prev => [...prev, ...r.releases])
      setPage(p => p + 1)
    } catch { /* ignore */ }
    finally { setLoadingMore(false) }
  }

  const photo = artist?.images?.find(i => i.type === 'primary') ?? artist?.images?.[0]
  const filtered = filter === 'all' ? releases : releases.filter(r => r.type === filter)

  if (loading) return (
    <div style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}>
      <RecordSpinner label="Loading artist…" />
    </div>
  )

  if (error || !artist) return (
    <div style={{ padding: 'calc(var(--nav-height) + 2rem) 1.5rem' }}>
      <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444' }}>
        {error ?? 'Artist not found'}
      </div>
      <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginTop: '1rem' }}>
        <ArrowLeft size={14} /> Go back
      </button>
    </div>
  )

  return (
    <div style={{ paddingTop: 'var(--nav-height)' }}>
      {/* Hero */}
      <div style={{ position: 'relative', minHeight: 280, overflow: 'hidden', display: 'flex', alignItems: 'flex-end' }}>
        {photo && !imgErr && (
          <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${photo.uri})`, backgroundSize: 'cover', backgroundPosition: 'center top', filter: 'blur(50px) saturate(1.3)', transform: 'scale(1.15)', opacity: 0.3 }} />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,10,10,0.2) 0%, rgba(10,10,10,0.9) 70%, var(--bg-base) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: '1.75rem', padding: '2rem 1.5rem', alignItems: 'flex-end', width: '100%', maxWidth: 1200, margin: '0 auto' }}>
          {/* Photo */}
          <div style={{ width: 120, height: 120, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, boxShadow: '0 12px 40px rgba(0,0,0,0.6)', border: '2px solid rgba(255,255,255,0.12)', background: 'var(--bg-elevated)' }}>
            {photo && !imgErr
              ? <img src={photo.uri} alt={artist.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setImgErr(true)} />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Users size={40} color="var(--text-muted)" strokeWidth={1} /></div>
            }
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <button className="btn btn-ghost" style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem', marginBottom: '0.75rem' }} onClick={() => navigate(-1)}>
              <ArrowLeft size={13} /> Back
            </button>
            <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>
              {artist.name}
            </h1>
            {releases.length > 0 && (
              <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem', letterSpacing: '0.04em' }}>
                {releases.length}+ releases on Discogs
              </p>
            )}
          </div>

          <a href={`https://www.discogs.com/artist/${id}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" style={{ alignSelf: 'flex-end', fontSize: '0.8rem' }}>
            Discogs <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '1.5rem 1.5rem 4rem' }}>

        {/* Bio */}
        {artist.profile && (
          <div style={{ background: 'var(--bg-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: '1.25rem', marginBottom: '2rem' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
              {artist.profile.replace(/\[([^\]]+)=[^\]]+\]/g, '$1').slice(0, 600)}
              {artist.profile.length > 600 && '…'}
            </p>
          </div>
        )}

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem' }}>
          {(['all', 'release', 'master'] as const).map(f => (
            <button key={f} className={`filter-chip${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'release' ? 'Singles & LPs' : 'Masters'}
            </button>
          ))}
        </div>

        {/* Release list */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {filtered.map((r, i) => (
            <Link
              key={`${r.id}-${i}`}
              to={`/release/${r.main_release ?? r.id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                className={`album-card animate-fade-up stagger-${Math.min((i % 6) + 1, 6)}`}
                style={{ cursor: 'pointer' }}
              >
                <div className="album-art">
                  {r.thumb
                    ? <img src={r.thumb} alt={r.title} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div className="album-art-placeholder"><Disc3 size={32} color="var(--text-muted)" strokeWidth={1} /></div>
                  }
                  {r.format && (
                    <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', padding: '0.2rem 0.5rem', borderRadius: 6, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', fontSize: '0.68rem', fontFamily: "'IBM Plex Mono', monospace", color: 'var(--text-primary)', letterSpacing: '0.04em' }}>
                      {r.format}
                    </div>
                  )}
                </div>
                <div className="card-info">
                  <p className="card-title">{r.title}</p>
                  {r.label && <p className="card-artist">{r.label}</p>}
                  <div className="card-meta">
                    {r.year && <span className="badge">{r.year}</span>}
                    <span className="badge">{r.type}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {page < totalPages && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
            {loadingMore
              ? <RecordSpinner size={36} />
              : <button className="btn btn-ghost" onClick={loadMore}>Load more releases</button>
            }
          </div>
        )}
      </div>
    </div>
  )
}
