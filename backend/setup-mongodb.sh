#!/bin/bash

# Setup script for MongoDB Atlas backend

echo "Setting up MongoDB Atlas backend..."

# Check if virtual environment exists
if [ ! -d "venv_app" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv_app
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv_app/bin/activate

# Upgrade pip
echo "Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Create initial migrations (if needed)
echo "Creating migrations..."
python manage.py makemigrations

# Run migrations
echo "Running migrations..."
python manage.py migrate

# Create superuser (optional)
echo "You can create a superuser by running: python manage.py createsuperuser"

echo "Setup complete! You can now start the server with: python manage.py runserver"
