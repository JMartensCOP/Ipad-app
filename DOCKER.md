# Docker Setup

This project can be run using Docker and Docker Compose.

## Prerequisites

- **Docker Desktop for Windows** - Download from [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop)
- Docker Compose (included with Docker Desktop)

### Installing Docker Desktop

1. Download Docker Desktop from the official website
2. Run the installer and follow the setup wizard
3. Restart your computer if prompted
4. Start Docker Desktop from the Start menu
5. Wait for Docker Desktop to fully start (whale icon in system tray should be steady)

**Note:** On Windows, use `docker compose` (with space) instead of `docker-compose` (with hyphen). Docker Desktop includes the newer compose plugin.

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration (for local Docker database)
DB_ROOT_PASSWORD="rootpassword"
DB_NAME="ipad_registration"
DB_USER="ipad_user"
DB_PASSWORD="ipad_password"

# JWT Configuration
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="7d"

# API Configuration
PORT=3001
FRONTEND_URL="http://localhost:3000"

# Frontend Configuration
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

**Note:** The `DATABASE_URL` is automatically set to use the local Docker database. You don't need to set it manually.

## Production Build

Build and start all services:

**Windows:**
```powershell
docker compose up -d --build
```

**Linux/Mac:**
```bash
docker-compose up -d --build
```

This will:
- Start a local MariaDB database on port 3306
- Build and start the API (NestJS) service on port 3001
- Build and start the Web (Next.js) service on port 3000

**Important:** After starting, run database migrations (see Database Setup below).

## Development Mode

For development with hot-reload:

**Windows:**
```powershell
docker compose -f docker-compose.dev.yml up --build
```

**Linux/Mac:**
```bash
docker-compose -f docker-compose.dev.yml up --build
```

## Database Setup

The database is automatically created when you start the services. However, you need to run migrations and seed data:

### Run Migrations

**Windows:**
```powershell
docker compose exec api npx prisma migrate deploy
```

**Linux/Mac:**
```bash
docker-compose exec api npx prisma migrate deploy
```

Or for development:

**Windows:**
```powershell
docker compose -f docker-compose.dev.yml exec api npx prisma migrate dev
```

**Linux/Mac:**
```bash
docker-compose -f docker-compose.dev.yml exec api npx prisma migrate dev
```

### Seed Database

**Windows:**
```powershell
docker compose exec api npm run prisma:seed
```

**Linux/Mac:**
```bash
docker-compose exec api npm run prisma:seed
```

### Access Database

You can access the database directly:
- **Host:** localhost
- **Port:** 3306
- **Database:** ipad_registration (or your DB_NAME)
- **User:** ipad_user (or your DB_USER)
- **Password:** ipad_password (or your DB_PASSWORD)

Or use Prisma Studio:

```bash
# Windows
docker compose exec api npx prisma studio

# Linux/Mac
docker-compose exec api npx prisma studio
```

## View Logs

```bash
# All services (Windows)
docker compose logs -f

# Specific service (Windows)
docker compose logs -f api
docker compose logs -f web

# Linux/Mac - use docker-compose instead
```

## Stop Services

```bash
# Windows
docker compose down

# Linux/Mac
docker-compose down
```

## Rebuild After Changes

```bash
# Windows
docker compose up -d --build

# Linux/Mac
docker-compose up -d --build
```

## Health Checks

Both services include health checks. Check status:

```bash
# Windows
docker compose ps

# Linux/Mac
docker-compose ps
```

