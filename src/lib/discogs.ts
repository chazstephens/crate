import type {
  CollectionResponse,
  WantlistResponse,
  SearchResponse,
  DiscogsRelease,
  DiscogsCredentials,
} from './types'

export interface DiscogsArtistDetail {
  id: number
  name: string
  profile?: string
  images?: { type: string; uri: string; width: number; height: number }[]
  urls?: string[]
  members?: { id: number; name: string; active: boolean }[]
}

export interface ArtistReleasesResponse {
  releases: {
    id: number
    title: string
    type: string
    main_release?: number
    artist: string
    role: string
    resource_url: string
    year?: number
    thumb?: string
    format?: string
    label?: string
    trackinfo?: string
    status?: string
  }[]
  pagination: { page: number; pages: number; per_page: number; items: number; urls: Record<string, string> }
}


const BASE_URL = 'https://api.discogs.com'
const USER_AGENT = 'CrateApp/1.0 +https://github.com/chaz'

// ─── Credentials storage ──────────────────────────────────────────
const STORAGE_KEY = 'crate_credentials'

export function saveCredentials(creds: DiscogsCredentials): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(creds))
}

export function loadCredentials(): DiscogsCredentials {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { token: null, username: null }
    return JSON.parse(raw) as DiscogsCredentials
  } catch {
    return { token: null, username: null }
  }
}

export function clearCredentials(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export function hasCredentials(): boolean {
  const c = loadCredentials()
  return !!(c.token || c.username)
}

// ─── HTTP client ──────────────────────────────────────────────────
async function discogsRequest<T>(
  path: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const creds = loadCredentials()
  const url = new URL(`${BASE_URL}${path}`)

  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))

  const headers: Record<string, string> = {
    'User-Agent': USER_AGENT,
    'Accept': 'application/vnd.discogs.v2.discogs+json',
  }

  if (creds.token) {
    headers['Authorization'] = `Discogs token=${creds.token}`
  }

  const res = await fetch(url.toString(), { headers })

  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText)
    throw new Error(`Discogs API error ${res.status}: ${msg}`)
  }

  return res.json() as Promise<T>
}

// ─── Collection ───────────────────────────────────────────────────
export async function fetchCollection(
  username: string,
  page = 1,
  perPage = 50,
  sort: 'added' | 'artist' | 'title' | 'label' | 'year' = 'added',
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<CollectionResponse> {
  return discogsRequest<CollectionResponse>(
    `/users/${encodeURIComponent(username)}/collection/folders/0/releases`,
    { page, per_page: perPage, sort, sort_order: sortOrder }
  )
}

// ─── Wantlist ─────────────────────────────────────────────────────
export async function fetchWantlist(
  username: string,
  page = 1,
  perPage = 50
): Promise<WantlistResponse> {
  return discogsRequest<WantlistResponse>(
    `/users/${encodeURIComponent(username)}/wants`,
    { page, per_page: perPage }
  )
}

// ─── Search ───────────────────────────────────────────────────────
export async function searchDiscogs(
  query: string,
  page = 1,
  type: 'release' | 'master' | 'artist' | 'label' | '' = 'release'
): Promise<SearchResponse> {
  const params: Record<string, string | number> = { q: query, page, per_page: 24 }
  if (type) params.type = type
  return discogsRequest<SearchResponse>('/database/search', params)
}

// ─── Release detail ───────────────────────────────────────────────
export async function fetchRelease(id: number): Promise<DiscogsRelease> {
  return discogsRequest<DiscogsRelease>(`/releases/${id}`)
}

export async function fetchMaster(id: number): Promise<DiscogsRelease> {
  return discogsRequest<DiscogsRelease>(`/masters/${id}`)
}

// ─── Identity verification (test token) ──────────────────────────
export async function testConnection(): Promise<{ username: string; id: number }> {
  return discogsRequest('/oauth/identity')
}

// ─── Artist ───────────────────────────────────────────────────────
export async function fetchArtist(id: number): Promise<DiscogsArtistDetail> {
  return discogsRequest<DiscogsArtistDetail>(`/artists/${id}`)
}

export async function fetchArtistReleases(
  id: number,
  page = 1,
  sort: 'year' | 'title' | 'format' = 'year',
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<ArtistReleasesResponse> {
  return discogsRequest<ArtistReleasesResponse>(
    `/artists/${id}/releases`,
    { page, per_page: 50, sort, sort_order: sortOrder }
  )
}

// ─── Marketplace stats (pricing) ─────────────────────────────────
export interface MarketplaceStats {
  lowest_price?: { value: number; currency: string }
  median_price?: { value: number; currency: string }
  num_for_sale?: number
}

// Session-scoped cache so we don't re-fetch on every render
const priceCache = new Map<number, MarketplaceStats>()

export async function fetchMarketplaceStats(releaseId: number): Promise<MarketplaceStats> {
  if (priceCache.has(releaseId)) return priceCache.get(releaseId)!
  const data = await discogsRequest<MarketplaceStats>(`/marketplace/stats/${releaseId}`)
  priceCache.set(releaseId, data)
  return data
}
