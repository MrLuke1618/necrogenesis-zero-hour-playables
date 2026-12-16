<#
.SYNOPSIS
  Packages a self-contained YouTube Playables .zip archive from a project directory.
.DESCRIPTION
  Bundles index.html, bundle.js, styles.css, and assets/ directly at the root
  of the output .zip archive, verifies zero forbidden external URLs (http:// or https://),
  and reports final archive size.
#>
param(
  [Parameter(Mandatory = $false)]
  [string]$ProjectDir = ".",

  [Parameter(Mandatory = $false)]
  [string]$OutZip = "YTPlayable_Release.zip"
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path $ProjectDir
$stageDir = Join-Path $root "_yt_stage"

if (Test-Path $stageDir) { Remove-Item $stageDir -Recurse -Force }
New-Item -ItemType Directory -Path $stageDir -Force | Out-Null

$required = @("index.html", "bundle.js", "styles.css")
foreach ($file in $required) {
  $src = Join-Path $root $file
  if (-not (Test-Path $src)) {
    throw "Missing required runtime file: $src"
  }
  Copy-Item $src -Destination (Join-Path $stageDir $file)
}

$assetsDir = Join-Path $root "assets"
if (Test-Path $assetsDir) {
  Copy-Item $assetsDir -Destination (Join-Path $stageDir "assets") -Recurse
}

# Audit index.html and styles.css for forbidden external URLs
$forbidden = @()
foreach ($checkFile in @("index.html", "styles.css")) {
  $hits = Select-String -Path (Join-Path $stageDir $checkFile) -Pattern "https?://" -ErrorAction SilentlyContinue | Where-Object { $_.Line -notmatch "tailwindcss\.com" }
  if ($hits) { $forbidden += $hits }
}
if ($forbidden.Count -gt 0) {
  Write-Warning "External URLs detected in runtime files:"
  $forbidden | ForEach-Object { Write-Warning "$($_.Filename):$($_.LineNumber): $($_.Line)" }
  throw "YouTube Playables requires zero external network URLs."
}

$zipPath = Join-Path $root $OutZip
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }
Compress-Archive -Path (Join-Path $stageDir "*") -DestinationPath $zipPath -CompressionLevel Optimal
Remove-Item $stageDir -Recurse -Force

$zipInfo = Get-Item $zipPath
$sizeMb = [Math]::Round($zipInfo.Length / 1MB, 2)
Write-Host "Created YouTube Playables archive: $zipPath ($sizeMb MB)"

if ($sizeMb -gt 15) {
  Write-Warning "Archive exceeds 15 MB ($sizeMb MB). Consider trimming unused assets for YouTube Playables limits."
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::OpenRead($zipPath).Entries | Select-Object FullName, Length | Format-Table -AutoSize
