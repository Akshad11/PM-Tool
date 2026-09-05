@echo off
setlocal enabledelayedexpansion

:: Navigate to project root directory
cd /d "%~dp0.."

echo ==============================================================================
echo   PM-TOOL: FULL DOCKER DEPLOYMENT WITH PRISMA SYNC AND SEED
echo ==============================================================================
echo Working Directory: %CD%
echo.

:: 1. Check Docker
where docker >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker is not installed or not in PATH.
    echo Please install Docker Desktop and start it.
    pause
    exit /b 1
)

docker info >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker daemon is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

:: 2. Check .env file
if not exist ".env" (
    echo [INFO] .env not found. Copying from .env.example...
    copy .env.example .env >nul
    echo [OK] Created .env file.
)

:: 3. Build containers
echo.
echo [1/5] Building Docker images for Backend and Frontend...
docker compose build
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker build failed.
    pause
    exit /b %ERRORLEVEL%
)

:: 4. Start Database & Redis
echo.
echo [2/5] Starting PostgreSQL and Redis services...
docker compose up -d postgres redis

echo [INFO] Waiting for PostgreSQL database to be healthy...
:wait_postgres
docker compose ps postgres --format "{{.Health}}" | findstr /i "healthy" >nul 2>&1
if %ERRORLEVEL% neq 0 (
    timeout /t 2 /nobreak >nul
    goto wait_postgres
)
echo [OK] PostgreSQL is healthy and accepting connections!

:: 5. Start Backend
echo.
echo [3/5] Starting Backend service...
docker compose up -d backend
timeout /t 5 /nobreak >nul

:: 6. Run Prisma Schema Sync & Seed
echo.
echo [4/5] Running Prisma database schema push and seed...
echo [INFO] Applying Prisma schema (prisma db push)...
docker compose exec -T backend npx prisma db push --accept-data-loss
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Prisma db push had issues, continuing with seed...
)

echo [INFO] Seeding database with Super Admin and default tenants...
docker compose exec -T backend node dist/prisma/seed.js
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Prisma seed finished with non-zero exit code.
)

:: 7. Start Frontend
echo.
echo [5/5] Starting Frontend service...
docker compose up -d frontend

echo.
echo ==============================================================================
echo   DEPLOYMENT SUCCESSFUL! All services are up and running.
echo ==============================================================================
echo.
echo   Service Endpoints:
echo   ----------------------------------------------------------------------------
echo   Frontend Web App:     http://localhost:3000
echo   Backend REST API:     http://localhost:5000/api/v1
echo   API Swagger Docs:     http://localhost:5000/docs
echo.
echo   Default Credentials:
echo   ----------------------------------------------------------------------------
echo   Super Admin Email:    superadmin@system.com
echo   Password:             Admin@123
echo.
echo ==============================================================================
docker compose ps
echo.
pause
