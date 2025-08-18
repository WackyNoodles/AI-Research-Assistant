'use client'

import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { ResearchResponse, Paper } from '@/types/research'
import toast from 'react-hot-toast'

interface ResultsDisplayProps {
  results: ResearchResponse | null
  isLoading: boolean
}

export default function ResultsDisplay({ results, isLoading }: ResultsDisplayProps) {
  if (isLoading) {
    return (
      <div className="text-center py-16">
        <div className="relative">
          <div className="w-16 h-16 mx-auto mb-6 relative">
            <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin-smooth"></div>
            <div className="absolute inset-2 border-2 border-transparent border-t-purple-400 rounded-full animate-spin-reverse"></div>
          </div>
          <h3 className="text-xl font-light text-slate-800 mb-3 tracking-wide">
            Analyzing Research Papers
          </h3>
          <p className="text-slate-500 font-light max-w-md mx-auto">
            AI is evaluating relevance and generating insights for your search...
          </p>
        </div>
      </div>
    )
  }

  if (!results) {
    return null
  }

  if (!results.success) {
    return (
      <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-2xl p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Search Error
            </h3>
            <p className="text-sm text-red-700 mt-1 font-light">
              {results.error || 'An unexpected error occurred'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (results.papers.length === 0) {
    return (
      <div className="bg-amber-50/80 backdrop-blur-sm border border-amber-200/50 rounded-2xl p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-light text-amber-800 mb-2">
          No Papers Found
        </h3>
        <p className="text-sm text-amber-700 font-light">
          Try adjusting your search terms or expanding the date range
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Results Summary */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-light text-slate-800 mb-2 tracking-wide">
              Research Results
            </h2>
            <p className="text-slate-600 font-light">
              Found {results.papers.length} relevant papers
              {results.total_found && ` from ${results.total_found} total`}
            </p>
          </div>
          
          {/* Score Distribution */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-xs text-slate-500 font-light">Score Range</div>
            <div className="flex space-x-1">
              <div className="w-3 h-3 bg-gradient-to-r from-red-300 to-orange-300 rounded-full"></div>
              <div className="w-3 h-3 bg-gradient-to-r from-yellow-300 to-green-300 rounded-full"></div>
              <div className="w-3 h-3 bg-gradient-to-r from-green-300 to-blue-300 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Papers Grid */}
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

// Citation generation functions
const generateCitation = (paper: Paper, format: string): string => {
  const authors = paper.authors || 'Unknown Author'
  const title = paper.title || 'Untitled'
  const year = paper.year || 'n.d.'
  
  // Clean up authors - handle multiple authors
  const cleanAuthors = authors.includes(',') ? 
    authors.split(',').map(author => author.trim()).slice(0, 3).join(', ') + 
    (authors.split(',').length > 3 ? ', et al.' : '') 
    : authors

  switch (format) {
    case 'APA':
      return `${cleanAuthors} (${year}). ${title}. Retrieved from ${paper.url || 'Google Scholar'}`
    
    case 'MLA':
      return `${cleanAuthors}. "${title}." Web. ${new Date().getDate()} ${new Date().toLocaleString('default', { month: 'short' })} ${new Date().getFullYear()}.`
    
    case 'Chicago':
      return `${cleanAuthors}. "${title}." Accessed ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. ${paper.url || 'Google Scholar'}.`
    
    case 'Harvard':
      return `${cleanAuthors} ${year}, '${title}', viewed ${new Date().getDate()} ${new Date().toLocaleString('default', { month: 'long' })} ${new Date().getFullYear()}, <${paper.url || 'Google Scholar'}>.`
    
    case 'IEEE':
      return `${cleanAuthors}, "${title}," [Online]. Available: ${paper.url || 'Google Scholar'}. [Accessed: ${new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}].`
    
    default:
      return `${cleanAuthors} (${year}). ${title}. ${paper.url || 'Google Scholar'}`
  }
}

interface CitationModalProps {
  paper: Paper
  isOpen: boolean
  onClose: () => void
}

function CitationModal({ paper, isOpen, onClose }: CitationModalProps) {
  const [selectedFormat, setSelectedFormat] = useState('APA')
  const [copied, setCopied] = useState(false)
  
  const formats = [
    { name: 'APA', description: 'Psychology & Sciences' },
    { name: 'MLA', description: 'Literature & Arts' },
    { name: 'Chicago', description: 'History & Arts' },
    { name: 'Harvard', description: 'Business & Economics' },
    { name: 'IEEE', description: 'Engineering & Tech' }
  ]
  
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success('Citation copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy')
    }
  }

  return (
    <>
      {/* Full-screen backdrop with blur - clickable to close */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[99999] transition-all duration-500 ease-out flex items-center justify-center p-4"
        onClick={onClose}
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)'
        }}
      >
        {/* Modal container - centered and prevents event bubbling */}
        <div 
          className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/40 w-full max-w-2xl max-h-[90vh] overflow-hidden transform transition-all duration-500 ease-out scale-100 opacity-100"
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(40px)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.5)'
          }}
        >
          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b border-blue-100/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-light text-slate-900 tracking-tight">
                  Citation
                </h2>
                <p className="text-sm text-slate-600 font-light mt-1">
                  Academic reference formats
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-all duration-200 hover:scale-105"
              >
                <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="max-h-[60vh] overflow-y-auto">
            {/* Paper Preview */}
            <div className="px-8 py-6 bg-gradient-to-r from-blue-50/60 to-purple-50/60 border-b border-white/20">
              <h3 className="text-lg font-medium text-slate-900 leading-snug mb-2 line-clamp-2">
                {paper.title}
              </h3>
              <div className="flex items-center text-sm text-slate-600 space-x-4">
                <span className="truncate max-w-xs">{paper.authors}</span>
                <span className="w-1 h-1 bg-slate-400 rounded-full flex-shrink-0"></span>
                <span className="flex-shrink-0">{paper.year}</span>
                <span className="w-1 h-1 bg-slate-400 rounded-full flex-shrink-0"></span>
                <span className="flex-shrink-0">{paper.citations} citations</span>
              </div>
            </div>

            {/* Format Selection */}
            <div className="px-8 py-6">
              <div className="grid grid-cols-5 gap-2 mb-8">
                {formats.map((format) => (
                  <button
                    key={format.name}
                    onClick={() => setSelectedFormat(format.name)}
                    className={`relative p-4 rounded-2xl transition-all duration-300 group ${
                      selectedFormat === format.name
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25 scale-105'
                        : 'bg-white hover:bg-blue-50 text-slate-700 border border-blue-100/50 hover:border-blue-200'
                    }`}
                  >
                    <div className="text-center">
                      <div className={`text-sm font-medium mb-1 ${
                        selectedFormat === format.name ? 'text-white' : 'text-slate-900'
                      }`}>
                        {format.name}
                      </div>
                      <div className={`text-xs ${
                        selectedFormat === format.name ? 'text-blue-100' : 'text-slate-500'
                      }`}>
                        {format.description}
                      </div>
                    </div>
                    
                    {/* Selection indicator */}
                    {selectedFormat === format.name && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Citation Display - Fixed overflow and wrapping */}
              <div className="bg-white border border-blue-100/50 rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-slate-700">
                    {selectedFormat} Format
                  </span>
                  <div className="flex items-center text-xs text-slate-500 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
                    Ready to copy
                  </div>
                </div>
                <div className="text-slate-800 text-sm leading-relaxed font-light select-all break-words whitespace-pre-wrap overflow-wrap-anywhere">
                  {generateCitation(paper, selectedFormat)}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => copyToClipboard(generateCitation(paper, selectedFormat))}
                disabled={copied}
                className={`w-full py-4 px-6 rounded-2xl font-medium text-white transition-all duration-300 transform ${
                  copied
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 scale-95'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:scale-[1.02] active:scale-95'
                } shadow-lg`}
              >
                <div className="flex items-center justify-center space-x-3">
                  {copied ? (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                      <span>Copy Citation</span>
                    </>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function PaperCard({ paper }: PaperCardProps) {
  const [showCitationModal, setShowCitationModal] = useState(false)
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-blue-500'
    if (score >= 60) return 'from-yellow-400 to-green-500'
    return 'from-orange-400 to-red-500'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    return 'Moderate'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-50/80'
    if (score >= 60) return 'bg-yellow-50/80'
    return 'bg-orange-50/80'
  }

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/50 shadow-lg hover:shadow-xl transition-all duration-300 p-6">
      {/* Header with Score */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1 mr-6">
          <h3 className="text-lg font-medium text-slate-800 leading-relaxed mb-2">
            {paper.url ? (
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 hover:underline transition-colors"
              >
                {paper.title}
              </a>
            ) : (
              paper.title
            )}
          </h3>
          
          {/* Authors and metadata */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 font-light">
            <span>{paper.authors}</span>
            {paper.year && <span className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              {paper.year}
            </span>}
            <span className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {paper.citations} citations
            </span>
          </div>
        </div>

        {/* Enhanced Score Display */}
        <div className={`${getScoreBg(paper.relevance_score)} backdrop-blur-sm rounded-2xl p-4 min-w-[120px] text-center border border-white/30`}>
          <div className="relative">
            {/* Circular Progress */}
            <div className="w-16 h-16 mx-auto mb-2 relative">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  className="text-slate-200"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className={`bg-gradient-to-r ${getScoreColor(paper.relevance_score)}`}
                  style={{
                    stroke: `url(#gradient-${paper.relevance_score})`,
                    strokeDasharray: `${175.9 * (paper.relevance_score / 100)}, 175.9`,
                  }}
                />
                {/* Gradient Definition */}
                <defs>
                  <linearGradient id={`gradient-${paper.relevance_score}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={paper.relevance_score >= 80 ? '#10b981' : paper.relevance_score >= 60 ? '#f59e0b' : '#f97316'} />
                    <stop offset="100%" stopColor={paper.relevance_score >= 80 ? '#3b82f6' : paper.relevance_score >= 60 ? '#10b981' : '#ef4444'} />
                  </linearGradient>
                </defs>
              </svg>
              {/* Score Number */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-medium text-slate-800">{paper.relevance_score}%</span>
              </div>
            </div>
            <div className="text-xs font-light text-slate-700">{getScoreLabel(paper.relevance_score)}</div>
          </div>
        </div>
      </div>

      {/* Abstract */}
      {paper.abstract && (
        <p className="text-slate-700 text-sm leading-relaxed mb-4 font-light">
          {paper.abstract}
        </p>
      )}

      {/* Relevance Explanation */}
      {paper.explanation && (
        <div className="bg-blue-50/80 backdrop-blur-sm border border-blue-200/50 rounded-xl p-4 mb-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Relevance Analysis
          </h4>
          <p className="text-sm text-blue-700 font-light">
            {paper.explanation}
          </p>
        </div>
      )}

      {/* Key Points */}
      {paper.key_points && paper.key_points.length > 0 && (
        <div className="bg-slate-50/80 backdrop-blur-sm rounded-xl p-4 mb-4">
          <h4 className="text-sm font-medium text-slate-800 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Key Insights
          </h4>
          <ul className="space-y-2">
            {paper.key_points.map((point, index) => (
              <li key={index} className="flex items-start text-sm text-slate-600 font-light">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Citation Button */}
      <div className="flex justify-end pt-2">
        <button
          onClick={() => setShowCitationModal(true)}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 rounded-lg font-light transition-all duration-200 text-sm border border-slate-200/50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <span>Copy Citation</span>
        </button>
      </div>

      {/* Citation Modal */}
      {showCitationModal && createPortal(
        <CitationModal 
          paper={paper} 
          isOpen={showCitationModal} 
          onClose={() => setShowCitationModal(false)} 
        />,
        document.body
      )}
    </div>
  )
}
