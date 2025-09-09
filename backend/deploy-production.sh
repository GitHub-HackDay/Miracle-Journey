#!/bin/bash

# Production deployment script for Miracle Journey Backend

set -e

echo "🚀 Starting production deployment..."

# Check if required environment file exists
if [ ! -f .env.production ]; then
    echo "❌ Error: .env.production file not found!"
    echo "Please copy .env.production.template to .env.production and fill in your values."
    exit 1
fi

# Load environment variables
source .env.production

# Check required environment variables
required_vars=("SECRET_KEY" "DB_NAME" "DB_USER" "DB_PASSWORD" "DB_HOST")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Error: Required environment variable $var is not set!"
        exit 1
    fi
done

echo "✅ Environment variables validated"

# Build Docker images
echo "🐳 Building Docker images..."
docker-compose -f docker-compose.prod.yml build

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose -f docker-compose.prod.yml run --rm web python manage.py migrate --settings=astrology_backend.settings_production

# Collect static files
echo "📦 Collecting static files..."
docker-compose -f docker-compose.prod.yml run --rm web python manage.py collectstatic --noinput --settings=astrology_backend.settings_production

# Create superuser if it doesn't exist
echo "👤 Creating superuser..."
docker-compose -f docker-compose.prod.yml run --rm web python manage.py shell --settings=astrology_backend.settings_production -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(is_superuser=True).exists():
    User.objects.create_superuser('admin', 'admin@yourdomain.com', 'change-this-password')
    print('Superuser created')
else:
    print('Superuser already exists')
"

# Start services
echo "🚀 Starting production services..."
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Health check
echo "🏥 Performing health check..."
if curl -f http://localhost/health > /dev/null 2>&1; then
    echo "✅ Health check passed!"
    echo "🎉 Deployment completed successfully!"
    echo ""
    echo "📊 Service Status:"
    docker-compose -f docker-compose.prod.yml ps
    echo ""
    echo "🌐 Your application is now running at: https://yourdomain.com"
    echo "🔧 Admin panel: https://yourdomain.com/admin/"
else
    echo "❌ Health check failed!"
    echo "📋 Checking logs..."
    docker-compose -f docker-compose.prod.yml logs --tail=20
    exit 1
fi
