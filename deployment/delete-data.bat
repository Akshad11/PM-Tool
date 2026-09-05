@echo off
setlocal enabledelayedexpansion

:: Navigate to project root directory
cd /d "%~dp0.."

echo ==============================================================================
echo   PM-TOOL: RESET / DELETE APPLICATION DATA
echo ==============================================================================
echo Working Directory: %CD%
echo.
echo   [!] WARNING: This will permanently wipe all:
echo       - PostgreSQL database data (all tables, users, tenants, projects)
echo       - Redis cache and session data
echo       - Uploaded files in local storage
echo.
echo   (Built Docker images and source code will NOT be deleted)
echo ==============================================================================
echo.

set /p CONFIRM="Are you sure you want to delete all application data? (type 'yes' or 'y'): "
if /i not "%CONFIRM%"=="yes" if /i not "%CONFIRM%"=="y" (
    echo [INFO] Operation cancelled by user. No data was touched.
    pause
    exit /b 0
)

echo.
echo [1/2] Stopping active Docker containers...
docker compose down

echo.
echo [2/2] Removing project data volumes...
docker volume rm pm_postgres_data pm_redis_data pm_backend_uploads pm_backend_data >nul 2>&1

echo.
echo ==============================================================================
echo   DATA CLEARED SUCCESSFULLY!
echo ==============================================================================
echo.
echo   All database records, cache, and uploads have been removed.
echo   To redeploy a fresh database with Super Admin and seed tenants, run:
echo       deploy-all.bat (inside deployment folder)
echo.
pause
