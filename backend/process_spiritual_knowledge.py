#!/usr/bin/env python3
"""
Example script showing how to input data into GraphRAG and load into Weaviate.
Run this script to process spiritual texts through the complete pipeline.
"""

import os
import django
from django.conf import settings

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'astrology_backend.settings')
django.setup()

from astrology.mytreya_graphrag_config import GraphRAGConfig, GraphRAGPipeline

def process_spiritual_texts():
    """Example of processing spiritual texts through GraphRAG to Weaviate."""
    
    # Initialize the pipeline
    config = GraphRAGConfig()
    pipeline = GraphRAGPipeline(config)
    
    # Step 1: Setup directories and prompts
    print("Setting up GraphRAG environment...")
    pipeline.setup_directories()
    
    # Step 2: Prepare your spiritual texts
    spiritual_texts = [
        {
            "content": """
            The Yoga Sutras of Patanjali define yoga as the cessation of fluctuations of the mind (chitta-vritti-nirodha). 
            Patanjali outlines the eight limbs of yoga (Ashtanga Yoga): Yamas (ethical restraints), Niyamas (observances), 
            Asana (postures), Pranayama (breath control), Pratyahara (withdrawal of senses), Dharana (concentration), 
            Dhyana (meditation), and Samadhi (absorption or union with the Divine).
            
            The practice of meditation (dhyana) involves sustained awareness on a single object, leading to samadhi, 
            where the meditator, the process of meditation, and the object of meditation become one. This state 
            transcends the ordinary mind and reveals the true nature of consciousness.
            
            Pranayama, the regulation of breath, is considered the bridge between the physical and mental aspects 
            of yoga practice. Through conscious breathing techniques, practitioners can calm the nervous system 
            and prepare the mind for deeper states of meditation.
            """,
            "source": "yoga_sutras_patanjali"
        },
        {
            "content": """
            The Tibetan Book of the Dead (Bardo Thodol) describes the intermediate state (bardo) between death and rebirth. 
            According to Tibetan Buddhist teachings, consciousness goes through three bardos: the bardo of dying, 
            the bardo of dharmata (reality), and the bardo of becoming.
            
            During the bardo of dharmata, the clear light of awareness manifests, offering liberation if recognized. 
            Padmasambhava taught that if one can maintain awareness during this phase, enlightenment is possible 
            without rebirth. The text provides detailed instructions for navigating these states of consciousness.
            
            Visualization practices (sadhana) involving deities like Vajrasattva are used for purification, 
            while the practice of phowa (consciousness transference) prepares practitioners for the death process. 
            The ultimate goal is to achieve the rainbow body, a state where the physical form dissolves into light.
            """,
            "source": "tibetan_book_dead"
        },
        {
            "content": """
            Vedantic philosophy, as expounded in the Upanishads, teaches the fundamental unity of Atman (individual soul) 
            and Brahman (universal consciousness). The Mandukya Upanishad describes four states of consciousness: 
            waking (jagrat), dreaming (swapna), deep sleep (sushupti), and the fourth state (turiya).
            
            Turiya transcends the other three states and represents pure awareness itself. Shankara's Advaita Vedanta 
            interprets this as the recognition that the Self (Atman) is identical with the absolute reality (Brahman).
            
            The practice of self-inquiry (atma-vichara), as taught by sages like Ramana Maharshi, involves persistently 
            asking "Who am I?" to discern the true Self from the false identifications with body, mind, and ego. 
            This leads to the direct realization of one's true nature as pure consciousness.
            """,
            "source": "vedantic_philosophy"
        },
        {
            "content": """
            Sufi mysticism emphasizes the direct experience of Divine love and unity. The path involves purification 
            of the heart (qalb) through dhikr (remembrance of Allah), sohbet (spiritual companionship), and fanā 
            (annihilation of the ego in Divine consciousness).
            
            Rumi taught that love is the bridge between the lover and the Beloved, dissolving the illusion of separation. 
            The whirling dance of the Mevlevi dervishes represents the soul's journey toward union with the Divine, 
            with each turn symbolizing the cycles of spiritual death and rebirth.
            
            Ibn Arabi's concept of the Perfect Human (al-Insān al-Kāmil) describes the realized being who serves 
            as a mirror reflecting both Divine and human qualities, acting as a bridge between the worlds of form and spirit.
            """,
            "source": "sufi_mysticism"
        }
    ]
    
    # Step 3: Prepare input data for GraphRAG
    print("Preparing spiritual texts for GraphRAG processing...")
    pipeline.prepare_input_data(spiritual_texts)
    
    print(f"✅ Prepared {len(spiritual_texts)} spiritual texts for processing")
    print("Files created in:", config.config["input"]["base_dir"])
    
    # Step 4: Run GraphRAG indexing
    print("\n🔄 Running GraphRAG indexing pipeline...")
    success = pipeline.run_indexing()
    
    if success:
        print("✅ GraphRAG indexing completed successfully!")
        
        # Step 5: Load results into Weaviate
        print("\n🔄 Loading GraphRAG results into Weaviate knowledge base...")
        try:
            stats = pipeline.load_results_to_weaviate()
            print("✅ Successfully loaded knowledge into Weaviate!")
            print("📊 Collection Statistics:")
            for collection, count in stats.items():
                print(f"  - {collection}: {count} objects")
            
            return True
            
        except Exception as e:
            print(f"❌ Failed to load into Weaviate: {e}")
            return False
    else:
        print("❌ GraphRAG indexing failed. Check the logs above.")
        return False


def add_more_texts():
    """Example of adding additional texts to existing knowledge base."""
    
    pipeline = GraphRAGPipeline()
    
    additional_texts = [
        {
            "content": """
            The Kabbalah describes the Tree of Life (Etz Chaim) as a mystical diagram representing the process 
            of creation and the path of spiritual ascent. The ten sefirot (divine emanations) - Keter, Chochmah, 
            Binah, Chesed, Gevurah, Tiferet, Netzach, Hod, Yesod, and Malchut - form a map of consciousness 
            from the highest divine unity to the manifest world.
            
            Each sefirah represents both a divine quality and a level of consciousness that can be cultivated. 
            The path of ascent involves balancing and integrating these qualities, ultimately achieving devekut 
            (cleaving to the Divine) through meditation, study of sacred texts, and ethical living.
            """,
            "source": "kabbalah_tree_life"
        }
    ]
    
    print("Adding additional spiritual texts...")
    pipeline.prepare_input_data(additional_texts)
    
    # Re-run the pipeline with new data
    if pipeline.run_indexing():
        stats = pipeline.load_results_to_weaviate()
        print("Updated knowledge base statistics:", stats)


if __name__ == "__main__":
    print("🚀 Starting Spiritual Knowledge Processing Pipeline")
    print("=" * 60)
    
    success = process_spiritual_texts()
    
    if success:
        print("\n🎉 Knowledge processing completed successfully!")
        print("\nYour Weaviate knowledge base now contains:")
        print("- Extracted spiritual entities (deities, teachers, concepts)")
        print("- Relationships between spiritual concepts")
        print("- Community summaries of related teachings")
        print("\nThe Mytreya AI agent can now query this knowledge base!")
        
        # Optionally add more texts
        add_more = input("\nWould you like to add more texts? (y/n): ")
        if add_more.lower() == 'y':
            add_more_texts()
    else:
        print("\n❌ Processing failed. Please check the error messages above.")
