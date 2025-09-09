#!/bin/bash

# Firebase Google OAuth Setup Script for Miracle Journey

echo "🚀 Firebase Google OAuth Setup for Miracle Journey"
echo "=================================================="

# App Configuration Details
echo "📱 App Configuration:"
echo "   iOS Bundle ID: com.miraclejourney.app"
echo "   Android Package: com.miraclejourney.app"
echo "   Scheme: miraclejourney"
echo ""

# Generate SHA-1 fingerprint for Android
echo "🔐 Generating SHA-1 certificate fingerprint for Android..."

# Check if keytool exists
if command -v keytool &> /dev/null; then
    echo "Generating debug SHA-1 fingerprint:"
    
    # Default debug keystore location on macOS
    DEBUG_KEYSTORE="$HOME/.android/debug.keystore"
    
    if [ -f "$DEBUG_KEYSTORE" ]; then
        SHA1=$(keytool -list -v -keystore "$DEBUG_KEYSTORE" -alias androiddebugkey -storepass android -keypass android | grep "SHA1:" | cut -d' ' -f3)
        echo "   Debug SHA-1: $SHA1"
    else
        echo "   Debug keystore not found. You may need to run an Android build first."
        echo "   Run: npx expo run:android to generate the debug keystore"
    fi
    
    # Expo development SHA-1
    echo ""
    echo "🔧 For Expo development, also add this SHA-1:"
    echo "   Expo SHA-1: A5:B1:27:28:75:80:65:52:C0:5C:0D:F8:C1:B9:F1:8F:8E:0C:6A:49"
    
else
    echo "   keytool not found. Please install Java Development Kit (JDK)"
fi

echo ""
echo "📋 Next Steps:"
echo "1. Go to Google Cloud Console: https://console.cloud.google.com/"
echo "2. Select project: miraclejourney-bd33f"
echo "3. Create OAuth 2.0 Client IDs with these details:"
echo ""
echo "   🌐 Web Application:"
echo "      Name: Miracle Journey Web Client"
echo "      Authorized origins: https://miraclejourney-bd33f.firebaseapp.com"
echo "      Redirect URIs: https://miraclejourney-bd33f.firebaseapp.com/__/auth/handler"
echo ""
echo "   📱 iOS Application:"
echo "      Name: Miracle Journey iOS Client"  
echo "      Bundle ID: com.miraclejourney.app"
echo ""
echo "   🤖 Android Application:"
echo "      Name: Miracle Journey Android Client"
echo "      Package name: com.miraclejourney.app"
if [ -n "$SHA1" ]; then
    echo "      SHA-1: $SHA1"
fi
echo "      SHA-1: A5:B1:27:28:75:80:65:52:C0:5C:0D:F8:C1:B9:F1:8F:8E:0C:6A:49"
echo ""
echo "4. Update .env file with the generated client IDs"
echo "5. Enable Google Sign-In in Firebase Console"

echo ""
echo "🔗 Useful Links:"
echo "   Google Cloud Console: https://console.cloud.google.com/"
echo "   Firebase Console: https://console.firebase.google.com/"
echo "   Expo Google Auth Docs: https://docs.expo.dev/guides/google-authentication/"
