#!/bin/bash

# Production environment setup script
# This script helps you configure your production environment

set -e

echo "🔧 Miracle Journey - Production Environment Setup"
echo "================================================="

# Function to generate a secure secret key
generate_secret_key() {
    python3 -c "
import secrets
import string
alphabet = string.ascii_letters + string.digits + '!@#$%^&*(-_=+)'
secret_key = ''.join(secrets.choice(alphabet) for i in range(50))
print(secret_key)
"
}

# Function to prompt for input with default value
prompt_with_default() {
    local prompt="$1"
    local default="$2"
    local var_name="$3"
    
    if [ -n "$default" ]; then
        read -p "$prompt [$default]: " input
        if [ -z "$input" ]; then
            input="$default"
        fi
    else
        read -p "$prompt: " input
    fi
    
    eval "$var_name='$input'"
}

# Check if .env.production already exists
if [ -f ".env.production" ]; then
    echo "⚠️  .env.production already exists!"
    read -p "Do you want to overwrite it? (y/N): " overwrite
    if [[ ! "$overwrite" =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

echo ""
echo "📝 Let's configure your production environment variables..."
echo ""

# Basic Django settings
echo "🔐 Django Configuration:"
SECRET_KEY=$(generate_secret_key)
echo "Generated secure SECRET_KEY"

prompt_with_default "Domain name (e.g., yourdomain.com)" "yourdomain.com" DOMAIN
ALLOWED_HOSTS="$DOMAIN,www.$DOMAIN,api.$DOMAIN"

# Database configuration
echo ""
echo "🗄️  Database Configuration:"
prompt_with_default "Database name" "astrology_production" DB_NAME
prompt_with_default "Database user" "astrology_user" DB_USER
prompt_with_default "Database password" "" DB_PASSWORD
prompt_with_default "Database host" "localhost" DB_HOST
prompt_with_default "Database port" "5432" DB_PORT

# Redis configuration
echo ""
echo "🔄 Redis Configuration:"
prompt_with_default "Redis URL" "redis://localhost:6379/0" REDIS_URL

# Email configuration
echo ""
echo "📧 Email Configuration:"
prompt_with_default "Email host" "smtp.sendgrid.net" EMAIL_HOST
prompt_with_default "Email port" "587" EMAIL_PORT
prompt_with_default "Email host user" "apikey" EMAIL_HOST_USER
prompt_with_default "Email host password (API key)" "" EMAIL_HOST_PASSWORD
prompt_with_default "Default from email" "noreply@$DOMAIN" DEFAULT_FROM_EMAIL

# OAuth configuration
echo ""
echo "🔑 OAuth Configuration (leave empty to skip):"
prompt_with_default "Google OAuth2 Client ID" "" GOOGLE_CLIENT_ID
prompt_with_default "Google OAuth2 Client Secret" "" GOOGLE_CLIENT_SECRET
prompt_with_default "Microsoft Client ID" "" MICROSOFT_CLIENT_ID
prompt_with_default "Microsoft Client Secret" "" MICROSOFT_CLIENT_SECRET

# Monitoring
echo ""
echo "📊 Monitoring Configuration (optional):"
prompt_with_default "Sentry DSN" "" SENTRY_DSN

# Create .env.production file
echo ""
echo "📄 Creating .env.production file..."

cat > .env.production << EOF
# Production Environment Variables for Miracle Journey
# Generated on $(date)

# Django Security
SECRET_KEY=$SECRET_KEY
DEBUG=False
ALLOWED_HOSTS=$ALLOWED_HOSTS

# Database Configuration (PostgreSQL)
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT

# Redis Cache
REDIS_URL=$REDIS_URL

# CORS Settings
CORS_ALLOWED_ORIGINS=https://$DOMAIN,https://www.$DOMAIN

# Email Configuration
EMAIL_HOST=$EMAIL_HOST
EMAIL_PORT=$EMAIL_PORT
EMAIL_HOST_USER=$EMAIL_HOST_USER
EMAIL_HOST_PASSWORD=$EMAIL_HOST_PASSWORD
DEFAULT_FROM_EMAIL=$DEFAULT_FROM_EMAIL

# OAuth Provider Settings
EOF

if [ -n "$GOOGLE_CLIENT_ID" ]; then
    echo "GOOGLE_OAUTH2_CLIENT_ID=$GOOGLE_CLIENT_ID" >> .env.production
    echo "GOOGLE_OAUTH2_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET" >> .env.production
fi

if [ -n "$MICROSOFT_CLIENT_ID" ]; then
    echo "MICROSOFT_CLIENT_ID=$MICROSOFT_CLIENT_ID" >> .env.production
    echo "MICROSOFT_CLIENT_SECRET=$MICROSOFT_CLIENT_SECRET" >> .env.production
fi

cat >> .env.production << EOF

# Application URLs
SITE_URL=https://$DOMAIN
API_URL=https://api.$DOMAIN

# Environment
ENVIRONMENT=production
APP_VERSION=1.0.0
EOF

if [ -n "$SENTRY_DSN" ]; then
    echo "SENTRY_DSN=$SENTRY_DSN" >> .env.production
fi

echo "✅ .env.production file created successfully!"
echo ""
echo "🔒 Security reminder:"
echo "- Keep your .env.production file secure and never commit it to version control"
echo "- Regularly rotate your SECRET_KEY and database passwords"
echo "- Use strong passwords for all services"
echo ""
echo "📋 Next steps:"
echo "1. Review and edit .env.production if needed"
echo "2. Set up your PostgreSQL database"
echo "3. Configure your domain's DNS to point to your server"
echo "4. Install SSL certificates"
echo "5. Run: ./deploy-production.sh"
echo ""
echo "🚀 Your production environment is ready to deploy!"
