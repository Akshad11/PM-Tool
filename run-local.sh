#!/usr/bin/env bash
# ==============================================================================
# PM Tool - Local Docker Run & Rebuild Script
# Usage:
#   ./run-local.sh            # Start all local containers
#   ./run-local.sh --build    # Rebuild images and start
#   ./run-local.sh --no-cache # Rebuild without cache
#   ./run-local.sh --down     # Stop local containers
#   ./run-local.sh --logs     # Stream live logs
# ==============================================================================

set -e
cd "$(dirname "$0")"

echo "=========================================="
echo "  💻 PM Tool: Local Docker Environment"
echo "=========================================="

DOWN=false
BUILD_ARGS=""
SHOW_LOGS=false

for arg in "$@"; do
  case $arg in
    --down)
      DOWN=true
      shift
      ;;
    --build|-b)
      BUILD_ARGS="--build"
      shift
      ;;
    --no-cache)
      BUILD_ARGS="--build --no-cache"
      shift
      ;;
    --logs|-l)
      SHOW_LOGS=true
      shift
      ;;
  esac
done

if [ "$DOWN" = true ]; then
  echo "🛑 Stopping local containers..."
  docker compose -f docker-compose.local.yml --env-file .env.local down
  echo "✅ Local containers stopped."
  exit 0
fi

if [ ! -f .env.local ]; then
  echo "❌ .env.local not found! Please create .env.local before running."
  exit 1
fi

echo "🚀 Starting containers with docker-compose.local.yml..."
docker compose -f docker-compose.local.yml --env-file .env.local up -d $BUILD_ARGS --remove-orphans

echo ""
echo "=========================================="
echo "  ✅ PM Tool Local Services Started!"
echo "=========================================="
docker compose -f docker-compose.local.yml --env-file .env.local ps

echo ""
echo "🌐 Access URLs:"
echo "  Web Application:  http://localhost:30009"
echo "  Backend REST API: http://localhost:30010/api/v1"
echo "  Swagger API Docs: http://localhost:30010/docs"
echo "  PostgreSQL Port:  5433"
echo "  Redis Port:       6382"

if [ "$SHOW_LOGS" = true ]; then
  echo ""
  echo "📋 Streaming live logs (Ctrl+C to exit)..."
  docker compose -f docker-compose.local.yml --env-file .env.local logs -f --tail=100
else
  echo ""
  echo "💡 Tip: Stream logs anytime with: ./run-local.sh --logs"
fi

