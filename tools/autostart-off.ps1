# Turns off the ATG Panel autostart (removes the Startup shortcut and its launcher). Your layouts and sessions are kept.
# ATG Panel otomatik baslatmasini kapatir. Duzenleriniz ve oturumlariniz korunur.
$ErrorActionPreference = 'Stop'
$startup = [Environment]::GetFolderPath('Startup')
$lnk = Join-Path $startup 'ATG Panel (autostart).lnk'
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
$vbs = Join-Path $data 'autostart.vbs'
foreach ($f in @($lnk, $vbs)) { if (Test-Path $f) { Remove-Item $f -Force; Write-Host "Removed / Silindi: $f" } }
# Nothing else of ours left in the folder (no desktop launchers from create-shortcut.ps1): remove it too, so nothing stays behind.
if ((Test-Path $data) -and -not (Get-ChildItem $data -Filter *.vbs)) { Remove-Item $data -Recurse -Force }
Write-Host "Autostart is OFF / Otomatik baslatma KAPALI. (A running panel keeps running; stop it with tools\stop-panel.ps1.)"
