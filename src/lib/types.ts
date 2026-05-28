// Discogs API types
export interface DiscogsRelease {
  id: number
  title: string
  year?: number
  thumb?: string
  cover_image?: string
  resource_url?: string
  artists?: DiscogsArtist[]
  formats?: DiscogsFormat[]
  genres?: string[]
  styles?: string[]
  tracklist?: DiscogsTrack[]
  labels?: DiscogsLabel[]
  country?: string
  notes?: string
  images?: DiscogsImage[]
  community?: {
    rating: { average: number; count: number }
    have: number
    want: number
  }
}

export interface DiscogsArtist {
  name: string
  id?: number
  resource_url?: string
  role?: string
}

export interface DiscogsFormat {
  name: string
  qty?: string
  descriptions?: string[]
  text?: string
}

export interface DiscogsTrack {
  position: string
  title: string
  duration: string
  type_?: string
}

export interface DiscogsLabel {
  name: string
  catno?: string
  id?: number
}

export interface DiscogsImage {
  type: string
  uri: string
  resource_url: string
  width: number
  height: number
}

// Collection entry wraps a release with instance data
export interface CollectionEntry {
  id: number
  instance_id: number
  date_added: string
  folder_id: number
  rating: number
  basic_information: DiscogsRelease & {
    master_id?: number
    master_url?: string
  }
  notes?: { field_id: number; value: string }[]
}

// Wantlist entry
export interface WantlistEntry {
  id: number
  rating: number
  date_added: string
  basic_information: DiscogsRelease
  notes?: string
}

// Search result
export interface SearchResult {
  id: number
  title: string
  type: 'release' | 'master' | 'artist' | 'label'
  year?: string
  thumb?: string
  cover_image?: string
  resource_url: string
  uri: string
  genres?: string[]
  styles?: string[]
  formats?: string[]
  country?: string
  format?: string[]
  label?: string[]
  catno?: string
  barcode?: string[]
  community?: {
    have: number
    want: number
  }
}

export interface SearchResponse {
  results: SearchResult[]
  pagination: Pagination
}

export interface CollectionResponse {
  releases: CollectionEntry[]
  pagination: Pagination
}

export interface WantlistResponse {
  wants: WantlistEntry[]
  pagination: Pagination
}

export interface Pagination {
  page: number
  pages: number
  per_page: number
  items: number
  urls: {
    first?: string
    prev?: string
    next?: string
    last?: string
  }
}

export interface DiscogsCredentials {
  token: string | null
  username: string | null
}
