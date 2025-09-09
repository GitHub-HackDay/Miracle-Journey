#!/bin/bash

# Complete Docker-based GraphRAG processing pipeline
# This script sets up and runs the entire GraphRAG + Weaviate pipeline using Docker

set -e

echo "🚀 Starting Mytreya GraphRAG + Weaviate Pipeline"
echo "================================================="

# Step 1: Prepare input data directory
echo "📁 Setting up input data directory..."
mkdir -p ./data/input

# Check if input files exist
if [ ! "$(ls -A ./data/input)" ]; then
    echo "⚠️  No input files found. Creating sample spiritual texts..."
    
    cat > ./data/input/sample_spiritual_text.txt << 'EOF'
The Tao Te Ching teaches that the Tao (the Way) is the source and pattern of the universe. 
Lao Tzu describes the principle of wu wei (non-action or effortless action), where one 
accomplishes through harmony with natural flow rather than force.

The concept of yin and yang represents complementary opposites that create balance. 
Like water, which is soft yet overcomes the hardest stone, wisdom lies in yielding 
and adapting rather than rigid resistance.

Zhuangzi expanded on Taoist philosophy with teachings on spontaneity and the 
relativity of all perspectives. He used parables like the butterfly dream to 
illustrate the fluid nature of identity and reality.

The ultimate Taoist goal is to return to the state of simplicity (pu), like an 
uncarved block, free from artificial desires and societal conditioning.
EOF

    cat > ./data/input/hindu_vedanta.txt << 'EOF'
The Upanishads reveal the central teaching of Vedanta: "Tat tvam asi" (That thou art), 
indicating the identity between the individual soul (Atman) and ultimate reality (Brahman).

The Chandogya Upanishad uses the metaphor of salt dissolved in water to explain how 
Brahman pervades all existence while remaining formless and imperceptible to the senses.

Maya (illusion) creates the appearance of multiplicity, but the enlightened being 
sees through this veil to perceive the underlying unity. Shankara's Advaita Vedanta 
systematized this non-dual understanding.

The practice of neti neti (not this, not this) helps discriminate between the 
false identifications and the true Self, leading to self-realization (atma-jnana).
EOF

    echo "✅ Created sample input files"
fi

echo "📋 Input files ready:"
ls -la ./data/input/

# Step 2: Build GraphRAG Docker image
echo "🏗️  Building GraphRAG Docker image..."
docker build -f Dockerfile.graphrag -t mytreya-graphrag .

# Step 3: Start Weaviate (if not already running)
echo "🔄 Starting Weaviate..."
docker run -d \
  --name weaviate-mytreya \
  -p 8080:8080 \
  -e QUERY_DEFAULTS_LIMIT=25 \
  -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
  -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
  -e DEFAULT_VECTORIZER_MODULE='none' \
  -e CLUSTER_HOSTNAME='node1' \
  semitechnologies/weaviate:latest || echo "Weaviate container may already be running"

# Wait for Weaviate to be ready
echo "⏳ Waiting for Weaviate to be ready..."
sleep 10
until curl -f http://localhost:8080/v1/.well-known/ready; do
    echo "Waiting for Weaviate..."
    sleep 5
done
echo "✅ Weaviate is ready!"

# Step 4: Start Ollama (for local LLM)
echo "🔄 Starting Ollama..."
docker run -d \
  --name ollama-mytreya \
  -p 11434:11434 \
  -v ollama:/root/.ollama \
  ollama/ollama || echo "Ollama container may already be running"

# Wait for Ollama and pull models
echo "⏳ Setting up LLM models..."
sleep 15
docker exec ollama-mytreya ollama pull llama3.1:8b
docker exec ollama-mytreya ollama pull nomic-embed-text

echo "✅ LLM models ready!"

# Step 5: Run GraphRAG processing
echo "🔄 Running GraphRAG processing pipeline..."
docker run --rm \
  --network host \
  -v $(pwd)/data:/app/data \
  -v $(pwd)/output:/app/output \
  -v $(pwd)/cache:/app/cache \
  -e WEAVIATE_URL=http://localhost:8080 \
  -e LLAMA_API_BASE=http://localhost:11434/v1 \
  -e LLAMA_API_KEY=ollama \
  -e LLAMA_MODEL=llama3.1:8b \
  -e EMBEDDING_MODEL=nomic-embed-text \
  mytreya-graphrag

echo "🎉 GraphRAG processing completed!"
echo "📊 Check Weaviate at http://localhost:8080"
echo "🔍 Your knowledge base is now ready for queries!"

# Step 6: Test the knowledge base
echo "🧪 Testing knowledge base..."
python3 << 'EOF'
import sys
import os
sys.path.append(os.getcwd())

try:
    from astrology.mytreya_weaviate import MytreyaWeaviateClient
    
    client = MytreyaWeaviateClient()
    stats = client.get_collection_stats()
    
    print("📊 Knowledge Base Statistics:")
    for collection, count in stats.items():
        print(f"  - {collection}: {count} objects")
    
    # Test search
    results = client.search_entities("meditation", limit=3)
    print(f"\n🔍 Sample search results for 'meditation': {len(results)} found")
    for result in results:
        print(f"  - {result['name']} ({result['type']})")
    
    client.close()
    print("\n✅ Knowledge base is working correctly!")
    
except Exception as e:
    print(f"❌ Error testing knowledge base: {e}")
EOF

echo "🏁 Pipeline setup complete!"
