#!/usr/bin/env python3
"""
Manual method: Create text files and run GraphRAG CLI directly.
This approach gives you more control over the GraphRAG configuration.
"""

import os
from pathlib import Path

def setup_manual_graphrag():
    """Setup GraphRAG for manual file input."""
    
    # Create input directory
    input_dir = Path("./data/input")
    input_dir.mkdir(parents=True, exist_ok=True)
    
    # Create sample spiritual text files
    texts = {
        "bhagavad_gita_excerpt.txt": """
The Bhagavad Gita, spoken by Lord Krishna to Arjuna on the battlefield of Kurukshetra, 
presents the essential teachings of Hindu philosophy. Krishna explains three paths to 
spiritual realization:

1. Karma Yoga - The path of selfless action. Perform your duties without attachment 
   to results, offering all actions to the Divine.

2. Bhakti Yoga - The path of devotion. Surrender the ego and cultivate pure love 
   for the Divine in all forms.

3. Jnana Yoga - The path of knowledge. Realize the true Self (Atman) through 
   discrimination between the eternal and temporary.

Krishna teaches that the soul is eternal, never born and never dies. The body is 
like clothing that the soul changes from life to life. By understanding this truth 
and performing one's dharma with equanimity, one achieves liberation (moksha).
        """,
        
        "buddhist_meditation.txt": """
The Buddha's teachings on meditation focus on developing mindfulness (sati) and 
concentration (samadhi). The Four Foundations of Mindfulness are:

1. Mindfulness of the Body (kayanupassana) - Awareness of posture, breathing, 
   and bodily sensations.

2. Mindfulness of Feelings (vedananupassana) - Observing pleasant, unpleasant, 
   or neutral sensations without attachment.

3. Mindfulness of Mind (cittanupassana) - Watching thoughts and mental states 
   arise and pass away.

4. Mindfulness of Mental Objects (dhammanupassana) - Understanding the impermanent 
   nature of all phenomena.

Through Vipassana meditation, practitioners develop insight into the three 
characteristics of existence: impermanence (anicca), suffering (dukkha), 
and non-self (anatta). This leads to the cessation of craving and the 
realization of Nirvana.
        """,
        
        "christian_mysticism.txt": """
Christian mystical tradition emphasizes union with God through prayer, 
contemplation, and surrender. Meister Eckhart taught about the "ground of being" 
where the soul meets God in perfect unity.

The Dark Night of the Soul, as described by St. John of the Cross, represents 
a necessary phase of spiritual purification where the soul experiences apparent 
separation from God. This process cleanses attachments and prepares the soul 
for divine union.

Teresa of Avila's Interior Castle describes seven mansions of the soul, 
representing progressive stages of prayer and contemplation:

1. The Prayer of Recollection
2. The Prayer of Quiet  
3. The Prayer of Union
4. Betrothal to Christ
5. Spiritual Marriage

The ultimate goal is mystical marriage with Christ, where the soul's will 
becomes perfectly aligned with Divine will.
        """
    }
    
    # Write text files
    for filename, content in texts.items():
        filepath = input_dir / filename
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content.strip())
        print(f"✅ Created: {filepath}")
    
    print(f"\n📁 Input files created in: {input_dir.absolute()}")
    print("\nNext steps:")
    print("1. Initialize GraphRAG: graphrag init --root .")
    print("2. Configure settings.yaml with your LLM settings")  
    print("3. Run indexing: graphrag index --root . --verbose")
    print("4. Load results into Weaviate using the pipeline script")

if __name__ == "__main__":
    setup_manual_graphrag()
