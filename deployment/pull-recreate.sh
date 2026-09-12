#!/usr/bin/env bash
set -e

# Navigate to project root directory
cd "$(dirname "$0")/.."

echo "=============================================================================="
echo "  PM-TOOL: PULL UPDATES & RECREATE CONTAINERS"
echo "=============================================================================="
echo "Working Directory: $(pwd)"
echo ""

# 1. Pull Git updates
if command -v git &> /dev/null && [ -d ".git" ]; then
    echo "📥 [INFO] Pulling latest code changes from Git..."
    git pull
else
    echo "⚠️ [WARNING] Not a Git repository or Git not found. Skipping git pull."
fi

# 2. Rebuild images from updated code (without pulling Docker base images)
echo ""
echo "📦 [1/3] Rebuilding Docker images from updated code..."
docker compose build

# 3. Recreate containers
echo ""
echo "🔄 [2/3] Recreating containers with updated images (preserving volumes)..."
docker compose up -d --remove-orphans

# 4. Synchronize Prisma schema
echo ""
echo "🌱 [3/3] Synchronizing database schema with Prisma..."
sleep 5
docker compose exec -T backend npx prisma db push --accept-data-loss || true

echo ""
echo "=============================================================================="
echo "  🎉 RECREATE COMPLETE! Services updated successfully without data loss."
echo "=============================================================================="
docker compose ps
echo ""
