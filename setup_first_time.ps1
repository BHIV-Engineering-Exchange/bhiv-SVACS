# SVACS first-time setup for a new Windows machine.
# Run from the project root:
#   powershell -ExecutionPolicy Bypass -File .\setup_first_time.ps1
# Needs: Python 3.11 (py launcher), Node 18 or newer, internet access (unless a wheelhouse is used).

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

function Stop-WithMessage($msg) {
    Write-Host ""
    Write-Host "SETUP STOPPED: $msg" -ForegroundColor Red
    exit 1
}

Write-Host "Checking Python 3.11 ..."
& py -3.11 --version
if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Python 3.11 was not found. Install Python 3.11 and run this script again." }

Write-Host "Checking Node ..."
& node --version
if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Node was not found. Install Node 18 or newer and run this script again." }

Write-Host ""
Write-Host "Backend: creating virtual environment ..."
Set-Location $backend
if (-not (Test-Path ".\venv\Scripts\python.exe")) {
    & py -3.11 -m venv venv
    if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Could not create the backend virtual environment." }
}

$wheelhouse = Join-Path $root "wheelhouse"
if (Test-Path $wheelhouse) {
    Write-Host "Backend: installing from the local wheelhouse (no internet needed) ..."
    & .\venv\Scripts\python.exe -m pip install --no-index --find-links $wheelhouse -r requirements.txt
} else {
    Write-Host "Backend: installing packages from the internet (this can take several minutes) ..."
    & .\venv\Scripts\python.exe -m pip install --upgrade pip
    & .\venv\Scripts\python.exe -m pip install -r requirements.txt
}
if ($LASTEXITCODE -ne 0) { Stop-WithMessage "Installing the backend packages failed. Read the error above." }

Write-Host ""
Write-Host "Frontend: preparing ..."
Set-Location $frontend
if (-not (Test-Path ".\.env.local")) {
    Set-Content -Path ".\.env.local" -Value "VITE_API_URL=http://localhost:8000`nVITE_USE_MOCK=false"
    Write-Host "Created frontend\.env.local (points the site at the local backend)."
}
if (-not (Test-Path ".\node_modules")) {
    & npm install
    if ($LASTEXITCODE -ne 0) { Stop-WithMessage "npm install failed. Read the error above." }
}

Set-Location $root
Write-Host ""
Write-Host "Setup finished. Start the system with:" -ForegroundColor Green
Write-Host "  powershell -ExecutionPolicy Bypass -File .\start_demo.ps1"
