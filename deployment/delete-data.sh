#!/usr/bin/env bash
set -e

# Navigate to project root directory
cd "$(dirname "$0")/.."

echo "=============================================================================="
echo "  PM-TOOL: RESET / DELETE APPLICATION DATA"
echo "=============================================================================="
echo "Working Directory: $(pwd)"
echo ""
echo "  ⚠️  WARNING: This will permanently wipe all:"
echo "      - PostgreSQL database data (all tables, users, tenants, projects)"
echo "      - Redis cache and session data"
echo "      - Uploaded files in local storage"
echo ""
echo "  (Built Docker images and source code will NOT be deleted)"
echo "=============================================================================="
echo ""

read -p "Are you sure you want to delete all application data? (type 'yes' or 'y'): " CONFIRM
if [[ "$CONFIRM" != "yes" && "$CONFIRM" != "y" ]]; then
    echo "ℹ️  [INFO] Operation cancelled by user. No data was touched."
    exit 0
fi

echo ""
echo "🛑 [1/2] Stopping active Docker containers..."
docker compose down

echo ""
echo "🗑️  [2/2] Removing project data volumes..."
docker volume rm pm_postgres_data pm_redis_data pm_backend_uploads pm_backend_data 2>/dev/null || true

echo ""
echo "=============================================================================="
echo "  ✅ DATA CLEARED SUCCESSFULLY!"
echo "=============================================================================="
echo ""
echo "  All database records, cache, and uploads have been removed."
echo "  To redeploy a fresh database with Super Admin and seed tenants, run:"
echo "      ./deployment/deploy-all.sh"
echo ""
