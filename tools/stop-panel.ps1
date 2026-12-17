# Stops a hidden ATG Panel (only node.exe processes whose command line contains atg-panel) and its in-game overlay
# (only electron.exe processes started with overlay\main.js and the overlay URL), so no frozen overlay stays above the game.
# Gizli calisan ATG Panel'i ve oyun ustu overlay'ini kapatir (yalnizca komut satirinda atg-panel / overlay\main.js gecen islemler).
$found = $false
$mine = @(Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match 'atg-panel' }) +
        @(Get-CimInstance Win32_Process -Filter "Name='electron.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match '[\\/]overlay[\\/]main\.js' -and $_.CommandLine -match 'overlay=1' })
$mine | ForEach-Object {
  # -ErrorAction: the process may already be gone; callers such as install-local.ps1 run with $ErrorActionPreference = 'Stop'.
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $found = $true; Write-Host "Stopped / Kapatildi: PID $($_.ProcessId)" }
if (-not $found) { Write-Host "No running ATG Panel found. / Calisan ATG Panel yok." }
