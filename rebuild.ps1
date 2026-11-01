<#
==============================================================================
PM Tool - Windows PowerShell Build, Rebuild & Run Script
Usage:
  .\rebuild.ps1            # Standard rebuild & restart
  .\rebuild.ps1 -NoCache   # Clean rebuild without Docker layer cache
  .\rebuild.ps1 -Pull      # Git pull latest changes before rebuilding
  .\rebuild.ps1 -Logs      # Rebuild, run, and immediately stream logs
==============================================================================
#>

[CmdletBinding()]
param (
    [switch]$NoCache,
    [switch]$Pull,
    [switch]$Logs
)

$ErrorActionPreference = "Stop"

# Set location to the script directory (project root)
Set-Location -Path $PSScriptRoot

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  🚀 PM Tool: Rebuild & Run Deployment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Step 1: Optional Git Pull
if ($Pull) {
    Write-Host "`n📥 [1/5] Pulling latest changes from Git..." -ForegroundColor Yellow
    git pull
} else {
    Write-Host "`n⏩ [1/5] Skipping git pull (use -Pull to pull latest code)" -ForegroundColor DarkGray
}

# Step 2: Check Environment File
Write-Host "`n🔍 [2/5] Checking environment configuration (.env)..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.production") {
        Write-Host "⚠️  .env not found. Copying .env.production to .env..." -ForegroundColor Yellow
        Copy-Item ".env.production" ".env"
    } elseif (Test-Path ".env.example") {
        Write-Host "⚠️  .env not found. Copying .env.example to .env..." -ForegroundColor Yellow
        Copy-Item ".env.example" ".env"
    } else {
        Write-Error "❌ ERROR: No .env file found! Please create one before running."
        exit 1
    }
}
Write-Host "✅ Environment file ready." -ForegroundColor Green

# Step 3: Ensure shared network exists
Write-Host "`n🌐 [3/5] Verifying Docker network (shared_infrastructure)..." -ForegroundColor Yellow
$networkExists = docker network ls --format '{{.Name}}' | Select-String -SimpleMatch "shared_infrastructure"
if (-not $networkExists) {
    Write-Host "Creating network 'shared_infrastructure'..." -ForegroundColor Cyan
    docker network create shared_infrastructure | Out-Null
} else {
    Write-Host "✅ Network 'shared_infrastructure' exists." -ForegroundColor Green
}

# Step 4: Rebuild Images
Write-Host "`n🔨 [4/5] Building Docker containers..." -ForegroundColor Yellow
if ($NoCache) {
    docker compose build --no-cache
} else {
    docker compose build
}

# Step 5: Start Containers
Write-Host "`n🚀 [5/5] Starting containers..." -ForegroundColor Yellow
docker compose up -d --remove-orphans

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "  ✅ Services started successfully!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
docker compose ps

if ($Logs) {
    Write-Host "`n📋 Streaming live logs (Ctrl+C to exit)..." -ForegroundColor Cyan
    docker compose logs -f --tail=100
} else {
    Write-Host "`n💡 Tip: View live logs anytime with: docker compose logs -f --tail=100" -ForegroundColor DarkGray
}

