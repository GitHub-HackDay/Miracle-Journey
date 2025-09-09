```mermaid
graph TB
    %% User Authentication Flow
    subgraph "User Authentication"
        A[User Opens App] --> B[Firebase Auth Check]
        B --> C{Authenticated?}
        C -->|No| D[OAuth Login<br/>Google/Apple/Facebook]
        C -->|Yes| E[Load User Profile]
        D --> F[Firebase Token Verification]
        F --> G[Django Backend Auth]
        G --> H[Generate JWT Tokens]
        H --> E
    end

    %% App Navigation Flow
    subgraph "App Navigation"
        E --> I[Main Tab Navigator]
        I --> J[Home Screen<br/>Spiritual Guides]
        I --> K[Horoscope Screen<br/>Daily Insights]
        I --> L[AI Chat Screen<br/>Spiritual Guidance]
        I --> M[Profile Screen<br/>Settings & Birth Data]

        J --> N[The Luminary<br/>Life Purpose Guide]
        J --> O[Aura<br/>Love & Relationships]
        J --> P[Chrono<br/>Sacred Timing]
        J --> Q[The Oracle<br/>Intuitive Wisdom]
    end

    %% Data Flow Architecture
    subgraph "Data Flow Architecture"
        R[Mobile App<br/>React Native/Expo] --> S[API Service Layer]
        S --> T[HTTP Requests<br/>REST API]
        T --> U[Django Backend<br/>astrology_backend]

        U --> V[Authentication Middleware]
        U --> W[Rate Limiting]
        U --> X[CORS Headers]

        V --> Y[Firebase Auth Views]
        W --> Y
        X --> Y

        Y --> Z[User Management<br/>Profile, Birth Data]
        Y --> AA[Birth Chart Generation]
        Y --> BB[AI Chat Processing]
        Y --> CC[Horoscope Services]
    end

    %% Backend Services
    subgraph "Backend Services"
        Z --> DD[Django Models<br/>User, BirthData, BirthChart]
        AA --> EE[Astrology Service<br/>Vedic Calculations]
        BB --> FF[AI Orchestrator<br/>Spiritual Guidance]
        CC --> GG[Daily Horoscopes<br/>Compatibility, Transits]

        DD --> HH[SQLite Database<br/>User Data]
        EE --> II[Swiss Ephemeris<br/>Astronomical Calculations]
        FF --> JJ[Mytreya AI Agent<br/>Spiritual Insights]
        GG --> KK[Cache Layer<br/>Redis]
    end

    %% External Integrations
    subgraph "External Integrations"
        II --> LL[PyEphem Library<br/>Planet Positions]
        JJ --> MM[Weaviate Vector DB<br/>Knowledge Base]
        JJ --> NN[AIOHTTP Client<br/>External APIs]

        Y --> OO[Firebase Admin SDK<br/>Token Verification]
        S --> PP[AsyncStorage<br/>Local Data Persistence]
    end

    %% Key Features Flow
    subgraph "Key Features Flow"
        QQ[Birth Chart Creation] --> RR[Location Input<br/>Geocoding API]
        RR --> SS[Date/Time Input]
        SS --> TT[Astrological Calculations<br/>Planets, Houses, Aspects]
        TT --> UU[Vedic Chart Display<br/>Sidereal System]

        VV[Daily Spiritual Guidance] --> WW[Moon Phase Calculation]
        WW --> XX[Planetary Transits]
        XX --> YY[Personalized Insights<br/>AI Processing]

        ZZ[AI Chat Interaction] --> AAA[Message Processing]
        AAA --> BBB[Context Analysis<br/>Birth Chart + Query]
        BBB --> CCC[Spiritual Response<br/>Mytreya AI Agent]
    end

    %% State Management
    subgraph "State Management"
        DDD[React Context<br/>AuthContext] --> EEE[User State]
        DDD --> FFF[Loading States]
        DDD --> GGG[Error Handling]

        HHH[Zustand Store<br/>OnboardingStore] --> III[App Configuration]
        HHH --> JJJ[User Preferences]

        KKK[Notification Context] --> LLL[Push Notifications]
        KKK --> MMM[Daily Reminders]
    end

    %% Database Schema
    subgraph "Database Schema"
        NNN[(SQLite)] --> OOO[User Table<br/>Profile Data]
        NNN --> PPP[BirthData Table<br/>Chart Input]
        NNN --> QQQ[BirthChart Table<br/>Calculated Data]
        NNN --> RRR[VimshottariDasha Table<br/>Dasha Periods]
        NNN --> SSS[MoodEntry Table<br/>Emotional Tracking]
        NNN --> TTT[SpiritualJournal Table<br/>Reflections]

        UUU[(MongoDB)] --> VVV[User Collections<br/>Extended Data]
        UUU --> WWW[AI Chat History<br/>Conversations]
        UUU --> XXX[Newsletter Subscribers<br/>Email Marketing]
    end

    %% API Endpoints
    subgraph "API Endpoints"
        YYY[/api/user/] --> ZZZ[User Profile Management]
        YYY --> AAAA[/api/birth-chart/] --> BBBB[Chart Generation]
        YYY --> CCCC[/api/ai-chat/] --> DDDD[Spiritual Guidance]
        YYY --> EEEE[/api/horoscope/daily/] --> FFFF[Daily Predictions]
        YYY --> GGGG[/api/compatibility/] --> HHHH[Zodiac Matching]
        YYY --> IIII[/api/transits/] --> JJJJ[Planetary Events]
    end

    %% Styling and Theme
    subgraph "UI/UX Design"
        KKKK[Theme Context] --> LLLL[Color Palette<br/>Cosmic Theme]
        KKKK --> MMMM[Typography<br/>Spiritual Fonts]
        KKKK --> NNNN[Animations<br/>Smooth Transitions]

        OOOO[Responsive Design] --> PPPP[Mobile First<br/>Cross-platform]
        OOOO --> QQQQ[Accessibility<br/>Screen Readers]
    end

    %% Development Tools
    subgraph "Development & Deployment"
        RRRR[Expo CLI] --> SSSS[Development Server]
        RRRR --> TTTT[Build Process<br/>iOS/Android]
        RRRR --> UUUU[EAS Submit<br/>App Store Deployment]

        VVVV[Django Development] --> WWWW[manage.py runserver]
        VVVV --> XXXX[Gunicorn<br/>Production Server]
        VVVV --> YYYY[Docker Compose<br/>Containerized Deployment]
    end

    %% Connect main flows
    A --> B
    I --> R
    U --> Z
    EE --> II
    FF --> JJ
    S --> PP
    QQ --> RR
    VV --> WW
    ZZ --> AAA
    DDD --> EEE
    HHH --> III
    KKK --> LLL
    NNN --> OOO
    UUU --> VVV
    YYY --> ZZZ
    KKKK --> LLLL
    RRRR --> SSSS
    VVVV --> WWWW

    %% Styling
    classDef auth fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef navigation fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef dataflow fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef services fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef external fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    classDef features fill:#e0f2f1,stroke:#004d40,stroke-width:2px
    classDef state fill:#f9fbe7,stroke:#827717,stroke-width:2px
    classDef database fill:#efebe9,stroke:#3e2723,stroke-width:2px
    classDef api fill:#e3f2fd,stroke:#0d47a1,stroke-width:2px
    classDef ui fill:#f3e5f5,stroke:#6a1b9a,stroke-width:2px
    classDef dev fill:#e8eaf6,stroke:#283593,stroke-width:2px

    class A,B,C,D,F,G,H,E auth
    class I,J,K,L,M,N,O,P,Q navigation
    class R,S,T,U,V,W,X,Y,Z,AA,BB,CC dataflow
    class DD,EE,FF,GG,HH,II,JJ,KK services
    class LL,MM,NN,OO,PP external
    class QQ,RR,SS,TT,UU,VV,WW,XX,YY,ZZ,AAA,BBB,CCC features
    class DDD,EEE,FFF,GGG,HHH,III,JJJ,KKK,LLL,MMM state
    class NNN,OOO,PPP,QQQ,RRR,SSS,TTT,UUU,VVV,WWW,XXX database
    class YYY,ZZZ,AAAA,BBBB,CCCC,DDDD,EEEE,FFFF,GGGG,HHHH,IIII,JJJJ api
    class KKKK,LLLL,MMMM,NNNN,OOOO,PPPP,QQQQ ui
    class RRRR,SSSS,TTTT,UUUU,VVVV,WWWW,XXXX,YYYY dev
```

# Miracle Journey - Complete App Architecture Flow

## Overview

This Mermaid diagram represents the complete flow and architecture of the Miracle Journey spiritual guidance app, showing how all components interact from user authentication through AI-powered spiritual guidance.

## Key Flow Components:

### 🔐 Authentication Flow

- Firebase OAuth integration (Google, Apple, Facebook)
- Token verification and Django JWT generation
- Secure user session management

### 🧭 Navigation & User Experience

- Tab-based navigation (Home, Horoscope, AI Chat, Profile)
- Four spiritual guides: Luminary, Aura, Chrono, Oracle
- Responsive design with cosmic theming

### 🔄 Data Architecture

- React Native mobile app with Expo
- Django REST API backend
- SQLite for user data, MongoDB for extended features
- Redis caching for performance

### ✨ Core Features

- **Birth Chart Generation**: Vedic astrology calculations using Swiss Ephemeris
- **AI Spiritual Guidance**: Mytreya AI agent with Weaviate knowledge base
- **Daily Horoscopes**: Personalized insights based on birth data
- **Compatibility Analysis**: Zodiac sign matching
- **Planetary Transits**: Real-time cosmic event tracking

### 🛠 Technical Stack

- **Frontend**: React Native, Expo, TypeScript, Zustand state management
- **Backend**: Django, Django REST Framework, Firebase Admin SDK
- **Astrology Engine**: PyEphem, Swiss Ephemeris, Vedic calculations
- **AI Integration**: Weaviate vector database, custom AI orchestrator
- **Database**: SQLite (primary), MongoDB (extended features)
- **Deployment**: Docker, Gunicorn, EAS (Expo Application Services)

### 📊 State Management

- React Context for authentication and notifications
- Zustand stores for onboarding and user preferences
- Local storage with AsyncStorage for offline functionality

### 🔌 API Integration

- RESTful endpoints for all astrology services
- Rate limiting and CORS protection
- Comprehensive health checks and monitoring

This architecture supports a seamless user experience from initial authentication through deep spiritual guidance, with robust error handling and performance optimization throughout.
