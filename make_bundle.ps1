# Builds the lean office-laptop bundle (about 250 MB) from the project root.
# It leaves out virtual environments, node_modules, training data, saved runs, replays,
# generated images, .env files and the .git folder. It keeps the model files.
#   powershell -ExecutionPolicy Bypass -File .\make_bundle.ps1

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$stage = Join-Path (Split-Path -Parent $root) "_office_bundle_stage"
$zip = Join-Path (Split-Path -Parent $root) "SVACS-office-bundle.zip"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }

$excludeDirs = @("venv", "node_modules", ".git", "dist", "__pycache__", ".pytest_cache", "dataset", "runs", "replays", (Join-Path $root "maritime_knowledge"))
$excludeFiles = @("*.pyc", ".env", "explained_*.jpg", "Screenshot*.png", "baseline.json", "steps.txt")

& robocopy $root $stage /E /XD $excludeDirs /XF $excludeFiles | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Host "Copy failed (robocopy code $LASTEXITCODE)." -ForegroundColor Red
    exit 1
}

Compress-Archive -Path (Join-Path $stage "*") -DestinationPath $zip
$mb = [math]::Round((Get-Item $zip).Length / 1MB)
Write-Host "Created $zip ($mb MB)" -ForegroundColor Green

$required = @(
    "backend\efficientnet_vessel_best.pth",
    "backend\vessel_front_model.pt",
    "backend\yolov8n.pt",
    "backend\ocr_models",
    "backend\maritime_knowledge\indian_naval_knowledge_pack.json",
    "backend\maritime_knowledge\ship_registry.json"
)
foreach ($item in $required) {
    if (-not (Test-Path (Join-Path $stage $item))) {
        Write-Host "MISSING from bundle: $item" -ForegroundColor Red
    }
}
Write-Host "Check complete. Remove the stage folder when finished: $stage"
