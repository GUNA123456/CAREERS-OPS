#!/bin/bash

# Career-Ops Dashboard - Quick Start Script

echo "🚀 Career-Ops Dashboard - Quick Start"
echo "======================================"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker found"

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed."
    exit 1
fi

echo "✅ Docker Compose found"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "   ⚠️  Please edit .env with your configuration"
    echo ""
fi

# Build and start services
echo "🐳 Building Docker images..."
docker-compose build

echo ""
echo "🚀 Starting services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 5

# Check if services are running
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "✨ Dashboard is ready!"
echo ""
echo "📍 Access Points:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000/api"
echo "   Database: localhost:5432"
echo ""
echo "🔍 Useful Commands:"
echo "   docker-compose logs -f              # View all logs"
echo "   docker-compose logs -f backend      # View backend logs"
echo "   docker-compose down                 # Stop services"
echo "   docker-compose ps                   # View service status"
echo ""
echo "Happy tracking! 🎯"
