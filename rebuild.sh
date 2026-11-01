#!/usr/bin/env bash
# ==============================================================================
# PM Tool - Build, Rebuild & Run Script
# Usage:
#   ./rebuild.sh            # Standard rebuild & restart
#   ./rebuild.sh --no-cache # Clean rebuild without Docker layer cache
#   ./rebuild.sh --pull     # Git pull latest changes before rebuilding
#   ./rebuild.sh --logs     # Rebuild, run, and immediately stream logs
# ==============================================================================

set -e

# Change directory to project root (where this script resides)
cd "$(dirname "$0")"

echo "=========================================="
echo "  🚀 PM Tool: Rebuild & Run Deployment"
echo "=========================================="

NO_CACHE=""
PULL_FIRST=false
SHOW_LOGS=false

# Parse arguments
for arg in "$@"; do
  case $arg in
    --no-cache)
      NO_CACHE="--no-cache"
      shift
      ;;
    --pull)
      PULL_FIRST=true
      shift
      ;;
    --logs|-l)
      SHOW_LOGS=true
      shift
      ;;
    *)
      ;;
  esac
done

# Step 1: Optional Git Pull
if [ "$PULL_FIRST" = true ]; then
  echo ""
  echo "📥 [1/5] Pulling latest changes from Git..."
  git pull
else
  echo ""
  echo "⏩ [1/5] Skipping git pull (use --pull to pull latest code)"
fi

# Step 2: Check Environment File
echo ""
echo "🔍 [2/5] Checking environment configuration (.env)..."
if [ ! -f .env ]; then
  if [ -f .env.production ]; then
    echo "⚠️  .env not found. Copying .env.production to .env..."
    cp .env.production .env
  elif [ -f .env.example ]; then
    echo "⚠️  .env not found. Copying .env.example to .env..."
    cp .env.example .env
  else
    echo "❌ ERROR: No .env file found! Please create one before running."
    exit 1
  fi
fi
echo "✅ Environment file ready."

# Step 3: Ensure shared network exists
echo ""
echo "🌐 [3/5] Verifying Docker network (shared_infrastructure)..."
if ! docker network ls --format '{{.Name}}' | grep -wq "shared_infrastructure"; then
  echo "Creating network 'shared_infrastructure'..."
  docker network create shared_infrastructure
else
  echo "✅ Network 'shared_infrastructure' exists."
fi

# Step 4: Rebuild Images
echo ""
echo "🔨 [4/5] Building Docker containers (docker compose build $NO_CACHE)..."
docker compose build $NO_CACHE

# Step 5: Start Containers
echo ""
echo "🚀 [5/5] Starting containers..."
docker compose up -d --remove-orphans

echo ""
echo "=========================================="
echo "  ✅ Services started successfully!"
echo "=========================================="
docker compose ps

if [ "$SHOW_LOGS" = true ]; then
  echo ""
  echo "📋 Streaming live logs (Ctrl+C to exit)..."
  docker compose logs -f --tail=100
else
  echo ""
  echo "💡 Tip: View live logs anytime with: docker compose logs -f --tail=100"
fi

