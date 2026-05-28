import './index.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { CredentialsProvider, useCredentials } from './contexts/CredentialsContext'
import { NavBar } from './components/NavBar'
import { SettingsModal } from './components/SettingsModal'
import { CollectionPage } from './pages/Collection'
import { WantlistPage } from './pages/Wantlist'
import { SearchPage } from './pages/Search'
import { ReleasePage } from './pages/Release'
import { ArtistPage } from './pages/Artist'
import { StatsPage } from './pages/Stats'

function AppShell() {
  const { isConfigured } = useCredentials()

  if (!isConfigured) {
    return <SettingsModal forceOpen />
  }

  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/"               element={<Navigate to="/collection" replace />} />
        <Route path="/collection"     element={<CollectionPage />} />
        <Route path="/wantlist"       element={<WantlistPage />} />
        <Route path="/search"         element={<SearchPage />} />
        <Route path="/stats"          element={<StatsPage />} />
        <Route path="/release/:id"    element={<ReleasePage />} />
        <Route path="/artist/:id"     element={<ArtistPage />} />
        <Route path="*"               element={<Navigate to="/collection" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CredentialsProvider>
        <AppShell />
      </CredentialsProvider>
    </BrowserRouter>
  )
}
