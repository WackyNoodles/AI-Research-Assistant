'use client'

import React, { useState } from 'react'
import ResearchForm from '@/components/ResearchForm'
import ResultsDisplay from '@/components/ResultsDisplay'
import { ResearchRequest, ResearchResponse } from '@/types/research'

export default function Home() {
  const [results, setResults] = useState<ResearchResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleResearch = async (request: ResearchRequest) => {
    setIsLoading(true)
    setResults(null)

    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'
      
      const response = await fetch(`${backendUrl}/api/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`)
      }

      const data: ResearchResponse = await response.json()
      setResults(data)
    } catch (error) {
      console.error('Research request failed:', error)
      setResults({
        success: false,
        error: 'Failed to fetch research papers. Please check your connection and try again.',
        papers: []
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI Research Assistant
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover relevant research papers with AI-powered analysis. 
          Search Google Scholar, get relevance scores, and find the most impactful papers for your research.
        </p>
      </div>

      {/* Research Form */}
      <div className="max-w-4xl mx-auto">
        <ResearchForm onSubmit={handleResearch} isLoading={isLoading} />
      </div>

      {/* Results */}
      {(results || isLoading) && (
        <div className="max-w-6xl mx-auto">
          <ResultsDisplay results={results} isLoading={isLoading} />
        </div>
      )}
    </div>
  )
}
