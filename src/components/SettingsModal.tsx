import { useState } from 'react'
import { Disc3, ExternalLink, Key, User, CheckCircle, XCircle, Loader2, Palette } from 'lucide-react'
import { useCredentials } from '../contexts/CredentialsContext'
import { testConnection } from '../lib/discogs'
import { applyAccent, saveAccent, loadAccent, PRESET_ACCENTS } from '../lib/accent'

interface SettingsModalProps {
  onClose?: () => void
  forceOpen?: boolean
}

export function SettingsModal({ onClose, forceOpen }: SettingsModalProps) {
  const { credentials, setCredentials } = useCredentials()

  const [token, setToken] = useState(credentials.token ?? '')
  const [username, setUsername] = useState(credentials.username ?? '')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'ok' | 'error' | null>(null)
  const [testMessage, setTestMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [accent, setAccentState] = useState(loadAccent)

  const handleAccentChange = (hex: string) => {
    setAccentState(hex)
    applyAccent(hex)
    saveAccent(hex)
  }

  const handleTest = async () => {
    if (!token.trim()) {
      setTestResult('error')
      setTestMessage('Enter a token to test')
      return
    }
    setTesting(true)
    setTestResult(null)
    try {
      const origToken = credentials.token
      localStorage.setItem('crate_credentials', JSON.stringify({ token: token.trim(), username: username.trim() || null }))
      const identity = await testConnection()
      localStorage.setItem('crate_credentials', JSON.stringify({ token: origToken, username: credentials.username }))
      setTestResult('ok')
      setTestMessage(`Connected as ${identity.username}`)
      if (!username.trim()) setUsername(identity.username)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Connection failed'
      setTestResult('error')
      setTestMessage(msg.includes('401') ? 'Invalid token — check Discogs → Settings → Developers' : msg)
    } finally {
      setTesting(false)
    }
  }

  const handleSave = () => {
    setSaving(true)
    const creds = {
      token: token.trim() || null,
      username: username.trim() || null,
    }
    setCredentials(creds)
    setTimeout(() => {
      setSaving(false)
      onClose?.()
    }, 400)
  }

  const canSave = !!(token.trim() || username.trim())

  return (
    <div className="settings-overlay animate-fade-in" onClick={forceOpen ? undefined : onClose}>
      <div
        className="settings-panel animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'var(--accent-dim)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Disc3 size={20} color="var(--accent)" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Settings
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
              Credentials are stored locally only.
            </p>
          </div>
        </div>

        {/* ── Accent color ──────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.78rem',
              fontFamily: "'IBM Plex Mono', monospace",
              color: 'var(--text-secondary)',
              marginBottom: '0.65rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            <Palette size={12} />
            Accent Color
          </label>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Preset swatches */}
            {PRESET_ACCENTS.map(({ hex, label }) => {
              const active = accent.toLowerCase() === hex.toLowerCase()
              return (
                <button
                  key={hex}
                  title={label}
                  onClick={() => handleAccentChange(hex)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: hex,
                    border: active
                      ? '2px solid var(--text-primary)'
                      : '2px solid transparent',
                    boxShadow: active
                      ? `0 0 0 1px rgba(0,0,0,0.4), 0 0 10px ${hex}55`
                      : '0 0 0 1px rgba(255,255,255,0.1)',
                    cursor: 'pointer',
                    transform: active ? 'scale(1.2)' : 'scale(1)',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                    flexShrink: 0,
                  }}
                />
              )
            })}

            {/* Divider */}
            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.1)', margin: '0 0.1rem' }} />

            {/* Custom color picker */}
            <label
              title="Custom color"
              style={{
                position: 'relative',
                width: 26,
                height: 26,
                borderRadius: '50%',
                cursor: 'pointer',
                background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)',
                boxShadow: '0 0 0 1px rgba(255,255,255,0.15)',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <input
                type="color"
                value={accent}
                onChange={e => handleAccentChange(e.target.value)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'pointer',
                  border: 'none',
                  padding: 0,
                }}
              />
            </label>
          </div>

          {/* Current hex */}
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: accent,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                letterSpacing: '0.06em',
              }}
            >
              {accent.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="divider" style={{ margin: '0 0 1.25rem' }} />

        {/* Username field */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.78rem',
              fontFamily: "'IBM Plex Mono', monospace",
              color: 'var(--text-secondary)',
              marginBottom: '0.5rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            Discogs Username
          </label>
          <div className="input-icon-wrap">
            <User size={15} className="icon" />
            <input
              type="text"
              className="input"
              placeholder="your_discogs_username"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Required to view your collection and wantlist.
          </p>
        </div>

        {/* Token field */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label
            style={{
              display: 'block',
              fontSize: '0.78rem',
              fontFamily: "'IBM Plex Mono', monospace",
              color: 'var(--text-secondary)',
              marginBottom: '0.5rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            Personal Access Token{' '}
            <span style={{ color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>
              (optional)
            </span>
          </label>
          <div className="input-icon-wrap">
            <Key size={15} className="icon" />
            <input
              type="password"
              className="input"
              placeholder="••••••••••••••••••••••••"
              value={token}
              onChange={e => setToken(e.target.value)}
            />
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6, display: 'flex', gap: 4, alignItems: 'center' }}>
            Get yours at{' '}
            <a
              href="https://www.discogs.com/settings/developers"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 3 }}
            >
              Discogs Developer Settings <ExternalLink size={11} />
            </a>
          </p>
        </div>

        {/* Test result */}
        {testResult && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 0.9rem',
              borderRadius: 10,
              marginBottom: '1rem',
              background: testResult === 'ok' ? 'rgba(74, 222, 128, 0.08)' : 'rgba(239, 68, 68, 0.08)',
              border: `1px solid ${testResult === 'ok' ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.2)'}`,
              fontSize: '0.82rem',
              color: testResult === 'ok' ? '#4ade80' : '#ef4444',
            }}
          >
            {testResult === 'ok' ? <CheckCircle size={15} /> : <XCircle size={15} />}
            {testMessage}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          {token.trim() && (
            <button className="btn btn-ghost" onClick={handleTest} disabled={testing}>
              {testing ? <Loader2 size={14} style={{ animation: 'vinyl-spin 0.8s linear infinite' }} /> : null}
              Test connection
            </button>
          )}
          {onClose && !forceOpen && (
            <button className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
          )}
          <button className="btn btn-primary" onClick={handleSave} disabled={!canSave || saving}>
            {saving ? <Loader2 size={14} style={{ animation: 'vinyl-spin 0.8s linear infinite' }} /> : null}
            Save & continue
          </button>
        </div>
      </div>
    </div>
  )
}
