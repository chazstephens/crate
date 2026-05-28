import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Disc3, RefreshCw, ArrowRight } from 'lucide-react'
import type { CollectionEntry } from '../lib/types'

interface RandomPickerProps {
  entries: CollectionEntry[]
  onClose: () => void
}

function getThumb(e: CollectionEntry) {
  return e.basic_information.cover_image || e.basic_information.thumb || ''
}
function getArtist(e: CollectionEntry) {
  return e.basic_information.artists?.map(a => a.name.replace(/\s*\(\d+\)$/, '')).join(', ') ?? ''
}

export function RandomPicker({ entries, onClose }: RandomPickerProps) {
  const navigate = useNavigate()
  const [current, setCurrent] = useState<CollectionEntry | null>(null)
  const [spinning, setSpinning] = useState(true)
  const [imgErr, setImgErr] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const spinCount = useRef(0)

  const spin = () => {
    setSpinning(true)
    setImgErr(false)
    spinCount.current = 0
    const total = 28 + Math.floor(Math.random() * 14) // 28–42 flips

    intervalRef.current = setInterval(() => {
      const idx = Math.floor(Math.random() * entries.length)
      setCurrent(entries[idx])
      spinCount.current++

      if (spinCount.current >= total) {
        clearInterval(intervalRef.current!)
        // Land on a final random pick
        const final = entries[Math.floor(Math.random() * entries.length)]
        setCurrent(final)
        setSpinning(false)
      }
    }, spinCount.current < total * 0.6 ? 60 : spinCount.current < total * 0.85 ? 120 : 220)
  }

  useEffect(() => {
    spin()
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const thumb = current ? getThumb(current) : ''
  const artist = current ? getArtist(current) : ''
  const title = current?.basic_information.title ?? ''
  const year = current?.basic_information.year

  return (
    <div
      className="settings-overlay animate-fade-in"
      onClick={!spinning ? onClose : undefined}
      style={{ zIndex: 300 }}
    >
      <div
        className="animate-scale-in"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 420,
          background: 'var(--bg-surface)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 28,
          padding: '2rem',
          boxShadow: '0 32px 100px rgba(0,0,0,0.7)',
          position: 'relative',
          textAlign: 'center',
        }}
      >
        {/* Close */}
        {!spinning && (
          <button
            className="btn btn-ghost"
            onClick={onClose}
            style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.35rem 0.6rem' }}
          >
            <X size={14} />
          </button>
        )}

        {/* Title */}
        <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
          {spinning ? 'Picking your record…' : 'Tonight you should play'}
        </p>

        {/* Album art */}
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: 16,
            overflow: 'hidden',
            margin: '0 auto 1.5rem',
            background: 'var(--bg-elevated)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: spinning
              ? '0 8px 32px rgba(0,0,0,0.4)'
              : `0 12px 48px rgba(0,0,0,0.5), 0 0 60px color-mix(in srgb, var(--accent) 15%, transparent)`,
            transition: 'box-shadow 0.6s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {thumb && !imgErr ? (
            <img
              key={thumb}
              src={thumb}
              alt={title}
              onError={() => setImgErr(true)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
                filter: spinning ? 'blur(3px)' : 'none',
                transition: 'filter 0.4s ease',
              }}
            />
          ) : (
            <Disc3
              size={64}
              color="var(--text-muted)"
              strokeWidth={1}
              style={{
                animation: spinning ? 'vinyl-spin 0.4s linear infinite' : undefined,
              }}
            />
          )}

          {/* Spinning vinyl overlay */}
          {spinning && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0,0,0,0.25)',
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'conic-gradient(from 0deg, #1c1c1c 0%, #2a2a2a 15%, #1c1c1c 30%, #242424 45%, #1c1c1c 60%, #2c2c2c 75%, #1c1c1c 90%, #2a2a2a 100%)',
                  animation: 'vinyl-spin 0.5s linear infinite',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                  position: 'relative',
                }}
              >
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 16, height: 16, borderRadius: '50%', background: 'var(--accent)', zIndex: 2 }} />
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 5, height: 5, borderRadius: '50%', background: '#0a0a0a', zIndex: 3 }} />
              </div>
            </div>
          )}
        </div>

        {/* Info — only when settled */}
        {!spinning && current && (
          <div className="animate-fade-up">
            {artist && (
              <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.78rem', color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                {artist}
              </p>
            )}
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.03em', marginBottom: '0.4rem', lineHeight: 1.2 }}>
              {title}
            </h2>
            {year && (
              <span className="badge" style={{ margin: '0 auto 1.5rem', display: 'inline-flex' }}>{year}</span>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', marginTop: '1.25rem' }}>
              <button
                className="btn btn-ghost"
                style={{ gap: '0.4rem' }}
                onClick={spin}
              >
                <RefreshCw size={14} /> Spin again
              </button>
              <button
                className="btn btn-primary"
                style={{ gap: '0.4rem' }}
                onClick={() => { onClose(); navigate(`/release/${current.id}`) }}
              >
                View release <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
