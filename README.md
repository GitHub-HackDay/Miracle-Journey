# Miracle Journey - Astrology App

A comprehensive astrology application built with React Native (Expo) frontend and Django backend.

## Project Structure

- **miracle-journey-mobile/**: React Native mobile app built with Expo
- **backend/**: Django REST API backend with astrology services

## Features

- 🔐 Google OAuth Authentication (with temporary bypass for development)
- 🌟 Birth Chart Generation
- 🔮 AI-powered Astrology Chat (MyTreya)
- 📱 Cross-platform mobile app (iOS/Android)
- 🌐 RESTful API backend

## Getting Started

### Mobile App (miracle-journey-mobile)

1. Navigate to the mobile directory:
   ```bash
   cd miracle-journey-mobile
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

### Backend (backend)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate virtual environment:
   ```bash
   python -m venv venv_app
   source venv_app/bin/activate  # On Windows: venv_app\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the Django server:
   ```bash
   python manage.py runserver
   ```

## Technology Stack

### Frontend
- React Native
- Expo
- TypeScript
- React Navigation
- Expo Auth Session (Google OAuth)

### Backend
- Django
- Django REST Framework
- Python
- SQLite/PostgreSQL
- JWT Authentication

## Development Notes

- The app currently includes a temporary authentication bypass for development
- Google OAuth is implemented for production use
- Birth chart generation uses vedic astrology calculations
- MyTreya AI integration for astrology chat features

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of a GitHub Hack Day submission.
