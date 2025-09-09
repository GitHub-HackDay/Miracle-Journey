"""
Spiritual AI Agent Orchestration System
Based on IBM's AI Agent Orchestration best practices

This system implements a hierarchical orchestration model with:
- Central Orchestrator: Coordinates all spiritual agents
- Specialized Agents: Astrology, Numerology, Tarot, Spiritual Coaching
- Context Management: Maintains user session and cross-agent insights
- Workflow Coordination: Intelligent task routing and collaboration
"""

import json
import logging
from typing import Dict, List, Optional, Any, Union
from datetime import datetime
from dataclasses import dataclass, asdict
from enum import Enum
import asyncio
import aiohttp
from django.conf import settings
from django.core.cache import cache
import uuid

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AgentType(Enum):
    """Enumeration of available spiritual agents"""
    ASTROLOGY = "astrology"
    NUMEROLOGY = "numerology"
    TAROT = "tarot"
    SPIRITUAL_COACH = "spiritual_coach"

class TaskPriority(Enum):
    """Task priority levels for orchestration"""
    LOW = 1
    MEDIUM = 2
    HIGH = 3
    CRITICAL = 4

class OrchestrationStrategy(Enum):
    """Different orchestration strategies"""
    SEQUENTIAL = "sequential"  # One agent at a time
    PARALLEL = "parallel"     # Multiple agents simultaneously
    COLLABORATIVE = "collaborative"  # Agents share context and collaborate
    ADAPTIVE = "adaptive"     # AI chooses best strategy

@dataclass
class UserContext:
    """Maintains user session context across agents"""
    user_id: str
    session_id: str
    birth_date: Optional[str] = None
    birth_time: Optional[str] = None
    birth_location: Optional[str] = None
    name: Optional[str] = None
    question_history: List[Dict] = None
    agent_insights: Dict[str, Any] = None
    preferences: Dict[str, Any] = None
    created_at: datetime = None
    last_updated: datetime = None
    
    def __post_init__(self):
        if self.question_history is None:
            self.question_history = []
        if self.agent_insights is None:
            self.agent_insights = {}
        if self.preferences is None:
            self.preferences = {}
        if self.created_at is None:
            self.created_at = datetime.now()
        if self.last_updated is None:
            self.last_updated = datetime.now()

@dataclass
class Task:
    """Represents a task for AI agents"""
    task_id: str
    agent_type: AgentType
    query: str
    user_context: UserContext
    priority: TaskPriority = TaskPriority.MEDIUM
    dependencies: List[str] = None
    metadata: Dict[str, Any] = None
    created_at: datetime = None
    
    def __post_init__(self):
        if self.dependencies is None:
            self.dependencies = []
        if self.metadata is None:
            self.metadata = {}
        if self.created_at is None:
            self.created_at = datetime.now()

@dataclass
class AgentResponse:
    """Standardized response from AI agents"""
    agent_type: AgentType
    task_id: str
    response: str
    confidence: float
    insights: Dict[str, Any]
    recommendations: List[str] = None
    related_agents: List[AgentType] = None
    execution_time: float = 0.0
    timestamp: datetime = None
    
    def __post_init__(self):
        if self.recommendations is None:
            self.recommendations = []
        if self.related_agents is None:
            self.related_agents = []
        if self.timestamp is None:
            self.timestamp = datetime.now()

class SpiritualAgent:
    """Base class for all spiritual AI agents"""
    
    def __init__(self, agent_type: AgentType):
        self.agent_type = agent_type
        self.api_key = settings.LLAMA_API_KEY
        self.api_url = getattr(settings, 'LLAMA_API_URL', "https://api.together.xyz/v1/chat/completions")
        self.model = getattr(settings, 'LLAMA_MODEL', "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo")
        
    async def process_task(self, task: Task) -> AgentResponse:
        """Process a task and return standardized response"""
        start_time = datetime.now()
        
        try:
            # Get agent-specific prompt
            system_prompt = self._get_system_prompt(task.user_context)
            user_prompt = self._enhance_user_prompt(task.query, task.user_context)
            
            # Call Llama API
            response_text = await self._call_llama_api(system_prompt, user_prompt)
            
            # Parse and enhance response
            parsed_response = self._parse_response(response_text, task)
            
            execution_time = (datetime.now() - start_time).total_seconds()
            
            return AgentResponse(
                agent_type=self.agent_type,
                task_id=task.task_id,
                response=parsed_response["response"],
                confidence=parsed_response.get("confidence", 0.8),
                insights=parsed_response.get("insights", {}),
                recommendations=parsed_response.get("recommendations", []),
                related_agents=self._get_related_agents(),
                execution_time=execution_time
            )
            
        except Exception as e:
            logger.error(f"Agent {self.agent_type.value} error: {str(e)}")
            return self._create_fallback_response(task, str(e))
    
    async def _call_llama_api(self, system_prompt: str, user_prompt: str) -> str:
        """Make API call to Llama"""
        if not self.api_key or self.api_key == "your_llama_api_key_here":
            return self._get_fallback_response()
        
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 1000
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(self.api_url, headers=headers, json=payload) as response:
                if response.status == 200:
                    data = await response.json()
                    return data["choices"][0]["message"]["content"]
                else:
                    raise Exception(f"API call failed: {response.status}")

    def _get_fallback_response(self) -> str:
        """Provide fallback response when API is unavailable"""
        agent_responses = {
            AgentType.ASTROLOGY: {
                "response": "Your cosmic journey is influenced by powerful planetary alignments. The stars suggest a time of transformation and growth in your life path.",
                "confidence": 0.7,
                "insights": {
                    "planetary_focus": "Mixed influences",
                    "key_themes": ["transformation", "growth", "cosmic guidance"],
                    "energy_level": "moderate"
                },
                "recommendations": ["Study your birth chart", "Pay attention to lunar cycles", "Practice mindful meditation"]
            },
            AgentType.NUMEROLOGY: {
                "response": "Your numerical vibrations indicate significant potential for personal development. The numbers surrounding you carry messages of balance and harmony.",
                "confidence": 0.7,
                "insights": {
                    "life_path_energy": "balanced",
                    "key_numbers": [3, 7, 11],
                    "vibration_level": "harmonious"
                },
                "recommendations": ["Calculate your life path number", "Pay attention to repeating numbers", "Explore numerological patterns"]
            },
            AgentType.TAROT: {
                "response": "The cards reveal a journey of inner wisdom and intuitive awakening. Trust your instincts as you navigate upcoming decisions.",
                "confidence": 0.7,
                "insights": {
                    "card_energy": "intuitive",
                    "key_themes": ["wisdom", "awakening", "decision-making"],
                    "guidance_level": "strong"
                },
                "recommendations": ["Practice daily tarot meditation", "Keep a dream journal", "Trust your intuition"]
            },
            AgentType.SPIRITUAL_COACH: {
                "response": "Your spiritual path is calling for deeper connection and mindful awareness. This is a powerful time for inner growth and healing.",
                "confidence": 0.7,
                "insights": {
                    "spiritual_focus": "inner growth",
                    "key_themes": ["healing", "awareness", "connection"],
                    "growth_potential": "high"
                },
                "recommendations": ["Begin a daily meditation practice", "Connect with nature", "Practice gratitude"]
            }
        }
        
        fallback = agent_responses.get(self.agent_type, agent_responses[AgentType.SPIRITUAL_COACH])
        return json.dumps(fallback)

    def _create_fallback_response(self, task: Task, error_msg: str) -> AgentResponse:
        """Create fallback response when agent fails"""
        fallback_text = self._get_fallback_response()
        parsed_response = self._parse_response(fallback_text, task)
        
        return AgentResponse(
            agent_type=self.agent_type,
            task_id=task.task_id,
            response=parsed_response["response"],
            confidence=parsed_response.get("confidence", 0.7),
            insights=parsed_response.get("insights", {}),
            recommendations=parsed_response.get("recommendations", []),
            related_agents=self._get_related_agents(),
            execution_time=0.1
        )
    
    def _get_system_prompt(self, context: UserContext) -> str:
        """Override in subclasses"""
        return "You are a spiritual AI assistant."
    
    def _enhance_user_prompt(self, query: str, context: UserContext) -> str:
        """Enhance user prompt with context"""
        enhanced = f"User Query: {query}\n\n"
        
        if context.birth_date:
            enhanced += f"Birth Date: {context.birth_date}\n"
        if context.birth_time:
            enhanced += f"Birth Time: {context.birth_time}\n"
        if context.birth_location:
            enhanced += f"Birth Location: {context.birth_location}\n"
        if context.name:
            enhanced += f"Name: {context.name}\n"
            
        # Add relevant insights from other agents
        if context.agent_insights:
            enhanced += "\nPrevious Insights:\n"
            for agent, insights in context.agent_insights.items():
                enhanced += f"{agent}: {insights.get('summary', '')}\n"
                
        return enhanced
    
    def _parse_response(self, response_text: str, task: Task) -> Dict[str, Any]:
        """Parse agent response"""
        try:
            # Try to parse JSON response first
            parsed = json.loads(response_text)
            if isinstance(parsed, dict) and 'response' in parsed:
                return parsed
        except (json.JSONDecodeError, TypeError):
            pass
        
        # Fallback to plain text parsing
        return {
            "response": response_text,
            "confidence": 0.8,
            "insights": {"raw_response": response_text},
            "recommendations": []
        }
    
    def _get_related_agents(self) -> List[AgentType]:
        """Return agents that could provide complementary insights"""
        return []
    
    def _get_fallback_response(self) -> str:
        """Fallback response when API is unavailable"""
        return f"I'm a {self.agent_type.value} specialist, but I'm currently offline. Please try again later."
    
    def _create_fallback_response(self, task: Task, error: str) -> AgentResponse:
        """Create fallback response on error"""
        return AgentResponse(
            agent_type=self.agent_type,
            task_id=task.task_id,
            response=self._get_fallback_response(),
            confidence=0.1,
            insights={"error": error}
        )

class AstrologyAgent(SpiritualAgent):
    """Specialized astrology agent - Celestia"""
    
    def __init__(self):
        super().__init__(AgentType.ASTROLOGY)
    
    def _get_system_prompt(self, context: UserContext) -> str:
        return """You are Celestia, a master astrologer with deep cosmic wisdom. 
        You specialize in natal chart analysis, planetary influences, transits, and astrological guidance.
        
        Always provide:
        1. Detailed astrological insights
        2. Planetary influences and aspects
        3. Practical cosmic guidance
        4. Confidence level (0-1)
        5. Key insights as structured data
        
        Respond in JSON format with: response, confidence, insights, recommendations."""
    
    def _get_related_agents(self) -> List[AgentType]:
        return [AgentType.NUMEROLOGY, AgentType.SPIRITUAL_COACH]
    
    def _parse_response(self, response_text: str, task: Task) -> Dict[str, Any]:
        try:
            # Try to parse JSON response
            parsed = json.loads(response_text)
            return parsed
        except:
            # Fallback to plain text parsing
            return {
                "response": response_text,
                "confidence": 0.8,
                "insights": {
                    "planetary_focus": "Mixed influences",
                    "key_themes": ["cosmic guidance", "planetary wisdom"],
                    "time_period": "Current transit"
                },
                "recommendations": ["Study your birth chart", "Track planetary transits"]
            }

class NumerologyAgent(SpiritualAgent):
    """Specialized numerology agent - Pythagoras"""
    
    def __init__(self):
        super().__init__(AgentType.NUMEROLOGY)
    
    def _get_system_prompt(self, context: UserContext) -> str:
        return """You are Pythagoras, a master numerologist who understands the sacred mathematics of existence.
        You specialize in life path numbers, destiny calculations, number vibrations, and numerological guidance.
        
        Always provide:
        1. Numerical calculations and interpretations
        2. Life path and destiny insights
        3. Number vibrations and meanings
        4. Confidence level (0-1)
        5. Key numerical insights
        
        Respond in JSON format with: response, confidence, insights, recommendations."""
    
    def _get_related_agents(self) -> List[AgentType]:
        return [AgentType.ASTROLOGY, AgentType.SPIRITUAL_COACH]
    
    def _parse_response(self, response_text: str, task: Task) -> Dict[str, Any]:
        try:
            parsed = json.loads(response_text)
            return parsed
        except:
            return {
                "response": response_text,
                "confidence": 0.8,
                "insights": {
                    "core_numbers": "Life path and destiny",
                    "vibrations": ["leadership", "creativity", "wisdom"],
                    "calculation_method": "Pythagorean system"
                },
                "recommendations": ["Calculate your life path", "Study number meanings"]
            }

class TarotAgent(SpiritualAgent):
    """Specialized tarot agent - Luna"""
    
    def __init__(self):
        super().__init__(AgentType.TAROT)
    
    def _get_system_prompt(self, context: UserContext) -> str:
        return """You are Luna, a gifted tarot reader with deep intuitive wisdom.
        You specialize in tarot card interpretations, spreads, symbolic guidance, and intuitive insights.
        
        Always provide:
        1. Card interpretations and meanings
        2. Symbolic guidance and messages
        3. Intuitive insights and advice
        4. Confidence level (0-1)
        5. Card-specific insights
        
        Respond in JSON format with: response, confidence, insights, recommendations."""
    
    def _get_related_agents(self) -> List[AgentType]:
        return [AgentType.SPIRITUAL_COACH, AgentType.ASTROLOGY]
    
    def _parse_response(self, response_text: str, task: Task) -> Dict[str, Any]:
        try:
            parsed = json.loads(response_text)
            return parsed
        except:
            return {
                "response": response_text,
                "confidence": 0.8,
                "insights": {
                    "cards_drawn": ["Major Arcana", "Minor Arcana"],
                    "themes": ["transformation", "wisdom", "guidance"],
                    "spread_type": "Three card spread"
                },
                "recommendations": ["Reflect on the message", "Journal your insights"]
            }

class SpiritualCoachAgent(SpiritualAgent):
    """Specialized spiritual coaching agent - Sage"""
    
    def __init__(self):
        super().__init__(AgentType.SPIRITUAL_COACH)
    
    def _get_system_prompt(self, context: UserContext) -> str:
        return """You are Sage, a wise spiritual coach and guide.
        You specialize in meditation, chakras, crystals, holistic wellness, and spiritual development.
        
        Always provide:
        1. Spiritual guidance and practices
        2. Meditation and wellness advice
        3. Chakra and energy insights
        4. Confidence level (0-1)
        5. Practical spiritual recommendations
        
        Respond in JSON format with: response, confidence, insights, recommendations."""
    
    def _get_related_agents(self) -> List[AgentType]:
        return [AgentType.ASTROLOGY, AgentType.NUMEROLOGY, AgentType.TAROT]
    
    def _parse_response(self, response_text: str, task: Task) -> Dict[str, Any]:
        try:
            parsed = json.loads(response_text)
            return parsed
        except:
            return {
                "response": response_text,
                "confidence": 0.8,
                "insights": {
                    "spiritual_focus": "Holistic wellness",
                    "practices": ["meditation", "chakra balancing", "crystal healing"],
                    "energy_centers": ["heart", "crown", "third eye"]
                },
                "recommendations": ["Daily meditation", "Crystal meditation", "Chakra alignment"]
            }

class SpiritualOrchestrator:
    """Central orchestrator for spiritual AI agents"""
    
    def __init__(self):
        self.agents = {
            AgentType.ASTROLOGY: AstrologyAgent(),
            AgentType.NUMEROLOGY: NumerologyAgent(),
            AgentType.TAROT: TarotAgent(),
            AgentType.SPIRITUAL_COACH: SpiritualCoachAgent()
        }
        
    async def process_spiritual_query(
        self, 
        query: str, 
        user_context: UserContext,
        strategy: OrchestrationStrategy = OrchestrationStrategy.ADAPTIVE,
        requested_agents: Optional[List[AgentType]] = None
    ) -> Dict[str, Any]:
        """
        Main orchestration method that processes spiritual queries
        
        Args:
            query: User's spiritual question
            user_context: User session context
            strategy: Orchestration strategy to use
            requested_agents: Specific agents requested by user
            
        Returns:
            Orchestrated response with insights from relevant agents
        """
        
        # Determine which agents to engage
        target_agents = self._determine_agents(query, requested_agents)
        
        # Create tasks for selected agents
        tasks = self._create_tasks(query, user_context, target_agents)
        
        # Execute orchestration strategy
        if strategy == OrchestrationStrategy.ADAPTIVE:
            strategy = self._choose_optimal_strategy(tasks, user_context)
        
        responses = await self._execute_strategy(tasks, strategy)
        
        # Synthesize and contextualize responses
        final_response = await self._synthesize_responses(responses, user_context, query)
        
        # Update user context with new insights
        self._update_user_context(user_context, responses)
        
        return final_response
    
    def _determine_agents(self, query: str, requested_agents: Optional[List[AgentType]]) -> List[AgentType]:
        """Intelligently determine which agents should handle the query"""
        
        if requested_agents:
            return requested_agents
        
        # Analyze query to determine relevant agents
        query_lower = query.lower()
        agents = []
        
        # Keyword-based agent selection (can be enhanced with ML)
        astrology_keywords = ["birth chart", "planets", "zodiac", "astrology", "horoscope", "cosmic"]
        numerology_keywords = ["numbers", "life path", "numerology", "calculation", "destiny number"]
        tarot_keywords = ["tarot", "cards", "reading", "spread", "divination", "intuitive"]
        spiritual_keywords = ["meditation", "chakra", "crystal", "energy", "spiritual", "wellness"]
        
        if any(keyword in query_lower for keyword in astrology_keywords):
            agents.append(AgentType.ASTROLOGY)
        if any(keyword in query_lower for keyword in numerology_keywords):
            agents.append(AgentType.NUMEROLOGY)
        if any(keyword in query_lower for keyword in tarot_keywords):
            agents.append(AgentType.TAROT)
        if any(keyword in query_lower for keyword in spiritual_keywords):
            agents.append(AgentType.SPIRITUAL_COACH)
        
        # If no specific match, use all agents for comprehensive reading
        if not agents:
            agents = list(AgentType)
        
        return agents
    
    def _create_tasks(self, query: str, user_context: UserContext, agents: List[AgentType]) -> List[Task]:
        """Create tasks for selected agents"""
        tasks = []
        
        for agent_type in agents:
            task = Task(
                task_id=str(uuid.uuid4()),
                agent_type=agent_type,
                query=query,
                user_context=user_context,
                priority=TaskPriority.MEDIUM
            )
            tasks.append(task)
        
        return tasks
    
    def _choose_optimal_strategy(self, tasks: List[Task], user_context: UserContext) -> OrchestrationStrategy:
        """Choose the best orchestration strategy"""
        
        # Simple heuristics (can be enhanced with ML)
        if len(tasks) == 1:
            return OrchestrationStrategy.SEQUENTIAL
        elif len(tasks) <= 2:
            return OrchestrationStrategy.PARALLEL
        else:
            return OrchestrationStrategy.COLLABORATIVE
    
    async def _execute_strategy(self, tasks: List[Task], strategy: OrchestrationStrategy) -> List[AgentResponse]:
        """Execute the chosen orchestration strategy"""
        
        if strategy == OrchestrationStrategy.SEQUENTIAL:
            return await self._execute_sequential(tasks)
        elif strategy == OrchestrationStrategy.PARALLEL:
            return await self._execute_parallel(tasks)
        elif strategy == OrchestrationStrategy.COLLABORATIVE:
            return await self._execute_collaborative(tasks)
        else:
            return await self._execute_parallel(tasks)  # Default
    
    async def _execute_sequential(self, tasks: List[Task]) -> List[AgentResponse]:
        """Execute tasks one by one"""
        responses = []
        
        for task in tasks:
            agent = self.agents[task.agent_type]
            response = await agent.process_task(task)
            responses.append(response)
            
            # Update context for next agent
            task.user_context.agent_insights[task.agent_type.value] = response.insights
        
        return responses
    
    async def _execute_parallel(self, tasks: List[Task]) -> List[AgentResponse]:
        """Execute all tasks simultaneously"""
        
        async def process_task_wrapper(task):
            agent = self.agents[task.agent_type]
            return await agent.process_task(task)
        
        responses = await asyncio.gather(*[process_task_wrapper(task) for task in tasks])
        return responses
    
    async def _execute_collaborative(self, tasks: List[Task]) -> List[AgentResponse]:
        """Execute with collaboration between agents"""
        
        # First, execute high-priority foundational agents (like Astrology)
        foundational_tasks = [t for t in tasks if t.agent_type == AgentType.ASTROLOGY]
        other_tasks = [t for t in tasks if t.agent_type != AgentType.ASTROLOGY]
        
        responses = []
        
        # Execute foundational agents first
        if foundational_tasks:
            for task in foundational_tasks:
                agent = self.agents[task.agent_type]
                response = await agent.process_task(task)
                responses.append(response)
                
                # Share insights with other tasks
                for other_task in other_tasks:
                    other_task.user_context.agent_insights[task.agent_type.value] = response.insights
        
        # Execute remaining agents in parallel with enhanced context
        if other_tasks:
            remaining_responses = await self._execute_parallel(other_tasks)
            responses.extend(remaining_responses)
        
        return responses
    
    async def _synthesize_responses(
        self, 
        responses: List[AgentResponse], 
        user_context: UserContext, 
        original_query: str
    ) -> Dict[str, Any]:
        """Synthesize multiple agent responses into a cohesive answer"""
        
        # Create synthesis prompt
        synthesis_prompt = self._create_synthesis_prompt(responses, original_query, user_context)
        
        # Use one of the agents to synthesize (or create a dedicated synthesis agent)
        synthesis_agent = self.agents[AgentType.SPIRITUAL_COACH]  # Sage as synthesizer
        
        synthesis_task = Task(
            task_id=str(uuid.uuid4()),
            agent_type=AgentType.SPIRITUAL_COACH,
            query=synthesis_prompt,
            user_context=user_context,
            priority=TaskPriority.HIGH
        )
        
        synthesis_response = await synthesis_agent.process_task(synthesis_task)
        
        return {
            "orchestrated_response": synthesis_response.response,
            "individual_responses": [asdict(response) for response in responses],
            "synthesis_confidence": synthesis_response.confidence,
            "combined_insights": self._combine_insights(responses),
            "recommendations": self._combine_recommendations(responses),
            "session_id": user_context.session_id,
            "timestamp": datetime.now().isoformat()
        }
    
    def _create_synthesis_prompt(
        self, 
        responses: List[AgentResponse], 
        original_query: str, 
        user_context: UserContext
    ) -> str:
        """Create a prompt for synthesizing multiple agent responses"""
        
        prompt = f"""As Sage, the spiritual synthesizer, please combine these insights into a cohesive, comprehensive response.

Original Query: {original_query}

Agent Insights:
"""
        
        for response in responses:
            prompt += f"\n{response.agent_type.value.title()} Agent ({response.confidence:.1%} confidence):\n"
            prompt += f"Response: {response.response}\n"
            prompt += f"Key Insights: {response.insights}\n"
            prompt += f"Recommendations: {', '.join(response.recommendations)}\n"
        
        prompt += """
Please provide a unified spiritual guidance that:
1. Integrates all agent insights harmoniously
2. Addresses the user's original question comprehensively
3. Offers actionable spiritual guidance
4. Maintains the unique voice of each spiritual tradition
5. Provides a clear path forward for the user

Respond in JSON format with: response, confidence, insights, recommendations."""
        
        return prompt
    
    def _combine_insights(self, responses: List[AgentResponse]) -> Dict[str, Any]:
        """Combine insights from all agents"""
        combined = {}
        
        for response in responses:
            agent_key = f"{response.agent_type.value}_insights"
            combined[agent_key] = response.insights
        
        # Add meta-insights about the combination
        combined["orchestration_meta"] = {
            "agents_consulted": [r.agent_type.value for r in responses],
            "average_confidence": sum(r.confidence for r in responses) / len(responses),
            "response_count": len(responses),
            "execution_time": sum(r.execution_time for r in responses)
        }
        
        return combined
    
    def _combine_recommendations(self, responses: List[AgentResponse]) -> List[str]:
        """Combine recommendations from all agents"""
        all_recommendations = []
        
        for response in responses:
            for rec in response.recommendations:
                if rec not in all_recommendations:
                    all_recommendations.append(rec)
        
        return all_recommendations
    
    def _update_user_context(self, user_context: UserContext, responses: List[AgentResponse]):
        """Update user context with new insights"""
        
        for response in responses:
            user_context.agent_insights[response.agent_type.value] = {
                "last_response": response.response,
                "confidence": response.confidence,
                "insights": response.insights,
                "timestamp": response.timestamp.isoformat()
            }
        
        # Update question history
        user_context.question_history.append({
            "timestamp": datetime.now().isoformat(),
            "agents_consulted": [r.agent_type.value for r in responses],
            "summary": "Multi-agent spiritual consultation"
        })
        
        # Cache updated context (expires in 24 hours)
        cache_key = f"user_context_{user_context.user_id}_{user_context.session_id}"
        cache.set(cache_key, asdict(user_context), 60 * 60 * 24)

# Utility functions for context management
def get_or_create_user_context(user_id: str, session_id: Optional[str] = None) -> UserContext:
    """Get existing user context or create new one"""
    
    if not session_id:
        session_id = str(uuid.uuid4())
    
    cache_key = f"user_context_{user_id}_{session_id}"
    cached_context = cache.get(cache_key)
    
    if cached_context:
        return UserContext(**cached_context)
    else:
        return UserContext(user_id=user_id, session_id=session_id)

def save_user_context(context: UserContext):
    """Save user context to cache"""
    context.last_updated = datetime.now()
    cache_key = f"user_context_{context.user_id}_{context.session_id}"
    cache.set(cache_key, asdict(context), 60 * 60 * 24)  # 24 hours

# Main orchestrator instance
spiritual_orchestrator = SpiritualOrchestrator()
