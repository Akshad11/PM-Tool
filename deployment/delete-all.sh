#!/usr/bin/env bash
set -e

# Navigate to project root directory
cd "$(dirname "$0")/.."

echo "=============================================================================="
echo "  PM-TOOL: COMPLETE SYSTEM TEARDOWN (DELETE ALL)"
echo "=============================================================================="
echo "Working Directory: $(pwd)"
echo ""
echo "  🚨 DANGER: This will PERMANENTLY REMOVE:"
echo "      - All PM-Tool containers (pm-backend, pm-frontend, pm-postgres, pm-redis)"
echo "      - All PM-Tool data volumes (Postgres, Redis, Backend uploads/data)"
echo "      - All PM-Tool networks"
echo "      - All PM-Tool locally built Docker images"
echo ""
echo "  Your project repository code will remain untouched, but all Docker"
echo "  containers, state, images, and data will be destroyed."
echo "=============================================================================="
echo ""

read -p "To proceed with full teardown, type 'DELETE' or 'yes': " CONFIRM
if [[ "$CONFIRM" != "DELETE" && "$CONFIRM" != "yes" && "$CONFIRM" != "y" ]]; then
    echo "ℹ️  [INFO] Full teardown cancelled. Nothing was removed."
    exit 0
fi

echo ""
echo "💥 [1/2] Tearing down containers, networks, volumes, and project images..."
docker compose down -v --rmi all --remove-orphans

echo ""
echo "🧹 [2/2] Cleaning up any remaining project volumes..."
docker volume rm pm_postgres_data pm_redis_data pm_backend_uploads pm_backend_data 2>/dev/null || true

echo ""
echo "=============================================================================="
echo "  ✅ COMPLETE CLEANUP FINISHED! All Docker resources have been removed."
echo "=============================================================================="
echo ""
