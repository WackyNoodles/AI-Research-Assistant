'use client'

import React, { useState } from 'react'
import ResearchForm from '@/components/ResearchForm'
import ResultsDisplay from '@/components/ResultsDisplay'
import RelevanceExplanation from '@/components/RelevanceExplanation'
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <div className="text-center py-12 px-4">
        <h1 className="text-5xl font-thin text-slate-800 mb-4 tracking-wide">
          ResearchHub - AI Research Assistant
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto font-light">
          Discover relevant research papers with AI-powered analysis
        </p>
      </div>

      {/* Main Layout - Two Columns */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 h-full">
          
          {/* Left Side - Search & Settings */}
          <div className="lg:col-span-2 space-y-6">
            <div className="sticky top-6">
              {/* Research Form */}
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
                <ResearchForm onSubmit={handleResearch} isLoading={isLoading} />
              </div>

              {/* Relevance Explanation */}
              <div className="mt-6">
                <RelevanceExplanation />
              </div>
            </div>
          </div>

          {/* Right Side - Results */}
          <div className="lg:col-span-3">
            {(results || isLoading) && (
              <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 min-h-[600px]">
                <ResultsDisplay results={results} isLoading={isLoading} />
              </div>
            )}
            
            {/* Empty State */}
            {!results && !isLoading && (
              <div className="bg-white/30 backdrop-blur-sm rounded-2xl p-12 shadow-lg border border-white/50 text-center">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-light text-slate-700 mb-2">Ready to Search</h3>
                <p className="text-slate-500 font-light">Enter your research topic to discover relevant papers</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
