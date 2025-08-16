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
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Search Research Papers</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Research Topic */}
        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
            Research Topic
          </label>
          <input
            type="text"
            id="topic"
            value={topic}
            onChange={handleTopicChange}
            placeholder="e.g., machine learning in healthcare, quantum computing, climate change adaptation"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white placeholder-gray-500"
            disabled={isLoading}
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter your research topic or keywords
          </p>
        </div>

        {/* Year Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="start-year" className="block text-sm font-medium text-gray-700 mb-2">
              Start Year
            </label>
            <input
              type="number"
              id="start-year"
              value={startYear.toString()}
              onChange={handleStartYearChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-gray-900 bg-white"
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="end-year" className="block text-sm font-medium text-gray-700 mb-2">
              End Year
            </label>
            <input
              type="number"
              id="end-year"
              value={endYear.toString()}
              onChange={handleEndYearChange}
              min="1900"
              max={new Date().getFullYear()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-gray-900 bg-white"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Number of Papers */}
        <div>
          <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-2">
            Number of Papers
          </label>
          <input
            type="number"
            id="count"
            value={count.toString()}
            onChange={handleCountChange}
            min="1"
            max="50"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-gray-900 bg-white"
            disabled={isLoading}
          />
          <p className="text-sm text-gray-500 mt-1">
            Maximum number of papers to find (1-50)
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <div className="loading-spinner mr-2"></div>
              Searching Papers...
            </div>
          ) : (
            'Search Papers'
          )}
        </button>
      </form>
    </div>
  )
}
