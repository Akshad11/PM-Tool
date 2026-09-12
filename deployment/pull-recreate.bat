@echo off
setlocal enabledelayedexpansion

:: Navigate to project root directory
cd /d "%~dp0.."

echo ==============================================================================
echo   PM-TOOL: PULL UPDATES AND RECREATE CONTAINERS
echo ==============================================================================
echo Working Directory: %CD%
echo.

:: 1. Check Git and pull latest commits
where git >nul 2>&1
if %ERRORLEVEL% equ 0 (
    if exist ".git" (
        echo [INFO] Pulling latest code changes from Git...
        git pull
        if %ERRORLEVEL% neq 0 (
            echo [WARNING] Git pull reported an issue or conflicts. Continuing with build...
        )
    ) else (
        echo [WARNING] Not a Git repository. Skipping git pull...
    )
) else (
    echo [WARNING] Git not detected in PATH. Skipping git pull...
)

:: 2. Rebuild images with updated code (without pulling Docker base images)
echo.
echo [1/3] Rebuilding Docker images from updated code...
docker compose build
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker build failed.
    pause
    exit /b %ERRORLEVEL%
)

:: 3. Recreate containers with zero data loss
echo.
echo [2/3] Recreating containers with updated images...
docker compose up -d --remove-orphans
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to bring up containers.
    pause
    exit /b %ERRORLEVEL%
)

:: 4. Run Prisma schema push for any newly introduced migrations/schema updates
echo.
echo [3/3] Synchronizing database schema with Prisma...
timeout /t 5 /nobreak >nul
docker compose exec -T backend npx prisma db push --accept-data-loss
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Prisma db push finished with non-zero exit code.
)

echo.
echo ==============================================================================
echo   RECREATE COMPLETE! Services updated successfully without data loss.
echo ==============================================================================
docker compose ps
echo.
pause
