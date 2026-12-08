# Makes rtechh-hostinger.zip from the finished site in "dist" (run "npm run build" first,
# or just double-click make-hostinger-zip.bat, which does both).
# The zip holds the CONTENTS of dist (index.html at the top level, the hidden .htaccess
# included) with forward-slash paths, so it extracts correctly on Hostinger's Linux servers.
# Optional: -Out <name.zip> (default rtechh-hostinger.zip), e.g. one zip per domain.
param([string]$Out = 'rtechh-hostinger.zip')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
if (-not (Test-Path (Join-Path $dist 'index.html'))) {
  Write-Host 'The "dist" folder is missing. Run "npm run build" first.' -ForegroundColor Red
  exit 1
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = Join-Path $root $Out
if (Test-Path $zip) { Remove-Item $zip -Force -Confirm:$false }
$fs = [System.IO.File]::Open($zip, [System.IO.FileMode]::Create)
$za = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)
$n = 0
foreach ($f in Get-ChildItem $dist -Recurse -File -Force) {
  $rel = $f.FullName.Substring($dist.Length + 1).Replace('\', '/')
  [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
  $n++
}
$za.Dispose(); $fs.Dispose()
$mb = [math]::Round((Get-Item $zip).Length / 1mb, 1)
Write-Host ''
Write-Host "Done: $Out  ($n files, $mb MB)" -ForegroundColor Green
Write-Host 'Upload it into public_html on Hostinger and extract it there.'
Write-Host 'The steps are in README-HOW-TO-RUN.txt.'
