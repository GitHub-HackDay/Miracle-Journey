#!/usr/bin/env python3
"""
Test script to verify Weaviate connection and setup.
Run this script to check if your Weaviate configuration is working.
"""

import os
import django
from django.conf import settings

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'astrology_backend.settings')
django.setup()

from astrology.mytreya_weaviate import MytreyaWeaviateClient

def test_weaviate_connection():
    """Test Weaviate connection and basic operations."""
    print("🔄 Testing Weaviate connection...")
    
    try:
        # Initialize client
        client = MytreyaWeaviateClient()
        print("✅ Weaviate client initialized successfully")
        
        # Test connection
        if hasattr(client.client, 'is_ready') and client.client.is_ready():
            print("✅ Weaviate server is ready and accessible")
        else:
            print("⚠️  Connection established but server status unclear")
        
        # Create schema
        print("🔄 Creating Weaviate schema...")
        client.create_schema()
        print("✅ Schema created successfully")
        
        # Get collection statistics
        print("📊 Collection statistics:")
        stats = client.get_collection_stats()
        for collection, count in stats.items():
            print(f"  - {collection}: {count} objects")
        
        # Test example ingestion (optional)
        print("\n🔄 Testing example data ingestion...")
        
        # Ingest a test entity
        entity_uuid = client.ingest_entity(
            name="Test Entity",
            entity_type="Testing",
            description="This is a test entity for connection verification",
            source_documents=["test_document.txt"],
            importance_score=5.0
        )
        print(f"✅ Test entity ingested with UUID: {entity_uuid}")
        
        # Search for the test entity
        results = client.search_entities("Test Entity", limit=1)
        if results:
            print(f"✅ Search test successful. Found: {results[0]['name']}")
        else:
            print("⚠️  Search test returned no results")
        
        # Clean up test data (optional)
        # Note: You might want to keep this for testing or remove it
        print("✅ Weaviate connection test completed successfully!")
        
        return True
        
    except Exception as e:
        print(f"❌ Weaviate connection test failed: {e}")
        print("\n💡 Troubleshooting tips:")
        print("1. Check if Weaviate server is running (local: http://localhost:8080)")
        print("2. Verify WEAVIATE_URL in your .env file")
        print("3. If using Weaviate Cloud, check your WEAVIATE_API_KEY")
        print("4. Ensure the weaviate-client package is installed")
        return False
    
    finally:
        if 'client' in locals():
            client.close()


if __name__ == "__main__":
    print("🚀 Weaviate Connection Test")
    print("=" * 50)
    
    # Show current configuration
    print(f"WEAVIATE_URL: {os.getenv('WEAVIATE_URL', 'Not set')}")
    print(f"WEAVIATE_API_KEY: {'Set' if os.getenv('WEAVIATE_API_KEY') else 'Not set'}")
    print()
    
    success = test_weaviate_connection()
    
    if success:
        print("\n🎉 Great! Your Weaviate setup is working correctly.")
        print("You can now use the MytreyaWeaviateClient in your Django application.")
    else:
        print("\n❌ Connection test failed. Please check your Weaviate setup.")
