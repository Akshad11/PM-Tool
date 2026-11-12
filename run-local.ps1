<#
==============================================================================
PM Tool - Windows PowerShell Local Docker Run & Rebuild Script
Usage:
  .\run-local.ps1            # Start all services (Postgres, Redis, Backend, Frontend)
  .\run-local.ps1 -Build     # Rebuild images and start
  .\run-local.ps1 -NoCache   # Clean rebuild without cache and start
  .\run-local.ps1 -Down      # Stop and remove all local containers
  .\run-local.ps1 -Logs      # Stream live logs
==============================================================================
#>

[CmdletBinding()]
param (
    [switch]$Build,
    [switch]$NoCache,
    [switch]$Down,
    [switch]$Logs
)

$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  💻 PM Tool: Local Docker Environment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

if ($Down) {
    Write-Host "`n🛑 Stopping and removing local containers..." -ForegroundColor Yellow
    docker compose -f docker-compose.local.yml --env-file .env.local down
    Write-Host "✅ Local containers stopped." -ForegroundColor Green
    exit 0
}

# Ensure .env.local exists
if (-not (Test-Path ".env.local")) {
    Write-Error "❌ .env.local not found! Please create .env.local before running."
    exit 1
}

$buildArgs = @()
if ($NoCache) {
    $buildArgs += "--build", "--no-cache"
} elseif ($Build) {
    $buildArgs += "--build"
}

Write-Host "`n🚀 Starting containers with docker-compose.local.yml..." -ForegroundColor Yellow
docker compose -f docker-compose.local.yml --env-file .env.local up -d @buildArgs --remove-orphans

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "  ✅ PM Tool Local Services Started!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
docker compose -f docker-compose.local.yml --env-file .env.local ps

Write-Host "`n🌐 Access URLs:" -ForegroundColor Cyan
Write-Host "  Web Application:  http://localhost:30009" -ForegroundColor Green
Write-Host "  Backend REST API: http://localhost:30010/api/v1" -ForegroundColor Green
Write-Host "  Swagger API Docs: http://localhost:30010/docs" -ForegroundColor Green
Write-Host "  PostgreSQL Port:  5433" -ForegroundColor DarkGray
Write-Host "  Redis Port:       6382" -ForegroundColor DarkGray

if ($Logs) {
    Write-Host "`n📋 Streaming live logs (Ctrl+C to exit)..." -ForegroundColor Cyan
    docker compose -f docker-compose.local.yml --env-file .env.local logs -f --tail=100
} else {
    Write-Host "`n💡 Tip: Stream logs anytime with: .\run-local.ps1 -Logs" -ForegroundColor DarkGray
}

