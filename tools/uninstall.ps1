# ATG Panel - remove (per-user install). The sensor service task and its Program Files folder need admin: one UAC prompt.
# -FromSetup: called by the Inno Setup uninstaller, which removes the program files and its own "Apps" entry itself.
param([switch]$FromSetup)
$app = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'stop-panel.ps1') | Out-Null
foreach ($lnk in @((Join-Path ([Environment]::GetFolderPath('Programs')) 'ATG Panel.lnk'), (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ATG Panel.lnk'), (Join-Path ([Environment]::GetFolderPath('Startup')) 'ATG Panel.lnk'))) { Remove-Item $lnk -Force -ErrorAction SilentlyContinue }
# Shortcuts made later with tools\create-shortcut.ps1 / tools\autostart-on.ps1 from this copy: their launchers live in %LOCALAPPDATA%\ATG Panel.
# Only those that start THIS copy are removed (a launcher that points at another copy, e.g. a source checkout, is kept).
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
$links = @{ 'autostart.vbs' = (Join-Path ([Environment]::GetFolderPath('Startup')) 'ATG Panel (autostart).lnk')
  'start-panel.vbs' = (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ATG Panel.lnk')
  'start-editor.vbs' = (Join-Path ([Environment]::GetFolderPath('Desktop')) ('ATG Panel Edit' + [char]0x00F6 + 'r.lnk'))
  'start-overlay.vbs' = (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ATG Panel (overlay).lnk') }
foreach ($n in $links.Keys) {
  $v = Join-Path $data $n
  if ((Test-Path -LiteralPath $v) -and ([string](Get-Content -LiteralPath $v -Raw -ErrorAction SilentlyContinue)).IndexOf('"' + $app + '"', [StringComparison]::OrdinalIgnoreCase) -ge 0) {
    Remove-Item -LiteralPath $v -Force -ErrorAction SilentlyContinue; Remove-Item -LiteralPath $links[$n] -Force -ErrorAction SilentlyContinue
  }
}
if ((Test-Path -LiteralPath $data) -and -not (Get-ChildItem -LiteralPath $data -Filter *.vbs)) { Remove-Item -LiteralPath $data -Recurse -Force -ErrorAction SilentlyContinue }
if (-not $FromSetup) { Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\ATGPanel' -Recurse -Force -ErrorAction SilentlyContinue }
# The task may not be visible to a non-elevated Get-ScheduledTask, so the Program Files folder from grant.ps1 also counts as "installed".
if ((Get-ScheduledTask -TaskName 'ATG Panel Sensors' -ErrorAction SilentlyContinue) -or (Test-Path (Join-Path $env:ProgramFiles 'ATG Panel'))) {
  $cmd = "Stop-ScheduledTask -TaskName 'ATG Panel Sensors' -EA 0; Unregister-ScheduledTask -TaskName 'ATG Panel Sensors' -Confirm:`$false -EA 0; Get-CimInstance Win32_Process -Filter `"Name='powershell.exe'`" | ? { `$_.CommandLine -like '*sensor-service.ps1*' } | % { Stop-Process -Id `$_.ProcessId -Force }; Remove-Item (Join-Path `$env:ProgramFiles 'ATG Panel') -Recurse -Force -EA 0"
  try { Start-Process powershell -Verb RunAs -Wait -ArgumentList '-NoProfile', '-EncodedCommand', ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cmd))) } catch {}
}
if ($FromSetup) { exit 0 }
# The folder is deleted by cmd after this script ends. Its path is passed as an argument (%~1), not written into the .cmd file:
# a .cmd file is read in the OEM code page, so a path like C:\Users\<name with Turkish letters> would not survive being written in ASCII.
$t = Join-Path $env:TEMP 'atg-remove.cmd'
Set-Content -Path $t -Encoding ascii -Value "@echo off`r`nping -n 3 127.0.0.1 >nul`r`nrmdir /s /q `"%~1`"`r`ndel `"%~f0`""
# cmd /c ""script" "arg"": cmd strips the outer pair of quotes, both inner quoted paths stay intact (spaces are fine).
Start-Process cmd.exe -ArgumentList '/c', "`"`"$t`" `"$app`"`"" -WindowStyle Hidden
Write-Host 'ATG Panel kaldirildi / removed. (Ayarlariniz %USERPROFILE%\.atg-panel klasorunde kalir.)'
