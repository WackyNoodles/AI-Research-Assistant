from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from enhanced_research_service import ResearchService
print("✓ Using enhanced research service")


load_dotenv()

app = Flask(__name__)
CORS(app)

research_service = ResearchService() if ResearchService else None

@app.route('/api/health', methods=['GET'])
def health_check():
    status = {
        'status': 'healthy',
        'message': 'Research Assistant API is running',
        'services': {
            'research_service': research_service is not None,
            'gemini_api': os.getenv('GEMINI_API_KEY') is not None and os.getenv('GEMINI_API_KEY') != 'your_gemini_api_key_here'
        }
    }
    return jsonify(status)

@app.route('/api/research', methods=['POST'])
def research_papers():
    try:
        if not research_service:
            return jsonify({
                'error': 'Research service not available. Please check your dependencies.',
                'details': 'Make sure all required packages are installed: pip install -r requirements.txt'
            }), 503
        
        data = request.get_json()

        required_fields = ['topic', 'years', 'count']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        topic = data['topic']
        years = data['years']  
        count = data['count']

        if not isinstance(topic, str) or not topic.strip():
            return jsonify({'error': 'Topic must be a non-empty string'}), 400
        
        if not isinstance(years, dict) or 'start' not in years or 'end' not in years:
            return jsonify({'error': 'Years must be an object with start and end properties'}), 400
        
        if not isinstance(count, int) or count <= 0:
            return jsonify({'error': 'Count must be a positive integer'}), 400
        
        if count > 50:
            return jsonify({'error': 'Count cannot exceed 50 papers'}), 400

        results = research_service.find_relevant_papers(
            topic=topic,
            start_year=years['start'],
            end_year=years['end'],
            max_papers=count
        )
        
        return jsonify(results)
        
    except Exception as e:
        print(f"Error in research endpoint: {str(e)}")
        return jsonify({'error': 'Internal server error occurred', 'details': str(e)}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
