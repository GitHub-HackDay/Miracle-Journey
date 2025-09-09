#!/usr/bin/env python3
"""
Enhanced GraphRAG Pipeline with Dynamic Categorization
Processes spiritual texts and discovers intuitive categories organically.
"""

import os
import sys
from pathlib import Path
from astrology.mytreya_graphrag_config import GraphRAGPipeline, GraphRAGConfig

def create_diverse_spiritual_texts():
    """Create diverse spiritual texts to demonstrate dynamic categorization."""
    
    texts = [
        {
            "content": """
            The Chakra System represents seven energy centers within the human subtle body. The Root Chakra (Muladhara) at the base of the spine governs survival and grounding. The Sacral Chakra (Svadhisthana) below the navel controls creativity and sexuality. The Solar Plexus Chakra (Manipura) manages personal power and digestion.

            The Heart Chakra (Anahata) governs love and compassion. The Throat Chakra (Vishuddha) controls communication and truth. The Third Eye Chakra (Ajna) between the eyebrows manages intuition and wisdom. The Crown Chakra (Sahasrara) at the top of the head connects to cosmic consciousness.

            Kundalini energy, often depicted as a serpent, lies dormant at the base chakra until awakened through spiritual practice. When activated, this primal energy rises through the chakras, clearing blockages and expanding consciousness. Pranayama (breath work) and yoga asanas help balance and activate these energy centers.
            """,
            "source": "chakra_energy_system"
        },
        {
            "content": """
            Hermetic Philosophy, attributed to Hermes Trismegistus, encompasses seven universal principles that govern all existence. The Principle of Mentalism states that "All is Mind" - the universe is mental in nature. The Principle of Correspondence declares "As above, so below" - patterns repeat at all levels of reality.

            The Principle of Vibration reveals that everything is in constant motion and vibration. The Principle of Polarity shows that opposites are identical in nature but different in degree. The Principle of Rhythm demonstrates that everything flows in pendulum-like swings.

            The Principle of Cause and Effect states that every action has a consequence. The Principle of Gender manifests in all planes, with masculine and feminine aspects present in everything. These laws provide a framework for understanding reality's fundamental structure and the alchemical transformation of consciousness.
            """,
            "source": "hermetic_principles"
        },
        {
            "content": """
            Zen Buddhism emphasizes direct experience over intellectual understanding. The practice of Zazen (sitting meditation) involves maintaining awareness while sitting in stillness, observing thoughts without attachment. Koans are paradoxical riddles used to transcend rational thinking and achieve sudden enlightenment (Satori).

            The concept of No-Mind (Mushin) refers to a state of acting without the interference of thought, emotion, or judgment. This allows for spontaneous, effortless action aligned with the natural flow of existence. The Zen master Dogen taught Shikantaza - "just sitting" - as a complete practice in itself.

            Tea Ceremony, archery, and martial arts become vehicles for cultivating presence and mindfulness. The goal is not to achieve something but to embody one's Buddha-nature, which is already perfect and complete. Enlightenment is recognized as an ordinary state, not a special attainment.
            """,
            "source": "zen_buddhist_practice"
        },
        {
            "content": """
            The Kabbalah Tree of Life represents the structure of divine emanation through ten Sefirot (spheres) connected by 22 pathways. Keter (Crown) represents pure consciousness, while Chokhmah (Wisdom) and Binah (Understanding) form the supernal triad. Chesed (Mercy) and Gevurah (Severity) balance compassion and judgment.

            Tiferet (Beauty) harmonizes the opposing forces, while Netzach (Victory) and Hod (Glory) represent endurance and surrender. Yesod (Foundation) acts as the astral plane, and Malkuth (Kingdom) manifests the physical world.

            The Four Worlds - Atziluth (Emanation), Beriah (Creation), Yetzirah (Formation), and Asiyah (Action) - describe different levels of reality from pure divine essence to material manifestation. Meditation on Hebrew letters and Divine Names facilitates ascension through these realms toward unity with the Divine.
            """,
            "source": "kabbalistic_tree_of_life"
        },
        {
            "content": """
            Shamanic journeying involves entering altered states of consciousness to access non-ordinary reality for healing and guidance. The shaman uses drumming, rattles, or plant medicines to shift awareness and travel between the Lower World (power animals and healing), Middle World (ordinary reality), and Upper World (spirit guides and teachers).

            Power animal retrieval restores lost soul essence, while soul retrieval heals trauma and fragmentation. Extraction healing removes spiritual intrusions or negative energies. The medicine wheel represents the sacred circle of life, with each direction holding specific teachings and energies.

            Vision quests involve solitary time in nature to receive guidance and initiation. Sweat lodges purify body, mind, and spirit through intense heat and prayer. The shaman serves as a bridge between worlds, facilitating healing for individuals and communities through direct communication with spirit helpers and ancestral wisdom.
            """,
            "source": "shamanic_practices"
        },
        {
            "content": """
            Sufism, the mystical dimension of Islam, seeks direct experience of divine love through the purification of the heart. The Ninety-Nine Names of Allah serve as focal points for dhikr (remembrance), each revealing different aspects of divine nature. Rumi, Hafez, and Ibn Arabi expressed profound spiritual truths through ecstatic poetry and prose.

            The Sufi path involves surrender (fana) of the ego to realize subsistence (baqa) in divine consciousness. Whirling, as practiced by Mevlevi dervishes, uses spinning motion to induce mystical states and embody cosmic rotation. The beloved and lover merge in the dance of divine union.

            Sufi orders (tariqas) provide structured paths with specific practices, breathing techniques, and initiations. The sheikh or spiritual guide transmits baraka (blessing) and provides guidance through the stages of spiritual development. Love, rather than fear, motivates the journey toward the Beloved.
            """,
            "source": "sufi_mysticism"
        },
        {
            "content": """
            Tibetan Dream Yoga transforms sleep into spiritual practice by maintaining awareness during dream states. Lucid dreaming allows practitioners to recognize the illusory nature of both dreams and waking reality. The bardo teachings describe intermediate states between death and rebirth where consciousness navigates various realms.

            The Six Yogas of Naropa include tummo (inner heat), which generates psychic warmth through breath and visualization. Illusory body practice recognizes the dream-like nature of physical existence. Clear light meditation involves resting in the luminous awareness underlying all experience.

            Phowa (consciousness transference) prepares for the death process by learning to project consciousness from the body. The Tibetan Book of the Dead provides detailed maps of after-death experiences and liberation opportunities. Tonglen (giving and receiving) transforms suffering through compassionate breathing practices.
            """,
            "source": "tibetan_dream_yoga"
        }
    ]
    
    return texts

def check_for_pdf_inputs():
    """Check if there are processed PDF files available."""
    input_dir = Path("./data/input")
    if not input_dir.exists():
        return False, []
    
    # Look for PDF-processed files (they have metadata headers)
    pdf_files = []
    for txt_file in input_dir.glob("*.txt"):
        if txt_file.name.endswith("_SUMMARY.txt"):
            continue
        try:
            with open(txt_file, 'r', encoding='utf-8') as f:
                first_lines = f.read(200)
                if "Source:" in first_lines and "Author:" in first_lines:
                    pdf_files.append(txt_file)
        except:
            continue
    
    return len(pdf_files) > 0, pdf_files

def main():
    """Run the enhanced GraphRAG pipeline with dynamic categorization."""
    
    print("🚀 Enhanced GraphRAG Pipeline with Dynamic Categorization")
    print("=" * 60)
    
    # Initialize enhanced configuration
    config = GraphRAGConfig()
    pipeline = GraphRAGPipeline(config)
    
    # Setup directories and enhanced prompts
    print("📁 Setting up directories and enhanced prompts...")
    pipeline.setup_directories()
    
    # Check for PDF inputs first
    has_pdfs, pdf_files = check_for_pdf_inputs()
    
    if has_pdfs:
        print(f"📚 Found {len(pdf_files)} processed PDF files!")
        print("   PDF e-book content detected in input directory")
        for pdf_file in pdf_files[:5]:  # Show first 5
            print(f"   - {pdf_file.name}")
        if len(pdf_files) > 5:
            print(f"   ... and {len(pdf_files) - 5} more files")
        
        print("\n🎯 Ready to process PDF e-book content through GraphRAG!")
        use_pdfs = input("\nUse existing PDF content? (y/n): ").lower().strip()
        
        if use_pdfs in ['y', 'yes', '']:
            print("✅ Using processed PDF e-book content for GraphRAG")
            pdf_content_type = "pdf_ebooks"
        else:
            print("📖 Creating sample spiritual texts instead...")
            spiritual_texts = create_diverse_spiritual_texts()
            pipeline.prepare_input_data(spiritual_texts)
            pdf_content_type = "sample_texts"
    else:
        print("📖 No PDF files found. Creating diverse spiritual texts for processing...")
        spiritual_texts = create_diverse_spiritual_texts()
        
        print(f"   Created {len(spiritual_texts)} diverse spiritual texts:")
        for text in spiritual_texts:
            print(f"   - {text['source']}")
        
        # Prepare input data
        print("🔧 Preparing input data...")
        pipeline.prepare_input_data(spiritual_texts)
        pdf_content_type = "sample_texts"
    
    print("\n🧠 ENHANCED FEATURES:")
    print("✨ Dynamic category discovery from actual content")
    print("✨ Intuitive entity classification based on context") 
    print("✨ Organic relationship mapping between concepts")
    print("✨ Emergent pattern recognition across traditions")
    
    print(f"\n📋 Next Steps:")
    print(f"1. Run GraphRAG indexing: graphrag index --root . --verbose")
    print(f"2. Analyze discovered categories:")
    print(f"   python -c \"from astrology.mytreya_graphrag_config import GraphRAGPipeline; GraphRAGPipeline().analyze_discovered_categories()\"")
    print(f"3. Load results to Weaviate:")
    print(f"   python -c \"from astrology.mytreya_graphrag_config import GraphRAGPipeline; GraphRAGPipeline().load_results_to_weaviate()\"")
    
    print(f"\n💡 Expected Dynamic Categories:")
    if pdf_content_type == "pdf_ebooks":
        print(f"Based on your PDF e-book content, expect to see categories like:")
        print(f"- BOOK_CONCEPT (key ideas extracted from your books)")
        print(f"- AUTHOR_TEACHING (specific teachings from each author)")
        print(f"- PRACTICAL_METHOD (techniques described in the texts)")
        print(f"- PHILOSOPHICAL_FRAMEWORK (worldviews presented)")
        print(f"- EXPERIENTIAL_STATE (consciousness states described)")
        print(f"- WISDOM_PRINCIPLE (universal truths identified)")
    else:
        print(f"Based on your diverse sample content, expect to see categories like:")
        print(f"- ENERGY_CENTER (chakras, subtle body points)")
        print(f"- CONSCIOUSNESS_STATE (satori, no-mind, divine union)")
        print(f"- MYSTICAL_PRACTICE (zazen, dhikr, shamanic journeying)")
        print(f"- COSMIC_PRINCIPLE (hermetic laws, universal patterns)")
        print(f"- SPIRITUAL_GEOGRAPHY (tree of life, worlds, realms)")
        print(f"- TRANSFORMATIVE_TECHNIQUE (kundalini, dream yoga, soul retrieval)")
    
    return True

if __name__ == "__main__":
    try:
        success = main()
        if success:
            print("\n✅ Enhanced GraphRAG pipeline setup completed!")
            print("🎯 Ready to discover intuitive categories from your spiritual content!")
        else:
            print("\n❌ Pipeline setup failed!")
            sys.exit(1)
    except KeyboardInterrupt:
        print("\n⚠️ Pipeline setup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 Error during pipeline setup: {e}")
        sys.exit(1)
