#!/bin/sh
set -e

echo "========================================================"
echo " Starting PM-Tool Backend Container"
echo "========================================================"

# Run Prisma schema push to ensure database schema matches Prisma models
echo "==> Synchronizing Prisma schema with database..."
npx prisma db push --skip-generate --accept-data-loss || {
  echo "⚠️ Warning: Prisma db push encountered an issue, attempting prisma migrate deploy..."
  npx prisma migrate deploy || true
}

# Check if automated database seeding is requested
if [ "$AUTO_SEED" = "true" ] || [ "$PRISMA_RUN_SEED" = "true" ]; then
  echo "==> Running database seed..."
  node dist/prisma/seed.js || echo "⚠️ Warning: Seeding script finished with non-zero exit status"
fi

echo "==> Starting application process..."
exec "$@"
