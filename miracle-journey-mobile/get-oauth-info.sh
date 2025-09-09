#!/bin/bash

echo "🔑 Google OAuth Quick Setup Helper"
echo "=================================="
echo ""
echo "📱 App Information:"
echo "Bundle ID (iOS): com.miraclejourney.app"
echo "Package Name (Android): com.miraclejourney.app"
echo "Firebase Project: miraclejourney-bd33f"
echo ""
echo "🌐 OAuth Redirect URIs to add in Google Cloud Console:"
echo "1. https://auth.expo.io/@anonymous/miracle-journey-mobile"
echo "2. http://localhost:19006"
echo ""
echo "🔐 Getting SHA-1 Certificate Fingerprint for Android..."
echo ""

# Try to get SHA-1 from debug keystore
DEBUG_KEYSTORE="$HOME/.android/debug.keystore"

if [ -f "$DEBUG_KEYSTORE" ]; then
    echo "📋 Found debug keystore. SHA-1 fingerprint:"
    keytool -list -v -keystore "$DEBUG_KEYSTORE" -alias androiddebugkey -storepass android -keypass android 2>/dev/null | grep SHA1 | head -1
    echo ""
else
    echo "⚠️  Debug keystore not found at $DEBUG_KEYSTORE"
    echo "   You can create one by running: npx expo run:android"
    echo ""
fi

echo "🚀 Next Steps:"
echo "1. Go to https://console.cloud.google.com"
echo "2. Select/create project: miraclejourney-bd33f"
echo "3. Enable Google Sign-In API"
echo "4. Create OAuth 2.0 credentials (Web, iOS, Android)"
echo "5. Update your .env file with the actual client IDs"
echo ""
echo "📖 See GOOGLE_OAUTH_DETAILED_SETUP.md for complete instructions"
