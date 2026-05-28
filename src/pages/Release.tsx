import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Disc3, Star, Users, ExternalLink, Music } from 'lucide-react'
import { fetchRelease, fetchMaster } from '../lib/discogs'
import { RecordSpinner } from '../components/RecordSpinner'
import type { DiscogsRelease } from '../lib/types'


export function ReleasePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [release, setRelease] = useState<DiscogsRelease | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    fetchRelease(Number(id))
      .then(r => {
        setRelease(r)
        setLoading(false)
      })
      .catch(async () => {
        // Try master fallback
        try {
          const m = await fetchMaster(Number(id))
          setRelease(m)
        } catch (e2: unknown) {
          setError(e2 instanceof Error ? e2.message : 'Failed to load release')
        } finally {
          setLoading(false)
        }
      })
  }, [id])

  if (loading) {
    return (
      <div style={{ paddingTop: 'calc(var(--nav-height) + 3rem)' }}>
        <RecordSpinner label="Loading release…" />
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: 'calc(var(--nav-height) + 2rem) 1.5rem' }}>
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 12, color: '#ef4444' }}>
          {error}
        </div>
        <button className="btn btn-ghost" onClick={() => navigate(-1)} style={{ marginTop: '1rem' }}>
          <ArrowLeft size={14} /> Go back
        </button>
      </div>
    )
  }

  if (!release) return null

  const primaryImage = release.images?.find(i => i.type === 'primary') || release.images?.[0]
  const artUrl = primaryImage?.uri || ''
  const artistNames = release.artists?.map(a => a.name.replace(/\s*\(\d+\)$/, '')).join(', ') || ''
  const rating = release.community?.rating
  const genres = [...(release.genres || []), ...(release.styles || [])].slice(0, 6)
  const label = release.labels?.[0]

  return (
    <div style={{ paddingTop: 'var(--nav-height)' }}>
      {/* Hero */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          minHeight: 340,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
        }}
      >
        {/* Blurred background */}
        {artUrl && !imgError && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${artUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(60px) saturate(1.4)',
              transform: 'scale(1.15)',
              opacity: 0.35,
            }}
          />
        )}

        {/* Dark gradient overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to bottom, rgba(10,10,10,0.3) 0%, rgba(10,10,10,0.85) 70%, #0a0a0a 100%)',
          }}
        />

        {/* Content */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            gap: '2rem',
            padding: '2rem 1.5rem',
            alignItems: 'flex-end',
            width: '100%',
            maxWidth: 1200,
            margin: '0 auto',
          }}
        >
          {/* Album art */}
          <div
            style={{
              width: 180,
              height: 180,
              borderRadius: 16,
              overflow: 'hidden',
              flexShrink: 0,
              boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'var(--bg-elevated)',
            }}
          >
            {artUrl && !imgError ? (
              <img
                src={artUrl}
                alt={release.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={() => setImgError(true)}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Disc3 size={48} color="var(--text-muted)" strokeWidth={1} />
              </div>
            )}
          </div>

          {/* Meta */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <button
              className="btn btn-ghost"
              style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem', marginBottom: '1rem' }}
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={13} /> Back
            </button>

            {artistNames && (
              <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.78rem', color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                {artistNames}
              </p>
            )}

            <h1
              style={{
                fontSize: 'clamp(1.4rem, 3vw, 2.2rem)',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                lineHeight: 1.15,
                marginBottom: '0.75rem',
              }}
            >
              {release.title}
            </h1>

            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
              {release.year && <span className="badge">{release.year}</span>}
              {release.formats?.map((f, i) => (
                <span key={i} className="badge">{f.name}{f.descriptions ? ` · ${f.descriptions.join(', ')}` : ''}</span>
              ))}
              {release.country && <span className="badge">{release.country}</span>}
              {label && <span className="badge">{label.name}{label.catno ? ` · ${label.catno}` : ''}</span>}
            </div>

            {/* Genre tags */}
            {genres.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                {genres.map(g => (
                  <span key={g} className="badge badge-accent">{g}</span>
                ))}
              </div>
            )}

            {/* Community stats */}
            {release.community && (
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                {rating && rating.count > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <Star size={13} color="var(--accent)" />
                    <strong style={{ color: 'var(--text-primary)' }}>{rating.average.toFixed(2)}</strong>
                    <span>({rating.count.toLocaleString()} ratings)</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <Users size={13} />
                  <strong style={{ color: 'var(--text-primary)' }}>{release.community.have.toLocaleString()}</strong> have
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--accent)' }}>♥</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{release.community.want.toLocaleString()}</strong> want
                </div>
              </div>
            )}
          </div>

          {/* Discogs link */}
          <a
            href={`https://www.discogs.com/release/${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost"
            style={{ flexShrink: 0, alignSelf: 'flex-end', fontSize: '0.8rem' }}
          >
            View on Discogs <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '2rem 1.5rem 4rem',
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '2rem',
        }}
      >
        {/* Tracklist */}
        {release.tracklist && release.tracklist.length > 0 && (
          <section>
            <h2
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                fontSize: '1rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '1rem',
              }}
            >
              <Music size={16} color="var(--accent)" />
              Tracklist
            </h2>
            <div
              style={{
                background: 'var(--bg-surface)',
                borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.06)',
                overflow: 'hidden',
                padding: '0.5rem 0.75rem',
              }}
            >
              {release.tracklist.map((track, i) => {
                if (track.type_ === 'heading') {
                  return (
                    <div
                      key={i}
                      style={{
                        padding: '0.75rem 0.5rem 0.25rem',
                        fontSize: '0.75rem',
                        fontFamily: "'IBM Plex Mono', monospace",
                        color: 'var(--accent)',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                        marginTop: i > 0 ? '0.5rem' : 0,
                      }}
                    >
                      {track.title}
                    </div>
                  )
                }
                return (
                  <div key={i} className="tracklist-row">
                    <span
                      style={{
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                        minWidth: '2rem',
                        textAlign: 'right',
                      }}
                    >
                      {track.position}
                    </span>
                    <span style={{ flex: 1, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                      {track.title}
                    </span>
                    {track.duration && (
                      <span
                        style={{
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {track.duration}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Credits */}
        {release.artists && release.artists.filter(a => a.role).length > 0 && (
          <section>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>
              <Users size={16} color="var(--accent)" /> Credits
            </h2>
            <div style={{ background: 'var(--bg-surface)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', padding: '1rem 1.25rem' }}>
              {release.artists.filter(a => a.role).map((a, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.4rem 0', borderBottom: i < release.artists!.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{a.name.replace(/\s*\(\d+\)$/, '')}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: "'IBM Plex Mono', monospace" }}>{a.role}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Notes */}
        {release.notes && (
          <section>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>Notes</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, background: 'var(--bg-surface)', padding: '1rem 1.25rem', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'pre-wrap' }}>
              {release.notes}
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
