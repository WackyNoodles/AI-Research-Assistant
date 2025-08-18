'use client'

import React, { useState } from 'react'
import { ResearchRequest } from '@/types/research'
import toast from 'react-hot-toast'

interface ResearchFormProps {
  onSubmit: (request: ResearchRequest) => void
  isLoading: boolean
}

export default function ResearchForm({ onSubmit, isLoading }: ResearchFormProps) {
  const [topic, setTopic] = useState<string>('')
  const [startYear, setStartYear] = useState<number>(2020)
  const [endYear, setEndYear] = useState<number>(new Date().getFullYear())
  const [count, setCount] = useState<number>(10)

  // Force re-render when state changes
  const handleTopicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setTopic(value)
  }

  const handleStartYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value)
    if (!isNaN(value)) {
      setStartYear(Math.max(1900, Math.min(new Date().getFullYear(), value)))
    }
  }

  const handleEndYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value)
    if (!isNaN(value)) {
      setEndYear(Math.max(1900, Math.min(new Date().getFullYear(), value)))
    }
  }

  const handleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value)
    if (!isNaN(value)) {
      setCount(Math.max(1, Math.min(50, value)))
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Validation
    if (!topic.trim()) {
      toast.error('Please enter a research topic')
      return
    }

    if (startYear > endYear) {
      toast.error('Start year cannot be greater than end year')
      return
    }

    if (count < 1 || count > 50) {
      toast.error('Number of papers must be between 1 and 50')
      return
    }

    const request: ResearchRequest = {
      topic: topic.trim(),
      years: {
        start: startYear,
        end: endYear
      },
      count
    }

    onSubmit(request)
  }

  return (
    <div>
      <h2 className="text-xl font-light text-slate-800 mb-6 tracking-wide">Search Research Papers</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Research Topic */}
        <div>
          <label htmlFor="topic" className="block text-sm font-light text-slate-700 mb-3">
            Research Topic
          </label>
          <input
            type="text"
            id="topic"
            value={topic}
            onChange={handleTopicChange}
            placeholder="Enter your research topic or area of interest..."
            className="w-full px-4 py-4 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-slate-800 placeholder-slate-400 font-light transition-all duration-300"
            disabled={isLoading}
          />
          <p className="text-xs text-slate-500 mt-2 font-light">
            Enter your research topic or keywords
          </p>
        </div>

        {/* Year Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="start-year" className="block text-sm font-light text-slate-700 mb-3">
              From
            </label>
            <input
              type="number"
              id="start-year"
              value={startYear.toString()}
              onChange={handleStartYearChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-center text-slate-800 font-light transition-all duration-300"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="end-year" className="block text-sm font-light text-slate-700 mb-3">
              To
            </label>
            <input
              type="number"
              id="end-year"
              value={endYear.toString()}
              onChange={handleEndYearChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-center text-slate-800 font-light transition-all duration-300"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Number of Papers */}
        <div>
          <label htmlFor="count" className="block text-sm font-light text-slate-700 mb-3">
            Number of Papers
          </label>
          <input
            type="number"
            id="count"
            value={count.toString()}
            onChange={handleCountChange}
            min="1"
            max="50"
            className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 text-center text-slate-800 font-light transition-all duration-300"
            disabled={isLoading}
          />
          <p className="text-xs text-slate-500 mt-2 font-light">
            Maximum papers to find (1-50)
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 px-6 rounded-xl font-light hover:from-blue-600 hover:to-purple-700 focus:ring-2 focus:ring-blue-500/30 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-3">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Searching Papers...</span>
            </div>
          ) : (
            <span className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span>Search Papers</span>
            </span>
          )}
        </button>
      </form>
    </div>
  )
}
