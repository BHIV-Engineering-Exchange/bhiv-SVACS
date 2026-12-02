# Stops SVACS (backend and frontend) and closes their windows.
#   powershell -ExecutionPolicy Bypass -File .\stop_demo.ps1

$me = $PID
$targets = Get-CimInstance Win32_Process | Where-Object {
    $_.ProcessId -ne $me -and $_.CommandLine -and (
        $_.CommandLine -match "uvicorn app.main:app" -or
        $_.CommandLine -match "npm run dev" -or
        $_.CommandLine -match "vite"
    )
}
foreach ($t in $targets) {
    & taskkill /PID $t.ProcessId /T /F | Out-Null
}

foreach ($port in 8000, 5173) {
    $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "SVACS has been stopped."
Start-Sleep -Seconds 2
