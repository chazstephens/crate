import { createContext, useContext, useState, type ReactNode } from 'react'
import { loadCredentials, saveCredentials, clearCredentials } from '../lib/discogs'
import type { DiscogsCredentials } from '../lib/types'

interface CredsContextType {
  credentials: DiscogsCredentials
  setCredentials: (c: DiscogsCredentials) => void
  clearCreds: () => void
  isConfigured: boolean
}

const CredsContext = createContext<CredsContextType | null>(null)

export function CredentialsProvider({ children }: { children: ReactNode }) {
  const [credentials, setCredsState] = useState<DiscogsCredentials>(() =>
    loadCredentials()
  )

  const setCredentials = (c: DiscogsCredentials) => {
    saveCredentials(c)
    setCredsState(c)
  }

  const clearCreds = () => {
    clearCredentials()
    setCredsState({ token: null, username: null })
  }

  const isConfigured = !!(credentials.token || credentials.username)

  return (
    <CredsContext.Provider value={{ credentials, setCredentials, clearCreds, isConfigured }}>
      {children}
    </CredsContext.Provider>
  )
}

export function useCredentials() {
  const ctx = useContext(CredsContext)
  if (!ctx) throw new Error('useCredentials must be inside CredentialsProvider')
  return ctx
}
