# Mytreya AI Agent Setup Guide

## Overview

Mytreya is an advanced AI agent that provides personalized spiritual guidance using:
- **Weaviate** vector database for knowledge storage
- **GraphRAG** pipeline for knowledge ingestion and graph construction
- **NLWeb** orchestration for intelligent query processing
- **Llama 3.1:8b** LLM for natural language generation
- **Django REST API** for backend integration
- **React Native** chat interface for user interaction

## Architecture

```
Frontend (React Native Web/Mobile) 
    ↓ HTTP/WebSocket
Backend (Django REST API)
    ↓ Python Client
Mytreya Agent (NLWeb Orchestration)
    ↓ Vector Search + Graph Traversal
Weaviate Database (Knowledge Entities + Relationships + Community Reports)
    ↓ LLM Generation
Llama 3.1:8b (via Ollama)
```

## Integration Status

### Completed Components

**Backend Implementation**
- Weaviate client with schema definitions (`mytreya_weaviate.py`)
- GraphRAG pipeline configuration (`mytreya_graphrag_config.py`) 
- NLWeb orchestration agent (`mytreya_agent.py`)
- Django REST API endpoints (`mytreya_api.py`)
- URL routing and authentication integration

**Frontend Implementation**
- React Native MytreyaScreen component with chat interface
- Daily spiritual teachings (Darshan) display
- Source citations and typing indicators
- Integration with onboarding flow and navigation

**Configuration & Dependencies**
- Docker Compose setup for all services
- Environment variable templates
- Python dependencies installed
- TypeScript errors resolved

**Documentation & Setup**
- Comprehensive setup guide
- API endpoint documentation
- Troubleshooting instructions

## Quick Start

### 1. Install Dependencies

```bash
# Backend dependencies (already installed)
cd backend
pip install -r requirements.txt
pip install -r requirements.graphrag.txt

# Frontend dependencies
cd ../miracle-journey-mobile
yarn install
```

### 2. Environment Setup

Copy and configure environment variables:

```bash
cd backend
cp .env.mytreya.example .env
```

Update key variables in `.env`:

```env
# Weaviate Configuration
WEAVIATE_URL=http://localhost:8080
WEAVIATE_API_KEY=your_weaviate_key

# Llama LLM Configuration  
LLAMA_API_BASE=http://localhost:11434
LLAMA_MODEL=llama3.1:8b

# Embedding Model
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2

# GraphRAG Configuration
GRAPHRAG_INPUT_DIR=./data/spiritual_texts
GRAPHRAG_OUTPUT_DIR=./output/graphrag

# Security
MYTREYA_API_KEY=your_secure_api_key
```

### 3. Start Services

**Option A: With Docker (Recommended)**
```bash
# Start Weaviate, Ollama, Redis services
docker compose -f docker-compose.mytreya.yml up -d

# Start Django backend
python manage.py runserver

# Start React Native frontend
cd ../miracle-journey-mobile
yarn web
```

**Option B: Manual Setup (Development)**
```bash
# Install and start Weaviate locally
# Install and start Ollama with llama3.1:8b model
# Start Redis server
# Then start Django and React Native as above
```

### 4. Initialize Knowledge Base

```bash
# Create Weaviate schema
python manage.py shell
>>> from astrology.mytreya_weaviate import MytreyaWeaviateClient
>>> client = MytreyaWeaviateClient()
>>> client.create_schema()

# Run GraphRAG pipeline (after adding spiritual texts)
>>> from astrology.mytreya_graphrag_config import GraphRAGManager
>>> manager = GraphRAGManager()
>>> manager.run_full_pipeline()
```

## Project Structure

```
backend/
├── astrology/
│   ├── mytreya_weaviate.py      # Weaviate client & schema
│   ├── mytreya_agent.py         # NLWeb orchestration agent  
│   ├── mytreya_api.py          # Django REST API endpoints
│   └── mytreya_graphrag_config.py # GraphRAG pipeline
├── docker-compose.mytreya.yml   # Docker services
├── requirements.graphrag.txt    # AI dependencies
└── .env.mytreya.example        # Environment template

miracle-journey-mobile/
├── src/
│   ├── screens/
│   │   └── MytreyaScreen.tsx   # Chat interface
│   └── navigation/
│       └── OnboardingNavigator.tsx # Fixed navigation
└── App.tsx                     # Restored original flow
```

## API Endpoints

### Mytreya Agent Endpoints

- `POST /api/mytreya/ask/` - Ask a question to Mytreya
- `GET /api/mytreya/stream/{conversation_id}/` - Stream responses  
- `GET /api/mytreya/darshan/` - Get daily spiritual teaching
- `GET /api/mytreya/topics/` - Browse spiritual topics
- `GET /api/mytreya/status/` - Check agent health

### Example Usage

```javascript
// Ask Mytreya a question
const response = await fetch('/api/mytreya/ask/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    question: "What does my birth chart say about my spiritual path?",
    user_context: {
      birth_data: userBirthData,
      preferences: userPreferences
    }
  })
});

// Get daily spiritual teaching
const darshan = await fetch('/api/mytreya/darshan/', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Frontend Features

### MytreyaScreen Component

- **Real-time Chat Interface** - Smooth messaging with typing indicators
- **Daily Darshan Display** - Spiritual teachings updated daily
- **Source Citations** - Toggle to show knowledge sources
- **Personalized Context** - Uses birth chart data for responses
- **Responsive Design** - Works on web and mobile platforms

### Navigation Integration

- **Restored Original Onboarding** - Complete flow with all screens
- **Fixed Import Paths** - Resolved TypeScript errors
- **Seamless Navigation** - Proper routing between onboarding and main app
   python -c "
   from astrology.mytreya_weaviate import MytreyaWeaviateClient
   client = MytreyaWeaviateClient()
   print(client.get_collection_stats())
   client.close()
   "
   ```

### Supported Text Formats

- **Sacred Texts**: Bhagavad Gita, Bible, Quran, Buddhist sutras
- **Philosophical Works**: Upanishads, Tao Te Ching, etc.
- **Modern Teachings**: Contemporary spiritual writings
- **Esoteric Knowledge**: Kabbalah, Hermeticism, etc.

### Text Preparation Guidelines

- Use UTF-8 encoding
- Include source attribution in filename
- Break large texts into chapters/sections
- Remove excessive formatting
- Maintain paragraph structure

## Configuration

### GraphRAG Settings

Key configuration options in `mytreya_graphrag_config.py`:

```python
config = {
    "chunk": {
        "size": 1200,
        "overlap": 100
    },
    "entity_extraction": {
        "entity_types": [
            "DEITY", "TEACHER", "SCRIPTURE", 
            "CONCEPT", "PRACTICE", "LOCATION"
        ]
    },
    "community_detection": {
        "algorithm": "leiden",
        "max_cluster_size": 10
    }
}
```

### LLM Settings

Adjust model parameters in `.env`:

```bash
LLAMA_MODEL=llama3.1:8b          # Model size
LLAMA_MAX_TOKENS=4000            # Response length
LLAMA_TEMPERATURE=0.7            # Creativity (0.0-1.0)
```

## Monitoring & Maintenance

### Health Checks

```bash
# Service health
docker-compose -f docker-compose.mytreya.yml ps

# Knowledge base stats
curl http://localhost:8000/api/mytreya/status/

# Weaviate health
curl http://localhost:8080/v1/.well-known/live
```

### Logs

```bash
# Application logs
tail -f logs/mytreya.log

# Docker service logs
docker-compose -f docker-compose.mytreya.yml logs -f mytreya_ollama
docker-compose -f docker-compose.mytreya.yml logs -f mytreya_weaviate
```

### Performance Tuning

**Memory Optimization:**
- Use smaller LLM models for development (`llama3.1:8b` vs `llama3.1:70b`)
- Adjust Weaviate memory limits in Docker Compose
- Enable Redis caching for frequent queries

**Response Speed:**
- Pre-warm models with common queries
- Use streaming responses for better UX
- Implement query result caching

## Troubleshooting

### Common Issues

**1. Weaviate Connection Failed**
```bash
# Check if Weaviate is running
docker ps | grep weaviate
# Restart if needed
docker-compose -f docker-compose.mytreya.yml restart weaviate
```

**2. Ollama Model Not Found**
```bash
# List available models
docker exec mytreya_ollama ollama list
# Pull missing model
docker exec mytreya_ollama ollama pull llama3.1:8b
```

**3. GraphRAG Processing Fails**
```bash
# Check input data
ls -la ./data/input/
# Verify model availability
curl http://localhost:11434/api/tags
# Check logs
docker-compose -f docker-compose.mytreya.yml logs graphrag
```

**4. Empty Knowledge Base**
```bash
# Verify schema exists
python -c "
from astrology.mytreya_weaviate import MytreyaWeaviateClient
client = MytreyaWeaviateClient()
print('Collections:', client.client.collections.list_all())
client.close()
"
```

### Performance Issues

**High Memory Usage:**
- Reduce `LLAMA_MAX_TOKENS`
- Use quantized models
- Limit concurrent requests

**Slow Responses:**
- Check network latency to services
- Monitor CPU/GPU utilization
- Consider model caching strategies

## Security Considerations

### API Security

- Always use authentication tokens
- Implement rate limiting
- Validate input sanitization
- Monitor for abuse patterns

### Data Privacy

- Spiritual texts may contain sensitive content
- User queries are logged for debugging
- Consider data retention policies
- Implement user data deletion

### Production Deployment

- Use HTTPS for all endpoints
- Secure Docker container access
- Implement proper secrets management
- Regular security updates

## Advanced Usage

### Custom Prompts

Modify prompts in `mytreya_graphrag_config.py`:

```python
def create_prompts_directory(self, prompts_dir: str = "./prompts"):
    # Customize entity extraction prompt
    entity_prompt = """
    Extract spiritual entities focusing on:
    - Meditation techniques
    - Philosophical concepts
    - Historical figures
    ...
    """
```

### Multi-Language Support

Add language-specific models:

```bash
# Example: Spanish spiritual texts
docker exec mytreya_ollama ollama pull llama3.1:8b-spanish
```

### Integration with Existing Features

Connect with birth chart analysis:

```python
# In mytreya_agent.py
def _build_prompt(self, query, knowledge_context, user_context):
    if user_context.current_dasha:
        # Add astrological context to prompt
        prompt += f"Current planetary period: {user_context.current_dasha}"
```

## Support & Resources

### Documentation
- [Weaviate Documentation](https://weaviate.io/developers/weaviate)
- [GraphRAG GitHub](https://github.com/microsoft/graphrag)
- [Ollama Documentation](https://ollama.ai/docs)

### Community
- Miracle Journey Discord
- GraphRAG Community Forums
- Weaviate Slack Channel

### Contributing
- Report issues on GitHub
- Submit spiritual text contributions
- Improve documentation
- Add new language support

---

**Note**: This setup guide assumes familiarity with Docker, Python, and REST APIs. For production deployment, additional security and scalability considerations apply.
