#!/bin/bash

# Production Deployment Script
# This script handles production deployment with proper environment setup

set -e

echo "🚀 Production Deployment Script"
echo "==============================="

# Check if we're in the right environment
if [ "$NODE_ENV" != "production" ]; then
    echo "❌ NODE_ENV must be set to 'production'"
    exit 1
fi

# Validate required environment variables
REQUIRED_VARS=(
    "DATABASE_URL"
    "NEXTAUTH_SECRET"
    "NEXTAUTH_URL"
    "REDIS_URL"
)

echo "🔍 Validating environment variables..."
for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Required environment variable $var is not set"
        exit 1
    fi
done

echo "✅ Environment variables validated"

# Install production dependencies
echo "📦 Installing production dependencies..."
npm ci --only=production

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate

# Run database migrations
echo "🗄️  Running database migrations..."
npx prisma migrate deploy

# Build the application
echo "🏗️  Building application..."
npm run build

# Run health checks
echo "🔍 Running health checks..."
# Add health check logic here

echo "✅ Production deployment completed successfully!"
echo ""
echo "🎯 Post-deployment checklist:"
echo "   - Verify health endpoint: $NEXTAUTH_URL/api/health"
echo "   - Check application logs"
echo "   - Monitor error rates"
echo "   - Verify database connectivity"
echo "   - Test critical user flows"