import { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { CollectionEntry } from '../lib/types'

interface ShelfViewProps {
  entries: CollectionEntry[]
}

// Extract dominant colour from an image using a tiny canvas sample
function extractColor(imgEl: HTMLImageElement): string {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 4
    canvas.height = 4
    const ctx = canvas.getContext('2d')
    if (!ctx) return '#2a2a2a'
    ctx.drawImage(imgEl, 0, 0, 4, 4)
    const d = ctx.getImageData(0, 0, 4, 4).data
    let r = 0, g = 0, b = 0
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] }
    const n = d.length / 4
    return `rgb(${Math.round(r/n)},${Math.round(g/n)},${Math.round(b/n)})`
  } catch { return '#2a2a2a' }
}

// Lighten/darken a colour string for text contrast
function luminance(color: string): number {
  const m = color.match(/\d+/g)
  if (!m) return 0
  const [r, g, b] = m.map(Number)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

interface SpineProps {
  entry: CollectionEntry
  index: number
}

function Spine({ entry, index }: SpineProps) {
  const navigate = useNavigate()
  const imgRef = useRef<HTMLImageElement>(null)
  const [spineColor, setSpineColor] = useState('#1c1c1c')
  const [hovered, setHovered] = useState(false)

  const info = entry.basic_information
  const thumb = info.cover_image || info.thumb || ''
  const title = info.title
  const artist = info.artists?.map(a => a.name.replace(/\s*\(\d+\)$/, '')).join(', ') ?? ''
  const year = info.year

  const isDark = luminance(spineColor) < 0.4
  const textColor = isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.8)'

  return (
    <div
      style={{
        position: 'relative',
        height: '100%',
        width: hovered ? 200 : 28,
        minWidth: hovered ? 200 : 28,
        transition: 'width 0.35s cubic-bezier(0.34,1.56,0.64,1), min-width 0.35s cubic-bezier(0.34,1.56,0.64,1)',
        cursor: 'pointer',
        flexShrink: 0,
        borderRadius: 6,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.06)',
        background: spineColor,
        boxShadow: hovered
          ? '4px 0 20px rgba(0,0,0,0.5), -2px 0 8px rgba(0,0,0,0.3)'
          : '2px 0 6px rgba(0,0,0,0.3)',
        animationDelay: `${Math.min(index * 0.02, 0.5)}s`,
      }}
      className="animate-fade-up"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => navigate(`/release/${entry.id}`)}
    >
      {/* Hidden image for color extraction */}
      {thumb && (
        <img
          ref={imgRef}
          src={thumb}
          crossOrigin="anonymous"
          style={{ display: 'none' }}
          onLoad={() => {
            if (imgRef.current) setSpineColor(extractColor(imgRef.current))
          }}
          alt=""
        />
      )}

      {/* Collapsed spine — vertical text */}
      {!hovered && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.5rem 0',
          }}
        >
          <span
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: '0.62rem',
              fontWeight: 600,
              color: textColor,
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              transform: 'rotate(180deg)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxHeight: '90%',
              letterSpacing: '0.03em',
              lineHeight: 1,
            }}
          >
            {artist ? `${artist} — ${title}` : title}
          </span>
        </div>
      )}

      {/* Expanded — album art + info */}
      {hovered && (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Art */}
          <div style={{ width: '100%', aspectRatio: '1/1', overflow: 'hidden', flexShrink: 0 }}>
            {thumb
              ? <img src={thumb} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              : <div style={{ width: '100%', height: '100%', background: spineColor }} />
            }
          </div>
          {/* Info panel */}
          <div
            style={{
              flex: 1,
              padding: '0.65rem 0.75rem',
              background: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fff', lineHeight: 1.3, marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {title}
            </p>
            {artist && (
              <p style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '0.35rem' }}>
                {artist}
              </p>
            )}
            {year && (
              <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.62rem', color: 'var(--accent)', letterSpacing: '0.04em' }}>
                {year}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export function ShelfView({ entries }: ShelfViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Horizontal scroll with mouse wheel
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault()
        el.scrollLeft += e.deltaY * 1.2
      }
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div>
      {/* Shelf surface */}
      <div
        ref={containerRef}
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 3,
          overflowX: 'auto',
          overflowY: 'hidden',
          height: 340,
          padding: '0 1.5rem 0',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          cursor: 'ew-resize',
        }}
      >
        {entries.map((entry, i) => (
          <Spine key={entry.instance_id} entry={entry} index={i} />
        ))}
      </div>
      {/* Shelf board */}
      <div
        style={{
          height: 18,
          background: 'linear-gradient(to bottom, #3a2e1e, #2a2016)',
          boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
          borderRadius: '0 0 4px 4px',
          margin: '0 0.5rem',
          borderTop: '2px solid rgba(255,255,255,0.06)',
        }}
      />
      <p style={{ textAlign: 'center', fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.75rem', letterSpacing: '0.04em' }}>
        Scroll horizontally · Hover a spine to expand
      </p>
    </div>
  )
}
