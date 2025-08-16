export interface ResearchRequest {
  topic: string
  years: {
    start: number
    end: number
  }
  count: number
}

export interface Paper {
  title: string
  authors: string
  abstract: string
  url: string
  year?: number
  citations: number
  relevance_score: number
  explanation: string
  key_points: string[]
}

export interface ResearchResponse {
  success: boolean
  papers: Paper[]
  message?: string
  error?: string
  total_found?: number
  relevant_found?: number
}
