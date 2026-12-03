# Removes the desktop shortcuts and the launcher files created by create-shortcut.ps1 (and stops a running panel).
# create-shortcut.ps1 ile olusturulan kisayollari ve baslatici dosyalari siler.   NOT TESTED on real Windows yet.
$desktop = [Environment]::GetFolderPath('Desktop')
foreach ($n in 'ATG Panel.lnk', ('ATG Panel Edit' + [char]0x00F6 + 'r.lnk'), 'ATG Panel (overlay).lnk') { $p = Join-Path $desktop $n; if (Test-Path $p) { Remove-Item $p -Force; Write-Host "Removed / Silindi: $n" } }
& "$PSScriptRoot\stop-panel.ps1"
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
if (Test-Path $data) { Remove-Item $data -Recurse -Force; Write-Host "Removed / Silindi: $data" }
Write-Host "Your layouts and sessions in $env:USERPROFILE\.atg-panel were kept. / Duzenleriniz ve oturumlariniz korundu."
