import React, { useState } from 'react';

const RelevanceExplanation: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white/50 backdrop-blur-sm rounded-2xl border border-white/50 shadow-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full text-left p-6 hover:bg-white/30 rounded-2xl transition-all duration-300"
      >
        <h3 className="text-lg font-light text-slate-800 tracking-wide">
          Scoring Algorithm
        </h3>
        <div className={`w-6 h-6 rounded-full border-2 border-slate-400 flex items-center justify-center transition-all duration-300 ${
          isExpanded ? 'rotate-180 border-blue-500' : ''
        }`}>
          <svg
            className={`w-3 h-3 text-slate-400 transition-colors ${
              isExpanded ? 'text-blue-500' : ''
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 space-y-6">
          <p className="text-slate-600 font-light">
            Each paper receives a relevance score from 0-100% using our enhanced AI-powered algorithm:
          </p>

          <div className="space-y-5">
            {/* Abstract Analysis - Core Signal */}
            <div className="relative">
              <div className="flex items-start space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 mb-2">
                    Abstract Analysis <span className="text-blue-500 text-sm">(42.5%)</span>
                  </h4>
                  <p className="text-slate-600 text-sm mb-3 font-light">
                    Core relevance signal using semantic embeddings and contextual matching
                  </p>
                  <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 space-y-1">
                      <div><span className="font-medium">Method:</span> Semantic similarity + keyword analysis</div>
                      <div><span className="font-medium">Focus:</span> Methodology alignment and content relevance</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Title Relevance */}
            <div className="relative">
              <div className="flex items-start space-x-4">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 mb-2">
                    Title Matching <span className="text-green-500 text-sm">(22.5%)</span>
                  </h4>
                  <p className="text-slate-600 text-sm mb-3 font-light">
                    Direct keyword presence and semantic alignment in paper titles
                  </p>
                  <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 space-y-1">
                      <div><span className="font-medium">Formula:</span> (Matched keywords / Total keywords) × 22.5</div>
                      <div><span className="font-medium">Example:</span> "machine learning" → 2/2 keywords = 22.5 points</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Citation Impact */}
            <div className="relative">
              <div className="flex items-start space-x-4">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 mb-2">
                    Citation Impact <span className="text-purple-500 text-sm">(17.5%)</span>
                  </h4>
                  <p className="text-slate-600 text-sm mb-3 font-light">
                    Academic influence with logarithmic scaling to reduce bias
                  </p>
                  <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 space-y-1">
                      <div><span className="font-medium">Formula:</span> log₁₀(citations + 1) × scale factor</div>
                      <div><span className="font-medium">Benefit:</span> High-cited papers don't massively outweigh others</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recency Factor */}
            <div className="relative">
              <div className="flex items-start space-x-4">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 mb-2">
                    Recency Factor <span className="text-orange-500 text-sm">(12.5%)</span>
                  </h4>
                  <p className="text-slate-600 text-sm mb-3 font-light">
                    Exponential time-decay favoring recent publications
                  </p>
                  <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 space-y-1">
                      <div><span className="font-medium">Formula:</span> 12.5 × exp(-(years/half_life))</div>
                      <div><span className="font-medium">Half-life:</span> 5 years for balanced decay curve</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Venue Quality */}
            <div className="relative">
              <div className="flex items-start space-x-4">
                <div className="w-2 h-2 bg-pink-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 mb-2">
                    Venue Credibility <span className="text-pink-500 text-sm">(5%)</span>
                  </h4>
                  <p className="text-slate-600 text-sm mb-3 font-light">
                    Journal/conference quality and publication venue assessment
                  </p>
                  <div className="bg-slate-50/80 backdrop-blur-sm p-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 space-y-1">
                      <div><span className="font-medium">Factors:</span> Journal impact, conference rankings</div>
                      <div><span className="font-medium">Heuristics:</span> Citation patterns and venue indicators</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Score Ranges */}
          <div className="mt-8 p-6 bg-gradient-to-r from-blue-50/80 to-purple-50/80 backdrop-blur-sm rounded-2xl border border-blue-100/50">
            <h4 className="font-medium text-slate-800 mb-4">Enhanced Scoring System</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-full h-3 bg-gradient-to-r from-red-300 to-orange-300 rounded-full mb-2"></div>
                <div className="text-sm font-medium text-slate-700">0-60: Moderate</div>
                <div className="text-xs text-slate-500">Limited relevance detected</div>
              </div>
              <div className="text-center">
                <div className="w-full h-3 bg-gradient-to-r from-yellow-300 to-green-300 rounded-full mb-2"></div>
                <div className="text-sm font-medium text-slate-700">60-80: High</div>
                <div className="text-xs text-slate-500">Strong relevance with good alignment</div>
              </div>
              <div className="text-center">
                <div className="w-full h-3 bg-gradient-to-r from-green-300 to-blue-300 rounded-full mb-2"></div>
                <div className="text-sm font-medium text-slate-700">80-100: Excellent</div>
                <div className="text-xs text-slate-500">Exceptional relevance and quality</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RelevanceExplanation;
