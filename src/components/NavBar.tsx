import { Link, useLocation } from 'react-router-dom'
import { Disc3, Library, Heart, Search, Settings, Sun, Moon, BarChart2 } from 'lucide-react'
import { useState } from 'react'
import { useCredentials } from '../contexts/CredentialsContext'
import { SettingsModal } from './SettingsModal'
import { applyTheme, saveTheme, loadTheme, type Theme } from '../lib/accent'

const tabs = [
  { path: '/collection', label: 'Collection', icon: Library },
  { path: '/wantlist',   label: 'Wantlist',   icon: Heart    },
  { path: '/search',     label: 'Search',     icon: Search   },
  { path: '/stats',      label: 'Stats',      icon: BarChart2},
]

export function NavBar() {
  const location = useLocation()
  const { credentials } = useCredentials()
  const [showSettings, setShowSettings] = useState(false)
  const [theme, setTheme] = useState<Theme>(loadTheme)

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <>
      <nav className="nav">
        {/* Logo */}
        <Link
          to="/collection"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            marginRight: '0.75rem',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Disc3 size={18} color="#0a0a0a" strokeWidth={2.5} />
          </div>
          <span
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 500,
              fontSize: '0.95rem',
              color: 'var(--text-primary)',
              letterSpacing: '-0.02em',
            }}
          >
            CRATE
          </span>
        </Link>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
          {tabs.map(({ path, label, icon: Icon }) => {
            const active = location.pathname.startsWith(path)
            return (
              <Link key={path} to={path} style={{ textDecoration: 'none' }}>
                <button className={`tab-pill${active ? ' active' : ''}`}>
                  <Icon size={14} />
                  {label}
                </button>
              </Link>
            )
          })}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
          {credentials.username && (
            <span
              style={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                letterSpacing: '0.04em',
              }}
            >
              {credentials.username}
            </span>
          )}

          {/* Theme toggle */}
          <button
            className="btn btn-ghost"
            style={{ padding: '0.4rem 0.7rem' }}
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark'
              ? <Sun size={14} />
              : <Moon size={14} />}
          </button>

          {/* Settings */}
          <button
            className="btn btn-ghost"
            style={{ padding: '0.4rem 0.7rem' }}
            onClick={() => setShowSettings(true)}
            title="Settings"
          >
            <Settings size={14} />
          </button>
        </div>
      </nav>

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </>
  )
}
