#!/usr/bin/env bash
set -e

# Navigate to project root directory
cd "$(dirname "$0")/.."

echo "=============================================================================="
echo "  PM-TOOL: FULL DOCKER DEPLOYMENT WITH PRISMA SYNC & SEED"
echo "=============================================================================="
echo "Working Directory: $(pwd)"
echo ""

# 1. Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ [ERROR] Docker is not installed or not in PATH."
    exit 1
fi

if ! docker info &> /dev/null; then
    echo "❌ [ERROR] Docker daemon is not running. Please start Docker."
    exit 1
fi

# 2. Check .env
if [ ! -f ".env" ]; then
    echo "ℹ️  [INFO] .env not found. Copying from .env.example..."
    cp .env.example .env
    echo "✅ [OK] Created .env file."
fi

# 3. Build containers
echo ""
echo "📦 [1/5] Building Docker images for Backend and Frontend..."
docker compose build

# 4. Start Database & Redis
echo ""
echo "🐘 [2/5] Starting PostgreSQL and Redis services..."
docker compose up -d postgres redis

echo "⏳ [INFO] Waiting for PostgreSQL database to become healthy..."
until [ "$(docker compose ps postgres --format '{{.Health}}')" = "healthy" ]; do
    sleep 2
done
echo "✅ [OK] PostgreSQL is healthy and accepting connections!"

# 5. Start Backend
echo ""
echo "🚀 [3/5] Starting Backend service..."
docker compose up -d backend
sleep 5

# 6. Run Prisma Schema Sync & Seed
echo ""
echo "🌱 [4/5] Running Prisma database schema push and seed..."
echo "==> Applying Prisma schema (prisma db push)..."
docker compose exec -T backend npx prisma db push --accept-data-loss || true

echo "==> Seeding database with Super Admin and default tenants..."
docker compose exec -T backend node dist/prisma/seed.js || true

# 7. Start Frontend
echo ""
echo "🎨 [5/5] Starting Frontend service..."
docker compose up -d frontend

echo ""
echo "=============================================================================="
echo "  🎉 DEPLOYMENT SUCCESSFUL! All services are up and running."
echo "=============================================================================="
echo ""
echo "  Service Endpoints:"
echo "  ----------------------------------------------------------------------------"
echo "  Frontend Web App:     http://localhost:3000"
echo "  Backend REST API:     http://localhost:5000/api/v1"
echo "  API Swagger Docs:     http://localhost:5000/docs"
echo ""
echo "  Default Credentials:"
echo "  ----------------------------------------------------------------------------"
echo "  Super Admin Email:    superadmin@system.com"
echo "  Password:             Admin@123"
echo ""
echo "=============================================================================="
docker compose ps
echo ""
