# Removes the desktop shortcuts and the launcher files created by create-shortcut.ps1 (and stops a running panel).
# create-shortcut.ps1 ile olusturulan kisayollari ve baslatici dosyalari siler.
$desktop = [Environment]::GetFolderPath('Desktop')
foreach ($n in 'ATG Panel.lnk', ('ATG Panel Edit' + [char]0x00F6 + 'r.lnk'), 'ATG Panel (overlay).lnk') { $p = Join-Path $desktop $n; if (Test-Path $p) { Remove-Item $p -Force; Write-Host "Removed / Silindi: $n" } }
& "$PSScriptRoot\stop-panel.ps1"
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
foreach ($n in 'start-panel.vbs', 'start-editor.vbs', 'start-overlay.vbs') { $p = Join-Path $data $n; if (Test-Path $p) { Remove-Item $p -Force; Write-Host "Removed / Silindi: $p" } }
# The autostart (tools\autostart-on.ps1) uses autostart.vbs and the icon in the same folder: keep them while it is on, or Windows shows a "script not found" error at every sign-in.
if ((Test-Path $data) -and -not (Test-Path (Join-Path $data 'autostart.vbs'))) { Remove-Item $data -Recurse -Force; Write-Host "Removed / Silindi: $data" }
Write-Host "Your layouts and sessions in $env:USERPROFILE\.atg-panel were kept. / Duzenleriniz ve oturumlariniz korundu."
