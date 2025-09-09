# 🌟 Miracle Journey - Spiritual Guidance App

A React Native mobile application built with Expo that provides personalized spiritual guidance through Vedic astrology. The app features four AI-powered spiritual guides, each specializing in different aspects of cosmic wisdom and personal growth.

## ✨ Features

- **Four Spiritual Guides**:
  - **The Luminary**: Life Purpose & Destiny guidance
  - **Aura**: Love & Relationship harmony
  - **Chrono**: Sacred Timing & Manifestation
  - **The Oracle**: Intuitive Wisdom & Divination

- **Vedic Astrology Integration**:
  - Detailed birth chart analysis
  - Daily cosmic insights
  - Planetary transit notifications
  - Personalized spiritual guidance

- **Modern Tech Stack**:
  - Built with React Native & Expo
  - Cross-platform (iOS & Android)
  - Secure authentication with OAuth providers
  - Offline-first design with local data persistence

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- iOS Simulator (for iOS testing) or Android Emulator (for Android testing)
- Physical device with Expo Go app (recommended)

### Installation

```bash
# Clone the repository
cd astrology-app/miracle-journey-mobile

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Testing on Device

1. Install **Expo Go** from the App Store (iOS) or Google Play (Android)
2. Scan the QR code displayed in your terminal
3. The app will load on your device

### Testing on Simulator

```bash
# For iOS Simulator (macOS only)
npx expo start --ios

# For Android Emulator
npx expo start --android
```

## 🛠 Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── Vedic/        # Vedic astrology specific components
│   ├── SpiritualGuides.tsx  # Four spiritual guides interface
│   └── ...
├── contexts/         # React contexts for app state
│   ├── NotificationContext.tsx
│   ├── OnboardingStore.ts
│   └── ThemeContext.tsx
├── navigation/       # App navigation configuration
│   ├── onboarding/   # First-time user experience
│   └── ...
├── screens/          # Main app screens
│   ├── GuideScreen.tsx     # Interface for spiritual guides
│   ├── BirthChartScreen.tsx # Vedic birth chart analysis
│   ├── DailyInsightScreen.tsx # Personalized daily guidance
│   └── ...
└── services/         # Backend and AI integration
    ├── AstroService.ts    # Vedic astrology calculations
    └── AIService.ts       # AI guidance integration
```

## 🔐 OAuth Configuration

### Backend Integration

The app connects to your Django backend at `http://localhost:8000` for:

- User authentication and token validation
- Push notification token registration
- Horoscope data and AI chat responses

### Provider Setup

To enable OAuth providers, configure credentials in:

1. **Firebase Console** (for Google, Facebook, Apple)
2. **Azure AD** (for Microsoft, LinkedIn)
3. **Instagram Basic Display API**

## 📱 Push Notifications

### Features

- **Daily Horoscope**: Scheduled at user-preferred time (default 8:00 AM)
- **Planetary Events**: Moon phases, retrogrades, eclipses
- **Consultation Reminders**: 15-minute alerts before astrology sessions
- **Interactive Notifications**: Quick actions like Save, Like, Join

### Setup

1. Notifications request permission on first app launch
2. Push tokens automatically registered with backend
3. Users can customize notification preferences in Profile settings

## 🎨 UI/UX Design

### Theme & Branding

- **Color Palette**:
  - Primary: Deep cosmic purple (#6B46C1)
  - Secondary: Mystical indigo (#4338CA)
  - Background: Almost black (#0F0A1A) with purple undertones
  - Accent: Gold (#F59E0B) for enlightenment elements
  - Text: Soft white with varying opacity for hierarchy

- **Design Elements**:
  - Mystical gradients for spiritual elements
  - Smooth animations for cosmic transitions
  - Custom illustrations for spiritual concepts
  - Responsive layout for all device sizes

- **Accessibility**:
  - High contrast text for readability
  - Dynamic type support
  - Screen reader compatibility

### Navigation

- **Tab Navigation**: Home, Horoscope, AI Chat, Profile
- **Stack Navigation**: Auth flow with smooth transitions
- **Gesture Support**: Native iOS/Android navigation patterns

## 🧪 Development

### Hot Reload

Changes to code automatically reflect in the app during development.

### Debugging

- Use **Flipper** for advanced debugging
- **React DevTools** for component inspection
- **Chrome DevTools** for network and console logging

### Building

```bash
# Create development build
npx eas build --platform ios --profile development

# Create production build
npx eas build --platform all
```

## 🚀 Deployment

### App Store & Google Play

1. Configure app signing in `eas.json`
2. Set up app store credentials
3. Build production versions with `eas build`
4. Submit with `eas submit`

### Environment Variables

Create `.env` file:

```
EXPO_PUBLIC_API_URL=http://localhost:8000
EXPO_PUBLIC_FIREBASE_API_KEY=your_key_here
```

## 🔧 Backend Integration

The app connects to a backend service that provides:

- **User Authentication**:
  - OAuth providers (Google, Apple, etc.)
  - JWT token management
  - Secure storage of birth data

- **Vedic Astrology Engine**:
  - Birth chart calculations
  - Planetary position data
  - Transit analysis

- **AI Guidance System**:
  - Personalized spiritual insights
  - Context-aware responses
  - User preference learning

## 📖 Key Features in Detail

### Spiritual Guides System

1. **The Luminary**
   - Life purpose analysis
   - Destiny path guidance
   - Soul mission insights

2. **Aura**
   - Relationship compatibility
   - Emotional healing
   - Connection guidance

3. **Chrono**
   - Auspicious timing
   - Manifestation cycles
   - Planetary transit effects

4. **The Oracle**
   - Intuitive readings
   - Symbolic interpretations
   - Spiritual growth guidance

### Vedic Astrology Features

- **Birth Chart Analysis**:
  - Planetary positions
  - Nakshatra (lunar mansion) details
  - Dasha (planetary period) system

- **Daily Guidance**:
  - Moon phase insights
  - Favorable activities
  - Spiritual practices

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🌟 Support

For support and questions:

- Create an issue in the repository
- Contact: support@miraclejourney.app

---

_Built with ❤️ using React Native, Expo, and cosmic inspiration_ ✨
