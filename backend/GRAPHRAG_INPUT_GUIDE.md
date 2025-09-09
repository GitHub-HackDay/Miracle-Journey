# GraphRAG Data Input Guide for Mytreya Knowledge Base

This guide shows you how to input spiritual texts into GraphRAG for extraction and storage in Weaviate.

## 🚀 Quick Start (Recommended Methods)

### Method A: Process PDF E-books (Most Powerful)

```bash
# 1. Setup PDF processing (one-time)
./setup_pdf_processing.sh

# 2. Process your spiritual PDF e-books
python pdf_ebook_processor.py your_spiritual_book.pdf

# Or process multiple PDFs at once
python pdf_ebook_processor.py /path/to/pdf/directory --batch

# 3. Run GraphRAG with PDF content
python process_dynamic_spiritual_knowledge.py
```

This PDF workflow:

- **Extracts text from PDF e-books** using multiple extraction methods
- **Intelligently chunks content** with proper sentence boundaries
- **Detects spiritual content** and categorizes by content type
- **Creates GraphRAG-ready input files** with metadata headers
- **Processes through dynamic categorization** to discover organic entity types

### Method B: Enhanced Sample Content Pipeline

```bash
python process_dynamic_spiritual_knowledge.py
```

This enhanced script will:

- Setup GraphRAG with **dynamic categorization prompts**
- Process diverse spiritual texts (Chakras, Hermetics, Zen, Kabbalah, Shamanism, Sufism, Tibetan Buddhism)
- **Discover intuitive categories organically** from the actual content
- Extract entities, relationships, and community summaries with context-aware classification
- Analyze and display the discovered categories before loading into Weaviate

## 📖 Manual Data Input Methods

### Method 1: Python API (Most Flexible)

```python
from astrology.mytreya_graphrag_config import GraphRAGPipeline

# Initialize pipeline
pipeline = GraphRAGPipeline()

# Your spiritual texts
texts = [
    {
        "content": "Your spiritual text content here...",
        "source": "source_identifier"
    }
]

# Process through GraphRAG
pipeline.setup_directories()
pipeline.prepare_input_data(texts)
pipeline.run_indexing()
pipeline.load_results_to_weaviate()
```

### Method 2: File-Based Input

```bash
# 1. Create input directory
mkdir -p ./data/input

# 2. Add your text files
cp your_spiritual_texts/*.txt ./data/input/

# 3. Setup manual GraphRAG
python setup_manual_graphrag.py

# 4. Run GraphRAG CLI
graphrag init --root .
graphrag index --root . --verbose

# 5. Load results into Weaviate
python -c "
from astrology.mytreya_graphrag_config import GraphRAGPipeline
pipeline = GraphRAGPipeline()
stats = pipeline.load_results_to_weaviate()
print('Loaded:', stats)
"
```

### Method 3: PDF E-book Processing (Detailed)

```bash
# Process a single spiritual/philosophical PDF
python pdf_ebook_processor.py "The_Power_of_Now.pdf" --max-chunks 40

# Process multiple PDFs with custom settings
python pdf_ebook_processor.py ./spiritual_books/ --batch --max-chunks 50

# Advanced: Custom output directory
python pdf_ebook_processor.py book.pdf --output-dir ./custom_input --max-chunks 30
```

**PDF Processing Features:**

- **Multi-Method Text Extraction**: Uses PyPDF2, PyMuPDF, and pdfplumber for best results
- **Intelligent Text Cleaning**: Removes headers, footers, page numbers, and OCR artifacts
- **Smart Chunking**: Creates overlapping chunks with proper sentence boundaries
- **Content Type Detection**: Automatically identifies spiritual/philosophical content
- **Metadata Preservation**: Extracts title, author, and other PDF metadata
- **GraphRAG Optimization**: Creates properly formatted input files with headers

### Method 4: Complete Docker Pipeline

```bash
# Run the complete pipeline with Docker
./run_complete_pipeline.sh
```

## 📝 Input Data Format Guidelines

### Text File Format

- **Encoding**: UTF-8
- **Extension**: `.txt`
- **Size**: Optimal 1-10KB per file (GraphRAG works better with smaller chunks)
- **Content**: Plain text, spiritual/philosophical content

### 📚 PDF E-book Sources (Recommended)

- **Spiritual classics**: Bhagavad Gita, Tao Te Ching, Course in Miracles
- **Modern spiritual authors**: Eckhart Tolle, Deepak Chopra, Ram Dass
- **Philosophical works**: Plato's Republic, Nietzsche, Eastern philosophy
- **Meditation guides**: Vipassana instructions, Zen teachings
- **Mystical literature**: Rumi, Kabbalah texts, Christian mystics
- **Self-help/consciousness**: Books on awareness, manifestation, healing

### 📄 Traditional Text Sources

- Sacred texts and scriptures
- Spiritual teachings and commentaries
- Meditation instructions
- Philosophical treatises
- Mystical poetry and writings
- Religious ceremonies and practices

### 🔍 PDF Quality Guidelines

- **✅ Best**: Text-based PDFs (searchable, selectable text)
- **⚠️ Good**: High-quality scanned PDFs with OCR
- **❌ Avoid**: Low-resolution scans, image-only PDFs, encrypted PDFs

### Example Input Files

**File: `vedantic_wisdom.txt`**

```
The Upanishads teach that the individual soul (Atman) is identical
with the universal consciousness (Brahman). This non-dual realization
is the goal of Vedantic inquiry...
```

**File: `buddhist_mindfulness.txt`**

```
The Four Foundations of Mindfulness as taught by the Buddha include
mindfulness of body, feelings, mind, and mental objects. These practices
develop insight into the three characteristics...
```

## 🛠️ Configuration Options

### 🧠 Intuitive Dynamic Categorization

Your GraphRAG now uses **intelligent dynamic categorization** that discovers entity types organically from your data:

#### How It Works:

- **No Predefined Categories**: Instead of forcing entities into preset boxes, the AI analyzes your content and creates intuitive categories
- **Context-Aware Classification**: Categories emerge naturally based on the actual spiritual content you provide
- **Adaptive Learning**: The system discovers patterns and creates meaningful groupings specific to your texts

#### Example Dynamic Categories (Generated from Data):

- **DIVINE_BEING**: Cosmic forces, deities discovered in your texts
- **TRANSFORMATIVE_PRACTICE**: Meditation techniques, spiritual methods found
- **CORE_WISDOM**: Fundamental principles extracted from your content
- **CONSCIOUSNESS_STATE**: Levels of awareness, inner experiences mentioned
- **SACRED_GEOMETRY**: Mystical symbols, energy patterns described
- **LIFE_JOURNEY**: Spiritual stages, developmental phases identified
- **ENERGY_WORK**: Chakras, subtle body practices referenced
- **UNIVERSAL_LAW**: Cosmic principles, natural laws discussed

#### Benefits:

- ✅ **More Accurate**: Categories match your actual content, not generic templates
- ✅ **Discovers Hidden Patterns**: Reveals connections you might not have noticed
- ✅ **Culturally Adaptive**: Works with any spiritual tradition or mixed content
- ✅ **Emergent Insights**: Creates unexpected but meaningful category combinations

### LLM Configuration

Edit your `.env` file for custom LLM settings:

```env
# GraphRAG LLM Configuration
LLAMA_API_BASE=http://localhost:11434/v1
LLAMA_API_KEY=ollama
LLAMA_MODEL=llama3.1:8b
EMBEDDING_MODEL=nomic-embed-text
```

## 🔍 Verification & Testing

### Analyze Discovered Categories

```python
from astrology.mytreya_graphrag_config import GraphRAGPipeline

# Analyze what categories were discovered from your data
pipeline = GraphRAGPipeline()
category_analysis = pipeline.analyze_discovered_categories()

# This will show you:
# - All categories naturally discovered from your texts
# - How many entities in each category
# - Example entities for each category
# - Significance scores based on entity importance
```

### Check Weaviate Collections

```python
from astrology.mytreya_weaviate import MytreyaWeaviateClient

client = MytreyaWeaviateClient()
stats = client.get_collection_stats()
print("Collection Statistics:", stats)

# Test search with discovered categories
results = client.search_entities("meditation", limit=5)
for result in results:
    print(f"- {result['name']} ({result['type']}): {result['description'][:100]}...")

client.close()
```

### Query the Knowledge Base

```python
from astrology.mytreya_agent import MytreyaAgent

agent = MytreyaAgent()
response = await agent.process_query("Tell me about meditation practices")
print(response)
```

## 🔄 Adding More Data

To add additional texts to existing knowledge base:

```python
pipeline = GraphRAGPipeline()

new_texts = [
    {"content": "Your new spiritual text...", "source": "new_source"}
]

pipeline.prepare_input_data(new_texts)
pipeline.run_indexing()  # This will process both old and new data
pipeline.load_results_to_weaviate()  # Updates Weaviate with new knowledge
```

## 🚨 Troubleshooting

### Common Issues

1. **GraphRAG indexing fails**: Check LLM connectivity and model availability
2. **Weaviate connection error**: Ensure Weaviate is running and accessible
3. **No entities extracted**: Verify text content is substantial and spiritual in nature
4. **Memory issues**: Process large texts in smaller batches

### Debug Commands

```bash
# Check Weaviate status
curl http://localhost:8080/v1/.well-known/ready

# Test Ollama connection
curl http://localhost:11434/api/tags

# View GraphRAG output
ls -la ./output/
```

## 📊 Expected Output

After processing, your Weaviate knowledge base will contain:

- **KnowledgeEntities**: Spiritual beings, concepts, practices extracted from texts
- **KnowledgeRelationships**: How entities relate to each other
- **CommunityReports**: High-level summaries of related spiritual topics

The Mytreya AI agent can then query this structured knowledge to provide personalized spiritual guidance!
