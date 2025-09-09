"""
GraphRAG Configuration for Mytreya Knowledge Base

This module provides configuration and utilities for the GraphRAG pipeline
to process spiritual texts and build the knowledge graph for Weaviate.
"""

import os
import yaml
from typing import Dict, Any, List
from pathlib import Path

class GraphRAGConfig:
    """Configuration manager for GraphRAG pipeline."""
    
    def __init__(self, config_path: str = None):
        self.config_path = config_path or "graphrag_config.yaml"
        self.config = self._load_config()
    
    def _load_config(self) -> Dict[str, Any]:
        """Load GraphRAG configuration from YAML file."""
        default_config = {
            "llm": {
                "api_type": "openai_chat",
                "api_base": os.getenv("LLAMA_API_BASE", "http://localhost:11434/v1"),
                "api_key": os.getenv("LLAMA_API_KEY", "ollama"),
                "model": os.getenv("LLAMA_MODEL", "llama3.1:8b"),
                "max_tokens": 4000,
                "temperature": 0.1,
                "top_p": 0.9
            },
            "embeddings": {
                "llm": {
                    "api_type": "openai_embedding",
                    "api_base": os.getenv("EMBEDDING_API_BASE", "http://localhost:11434/v1"),
                    "api_key": os.getenv("EMBEDDING_API_KEY", "ollama"),
                    "model": os.getenv("EMBEDDING_MODEL", "nomic-embed-text"),
                    "max_tokens": 8191
                }
            },
            "input": {
                "type": "file",
                "file_type": "text",
                "base_dir": "./data/input",
                "file_encoding": "utf-8",
                "file_pattern": ".*\\.txt$"
            },
            "cache": {
                "type": "file",
                "base_dir": "./cache"
            },
            "storage": {
                "type": "file",
                "base_dir": "./output"
            },
            "chunk": {
                "size": 1200,
                "overlap": 100,
                "group_by_columns": ["source"]
            },
            "entity_extraction": {
                "prompt": "spiritual_entities_prompt.txt",
                "entity_types": [],  # Dynamic extraction - no predefined types
                "max_gleanings": 2,  # Increased for better category discovery
                "strategy": {
                    "type": "nltk"
                }
            },
            "summarize_descriptions": {
                "prompt": "spiritual_summarize_descriptions.txt",
                "max_length": 500
            },
            "claim_extraction": {
                "prompt": "spiritual_claim_extraction.txt",
                "description": "Extract spiritual teachings, practices, and philosophical claims",
                "max_gleanings": 1
            },
            "community_detection": {
                "algorithm": "leiden",
                "max_cluster_size": 10,
                "use_lcc": True,
                "seed": 0xDEADBEEF
            },
            "community_reports": {
                "prompt": "spiritual_community_report.txt",
                "max_length": 2000,
                "max_input_length": 8000
            },
            "local_search": {
                "text_unit_prop": 0.5,
                "community_prop": 0.1,
                "conversation_history_max_turns": 5,
                "top_k_mapped_entities": 10,
                "top_k_relationships": 10,
                "max_tokens": 12000
            },
            "global_search": {
                "max_tokens": 12000,
                "data_max_tokens": 12000,
                "map_max_tokens": 1000,
                "reduce_max_tokens": 2000,
                "concurrency": 32
            }
        }
        
        if os.path.exists(self.config_path):
            with open(self.config_path, 'r') as f:
                user_config = yaml.safe_load(f)
                # Merge user config with defaults
                default_config.update(user_config)
        
        return default_config
    
    def save_config(self):
        """Save current configuration to YAML file."""
        with open(self.config_path, 'w') as f:
            yaml.dump(self.config, f, default_flow_style=False, indent=2)
    
    def get_llm_config(self) -> Dict[str, Any]:
        """Get LLM configuration for GraphRAG."""
        return self.config["llm"]
    
    def get_embeddings_config(self) -> Dict[str, Any]:
        """Get embeddings configuration."""
        return self.config["embeddings"]
    
    def create_prompts_directory(self, prompts_dir: str = "./prompts"):
        """Create custom prompts for spiritual knowledge extraction."""
        Path(prompts_dir).mkdir(exist_ok=True)
        
        # Dynamic entity extraction prompt for intuitive categorization
        entity_prompt = """
You are an expert in spiritual and esoteric traditions. Extract entities from the following text and categorize them intuitively based on their natural characteristics and role in the spiritual context.

INSTRUCTIONS:
1. Read the text carefully and identify all significant spiritual, philosophical, or religious entities
2. For each entity, determine the most INTUITIVE category that best describes its nature and function
3. Create categories dynamically based on what you observe in the text - don't force entities into predefined boxes
4. Use clear, descriptive category names that immediately convey the entity's role or nature

EXAMPLE DYNAMIC CATEGORIES (use these as inspiration, but create your own based on the text):
- DIVINE_BEING: Gods, goddesses, cosmic forces, divine aspects
- SPIRITUAL_GUIDE: Teachers, masters, enlightened beings, prophets  
- SACRED_TEXT: Scriptures, teachings, wisdom literature
- CORE_CONCEPT: Fundamental spiritual ideas, philosophical principles
- TRANSFORMATIVE_PRACTICE: Methods for spiritual growth, meditation techniques
- SACRED_SPACE: Holy places, energy centers, spiritual locations
- WISDOM_TRADITION: Schools of thought, spiritual lineages, cultural practices
- MYSTICAL_SYMBOL: Sacred geometry, ritual objects, spiritual symbols
- LIFE_EXPERIENCE: Human conditions, stages of development, psychological states
- NATURAL_PHENOMENON: Elements, cosmic events, natural forces with spiritual significance
- ENERGY_STATE: Consciousness levels, spiritual conditions, inner experiences
- PRACTICAL_TOOL: Specific techniques, methods, instruments for spiritual work

For each entity, provide:
1. Entity name (exact as it appears in text)
2. Intuitive category (create based on the entity's actual nature and role)
3. Comprehensive description explaining its spiritual significance
4. Contextual importance (1-10 based on its role in the specific text and broader spiritual understanding)
5. Key relationships (how it connects to other entities in the text)

Text: {input_text}

Entities:
"""
        
        with open(f"{prompts_dir}/spiritual_entities_prompt.txt", 'w') as f:
            f.write(entity_prompt)
        
        # Enhanced community report prompt with dynamic categorization
        community_prompt = """
You are an expert in spiritual and esoteric knowledge. Create a comprehensive report about this community of related spiritual entities and concepts.

ANALYSIS FRAMEWORK:
1. Identify the overarching spiritual tradition, theme, or domain
2. Analyze the natural categories that emerged from the data
3. Explain the organic relationships between entities
4. Highlight key teachings, practices, or philosophical insights
5. Describe the spiritual significance and practical applications
6. Connect to broader spiritual understanding and cross-traditional insights

FOCUS ON:
- How the entities naturally cluster into meaningful groups
- The intuitive logic behind the discovered categories
- Emergent patterns that weren't explicitly defined
- Cross-category connections and synergies
- Practical implications for spiritual seekers
- Universal principles that transcend specific traditions

Entities in this community:
{entity_list}

Relationships:
{relationship_list}

Create a detailed community report that reveals the natural spiritual knowledge structure:
"""
        
        with open(f"{prompts_dir}/spiritual_community_report.txt", 'w') as f:
            f.write(community_prompt)
        
        # Claim extraction prompt
        claim_prompt = """
Extract spiritual teachings, practices, and philosophical claims from the following text.

Focus on:
- Spiritual teachings and wisdom
- Meditation and practice instructions
- Philosophical principles
- Cause-and-effect relationships in spiritual development
- Benefits of practices
- Warnings or cautions
- Historical or mythological claims

For each claim, provide:
1. The claim statement
2. Supporting entities mentioned
3. Confidence level (1-10)
4. Spiritual tradition or context

Text: {input_text}

Claims:
"""
        
        with open(f"{prompts_dir}/spiritual_claim_extraction.txt", 'w') as f:
            f.write(claim_prompt)
        
        print(f"Created custom spiritual prompts in {prompts_dir}")


class GraphRAGPipeline:
    """Pipeline manager for processing spiritual texts with GraphRAG."""
    
    def __init__(self, config: GraphRAGConfig = None):
        self.config = config or GraphRAGConfig()
        self.weaviate_client = None
    
    def setup_directories(self):
        """Create necessary directories for GraphRAG processing."""
        dirs = [
            self.config.config["input"]["base_dir"],
            self.config.config["cache"]["base_dir"], 
            self.config.config["storage"]["base_dir"],
            "./prompts"
        ]
        
        for dir_path in dirs:
            Path(dir_path).mkdir(parents=True, exist_ok=True)
        
        # Create custom prompts
        self.config.create_prompts_directory()
    
    def prepare_input_data(self, texts: List[Dict[str, str]]):
        """
        Prepare input texts for GraphRAG processing.
        
        Args:
            texts: List of dictionaries with 'content' and 'source' keys
        """
        input_dir = Path(self.config.config["input"]["base_dir"])
        
        for i, text_data in enumerate(texts):
            filename = f"{text_data.get('source', f'text_{i}')}.txt"
            filepath = input_dir / filename
            
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(text_data['content'])
        
        print(f"Prepared {len(texts)} input files for processing")
    
    def run_indexing(self):
        """
        Run the GraphRAG indexing pipeline.
        This would typically be called as a subprocess to the graphrag CLI.
        """
        import subprocess
        
        try:
            # Initialize GraphRAG workspace if not exists
            if not os.path.exists("./settings.yaml"):
                subprocess.run(["graphrag", "init", "--root", "."], check=True)
            
            # Copy our custom configuration
            self.config.save_config()
            
            # Run the indexing pipeline
            result = subprocess.run(
                ["graphrag", "index", "--root", ".", "--verbose"],
                capture_output=True,
                text=True,
                check=True
            )
            
            print("GraphRAG indexing completed successfully")
            print(result.stdout)
            
            return True
            
        except subprocess.CalledProcessError as e:
            print(f"GraphRAG indexing failed: {e}")
            print(f"Error output: {e.stderr}")
            return False
    
    def analyze_discovered_categories(self):
        """
        Analyze the categories that were naturally discovered from the data.
        """
        entities_file = Path(self.config.config["storage"]["base_dir"]) / "create_final_entities.parquet"
        if not entities_file.exists():
            print("No entities file found. Run indexing first.")
            return {}
            
        try:
            import pandas as pd
            entities_df = pd.read_parquet(entities_file)
            
            # Analyze discovered categories
            category_analysis = {}
            category_counts = entities_df['type'].value_counts()
            
            print("\n🔍 DISCOVERED CATEGORIES FROM YOUR DATA:")
            print("=" * 50)
            
            for category, count in category_counts.items():
                entities_in_category = entities_df[entities_df['type'] == category]
                sample_entities = entities_in_category['title'].head(3).tolist()
                
                category_analysis[category] = {
                    'count': count,
                    'examples': sample_entities,
                    'avg_importance': entities_in_category.get('rank', pd.Series([1.0])).mean()
                }
                
                print(f"\n📊 {category} ({count} entities)")
                print(f"   Examples: {', '.join(sample_entities)}")
                print(f"   Avg Importance: {category_analysis[category]['avg_importance']:.2f}/10")
            
            # Identify most significant categories
            top_categories = sorted(category_analysis.items(), 
                                  key=lambda x: x[1]['count'] * x[1]['avg_importance'], 
                                  reverse=True)[:5]
            
            print(f"\n🌟 TOP 5 MOST SIGNIFICANT CATEGORIES:")
            for category, data in top_categories:
                significance = data['count'] * data['avg_importance']
                print(f"   {category}: {significance:.1f} significance score")
            
            return category_analysis
            
        except ImportError:
            print("pandas not available. Install with: pip install pandas")
            return {}
        except Exception as e:
            print(f"Error analyzing categories: {e}")
            return {}

    def load_results_to_weaviate(self):
        """
        Load GraphRAG results into Weaviate knowledge base.
        """
        from .mytreya_weaviate import MytreyaWeaviateClient
        
        self.weaviate_client = MytreyaWeaviateClient()
        self.weaviate_client.create_schema()
        
        # First, analyze the discovered categories
        category_analysis = self.analyze_discovered_categories()
        
        # Load entities
        entities_file = Path(self.config.config["storage"]["base_dir"]) / "create_final_entities.parquet"
        if entities_file.exists():
            try:
                import pandas as pd
                entities_df = pd.read_parquet(entities_file)
                
                for _, entity in entities_df.iterrows():
                    self.weaviate_client.ingest_entity(
                        name=entity.get('title', ''),
                        entity_type=entity.get('type', 'CONCEPT'),
                        description=entity.get('description', ''),
                        source_documents=entity.get('source_id', '').split(',') if entity.get('source_id') else [],
                        importance_score=float(entity.get('rank', 1.0))
                    )
            except ImportError:
                print("pandas not available for loading entities. Install with: pip install pandas")
                return {}
        
        # Load relationships
        relationships_file = Path(self.config.config["storage"]["base_dir"]) / "create_final_relationships.parquet"
        if relationships_file.exists():
            import pandas as pd
            relationships_df = pd.read_parquet(relationships_file)
            
            for _, rel in relationships_df.iterrows():
                self.weaviate_client.ingest_relationship(
                    source_entity=rel.get('source', ''),
                    target_entity=rel.get('target', ''),
                    relationship_desc=rel.get('description', ''),
                    relationship_type=rel.get('type', 'RELATED'),
                    strength=float(rel.get('weight', 1.0)),
                    source_documents=rel.get('source_id', '').split(',') if rel.get('source_id') else []
                )
        
        # Load community reports
        communities_file = Path(self.config.config["storage"]["base_dir"]) / "create_final_community_reports.parquet"
        if communities_file.exists():
            import pandas as pd
            communities_df = pd.read_parquet(communities_file)
            
            for _, community in communities_df.iterrows():
                self.weaviate_client.ingest_community_report(
                    title=community.get('title', ''),
                    summary=community.get('summary', ''),
                    contained_entities=community.get('findings', '').split(',') if community.get('findings') else [],
                    community_id=str(community.get('community', '')),
                    level=int(community.get('level', 0)),
                    entity_count=int(community.get('size', 0))
                )
        
        print("Successfully loaded GraphRAG results into Weaviate")
        return self.weaviate_client.get_collection_stats()


# Example usage
def example_pipeline_setup():
    """Example of setting up and running the GraphRAG pipeline."""
    
    # Initialize configuration
    config = GraphRAGConfig()
    pipeline = GraphRAGPipeline(config)
    
    # Setup directories and prompts
    pipeline.setup_directories()
    
    # Example spiritual texts
    example_texts = [
        {
            "content": """
            The Bhagavad Gita is a sacred Hindu scripture that presents a dialogue between Prince Arjuna and Lord Krishna on the battlefield of Kurukshetra. Krishna, serving as Arjuna's charioteer and spiritual guide, imparts profound wisdom about dharma (righteous duty), karma (action), and moksha (liberation).

            The text explores three main paths to spiritual realization: Karma Yoga (the path of action), Bhakti Yoga (the path of devotion), and Jnana Yoga (the path of knowledge). Krishna teaches that one should perform their duties without attachment to results, surrendering all actions to the Divine.

            Key concepts include the eternal nature of the soul (atman), the illusory nature of the material world (maya), and the importance of maintaining equanimity in both success and failure. The Gita emphasizes that true yoga is the skill in action, performed with a balanced mind.
            """,
            "source": "bhagavad_gita_summary"
        },
        {
            "content": """
            Buddhist meditation practices, as taught by the Buddha (Siddhartha Gautama), focus on developing mindfulness (sati) and concentration (samadhi) to achieve enlightenment (nirvana). The Four Noble Truths form the foundation: the existence of suffering (dukkha), the cause of suffering (attachment/craving), the cessation of suffering, and the Eightfold Path to end suffering.

            Vipassana (insight meditation) involves observing the arising and passing of thoughts, emotions, and sensations without attachment. Samatha (calm-abiding meditation) develops concentrated attention on a single object, such as the breath.

            The practice of loving-kindness (metta) cultivates compassion for all beings, starting with oneself and extending to others. Regular meditation practice leads to the dissolution of the ego and the realization of the interconnected nature of all existence.
            """,
            "source": "buddhist_meditation_practices"
        }
    ]
    
    # Prepare input data
    pipeline.prepare_input_data(example_texts)
    
    print("GraphRAG pipeline setup completed!")
    print("Next steps:")
    print("1. Run: graphrag index --root . --verbose")
    print("2. Call pipeline.load_results_to_weaviate() after indexing")


if __name__ == "__main__":
    example_pipeline_setup()
