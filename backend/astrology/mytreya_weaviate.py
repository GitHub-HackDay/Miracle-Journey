"""
Mytreya Weaviate Client and Schema Management

This module handles the Weaviate vector database setup for the Mytreya AI agent,
including schema definitions for the GraphRAG knowledge base and ingestion functions.
"""

import os
import logging
from typing import List, Dict, Any, Optional
import weaviate
from weaviate.classes.config import Configure, Property, DataType
from weaviate.classes.query import MetadataQuery
import json

logger = logging.getLogger(__name__)


class MytreyaWeaviateClient:
    """
    Weaviate client for managing Mytreya's spiritual knowledge base.
    Implements the three-collection schema for GraphRAG outputs.
    """
    
    def __init__(self):
        self.client = None
        self.collections = {
            'KnowledgeEntities': 'KnowledgeEntities',
            'KnowledgeRelationships': 'KnowledgeRelationships', 
            'CommunityReports': 'CommunityReports'
        }
        self._connect()
    
    def _connect(self):
        """Initialize connection to Weaviate instance."""
        try:
            weaviate_url = os.getenv('WEAVIATE_URL', 'http://localhost:8080')
            weaviate_api_key = os.getenv('WEAVIATE_API_KEY')
            
            if weaviate_api_key:
                self.client = weaviate.connect_to_weaviate_cloud(
                    cluster_url=weaviate_url,
                    auth_credentials=weaviate.auth.AuthApiKey(weaviate_api_key)
                )
            else:
                self.client = weaviate.connect_to_local(host=weaviate_url.replace('http://', ''))
            
            logger.info(f"Connected to Weaviate at {weaviate_url}")
            
        except Exception as e:
            logger.error(f"Failed to connect to Weaviate: {e}")
            raise
    
    def create_schema(self):
        """
        Create the complete Weaviate schema for Mytreya's knowledge base.
        Implements the three-collection GraphRAG architecture.
        """
        try:
            # Create KnowledgeEntities collection
            if not self.client.collections.exists(self.collections['KnowledgeEntities']):
                self.client.collections.create(
                    name=self.collections['KnowledgeEntities'],
                    description="Stores entities extracted from spiritual texts (nodes in knowledge graph)",
                    properties=[
                        Property(name="name", data_type=DataType.TEXT, description="Entity name"),
                        Property(name="type", data_type=DataType.TEXT, description="Entity type (Mythology, Ritual, Teacher, etc.)"),
                        Property(name="description", data_type=DataType.TEXT, description="Detailed entity description"),
                        Property(name="source_documents", data_type=DataType.TEXT_ARRAY, description="Source document references"),
                        Property(name="importance_score", data_type=DataType.NUMBER, description="Entity importance in knowledge graph"),
                        Property(name="created_at", data_type=DataType.DATE, description="Creation timestamp")
                    ]
                    # Note: Vectorizer removed as text2vec-transformers not available in all Weaviate instances
                )
                logger.info("Created KnowledgeEntities collection")
            
            # Create KnowledgeRelationships collection
            if not self.client.collections.exists(self.collections['KnowledgeRelationships']):
                self.client.collections.create(
                    name=self.collections['KnowledgeRelationships'],
                    description="Stores relationships between entities (edges in knowledge graph)",
                    properties=[
                        Property(name="source_entity", data_type=DataType.TEXT, description="Source entity name"),
                        Property(name="target_entity", data_type=DataType.TEXT, description="Target entity name"),
                        Property(name="relationship_desc", data_type=DataType.TEXT, description="Relationship description"),
                        Property(name="relationship_type", data_type=DataType.TEXT, description="Relationship category"),
                        Property(name="strength", data_type=DataType.NUMBER, description="Relationship strength score"),
                        Property(name="source_documents", data_type=DataType.TEXT_ARRAY, description="Supporting documents"),
                        Property(name="created_at", data_type=DataType.DATE, description="Creation timestamp")
                    ]
                    # Note: Vectorizer removed as text2vec-transformers not available in all Weaviate instances
                )
                logger.info("Created KnowledgeRelationships collection")
            
            # Create CommunityReports collection
            if not self.client.collections.exists(self.collections['CommunityReports']):
                self.client.collections.create(
                    name=self.collections['CommunityReports'],
                    description="Stores hierarchical summaries of knowledge communities",
                    properties=[
                        Property(name="title", data_type=DataType.TEXT, description="Community report title"),
                        Property(name="summary", data_type=DataType.TEXT, description="Comprehensive community summary"),
                        Property(name="contained_entities", data_type=DataType.TEXT_ARRAY, description="Entities in this community"),
                        Property(name="community_id", data_type=DataType.TEXT, description="Unique community identifier"),
                        Property(name="level", data_type=DataType.INT, description="Hierarchical level in community structure"),
                        Property(name="entity_count", data_type=DataType.INT, description="Number of entities in community"),
                        Property(name="created_at", data_type=DataType.DATE, description="Creation timestamp")
                    ]
                    # Note: Vectorizer removed as text2vec-transformers not available in all Weaviate instances
                )
                logger.info("Created CommunityReports collection")
            
            logger.info("Weaviate schema creation completed successfully")
            
        except Exception as e:
            logger.error(f"Failed to create schema: {e}")
            raise
    
    def ingest_entity(self, name: str, entity_type: str, description: str, 
                     source_documents: List[str] = None, importance_score: float = 1.0) -> str:
        """
        Ingest a single knowledge entity into Weaviate.
        
        Args:
            name: Entity name
            entity_type: Type classification (Mythology, Ritual, Teacher, etc.)
            description: Detailed description
            source_documents: List of source document references
            importance_score: Entity importance score
            
        Returns:
            UUID of the inserted entity
        """
        try:
            collection = self.client.collections.get(self.collections['KnowledgeEntities'])
            
            entity_data = {
                "name": name,
                "type": entity_type,
                "description": description,
                "source_documents": source_documents or [],
                "importance_score": importance_score
            }
            
            uuid = collection.data.insert(entity_data)
            logger.debug(f"Ingested entity: {name} with UUID: {uuid}")
            return str(uuid)
            
        except Exception as e:
            logger.error(f"Failed to ingest entity {name}: {e}")
            raise
    
    def ingest_relationship(self, source_entity: str, target_entity: str, 
                          relationship_desc: str, relationship_type: str,
                          strength: float = 1.0, source_documents: List[str] = None) -> str:
        """
        Ingest a relationship between entities.
        
        Args:
            source_entity: Source entity name
            target_entity: Target entity name
            relationship_desc: Description of the relationship
            relationship_type: Type of relationship
            strength: Relationship strength score
            source_documents: Supporting documents
            
        Returns:
            UUID of the inserted relationship
        """
        try:
            collection = self.client.collections.get(self.collections['KnowledgeRelationships'])
            
            relationship_data = {
                "source_entity": source_entity,
                "target_entity": target_entity,
                "relationship_desc": relationship_desc,
                "relationship_type": relationship_type,
                "strength": strength,
                "source_documents": source_documents or []
            }
            
            uuid = collection.data.insert(relationship_data)
            logger.debug(f"Ingested relationship: {source_entity} -> {target_entity}")
            return str(uuid)
            
        except Exception as e:
            logger.error(f"Failed to ingest relationship {source_entity} -> {target_entity}: {e}")
            raise
    
    def ingest_community_report(self, title: str, summary: str, 
                               contained_entities: List[str], community_id: str,
                               level: int = 0, entity_count: int = 0) -> str:
        """
        Ingest a community report from GraphRAG analysis.
        
        Args:
            title: Report title
            summary: Comprehensive summary
            contained_entities: List of entities in this community
            community_id: Unique community identifier
            level: Hierarchical level
            entity_count: Number of entities
            
        Returns:
            UUID of the inserted report
        """
        try:
            collection = self.client.collections.get(self.collections['CommunityReports'])
            
            report_data = {
                "title": title,
                "summary": summary,
                "contained_entities": contained_entities,
                "community_id": community_id,
                "level": level,
                "entity_count": entity_count
            }
            
            uuid = collection.data.insert(report_data)
            logger.debug(f"Ingested community report: {title}")
            return str(uuid)
            
        except Exception as e:
            logger.error(f"Failed to ingest community report {title}: {e}")
            raise
    
    def search_entities(self, query: str, limit: int = 10, 
                       entity_type: str = None) -> List[Dict[str, Any]]:
        """
        BM25 search for knowledge entities (fallback when vectorizer is not available).
        
        Args:
            query: Search query
            limit: Maximum results to return
            entity_type: Filter by entity type
            
        Returns:
            List of matching entities with metadata
        """
        try:
            collection = self.client.collections.get(self.collections['KnowledgeEntities'])
            
            # Use BM25 search since we don't have vectorizer
            if entity_type:
                # TODO: Implement filtering when BM25 supports it properly
                logger.warning("Entity type filtering not supported in current BM25 implementation")
            
            response = collection.query.bm25(
                query=query,
                limit=limit,
                return_metadata=MetadataQuery(score=True)
            )
            
            results = []
            for obj in response.objects:
                results.append({
                    "uuid": str(obj.uuid),
                    "name": obj.properties.get("name"),
                    "type": obj.properties.get("type"),
                    "description": obj.properties.get("description"),
                    "score": obj.metadata.score if obj.metadata else None
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Failed to search entities: {e}")
            raise
    
    def search_community_reports(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """
        BM25 search for community reports (fallback when vectorizer is not available).
        
        Args:
            query: Search query
            limit: Maximum results to return
            
        Returns:
            List of matching community reports
        """
        try:
            collection = self.client.collections.get(self.collections['CommunityReports'])
            
            # Use BM25 search since we don't have vectorizer
            response = collection.query.bm25(
                query=query,
                limit=limit,
                return_metadata=MetadataQuery(score=True)
            )
            
            results = []
            for obj in response.objects:
                results.append({
                    "uuid": str(obj.uuid),
                    "title": obj.properties.get("title"),
                    "summary": obj.properties.get("summary"),
                    "contained_entities": obj.properties.get("contained_entities", []),
                    "community_id": obj.properties.get("community_id"),
                    "level": obj.properties.get("level"),
                    "score": obj.metadata.score if obj.metadata else None
                })
            
            return results
            
        except Exception as e:
            logger.error(f"Failed to search community reports: {e}")
            raise
    
    def get_entity_relationships(self, entity_name: str, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Get all relationships for a specific entity.
        
        Args:
            entity_name: Name of the entity
            limit: Maximum relationships to return
            
        Returns:
            List of relationships involving the entity
        """
        try:
            collection = self.client.collections.get(self.collections['KnowledgeRelationships'])
            
            # Search for relationships where entity is source or target
            source_filter = {"path": "source_entity", "operator": "Equal", "valueText": entity_name}
            target_filter = {"path": "target_entity", "operator": "Equal", "valueText": entity_name}
            
            # Get relationships where entity is source
            source_response = collection.query.fetch_objects(
                where=source_filter,
                limit=limit//2
            )
            
            # Get relationships where entity is target
            target_response = collection.query.fetch_objects(
                where=target_filter,
                limit=limit//2
            )
            
            relationships = []
            
            # Process source relationships
            for obj in source_response.objects:
                relationships.append({
                    "uuid": str(obj.uuid),
                    "source_entity": obj.properties.get("source_entity"),
                    "target_entity": obj.properties.get("target_entity"),
                    "relationship_desc": obj.properties.get("relationship_desc"),
                    "relationship_type": obj.properties.get("relationship_type"),
                    "strength": obj.properties.get("strength")
                })
            
            # Process target relationships
            for obj in target_response.objects:
                relationships.append({
                    "uuid": str(obj.uuid),
                    "source_entity": obj.properties.get("source_entity"),
                    "target_entity": obj.properties.get("target_entity"),
                    "relationship_desc": obj.properties.get("relationship_desc"),
                    "relationship_type": obj.properties.get("relationship_type"),
                    "strength": obj.properties.get("strength")
                })
            
            return relationships
            
        except Exception as e:
            logger.error(f"Failed to get relationships for {entity_name}: {e}")
            raise
    
    def get_collection_stats(self) -> Dict[str, int]:
        """
        Get statistics about the knowledge base collections.
        
        Returns:
            Dictionary with collection names and object counts
        """
        try:
            stats = {}
            
            for collection_name in self.collections.values():
                if self.client.collections.exists(collection_name):
                    collection = self.client.collections.get(collection_name)
                    response = collection.aggregate.over_all(total_count=True)
                    stats[collection_name] = response.total_count
                else:
                    stats[collection_name] = 0
            
            return stats
            
        except Exception as e:
            logger.error(f"Failed to get collection stats: {e}")
            return {}
    
    def close(self):
        """Close the Weaviate client connection."""
        if self.client:
            self.client.close()
            logger.info("Weaviate client connection closed")


# Example usage and testing functions
def example_ingestion():
    """
    Example function demonstrating how to ingest spiritual knowledge data.
    """
    client = MytreyaWeaviateClient()
    
    try:
        # Create schema
        client.create_schema()
        
        # Example entities
        entities = [
            {
                "name": "Krishna",
                "type": "Deity",
                "description": "Supreme deity in Hinduism, eighth avatar of Vishnu, central figure in Bhagavad Gita",
                "source_documents": ["Bhagavad Gita", "Srimad Bhagavatam"],
                "importance_score": 10.0
            },
            {
                "name": "Bhagavad Gita",
                "type": "Scripture",
                "description": "Sacred Hindu text, dialogue between Krishna and Arjuna on dharma and spiritual wisdom",
                "source_documents": ["Mahabharata"],
                "importance_score": 9.5
            },
            {
                "name": "Dharma",
                "type": "Concept",
                "description": "Righteous living, moral and ethical duties according to cosmic law",
                "source_documents": ["Bhagavad Gita", "Vedas", "Upanishads"],
                "importance_score": 9.0
            }
        ]
        
        # Ingest entities
        for entity in entities:
            client.ingest_entity(**entity)
        
        # Example relationships
        relationships = [
            {
                "source_entity": "Krishna",
                "target_entity": "Bhagavad Gita",
                "relationship_desc": "Krishna is the primary teacher in the Bhagavad Gita",
                "relationship_type": "teaches_in",
                "strength": 10.0
            },
            {
                "source_entity": "Bhagavad Gita",
                "target_entity": "Dharma",
                "relationship_desc": "Bhagavad Gita extensively discusses the concept of dharma",
                "relationship_type": "discusses",
                "strength": 9.0
            }
        ]
        
        # Ingest relationships
        for rel in relationships:
            client.ingest_relationship(**rel)
        
        # Example community report
        client.ingest_community_report(
            title="Hindu Philosophical Foundations",
            summary="Core concepts and figures in Hindu philosophy including Krishna, dharma, and sacred texts like the Bhagavad Gita. This community represents fundamental teachings about righteous living and spiritual wisdom.",
            contained_entities=["Krishna", "Bhagavad Gita", "Dharma"],
            community_id="hindu_philosophy_001",
            level=1,
            entity_count=3
        )
        
        print("Example ingestion completed successfully!")
        print("Collection stats:", client.get_collection_stats())
        
    except Exception as e:
        print(f"Ingestion failed: {e}")
    finally:
        client.close()


if __name__ == "__main__":
    # Run example ingestion
    example_ingestion()
