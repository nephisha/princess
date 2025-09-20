#!/bin/bash

# Development Environment Setup Script
# This script sets up the development environment for the modern-ecommerce application

set -e

echo "🚀 Setting up Modern E-commerce Development Environment"
echo "=================================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

# Check if Node.js version is compatible
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Node.js version 18 or higher is required. Current version: $(node -v)"
    echo "   Please upgrade Node.js or use Docker for development."
    echo "   Visit: https://nodejs.org/"
fi

echo "📦 Installing dependencies..."
npm install

echo "🐳 Starting Docker services (PostgreSQL and Redis)..."
docker-compose up -d postgres redis

echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are healthy
echo "🔍 Checking service health..."
if docker-compose ps postgres | grep -q "healthy"; then
    echo "✅ PostgreSQL is ready"
else
    echo "❌ PostgreSQL is not ready. Check Docker logs: docker-compose logs postgres"
    exit 1
fi

if docker-compose ps redis | grep -q "healthy"; then
    echo "✅ Redis is ready"
else
    echo "❌ Redis is not ready. Check Docker logs: docker-compose logs redis"
    exit 1
fi

# Update environment file with Docker service URLs
echo "🔧 Updating environment configuration..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
fi

# Update DATABASE_URL for local Docker setup
sed -i.bak 's|DATABASE_URL=.*|DATABASE_URL=postgresql://postgres:postgres@localhost:5432/modern_ecommerce_dev|' .env.local
sed -i.bak 's|REDIS_URL=.*|REDIS_URL=redis://localhost:6379|' .env.local

echo "🗄️  Setting up database..."
npx prisma generate
npx prisma db push
npx prisma db seed

echo "✅ Development environment setup complete!"
echo ""
echo "🎯 Next steps:"
echo "   1. Start the development server: npm run dev"
echo "   2. Open http://localhost:3000 in your browser"
echo "   3. Access admin panel at http://localhost:3000/admin"
echo "   4. Default admin credentials: admin@example.com / admin123"
echo ""
echo "🛠️  Useful commands:"
echo "   - View database: npm run db:studio"
echo "   - View Redis: docker-compose --profile tools up redis-commander"
echo "   - Stop services: docker-compose down"
echo "   - View logs: docker-compose logs -f"
echo ""
echo "📚 Documentation:"
echo "   - Database schema: prisma/schema.prisma"
echo "   - Environment config: .env.local"
echo "   - Health check: http://localhost:3000/api/health"