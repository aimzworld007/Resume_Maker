#!/bin/sh
set -eu

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is required."
  exit 1
fi

if [ "${RUN_DATABASE_MIGRATIONS:-true}" = "true" ]; then
  echo "Applying Prisma database migrations..."
  npm run db:deploy
fi

if [ "${SEED_DATABASE:-true}" = "true" ]; then
  echo "Seeding bundled templates and feature flags..."
  npm run db:seed
fi

exec "$@"
