import { useNavigate, Link } from 'react-router-dom'
import { Disc3, Star } from 'lucide-react'
import type { CollectionEntry, SearchResult, WantlistEntry } from '../lib/types'

// ─── Utility ──────────────────────────────────────────────────────
function getArtistName(entry: CollectionEntry | WantlistEntry | SearchResult): string {
  if ('basic_information' in entry) {
    const info = entry.basic_information
    if (info.artists && info.artists.length > 0) {
      return info.artists.map(a => a.name.replace(/\s*\(\d+\)$/, '')).join(', ')
    }
    return ''
  }
  // SearchResult: title is "Artist - Title"
  const r = entry as SearchResult
  const parts = r.title.split(' - ')
  return parts.length > 1 ? parts[0] : ''
}

function getTitle(entry: CollectionEntry | WantlistEntry | SearchResult): string {
  if ('basic_information' in entry) return entry.basic_information.title
  const r = entry as SearchResult
  const parts = r.title.split(' - ')
  return parts.length > 1 ? parts.slice(1).join(' - ') : r.title
}

function getThumb(entry: CollectionEntry | WantlistEntry | SearchResult): string | undefined {
  if ('basic_information' in entry) {
    return entry.basic_information.cover_image || entry.basic_information.thumb
  }
  const r = entry as SearchResult
  return r.cover_image || r.thumb
}

function getYear(entry: CollectionEntry | WantlistEntry | SearchResult): number | string | undefined {
  if ('basic_information' in entry) return entry.basic_information.year
  const r = entry as SearchResult
  return r.year
}

function getFormat(entry: CollectionEntry | WantlistEntry | SearchResult): string | undefined {
  if ('basic_information' in entry) {
    const fmts = entry.basic_information.formats
    if (fmts && fmts.length > 0) return fmts[0].name
  }
  const r = entry as SearchResult
  if (r.format && r.format.length > 0) return r.format[0]
  return undefined
}

function getId(entry: CollectionEntry | WantlistEntry | SearchResult): number {
  return entry.id
}

function getRating(entry: CollectionEntry | WantlistEntry | SearchResult): number {
  if ('rating' in entry) return (entry as CollectionEntry | WantlistEntry).rating
  return 0
}

function getArtistId(entry: CollectionEntry | WantlistEntry | SearchResult): number | undefined {
  if ('basic_information' in entry) {
    return entry.basic_information.artists?.[0]?.id
  }
  return undefined
}

// ─── Component ───────────────────────────────────────────────────
interface AlbumCardProps {
  entry: CollectionEntry | WantlistEntry | SearchResult
  index?: number
  variant?: 'collection' | 'wantlist' | 'search'
}

export function AlbumCard({ entry, index = 0, variant = 'collection' }: AlbumCardProps) {
  const navigate = useNavigate()
  const thumb = getThumb(entry)
  const title = getTitle(entry)
  const artist = getArtistName(entry)
  const year = getYear(entry)
  const format = getFormat(entry)
  const rating = getRating(entry)
  const id = getId(entry)
  const artistId = getArtistId(entry)
  const staggerClass = `stagger-${Math.min((index % 6) + 1, 6)}`

  const handleClick = () => {
    navigate(`/release/${id}`)
  }

  return (
    <article
      className={`album-card animate-fade-up ${staggerClass}`}
      onClick={handleClick}
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
      role="button"
      aria-label={`${artist} — ${title}`}
    >
      {/* Artwork */}
      <div className="album-art">
        {thumb && !thumb.includes('spacer.gif') ? (
          <img
            src={thumb}
            alt={`${title} album art`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="album-art-placeholder">
            <Disc3 size={40} color="var(--text-muted)" strokeWidth={1} />
          </div>
        )}

        {/* Format badge overlay */}
        {format && (
          <div
            style={{
              position: 'absolute',
              top: '0.5rem',
              right: '0.5rem',
              padding: '0.2rem 0.5rem',
              borderRadius: 6,
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(8px)',
              fontSize: '0.68rem',
              fontFamily: "'IBM Plex Mono', monospace",
              color: 'var(--text-primary)',
              letterSpacing: '0.04em',
            }}
          >
            {format}
          </div>
        )}

        {/* Wantlist heart overlay */}
        {variant === 'wantlist' && (
          <div
            style={{
              position: 'absolute',
              top: '0.5rem',
              left: '0.5rem',
              padding: '0.2rem 0.5rem',
              borderRadius: 6,
              background: 'rgba(234,179,8,0.15)',
              border: '1px solid rgba(234,179,8,0.3)',
              backdropFilter: 'blur(8px)',
              fontSize: '0.68rem',
              color: 'var(--accent)',
            }}
          >
            ♥ Want
          </div>
        )}
      </div>

      {/* Info */}
      <div className="card-info">
        <p className="card-title">{title}</p>
        {artist && (
          artistId
            ? (
              <Link
                to={`/artist/${artistId}`}
                className="card-artist"
                onClick={e => e.stopPropagation()}
                style={{ textDecoration: 'none', display: 'block' }}
              >
                {artist}
              </Link>
            )
            : <p className="card-artist">{artist}</p>
        )}
        <div className="card-meta">
          {year && <span className="badge">{year}</span>}
          {rating > 0 && (
            <span className="badge badge-accent">
              <Star size={9} style={{ display: 'inline', marginRight: 2 }} />
              {rating}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
