# ResearchHub

An AI-powered web application designed to help researchers quickly find and evaluate academic papers. Instead of spending hours manually browsing through search results, ResearchHub automatically searches Google Scholar and provides intelligent analysis of paper relevance with detailed explanations of why each paper matters for your research.

## What It Does

- **Smart Paper Search**: Searches Google Scholar for research papers within your specified date ranges
- **Advanced Relevance Scoring**: Uses our enhanced AI algorithm with semantic analysis to rank paper relevance
- **Multi-Factor Analysis**: Evaluates papers using title matching, abstract analysis, citations, recency, and venue quality
- **Clear Explanations**: Provides detailed explanations for why each paper is worth reading
- **Clean Interface**: Built with Next.js for a smooth, responsive user experience
- **Flexible Filtering**: Customize your search by topic, date range, and number of papers

## Enhanced Relevance Scoring

ResearchHub uses a sophisticated 5-factor scoring algorithm to evaluate paper relevance:

### Scoring Components & Weights

1. **Abstract Analysis (42.5%)** - *Core relevance signal*
   - Semantic embeddings and contextual matching
   - Methodology alignment assessment
   - Primary factor for determining relevance

2. **Title Matching (22.5%)**
   - Direct keyword presence in titles
   - Semantic alignment with search terms
   - Balanced weight for title importance

3. **Citation Impact (17.5%)**
   - Academic influence measurement
   - Logarithmic scaling to reduce bias from highly-cited papers
   - Prevents citation count from overwhelming other factors

4. **Recency Factor (12.5%)**
   - Publication date relevance with exponential time-decay
   - 5-year half-life for balanced temporal weighting
   - Promotes recent research while valuing established work

5. **Venue Credibility (5%)**
   - Journal impact factor and conference rankings
   - Publication quality indicators
   - Supplementary quality signal

### Key Improvements

- **Logarithmic Citation Scaling**: Prevents papers with 1000+ citations from dominating those with 100 citations
- **Exponential Recency Decay**: Smooth time-based scoring rather than hard cutoffs  
- **Semantic Context Analysis**: Goes beyond keyword matching to understand research context
- **Venue Quality Assessment**: Considers publication venue credibility in scoring

## Technology Stack

### Backend
- **Flask**: Python web framework for the API
- **Google Gemini**: For analyzing paper relevance and generating explanations  
- **BeautifulSoup**: Web scraping Google Scholar search results
- **LangChain**: Framework for working with language models
- **Sentence Transformers**: Text embeddings for similarity matching
- **FAISS**: Vector search for finding similar content

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Hot Toast**: Toast notifications

## Getting Started

You'll need Python 3.8+, Node.js 18+, and a free Google Gemini API key.

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ResearchAssistant
```

### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Set up your environment variables
cp .env.example .env
```

**Important**: Edit the `.env` file and add your actual Gemini API key:
```env
# Google Gemini API Configuration
# Get your free API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_actual_api_key_here

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True

# Optional: Adjust request delays to avoid rate limiting
SCHOLAR_DELAY_SECONDS=2
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install Node.js dependencies  
npm install

# Optional: Set backend URL if different from default
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:5000" > .env.local
```

### 4. Get Your Google Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key (it's free!)
3. Copy the key and paste it into your `backend/.env` file

## Running the Application

### Start the Backend

```bash
cd backend
python app.py
```

The Flask server will start on `http://localhost:5000`

### Start the Frontend

```bash
cd frontend
npm run dev
```

The Next.js app will start on `http://localhost:3000`

## How to Use

1. Open your browser and navigate to `http://localhost:3000`
2. Enter your research topic (like "machine learning in healthcare" or "quantum computing applications")
3. Choose the date range for papers you want to find
4. Set how many papers you'd like to see (1-50)
5. Hit "Search Papers" and wait for the analysis to complete
6. Browse through the results with relevance scores and explanations

## How It Works Behind the Scenes

1. **Search Phase**: The system queries Google Scholar with your topic and date criteria
2. **Data Collection**: Paper titles, abstracts, authors, and citation counts are extracted
3. **Relevance Analysis**: Google Gemini evaluates how relevant each paper is to your topic
4. **Scoring & Ranking**: Papers get scored (0-100) and sorted by relevance
5. **Quality Filtering**: Only papers that meet the relevance threshold make it to your results
6. **Rich Results**: Each paper comes with detailed explanations of why it's worth your time

## What You Can Customize

### Search Options
- **Topic**: Any research area or keywords you're interested in
- **Date Range**: Filter papers by publication year to get recent or historical research
- **Result Count**: Set how many papers to analyze (the system might return fewer if it doesn't find enough relevant ones)

### Analysis Features
- **Relevance Scoring**: Each paper gets a 0-100 relevance score based on how well it matches your topic
- **Detailed Explanations**: Clear explanations of why each paper is worth reading for your research
- **Key Insights**: Bullet points highlighting the most important aspects of each paper
- **Citation Data**: See how many times each paper has been cited by other researchers

## API Endpoints

### GET /api/health
Health check endpoint

### POST /api/research
Main research endpoint

**Request Body:**
```json
{
  "topic": "machine learning in healthcare",
  "years": {
    "start": 2020,
    "end": 2024
  },
  "count": 10
}
```

**Response:**
```json
{
  "success": true,
  "papers": [
    {
      "title": "Paper Title",
      "authors": "Author Names",
      "abstract": "Paper abstract...",
      "url": "https://link-to-paper",
      "year": 2023,
      "citations": 15,
      "relevance_score": 85,
      "explanation": "This paper is relevant because...",
      "key_points": ["Point 1", "Point 2"]
    }
  ],
  "message": "Found 5 relevant papers out of 20 total papers",
  "total_found": 20,
  "relevant_found": 5
}
```

## Troubleshooting

### Common Issues & Solutions

1. **No papers found**: Try using broader search terms or expanding your date range
2. **Slow searches**: The system includes intentional delays to respect Google Scholar's limits - this is normal
3. **API key problems**: Double-check that your Gemini API key is correctly set in the `.env` file and has remaining quota
4. **Installation issues**: Make sure all Python packages installed successfully with `pip install -r requirements.txt`

### Rate Limiting
The system includes built-in delays between requests to Google Scholar to avoid getting blocked. This means searches might take a few minutes, but it keeps everything running smoothly.

## Contributing

Contributions are welcome! Here's how to contribute:

1. Fork this repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes and test them thoroughly
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to your branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## License

This project is open source and available for educational use. Please be respectful of Google Scholar's terms of service and rate limits when using this application.

## Important Notes

This application is designed for research assistance and exploration. While the relevance analysis is quite good, manual review of papers is recommended to ensure they truly fit your research needs. The analysis provides helpful suggestions, but your expertise and judgment remain essential for making final research decisions.
