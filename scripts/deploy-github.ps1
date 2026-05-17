# CeruMist -> ksksjs56/cerumist via GitHub API + Pages
# Prerequisites: gh auth login with token that has repo + contents + workflow + pages scope

$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

$Owner = "ksksjs56"
$Repo = "cerumist"
$Target = "$Owner/$Repo"

Write-Host "Checking gh auth..." -ForegroundColor Cyan
gh auth status

Write-Host "Checking repo $Target ..." -ForegroundColor Cyan
$exists = $true
try { gh repo view $Target | Out-Null } catch { $exists = $false }

if (-not $exists) {
  Write-Host "Creating public repo $Target ..." -ForegroundColor Cyan
  gh repo create $Repo --public --description "CeruMist - privacy offline wallet (TokenCore)"
}

Write-Host "Initializing repo if empty..." -ForegroundColor Cyan
try {
  gh api "repos/$Target/git/refs/heads/main" | Out-Null
} catch {
  $b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("# CeruMist"))
  gh api "repos/$Target/contents/README.md" -X PUT -f message="init" -f content=$b64 | Out-Null
}

if (-not (git rev-parse HEAD 2>$null)) {
  git init -b main
  git add -A
  git -c user.name=$Owner -c user.email="$Owner@users.noreply.github.com" commit -m "feat: CeruMist deploy"
}

Write-Host "Uploading via GitHub API..." -ForegroundColor Cyan
node scripts/push-via-api.mjs $Target

Write-Host "Enabling GitHub Pages (workflow)..." -ForegroundColor Cyan
gh api "repos/$Target/pages" -X POST -f build_type=workflow -f "source[branch]=main" -f "source[path]=/" 2>$null

Write-Host "Triggering deploy workflow..." -ForegroundColor Cyan
gh workflow run "Deploy CeruMist Pages" -R $Target
Start-Sleep -Seconds 5
gh run list -R $Target -L 1

Write-Host ""
Write-Host "Done. Site (after workflow succeeds):" -ForegroundColor Green
Write-Host "  https://$Owner.github.io/$Repo/"
Write-Host "  https://github.com/$Target"
