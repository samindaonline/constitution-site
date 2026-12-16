$ErrorActionPreference = "Stop"
Set-Location (Resolve-Path (Join-Path $PSScriptRoot ".."))

if (-not $env:VITE_BASE_PATH) { $env:VITE_BASE_PATH = "/constitution-site" }
if (-not $env:SITE_URL) { $env:SITE_URL = "https://samindaonline.github.io/constitution-site" }

Write-Host "Building with base $($env:VITE_BASE_PATH)"

if (-not (Test-Path "node_modules")) {
  npm ci
}

npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$dirty = git status --porcelain
if ($dirty) {
  Write-Error "Uncommitted changes are present. Commit them before pushing."
  exit 1
}

git push -u origin HEAD
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Pushed. GitHub Actions will publish dist to GitHub Pages."
