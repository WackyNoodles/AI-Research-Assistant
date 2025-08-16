'use client'

import React from 'react'
import { ResearchResponse, Paper } from '@/types/research'

interface ResultsDisplayProps {
  results: ResearchResponse | null
  isLoading: boolean
}

export default function ResultsDisplay({ results, isLoading }: ResultsDisplayProps) {
  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="loading-spinner mx-auto mb-4"></div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Searching for Research Papers
        </h3>
        <p className="text-gray-500">
          This may take a few moments as we analyze papers for relevance...
        </p>
      </div>
    )
  }

  if (!results) {
    return null
  }

  if (!results.success) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Error
            </h3>
            <p className="text-sm text-red-700 mt-1">
              {results.error || 'An unexpected error occurred'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (results.papers.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              No Papers Found
            </h3>
            <p className="text-sm text-yellow-700 mt-1">
              No relevant papers were found for your search criteria. Try adjusting your topic or date range.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Results Summary */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Research Results
        </h2>
        <p className="text-gray-600">
          Found {results.papers.length} relevant papers
          {results.total_found && ` out of ${results.total_found} total papers`}
        </p>
      </div>

      {/* Papers List */}
      <div className="space-y-6">
        {results.papers.map((paper, index) => (
          <PaperCard key={index} paper={paper} />
        ))}
      </div>
    </div>
  )
}

interface PaperCardProps {
  paper: Paper
}

function PaperCard({ paper }: PaperCardProps) {
  const getRelevanceClass = (score: number) => {
    if (score >= 80) return 'relevance-high'
    if (score >= 60) return 'relevance-medium'
    return 'relevance-low'
  }

  const getRelevanceLabel = (score: number) => {
    if (score >= 80) return 'High Relevance'
    if (score >= 60) return 'Medium Relevance'
    return 'Low Relevance'
  }

  return (
    <div className="paper-card">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-4">
          {paper.url ? (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 hover:underline"
            >
              {paper.title}
            </a>
          ) : (
            paper.title
          )}
        </h3>
        <span className={`relevance-score ${getRelevanceClass(paper.relevance_score)}`}>
          {getRelevanceLabel(paper.relevance_score)} ({paper.relevance_score}%)
        </span>
      </div>

      <div className="space-y-3">
        {/* Authors and Year */}
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span>{paper.authors}</span>
          {paper.year && <span>• {paper.year}</span>}
          <span>• {paper.citations} citations</span>
        </div>

        {/* Abstract */}
        {paper.abstract && (
          <p className="text-gray-700 text-sm leading-relaxed">
            {paper.abstract}
          </p>
        )}

        {/* Relevance Explanation */}
        {paper.explanation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">
              Why This Paper Is Relevant:
            </h4>
            <p className="text-sm text-blue-700">
              {paper.explanation}
            </p>
          </div>
        )}

        {/* Key Points */}
        {paper.key_points && paper.key_points.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-800 mb-2">
              Key Points:
            </h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              {paper.key_points.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
