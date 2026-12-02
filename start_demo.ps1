# Starts SVACS (backend on port 8000, frontend on port 5173) and opens the website.
# Safe to run more than once: anything already running is left alone.
# Run from the project folder:
#   powershell -ExecutionPolicy Bypass -File .\start_demo.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$python = Join-Path $backend "venv\Scripts\python.exe"
$url = "http://localhost:5173"

function Stop-WithMessage($msg) {
    Write-Host ""
    Write-Host $msg -ForegroundColor Red
    Read-Host "Press Enter to close this window"
    exit 1
}

function Test-PortListening($port) {
    $c = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    return [bool]$c
}

function Wait-ForUrl($address, $seconds) {
    $deadline = (Get-Date).AddSeconds($seconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $r = Invoke-WebRequest -Uri $address -UseBasicParsing -TimeoutSec 3
            if ($r.StatusCode -lt 500) { return $true }
        } catch { }
        Start-Sleep -Seconds 2
    }
    return $false
}

if (-not (Test-Path $python)) {
    Stop-WithMessage "The backend environment is missing. Run setup_first_time.ps1 first."
}
if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
    Stop-WithMessage "The frontend packages are missing. Run setup_first_time.ps1 first."
}

if (Test-PortListening 8000) {
    Write-Host "Backend is already running."
} else {
    Write-Host "Starting the backend on port 8000 ..."
    Start-Process powershell -WindowStyle Minimized -ArgumentList "-NoExit", "-Command", "Set-Location '$backend'; & '$python' -m uvicorn app.main:app --port 8000"
}

if (Test-PortListening 5173) {
    Write-Host "Frontend is already running."
} else {
    Write-Host "Starting the frontend on port 5173 ..."
    Start-Process powershell -WindowStyle Minimized -ArgumentList "-NoExit", "-Command", "Set-Location '$frontend'; npm run dev -- --port 5173 --strictPort"
}

Write-Host "Waiting for the website to be ready ..."
$siteUp = Wait-ForUrl $url 120
$apiUp = Wait-ForUrl "http://localhost:8000/health" 120

if (-not $siteUp) {
    Stop-WithMessage "The website did not start within 2 minutes. Run stop_demo.ps1, then try again."
}
if (-not $apiUp) {
    Write-Host "The analysis service is still starting. The website will open; wait a minute if it shows Offline." -ForegroundColor Yellow
}

Start-Process $url
Write-Host "SVACS is open at $url"
Write-Host "The first image takes longer because the models load on demand."
