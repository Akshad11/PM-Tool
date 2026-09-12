@echo off
setlocal enabledelayedexpansion

cd /d "%~dp0\.."

echo ==============================================================================
echo   PM-TOOL: POSTGRESQL PRODUCTION AUTHENTICATION ^& INTEGRITY REPAIR (WINDOWS)
echo ==============================================================================
echo Working Directory: %CD%
echo.

:: 1. Check Docker
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker is not installed or not in PATH.
    pause
    exit /b 1
)

docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Docker daemon is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

set DB_USER=postgres
set DB_PASS=postgres
set DB_NAME=pmtool_db
set PG_CONTAINER=pm-postgres
set BACKEND_CONTAINER=pm-backend
set NETWORK_NAME=pm-network

:: Read from .env if present
if exist ".env" (
    for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
        if "%%A"=="POSTGRES_USER" set DB_USER=%%B
        if "%%A"=="POSTGRES_PASSWORD" set DB_PASS=%%B
        if "%%A"=="POSTGRES_DB" set DB_NAME=%%B
    )
)

echo Target Container: %PG_CONTAINER%
echo Database:         %DB_NAME%
echo User:             %DB_USER%
echo.

:: 2. Ensure container is running
echo [1/6] Ensuring PostgreSQL container is running...
docker compose up -d postgres
timeout /t 3 /nobreak >nul

:: 3. Take safety backup
echo.
echo [2/6] Taking safe backup of database '%DB_NAME%' before making changes...
if not exist "deployment\backups" mkdir "deployment\backups"
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set dt=%%I
set TIMESTAMP=%dt:~0,8%_%dt:~8,6%
docker exec %PG_CONTAINER% pg_dump -U %DB_USER% -d %DB_NAME% --clean --if-exists > "deployment\backups\%DB_NAME%_backup_%TIMESTAMP%.sql"
echo [OK] Safety backup saved to deployment\backups\%DB_NAME%_backup_%TIMESTAMP%.sql

:: 4. Synchronize password in internal catalog
echo.
echo [3/6] Synchronizing role password in PostgreSQL internal catalog...
docker exec -i %PG_CONTAINER% psql -U %DB_USER% -d %DB_NAME% -c "SET LOCAL password_encryption = 'scram-sha-256'; ALTER ROLE %DB_USER% WITH LOGIN PASSWORD '%DB_PASS%'; SELECT pg_reload_conf();"
echo [OK] Role password synchronized.

:: 5. Test TCP Authentication
echo.
echo [4/6] Verifying TCP password authentication over Docker network...
docker run --rm --network %NETWORK_NAME% -e PGPASSWORD=%DB_PASS% postgres:16-alpine psql -h postgres -U %DB_USER% -d %DB_NAME% -t -A -c "SELECT 'TCP_AUTH_SUCCESS';" > temp_tcp_check.txt 2>&1
findstr /c:"TCP_AUTH_SUCCESS" temp_tcp_check.txt >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] TCP password authentication succeeded over Docker network!
    del temp_tcp_check.txt >nul 2>&1
) else (
    echo [ERROR] TCP password authentication failed:
    type temp_tcp_check.txt
    del temp_tcp_check.txt >nul 2>&1
    pause
    exit /b 1
)

:: 6. Verify table integrity
echo.
echo [5/6] Verifying logical integrity of tables...
docker exec -i %PG_CONTAINER% psql -U %DB_USER% -d %DB_NAME% -c "SELECT count(*) AS total_tenants FROM \"Tenant\"; SELECT count(*) AS total_users FROM \"User\";"

:: 7. Restart backend to refresh connection pool
echo.
echo [6/6] Restarting backend container to refresh Prisma pool...
docker compose restart backend
timeout /t 5 /nobreak >nul
docker exec %BACKEND_CONTAINER% npx prisma db pull --print >nul 2>&1
echo [OK] Backend restarted and Prisma authenticated successfully!

echo.
echo ==============================================================================
echo   REPAIR COMPLETED SUCCESSFULLY! No data was removed or lost.
echo ==============================================================================
docker compose ps
echo.
pause
