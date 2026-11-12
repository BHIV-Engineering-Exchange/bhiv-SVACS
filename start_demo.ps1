# Starts the SVACS backend and frontend in two windows and opens the dashboard.
# Run from the project root:
#   powershell -ExecutionPolicy Bypass -File .\start_demo.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$python = Join-Path $backend "venv\Scripts\python.exe"

if (-not (Test-Path $python)) {
    Write-Host "The backend environment is missing. Run setup_first_time.ps1 first." -ForegroundColor Red
    exit 1
}
if (-not (Test-Path (Join-Path $frontend "node_modules"))) {
    Write-Host "The frontend packages are missing. Run setup_first_time.ps1 first." -ForegroundColor Red
    exit 1
}

Write-Host "Starting the backend on port 8000 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backend'; & '$python' -m uvicorn app.main:app --port 8000"

Write-Host "Starting the frontend on port 5173 ..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontend'; npm run dev -- --port 5173 --strictPort"

Write-Host "Waiting for the servers to come up ..."
Start-Sleep -Seconds 10
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "The dashboard is opening at http://localhost:5173"
Write-Host "The first image takes longer, because the models load on demand."
Write-Host "To stop everything, close the two new PowerShell windows."
