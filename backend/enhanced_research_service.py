import os
import requests
from bs4 import BeautifulSoup
import time
import random
from urllib.parse import urlencode
import json
import re
import math
from datetime import datetime

class ResearchService:
    def __init__(self):
        self.gemini_available = False
        self.model = None
        
        try:
            import google.generativeai as genai
            gemini_api_key = os.getenv('GEMINI_API_KEY')
            if gemini_api_key and gemini_api_key != 'your_gemini_api_key_here':
                genai.configure(api_key=gemini_api_key)
                self.model = genai.GenerativeModel('gemini-1.5-flash')
                self.gemini_available = True
                print("✓ Gemini AI initialized successfully")
            else:
                print("⚠ Gemini API key not found - using fallback analysis")
        except ImportError:
            print("⚠ Gemini AI not available - using fallback analysis")
        except Exception as e:
            print(f"⚠ Gemini initialization failed: {e} - using fallback analysis")
        
        self.embeddings_available = False
        try:
            import numpy as np
            self.embeddings_available = True
            print("✓ Basic embeddings initialized")
        except ImportError:
            print("⚠ NumPy not available - using keyword matching only")

    def scrape_google_scholar(self, query, start_year, end_year, max_results=20):
        papers = []

        params = {
            'q': query,
            'as_ylo': start_year,
            'as_yhi': end_year,
            'hl': 'en',
            'as_sdt': '0,5'
        }
        
        base_url = "https://scholar.google.com/scholar?"
        
        user_agents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        ]
        
        try:
            start = 0
            consecutive_failures = 0
            max_consecutive_failures = 3
            
            while len(papers) < max_results and start < 100 and consecutive_failures < max_consecutive_failures:
                params['start'] = start
                url = base_url + urlencode(params)
                
                headers = {
                    'User-Agent': random.choice(user_agents),
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Accept-Encoding': 'gzip, deflate',
                    'DNT': '1',
                    'Connection': 'keep-alive',
                    'Upgrade-Insecure-Requests': '1'
                }
                
                print(f"Fetching page {start//10 + 1} from Google Scholar...")
                
                delay = random.uniform(3, 7)
                time.sleep(delay)
                
                try:
                    response = requests.get(url, headers=headers, timeout=30)
                    response.raise_for_status()
                    
                    soup = BeautifulSoup(response.content, 'html.parser')
                    
                    if "unusual traffic" in response.text.lower() or "captcha" in response.text.lower():
                        print("⚠ Google Scholar is showing captcha - stopping search")
                        break
                    
                    paper_entries = soup.find_all('div', class_='gs_r gs_or gs_scl')
                    
                    if not paper_entries:
                        consecutive_failures += 1
                        print(f"No papers found on page {start//10 + 1}")
                        if consecutive_failures >= max_consecutive_failures:
                            print("Multiple consecutive failures - stopping search")
                            break
                        start += 10
                        continue
                    
                    consecutive_failures = 0
                    page_papers = 0
                    
                    for entry in paper_entries:
                        if len(papers) >= max_results:
                            break
                            
                        paper_info = self._extract_paper_info(entry)
                        if paper_info:
                            papers.append(paper_info)
                            page_papers += 1
                    
                    print(f"Found {page_papers} papers on page {start//10 + 1}")
                    start += 10
                    
                except requests.exceptions.RequestException as e:
                    print(f"Request failed for page {start//10 + 1}: {e}")
                    consecutive_failures += 1
                    start += 10
                    continue
                    
        except Exception as e:
            print(f"Error scraping Google Scholar: {str(e)}")
        
        print(f"Total papers scraped: {len(papers)}")
        return papers[:max_results]

    def _extract_paper_info(self, entry):
        try:
            paper = {
                'title': '',
                'authors': '',
                'abstract': '',
                'url': '',
                'year': None,
                'citations': 0
            }
            

            title_elem = entry.find('h3', class_='gs_rt')
            if title_elem:
                link_elem = title_elem.find('a')
                if link_elem:
                    paper['title'] = self._clean_text(link_elem.get_text())
                    href = link_elem.get('href', '')
                    if href.startswith('/'):
                        href = 'https://scholar.google.com' + href
                    paper['url'] = href
                else:

                    paper['title'] = self._clean_text(title_elem.get_text())
            
            if not paper['title']:
                return None
            authors_elem = entry.find('div', class_='gs_a')
            if authors_elem:
                authors_text = authors_elem.get_text()
                paper['authors'] = self._clean_authors(authors_text)
                
                year_match = re.search(r'\b(19|20)\d{2}\b', authors_text)
                if year_match:
                    paper['year'] = int(year_match.group())
            
            abstract_elem = entry.find('div', class_='gs_rs')
            if abstract_elem:
                paper['abstract'] = self._clean_text(abstract_elem.get_text())
            
            try:
                citation_links = entry.find_all('a')
                for link in citation_links:
                    link_text = link.get_text()
                    if 'Cited by' in link_text:
                        citations = re.search(r'Cited by (\d+)', link_text)
                        if citations:
                            paper['citations'] = int(citations.group(1))
                        break
            except:
                pass
            
            return paper if paper['title'] else None
            
        except Exception as e:
            print(f"Error extracting paper info: {str(e)}")
            return None

    def _clean_text(self, text):
        if not text:
            return ""
        cleaned = ' '.join(text.strip().split())
        return cleaned

    def _clean_authors(self, authors_text):
        if not authors_text:
            return ""
        
        cleaned = self._clean_text(authors_text)
        
        parts = cleaned.split(' - ')
        if len(parts) > 1:
            return parts[0].strip()
        
        year_pattern = r'\b(19|20)\d{2}\b'
        year_match = re.search(year_pattern, cleaned)
        if year_match:
            authors_part = cleaned[:year_match.start()].strip()
            if authors_part and len(authors_part) < len(cleaned):
                return authors_part.rstrip(' ,-')
        
        return cleaned

    def analyze_relevance(self, papers, query):
        if not papers:
            return []
        
        print(f"Analyzing relevance of {len(papers)} papers...")
        
        if self.gemini_available:
            return self._analyze_relevance_with_gemini(papers, query)
        elif self.embeddings_available:
            return self._analyze_relevance_with_embeddings(papers, query)
        else:
            return self._analyze_relevance_fallback(papers, query)

    def _analyze_relevance_with_gemini(self, papers, query):
        relevant_papers = []
        
        for i, paper in enumerate(papers):
            try:
                print(f"Analyzing paper {i+1}/{len(papers)} with Gemini AI...")
                
                paper_text = f"""
                Title: {paper['title']}
                Abstract: {paper['abstract'][:500]}...
                Authors: {paper['authors']}
                Year: {paper.get('year', 'Unknown')}
                Citations: {paper.get('citations', 0)}
                """
                
                prompt = f"""
                Analyze the relevance of this research paper to the query: "{query}"
                
                Paper Information:
                {paper_text}
                
                Use this enhanced scoring framework:
                - Title relevance: 22.5% - Direct keyword matches and semantic alignment
                - Abstract/context analysis: 42.5% - Core content relevance and methodology alignment  
                - Citation impact: 17.5% - Academic influence (use logarithmic scaling for high citations)
                - Recency factor: 12.5% - Publication date relevance with decay
                - Venue credibility: 5% - Journal/conference quality indicators
                
                Provide a JSON response with:
                {{
                    "relevance_score": [score from 0-100 using above framework],
                    "explanation": "[detailed explanation of relevance with scoring breakdown]",
                    "key_points": ["point 1", "point 2", "point 3"],
                    "score_breakdown": {{
                        "title_score": [0-22.5],
                        "abstract_score": [0-42.5], 
                        "citation_score": [0-17.5],
                        "recency_score": [0-12.5],
                        "venue_score": [0-5]
                    }}
                }}
                
                Focus heavily on abstract analysis as the primary relevance signal.
                """
                
                response = self.model.generate_content(prompt)
                
                try:
                    response_text = response.text
                    json_start = response_text.find('{')
                    json_end = response_text.rfind('}') + 1
                    
                    if json_start != -1 and json_end > json_start:
                        json_str = response_text[json_start:json_end]
                        analysis = json.loads(json_str)
                        
                        paper['relevance_score'] = analysis.get('relevance_score', 0)
                        paper['explanation'] = analysis.get('explanation', '')
                        paper['key_points'] = analysis.get('key_points', [])
                        
                        if paper['relevance_score'] >= 60:
                            relevant_papers.append(paper)
                        
                except (json.JSONDecodeError, KeyError) as e:
                    print(f"Error parsing Gemini response: {e}")
                    score = self._calculate_keyword_relevance(paper, query)
                    paper['relevance_score'] = score
                    paper['explanation'] = "Analyzed using keyword matching due to parsing error"
                    paper['key_points'] = []
                    
                    if score >= 60:
                        relevant_papers.append(paper)
                
                time.sleep(1)
                
            except Exception as e:
                print(f"Error analyzing paper with Gemini: {e}")
                score = self._calculate_keyword_relevance(paper, query)
                paper['relevance_score'] = score
                paper['explanation'] = "Analyzed using fallback method due to AI error"
                paper['key_points'] = []
                
                if score >= 60:
                    relevant_papers.append(paper)
        
        return sorted(relevant_papers, key=lambda x: x['relevance_score'], reverse=True)

    def _analyze_relevance_with_embeddings(self, papers, query):
        relevant_papers = []
        
        try:
            for paper in papers:
                score = self._calculate_keyword_relevance(paper, query)
                
                paper['relevance_score'] = score
                paper['explanation'] = f"Keyword-based relevance analysis"
                paper['key_points'] = self._extract_key_points_simple(paper, query)
                
                if score >= 60:
                    relevant_papers.append(paper)
                    
        except Exception as e:
            print(f"Error with similarity analysis: {e}")
            return self._analyze_relevance_fallback(papers, query)
        
        return sorted(relevant_papers, key=lambda x: x['relevance_score'], reverse=True)

    def _analyze_relevance_fallback(self, papers, query):
        relevant_papers = []
        
        for paper in papers:
            score = self._calculate_keyword_relevance(paper, query)
            paper['relevance_score'] = score
            paper['explanation'] = "Analyzed using keyword matching and citation metrics"
            paper['key_points'] = self._extract_key_points_simple(paper, query)
            
            if score >= 50:
                relevant_papers.append(paper)
        
        return sorted(relevant_papers, key=lambda x: x['relevance_score'], reverse=True)

    def _calculate_keyword_relevance(self, paper, query):
        """
        Enhanced relevance scoring with improved weights and formulas
        
        Weights:
        - Title relevance: 22.5% (average of 20-25%)
        - Abstract/context analysis: 42.5% (core signal, 40-45%)  
        - Citation impact: 17.5% (15-20%)
        - Recency factor: 12.5% (10-15%)
        - Venue credibility: 5% (optional)
        """
        total_score = 0
        
        query_words = set(word.lower().strip() for word in query.split() if len(word.strip()) > 2)
        if not query_words:
            return 0
        
        # 1. Title Relevance (22.5%)
        title_text = paper['title'].lower()
        title_matches = sum(1 for word in query_words if word in title_text)
        title_score = (title_matches / len(query_words)) * 22.5
        total_score += title_score
        
        # 2. Abstract/Context Analysis (42.5%) - Enhanced semantic matching
        abstract_text = paper['abstract'].lower()
        
        # Basic keyword matching
        abstract_matches = sum(1 for word in query_words if word in abstract_text)
        basic_abstract_score = (abstract_matches / len(query_words)) * 30
        
        # Semantic context bonus (enhanced analysis)
        context_bonus = self._calculate_semantic_context(abstract_text, query_words) * 12.5
        
        abstract_total = basic_abstract_score + context_bonus
        total_score += min(42.5, abstract_total)  # Cap at max weight
        
        # 3. Citation Impact (17.5%) - Logarithmic scaling
        citations = max(0, paper.get('citations', 0))
        if citations > 0:
            # Logarithmic scaling: min(17.5, log10(citations + 1) * scale_factor)
            scale_factor = 5.0  # Adjust this to tune citation impact
            citation_score = min(17.5, math.log10(citations + 1) * scale_factor)
            total_score += citation_score
        
        # 4. Recency Factor (12.5%) - Exponential decay
        current_year = datetime.now().year
        paper_year = paper.get('year')
        if paper_year and isinstance(paper_year, int):
            years_since = current_year - paper_year
            half_life = 5.0  # Years for score to decay to half
            
            if years_since >= 0:  # Only for past/current papers
                recency_score = 12.5 * math.exp(-(years_since / half_life))
                total_score += recency_score
        
        # 5. Venue Quality Factor (5%) - Simple heuristic
        venue_score = self._calculate_venue_quality(paper) * 5
        total_score += venue_score
        
        return min(100, round(total_score, 1))
    
    def _calculate_semantic_context(self, abstract_text, query_words):
        """
        Enhanced semantic analysis for abstract relevance
        """
        if not abstract_text or not query_words:
            return 0
        
        # Look for semantic indicators
        semantic_score = 0
        
        # Check for methodology alignment
        method_terms = ['method', 'approach', 'algorithm', 'technique', 'framework', 'model']
        method_found = any(term in abstract_text for term in method_terms)
        if method_found and any('method' in word or 'approach' in word for word in query_words):
            semantic_score += 0.3
        
        # Check for domain-specific terms clustering
        sentences = abstract_text.split('.')
        for sentence in sentences[:3]:  # Focus on first 3 sentences
            sentence_matches = sum(1 for word in query_words if word in sentence)
            if sentence_matches >= 2:  # Multiple keywords in same sentence
                semantic_score += 0.2
        
        # Check for research outcome terms
        outcome_terms = ['result', 'findings', 'conclusion', 'performance', 'evaluation']
        if any(term in abstract_text for term in outcome_terms):
            semantic_score += 0.1
        
        return min(1.0, semantic_score)  # Normalize to 0-1
    
    def _calculate_venue_quality(self, paper):
        """
        Simple venue quality assessment based on available data
        """
        # This is a placeholder - in practice, you'd have a venue quality database
        venue_score = 0
        
        # Basic heuristics based on paper metadata
        title = paper.get('title', '').lower()
        
        # Check for conference/journal indicators
        if any(term in title for term in ['proceedings', 'conference', 'workshop']):
            venue_score = 0.3  # Conference papers
        elif any(term in title for term in ['journal', 'transactions', 'letters']):
            venue_score = 0.7  # Journal papers typically higher quality
        else:
            venue_score = 0.5  # Default/unknown venue
        
        # Citation-based venue quality estimation
        citations = paper.get('citations', 0)
        if citations > 100:
            venue_score = min(1.0, venue_score + 0.3)
        elif citations > 50:
            venue_score = min(1.0, venue_score + 0.1)
        
        return venue_score

    def _extract_key_points_simple(self, paper, query):
        key_points = []
        
        if paper.get('citations', 0) > 50:
            key_points.append(f"Highly cited paper with {paper['citations']} citations")
        
        if paper.get('year') and paper['year'] >= datetime.now().year - 2:
            key_points.append("Recent publication within the last 2 years")
        
        method_keywords = ['method', 'approach', 'algorithm', 'technique', 'framework']
        text = f"{paper['title']} {paper['abstract']}".lower()
        if any(keyword in text for keyword in method_keywords):
            key_points.append("Contains methodological contributions")
        
        return key_points[:3]

    def find_relevant_papers(self, topic, start_year, end_year, max_papers):
        try:
            print(f"Starting research for: {topic}")
            print(f"Year range: {start_year} - {end_year}")
            print(f"Maximum papers: {max_papers}")
            
            search_limit = min(max_papers * 3, 60)
            raw_papers = self.scrape_google_scholar(
                query=topic,
                start_year=start_year,
                end_year=end_year,
                max_results=search_limit
            )
            
            if not raw_papers:
                return {
                    'success': True,
                    'papers': [],
                    'message': 'No papers found for the given criteria. Try broader search terms or different date range.',
                    'total_found': 0
                }
            
            print(f"Found {len(raw_papers)} papers from Google Scholar")
            
            relevant_papers = self.analyze_relevance(raw_papers, topic)
            
            final_papers = relevant_papers[:max_papers]
            
            print(f"Returning {len(final_papers)} relevant papers")
            
            if len(final_papers) == 0:
                message = f'Found {len(raw_papers)} papers but none met the relevance threshold. Try broader search terms.'
            elif len(final_papers) < max_papers:
                message = f'Found {len(final_papers)} relevant papers out of {len(raw_papers)} total papers (requested {max_papers})'
            else:
                message = f'Found {len(final_papers)} highly relevant papers out of {len(raw_papers)} total papers'
            
            return {
                'success': True,
                'papers': final_papers,
                'message': message,
                'total_found': len(raw_papers),
                'relevant_found': len(relevant_papers)
            }
            
        except Exception as e:
            print(f"Error in find_relevant_papers: {str(e)}")
            return {
                'success': False,
                'error': f'Search failed: {str(e)}',
                'papers': []
            }
