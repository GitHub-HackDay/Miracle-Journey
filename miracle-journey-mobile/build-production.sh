#!/bin/bash

# Production build script for Miracle Journey Mobile App

set -e

echo "📱 Starting mobile app production build..."

# Check if EAS CLI is installed
if ! command -v eas &> /dev/null; then
    echo "📦 Installing EAS CLI..."
    npm install -g @expo/eas-cli
fi

# Login to EAS (if not already logged in)
echo "🔐 Checking EAS authentication..."
if ! eas whoami > /dev/null 2>&1; then
    echo "Please log in to your Expo account:"
    eas login
fi

# Update dependencies to recommended versions
echo "🔄 Updating dependencies..."
npx expo install --fix

# Configure the project
echo "⚙️ Configuring EAS project..."
if [ ! -f eas.json ]; then
    eas build:configure
fi

# Build for iOS
echo "🍎 Building iOS app..."
eas build --platform ios --profile production --non-interactive

# Build for Android
echo "🤖 Building Android app..."
eas build --platform android --profile production --non-interactive

echo "✅ Production builds completed!"
echo ""
echo "📋 Next steps:"
echo "1. Download your builds from https://expo.dev/accounts/[username]/projects/miracle-journey-mobile/builds"
echo "2. Test the builds on physical devices"
echo "3. Submit to app stores:"
echo "   - iOS: eas submit --platform ios"
echo "   - Android: eas submit --platform android"
echo ""
echo "🔄 To set up Over-The-Air updates:"
echo "   - eas update --branch production"
