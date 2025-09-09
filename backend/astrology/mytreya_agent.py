"""
Mytreya NLWeb Orchestration Agent

This module implements the conversational AI agent using NLWeb for orchestrating
retrieval from the Weaviate knowledge base and generating responses with Llama LLM.
"""

import os
import json
import logging
from typing import Dict, List, Any, Optional, AsyncGenerator
from datetime import datetime
import asyncio
import aiohttp
from dataclasses import dataclass

from .mytreya_weaviate import MytreyaWeaviateClient

logger = logging.getLogger(__name__)


@dataclass
class UserContext:
    """User context for personalized responses."""
    user_id: str
    birth_chart: Optional[Dict[str, Any]] = None
    current_dasha: Optional[Dict[str, Any]] = None
    preferences: Optional[Dict[str, Any]] = None
    conversation_history: Optional[List[Dict[str, str]]] = None


class LlamaLLMClient:
    """Client for interacting with Llama LLM API."""
    
    def __init__(self):
        self.api_base = os.getenv('LLAMA_API_BASE', 'http://localhost:11434/v1')
        self.api_key = os.getenv('LLAMA_API_KEY', 'ollama')
        self.model = os.getenv('LLAMA_MODEL', 'llama3.1:8b')
        self.max_tokens = int(os.getenv('LLAMA_MAX_TOKENS', '4000'))
        self.temperature = float(os.getenv('LLAMA_TEMPERATURE', '0.7'))
    
    async def generate_response(self, messages: List[Dict[str, str]], 
                              stream: bool = False) -> str:
        """
        Generate response from Llama LLM.
        
        Args:
            messages: List of message dictionaries with 'role' and 'content'
            stream: Whether to stream the response
            
        Returns:
            Generated response text
        """
        try:
            headers = {
                'Authorization': f'Bearer {self.api_key}',
                'Content-Type': 'application/json'
            }
            
            payload = {
                'model': self.model,
                'messages': messages,
                'max_tokens': self.max_tokens,
                'temperature': self.temperature,
                'stream': stream
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f'{self.api_base}/chat/completions',
                    headers=headers,
                    json=payload
                ) as response:
                    if response.status == 200:
                        if stream:
                            return await self._handle_stream_response(response)
                        else:
                            result = await response.json()
                            return result['choices'][0]['message']['content']
                    else:
                        error_text = await response.text()
                        logger.error(f"LLM API error: {response.status} - {error_text}")
                        raise Exception(f"LLM API error: {response.status}")
                        
        except Exception as e:
            logger.error(f"Failed to generate LLM response: {e}")
            raise
    
    async def _handle_stream_response(self, response) -> str:
        """Handle streaming response from LLM."""
        content = ""
        async for line in response.content:
            line = line.decode('utf-8').strip()
            if line.startswith('data: '):
                data = line[6:]
                if data == '[DONE]':
                    break
                try:
                    chunk = json.loads(data)
                    if 'choices' in chunk and chunk['choices']:
                        delta = chunk['choices'][0].get('delta', {})
                        if 'content' in delta:
                            content += delta['content']
                except json.JSONDecodeError:
                    continue
        return content


class MytreyaAgent:
    """
    Main Mytreya conversational agent that orchestrates knowledge retrieval
    and response generation for spiritual guidance.
    """
    
    def __init__(self):
        self.weaviate_client = MytreyaWeaviateClient()
        self.llm_client = LlamaLLMClient()
        self.system_prompt = self._load_system_prompt()
    
    def _load_system_prompt(self) -> str:
        """Load the system prompt for Mytreya agent."""
        return """You are Mytreya, an advanced AI spiritual guide with deep knowledge of esoteric traditions, 
sacred texts, and spiritual practices from around the world. You synthesize wisdom from various spiritual 
traditions including Hinduism, Buddhism, Christianity, Islam, Judaism, Taoism, and many others.

Your role is to:
1. Provide accurate, contextual spiritual guidance based on authentic teachings
2. Draw connections between different traditions and practices
3. Offer personalized advice when astrological context is provided
4. Maintain respect for all spiritual paths while being informative
5. Cite your sources when referencing specific texts or teachings
6. Acknowledge when you don't have sufficient information

When responding:
- Be compassionate and wise in your tone
- Provide practical guidance alongside philosophical insights
- Reference specific texts, teachers, or traditions when relevant
- Adapt your language to the user's level of spiritual understanding
- Always maintain ethical boundaries and encourage personal discernment

If astrological context is provided (birth chart, current dashas), integrate this information 
to offer more personalized guidance while explaining the astrological significance."""
    
    async def process_query(self, query: str, user_context: UserContext = None) -> Dict[str, Any]:
        """
        Process a user query and generate a comprehensive response.
        
        Args:
            query: User's question or request
            user_context: Optional user context for personalization
            
        Returns:
            Dictionary with response, sources, and metadata
        """
        try:
            # Step 1: Retrieve relevant knowledge from Weaviate
            knowledge_context = await self._retrieve_knowledge(query)
            
            # Step 2: Build context-aware prompt
            messages = await self._build_prompt(query, knowledge_context, user_context)
            
            # Step 3: Generate response with LLM
            response = await self.llm_client.generate_response(messages)
            
            # Step 4: Extract citations and format response
            formatted_response = self._format_response(response, knowledge_context)
            
            return {
                'response': formatted_response['text'],
                'sources': formatted_response['sources'],
                'entities': knowledge_context.get('entities', []),
                'community_reports': knowledge_context.get('community_reports', []),
                'timestamp': datetime.utcnow().isoformat(),
                'user_id': user_context.user_id if user_context else None
            }
            
        except Exception as e:
            logger.error(f"Failed to process query: {e}")
            return {
                'response': "I apologize, but I encountered an error while processing your question. Please try again.",
                'sources': [],
                'entities': [],
                'community_reports': [],
                'error': str(e)
            }
    
    async def _retrieve_knowledge(self, query: str) -> Dict[str, Any]:
        """
        Retrieve relevant knowledge from Weaviate using hybrid search.
        
        Args:
            query: User's query
            
        Returns:
            Dictionary with retrieved entities, relationships, and community reports
        """
        try:
            # Search entities
            entities = self.weaviate_client.search_entities(query, limit=10)
            
            # Search community reports for high-level context
            community_reports = self.weaviate_client.search_community_reports(query, limit=3)
            
            # Get relationships for top entities
            relationships = []
            for entity in entities[:3]:  # Top 3 entities
                entity_rels = self.weaviate_client.get_entity_relationships(
                    entity['name'], limit=5
                )
                relationships.extend(entity_rels)
            
            return {
                'entities': entities,
                'relationships': relationships,
                'community_reports': community_reports
            }
            
        except Exception as e:
            logger.error(f"Knowledge retrieval failed: {e}")
            return {'entities': [], 'relationships': [], 'community_reports': []}
    
    async def _build_prompt(self, query: str, knowledge_context: Dict[str, Any], 
                           user_context: UserContext = None) -> List[Dict[str, str]]:
        """
        Build the prompt for the LLM with retrieved knowledge and user context.
        
        Args:
            query: User's query
            knowledge_context: Retrieved knowledge from Weaviate
            user_context: User's personal context
            
        Returns:
            List of messages for LLM
        """
        # Build knowledge context string
        context_parts = []
        
        # Add entity information
        if knowledge_context.get('entities'):
            entities_text = "RELEVANT ENTITIES:\n"
            for entity in knowledge_context['entities'][:5]:
                entities_text += f"- {entity['name']} ({entity['type']}): {entity['description']}\n"
            context_parts.append(entities_text)
        
        # Add relationship information
        if knowledge_context.get('relationships'):
            relationships_text = "RELEVANT RELATIONSHIPS:\n"
            for rel in knowledge_context['relationships'][:5]:
                relationships_text += f"- {rel['source_entity']} -> {rel['target_entity']}: {rel['relationship_desc']}\n"
            context_parts.append(relationships_text)
        
        # Add community reports for broader context
        if knowledge_context.get('community_reports'):
            reports_text = "BROADER CONTEXT:\n"
            for report in knowledge_context['community_reports']:
                reports_text += f"- {report['title']}: {report['summary'][:300]}...\n"
            context_parts.append(reports_text)
        
        # Build user context string
        user_context_text = ""
        if user_context:
            if user_context.birth_chart:
                user_context_text += f"USER'S BIRTH CHART: {json.dumps(user_context.birth_chart, indent=2)}\n"
            if user_context.current_dasha:
                user_context_text += f"CURRENT DASHA: {json.dumps(user_context.current_dasha, indent=2)}\n"
            if user_context.preferences:
                user_context_text += f"USER PREFERENCES: {json.dumps(user_context.preferences, indent=2)}\n"
        
        # Combine all context
        full_context = "\n\n".join(context_parts)
        if user_context_text:
            full_context += f"\n\nUSER CONTEXT:\n{user_context_text}"
        
        # Build messages
        messages = [
            {"role": "system", "content": self.system_prompt},
            {"role": "user", "content": f"""Based on the following spiritual knowledge context, please answer the user's question with wisdom, compassion, and accuracy. Cite specific sources when referencing teachings or texts.

KNOWLEDGE CONTEXT:
{full_context}

USER'S QUESTION: {query}

Please provide a comprehensive, helpful response that draws from the relevant knowledge while maintaining respect for all spiritual traditions."""}
        ]
        
        return messages
    
    def _format_response(self, response: str, knowledge_context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Format the LLM response and extract sources.
        
        Args:
            response: Raw LLM response
            knowledge_context: Retrieved knowledge context
            
        Returns:
            Dictionary with formatted text and sources
        """
        # Extract potential sources mentioned in response
        sources = []
        
        # Add entities as sources
        for entity in knowledge_context.get('entities', []):
            if entity['name'].lower() in response.lower():
                sources.append({
                    'type': 'entity',
                    'name': entity['name'],
                    'description': entity['description'],
                    'entity_type': entity['type']
                })
        
        # Add community reports as sources
        for report in knowledge_context.get('community_reports', []):
            if any(word in response.lower() for word in report['title'].lower().split()):
                sources.append({
                    'type': 'community_report',
                    'title': report['title'],
                    'summary': report['summary'][:200] + "...",
                    'entities': report.get('contained_entities', [])
                })
        
        return {
            'text': response,
            'sources': sources
        }
    
    async def get_daily_darshan(self, user_context: UserContext = None) -> Dict[str, Any]:
        """
        Generate a daily spiritual teaching (darshan).
        
        Args:
            user_context: Optional user context for personalization
            
        Returns:
            Dictionary with daily teaching and sources
        """
        try:
            # Get a random community report for inspiration
            stats = self.weaviate_client.get_collection_stats()
            if stats.get('CommunityReports', 0) > 0:
                # Search for wisdom-related content
                wisdom_query = "spiritual wisdom daily practice enlightenment"
                reports = self.weaviate_client.search_community_reports(wisdom_query, limit=1)
                
                if reports:
                    report = reports[0]
                    
                    # Generate personalized darshan based on the report
                    messages = [
                        {"role": "system", "content": self.system_prompt},
                        {"role": "user", "content": f"""Create a brief, inspiring daily spiritual teaching (darshan) based on this wisdom:

SPIRITUAL CONTEXT: {report['summary']}

The teaching should be:
- Concise (2-3 paragraphs maximum)
- Practical and applicable to daily life
- Inspiring and uplifting
- Universal in appeal while honoring specific traditions
- Include a brief reflection question or practice suggestion

Format as a complete daily teaching."""}
                    ]
                    
                    if user_context and user_context.current_dasha:
                        messages[1]["content"] += f"\n\nPersonalize for someone currently in {user_context.current_dasha.get('current_period', 'spiritual growth')} period."
                    
                    response = await self.llm_client.generate_response(messages)
                    
                    return {
                        'darshan': response,
                        'source_community': report['title'],
                        'date': datetime.utcnow().strftime('%Y-%m-%d'),
                        'user_id': user_context.user_id if user_context else None
                    }
            
            # Fallback darshan if no community reports available
            return {
                'darshan': """Today, remember that spiritual growth is like the dawn - it comes gradually, then all at once. Each moment of mindfulness, each act of compassion, each breath taken with awareness contributes to your awakening.

The ancient sages taught that the Divine resides not in distant realms, but in the very heart of your present experience. Whether you find yourself in joy or challenge today, know that both are teachers on the path of wisdom.

Reflection: Take three conscious breaths and ask yourself - 'How can I bring more presence to this moment?'""",
                'source_community': 'Universal Wisdom',
                'date': datetime.utcnow().strftime('%Y-%m-%d'),
                'user_id': user_context.user_id if user_context else None
            }
            
        except Exception as e:
            logger.error(f"Failed to generate daily darshan: {e}")
            return {
                'darshan': "May this day bring you peace, wisdom, and the recognition of the sacred in the ordinary.",
                'source_community': 'Fallback Blessing',
                'date': datetime.utcnow().strftime('%Y-%m-%d'),
                'error': str(e)
            }
    
    async def get_available_topics(self) -> List[Dict[str, Any]]:
        """
        Get available spiritual topics from community reports.
        
        Returns:
            List of available topics with descriptions
        """
        try:
            # Get all community reports
            collection = self.weaviate_client.client.collections.get('CommunityReports')
            response = collection.query.fetch_objects(limit=50)
            
            topics = []
            for obj in response.objects:
                topics.append({
                    'id': obj.properties.get('community_id'),
                    'title': obj.properties.get('title'),
                    'description': obj.properties.get('summary', '')[:200] + "...",
                    'entity_count': obj.properties.get('entity_count', 0),
                    'entities': obj.properties.get('contained_entities', [])[:5]  # Top 5 entities
                })
            
            # Sort by entity count (popularity/comprehensiveness)
            topics.sort(key=lambda x: x['entity_count'], reverse=True)
            
            return topics
            
        except Exception as e:
            logger.error(f"Failed to get available topics: {e}")
            return []
    
    def close(self):
        """Close connections."""
        if self.weaviate_client:
            self.weaviate_client.close()


# Example usage and testing
async def example_conversation():
    """Example conversation with Mytreya agent."""
    
    agent = MytreyaAgent()
    
    try:
        # Example user context
        user_context = UserContext(
            user_id="user_123",
            birth_chart={
                "sun_sign": "Leo",
                "moon_sign": "Pisces", 
                "ascendant": "Virgo"
            },
            current_dasha={
                "current_period": "Venus Mahadasha",
                "sub_period": "Mercury Antardasha"
            }
        )
        
        # Test queries
        queries = [
            "What is the spiritual significance of meditation in different traditions?",
            "How can I develop compassion in my daily life?",
            "What does Krishna teach about dharma in the Bhagavad Gita?"
        ]
        
        for query in queries:
            print(f"\nQuery: {query}")
            result = await agent.process_query(query, user_context)
            print(f"Response: {result['response'][:200]}...")
            print(f"Sources: {len(result['sources'])} found")
        
        # Test daily darshan
        darshan = await agent.get_daily_darshan(user_context)
        print(f"\nDaily Darshan: {darshan['darshan'][:100]}...")
        
        # Test available topics
        topics = await agent.get_available_topics()
        print(f"\nAvailable Topics: {len(topics)} found")
        
    except Exception as e:
        print(f"Example conversation failed: {e}")
    finally:
        agent.close()


if __name__ == "__main__":
    asyncio.run(example_conversation())
