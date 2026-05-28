const STORAGE_KEY = 'crate_accent'
const DEFAULT_ACCENT = '#eab308'

export function loadAccent(): string {
  return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ACCENT
}

export function saveAccent(hex: string): void {
  localStorage.setItem(STORAGE_KEY, hex)
}

export function applyAccent(hex: string): void {
  const root = document.documentElement
  root.style.setProperty('--accent', hex)
  root.style.setProperty('--accent-dim', `color-mix(in srgb, ${hex} 15%, transparent)`)
  root.style.setProperty('--accent-glow', `color-mix(in srgb, ${hex} 8%, transparent)`)
}

export const PRESET_ACCENTS = [
  { label: 'Gold',    hex: '#eab308' },
  { label: 'Amber',   hex: '#f59e0b' },
  { label: 'Coral',   hex: '#f97316' },
  { label: 'Rose',    hex: '#f43f5e' },
  { label: 'Violet',  hex: '#a855f7' },
  { label: 'Blue',    hex: '#3b82f6' },
  { label: 'Cyan',    hex: '#06b6d4' },
  { label: 'Emerald', hex: '#10b981' },
  { label: 'Lime',    hex: '#84cc16' },
  { label: 'White',   hex: '#e5e5e5' },
]

// ─── Theme ────────────────────────────────────────────────────────
const THEME_KEY = 'crate_theme'
export type Theme = 'dark' | 'light'

export function loadTheme(): Theme {
  return (localStorage.getItem(THEME_KEY) as Theme) ?? 'dark'
}

export function saveTheme(t: Theme): void {
  localStorage.setItem(THEME_KEY, t)
}

export function applyTheme(t: Theme): void {
  document.documentElement.setAttribute('data-theme', t)
}
