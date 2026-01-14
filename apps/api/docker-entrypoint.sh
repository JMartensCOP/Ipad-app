#!/bin/sh
set -e

# Run database setup as current user (will be root or nestjs depending on when script runs)
echo "Waiting for database to be ready..."
RETRIES=30
until npx prisma db push --skip-generate --accept-data-loss > /dev/null 2>&1 || [ $RETRIES -eq 0 ]; do
  echo "Waiting for database... ($RETRIES retries left)"
  RETRIES=$((RETRIES-1))
  sleep 2
done

if [ $RETRIES -eq 0 ]; then
  echo "Database connection failed after 60 seconds"
  exit 1
fi

echo "Database is ready!"

# Setup database schema
echo "Setting up database schema..."
npx prisma db push --skip-generate --accept-data-loss || true

# Seed database (will fail gracefully if already seeded)
echo "Seeding database..."
node dist/prisma/seed.js 2>&1 | grep -v "Unique constraint" || echo "Seeding completed or skipped"

echo "Starting application..."
exec "$@"

