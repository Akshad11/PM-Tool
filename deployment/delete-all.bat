@echo off
setlocal enabledelayedexpansion

:: Navigate to project root directory
cd /d "%~dp0.."

echo ==============================================================================
echo   PM-TOOL: COMPLETE SYSTEM TEARDOWN (DELETE ALL)
echo ==============================================================================
echo Working Directory: %CD%
echo.
echo   [!] DANGER: This will PERMANENTLY REMOVE:
echo       - All PM-Tool containers (pm-backend, pm-frontend, pm-postgres, pm-redis)
echo       - All PM-Tool data volumes (Postgres, Redis, Backend uploads/data)
echo       - All PM-Tool networks
echo       - All PM-Tool locally built Docker images
echo.
echo   Your project repository code will remain untouched, but all Docker
echo   containers, state, images, and data will be destroyed.
echo ==============================================================================
echo.

set /p CONFIRM="To proceed with full teardown, type 'DELETE' or 'yes': "
if /i not "%CONFIRM%"=="DELETE" if /i not "%CONFIRM%"=="yes" if /i not "%CONFIRM%"=="y" (
    echo [INFO] Full teardown cancelled. Nothing was removed.
    pause
    exit /b 0
)

echo.
echo [1/2] Tearing down containers, networks, volumes, and project images...
docker compose down -v --rmi all --remove-orphans

echo.
echo [2/2] Cleaning up any remaining project volumes...
docker volume rm pm_postgres_data pm_redis_data pm_backend_uploads pm_backend_data >nul 2>&1

echo.
echo ==============================================================================
echo   COMPLETE CLEANUP FINISHED! All Docker resources have been removed.
echo ==============================================================================
echo.
pause
