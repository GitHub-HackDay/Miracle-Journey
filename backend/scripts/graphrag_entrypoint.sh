#!/bin/bash

# GraphRAG Processing Entrypoint Script
# This script handles the complete GraphRAG pipeline for Mytreya knowledge base

set -e

echo "Starting Mytreya GraphRAG Processing Pipeline..."

# Wait for dependencies
echo "Waiting for Weaviate to be ready..."
until curl -f http://weaviate:8080/v1/.well-known/ready; do
    echo "Weaviate not ready, waiting..."
    sleep 5
done

echo "Waiting for Ollama to be ready..."
until curl -f http://ollama:11434/api/tags; do
    echo "Ollama not ready, waiting..."
    sleep 5
done

# Pull required models if not present
echo "Ensuring required models are available..."
curl -X POST http://ollama:11434/api/pull -d '{"name": "llama3.1:8b"}'
curl -X POST http://ollama:11434/api/pull -d '{"name": "nomic-embed-text"}'

# Initialize GraphRAG workspace if needed
if [ ! -f "/app/settings.yaml" ]; then
    echo "Initializing GraphRAG workspace..."
    graphrag init --root /app
fi

# Setup custom configuration
echo "Setting up Mytreya configuration..."
python -c "
from mytreya_graphrag_config import GraphRAGConfig, GraphRAGPipeline
config = GraphRAGConfig()
pipeline = GraphRAGPipeline(config)
pipeline.setup_directories()
config.save_config()
print('Configuration setup complete')
"

# Check for input data
if [ ! "$(ls -A /app/data/input)" ]; then
    echo "No input data found in /app/data/input"
    echo "Please mount your spiritual texts to /app/data/input"
    exit 1
fi

echo "Found input files:"
ls -la /app/data/input/

# Run GraphRAG indexing
echo "Starting GraphRAG indexing pipeline..."
graphrag index --root /app --verbose

# Load results into Weaviate
echo "Loading results into Weaviate knowledge base..."
python -c "
from mytreya_graphrag_config import GraphRAGPipeline
pipeline = GraphRAGPipeline()
stats = pipeline.load_results_to_weaviate()
print('Knowledge base loading complete')
print('Collection stats:', stats)
"

echo "Mytreya GraphRAG processing completed successfully!"
echo "Knowledge base is ready for queries."
