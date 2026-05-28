
interface RecordSpinnerProps {
  size?: number
  label?: string
}

export function RecordSpinner({ size = 56, label }: RecordSpinnerProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.25rem',
        padding: '3rem 0',
      }}
    >
      <div style={{ position: 'relative', width: size, height: size }}>
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: `conic-gradient(
              from 0deg,
              #1c1c1c 0%,
              #2a2a2a 15%,
              #1c1c1c 30%,
              #242424 45%,
              #1c1c1c 60%,
              #2c2c2c 75%,
              #1c1c1c 90%,
              #2a2a2a 100%
            )`,
            animation: 'vinyl-spin 1.4s linear infinite',
            position: 'relative',
            boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
          }}
        />
        {/* Center label hole */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: size * 0.3,
            height: size * 0.3,
            borderRadius: '50%',
            background: '#eab308',
            zIndex: 2,
          }}
        />
        {/* Tiny center hole */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: '#0a0a0a',
            zIndex: 3,
          }}
        />
      </div>
      {label && (
        <p
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </p>
      )}
    </div>
  )
}
