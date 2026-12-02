# Creates the desktop icons "Open SVACS" and "Stop SVACS" and a short note on the desktop.
# Run once from the project folder:
#   powershell -ExecutionPolicy Bypass -File .\create_desktop_shortcuts.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$psExe = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"
$shell = New-Object -ComObject WScript.Shell

$note = @"
OPEN SVACS - READ ME

To open SVACS:
1. Double-click the icon named "Open SVACS" on this desktop.
2. Wait about one minute. The SVACS website opens in your browser by itself.
3. Two small windows appear on the taskbar. Leave them open. Do not close them.
4. Click "Upload Vessel Image", choose a ship photograph and press Analyze.

The FIRST image takes about 2 to 3 minutes. This is normal.
Reason: the first time an image is processed, SVACS loads its large AI models
(ship detection, text reading and ship classification) into memory.
They stay loaded after that, so the next images are much faster.
Please do not close the page or click again while the first image is processing.

To close SVACS:
Double-click the icon named "Stop SVACS".

If the page does not open or shows Offline:
Wait one minute and refresh the page. If it still does not work, double-click
"Stop SVACS", wait 10 seconds, then double-click "Open SVACS" again.

Everything runs on this laptop. No internet connection is needed.
Project folder: $root
Full instructions: the SVACS Handover Pack and SETUP.md in the project folder.
"@

function New-SvacsShortcut($folder, $name, $scriptName, $iconIndex) {
    $path = Join-Path $folder "$name.lnk"
    $lnk = $shell.CreateShortcut($path)
    $lnk.TargetPath = $psExe
    $lnk.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$root\$scriptName`""
    $lnk.WorkingDirectory = $root
    $lnk.WindowStyle = 7
    $lnk.IconLocation = "$env:SystemRoot\System32\shell32.dll,$iconIndex"
    $lnk.Save()
}

$desktops = @([Environment]::GetFolderPath("Desktop"))
$public = Join-Path $env:PUBLIC "Desktop"
if (Test-Path $public) { $desktops += $public }

foreach ($d in $desktops) {
    try {
        New-SvacsShortcut $d "Open SVACS" "start_demo.ps1" 13
        New-SvacsShortcut $d "Stop SVACS" "stop_demo.ps1" 27
        Set-Content -Path (Join-Path $d "OPEN SVACS - READ ME.txt") -Value $note -Encoding UTF8
        Write-Host "Created icons and note in $d"
    } catch {
        Write-Host "Could not write to $d : $($_.Exception.Message)" -ForegroundColor Yellow
    }
}
Write-Host "Done."
