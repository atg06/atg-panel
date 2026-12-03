# Turns off the ATG Panel autostart (removes the Startup shortcut and its launcher). Your layouts and sessions are kept.
# ATG Panel otomatik baslatmasini kapatir. Duzenleriniz ve oturumlariniz korunur.   NOT TESTED on real Windows yet.
$ErrorActionPreference = 'Stop'
$startup = [Environment]::GetFolderPath('Startup')
$lnk = Join-Path $startup 'ATG Panel (autostart).lnk'
$vbs = Join-Path (Join-Path $env:LOCALAPPDATA 'ATG Panel') 'autostart.vbs'
foreach ($f in @($lnk, $vbs)) { if (Test-Path $f) { Remove-Item $f -Force; Write-Host "Removed / Silindi: $f" } }
Write-Host "Autostart is OFF / Otomatik baslatma KAPALI. (A running panel keeps running; stop it with tools\stop-panel.ps1.)"
