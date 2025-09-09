#!/usr/bin/env python3
"""
Simple MongoDB Atlas connection test with minimal TLS configuration
"""

import os
from pymongo import MongoClient
import ssl
from dotenv import load_dotenv

load_dotenv()

def test_simple_connection():
    mongo_uri = os.getenv('MONGO_URI')
    print(f"🔗 Connecting to: {mongo_uri}")
    
    try:
        # Try with minimal TLS configuration
        client = MongoClient(mongo_uri)
        
        # Test the connection
        result = client.admin.command('ping')
        print("✅ Successfully connected to MongoDB Atlas!")
        print(f"📊 Ping result: {result}")
        
        # List databases
        db_list = client.list_database_names()
        print(f"📁 Available databases: {db_list}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Simple MongoDB Connection Test")
    print("=" * 40)
    test_simple_connection()
