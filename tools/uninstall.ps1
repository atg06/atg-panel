# ATG Panel - remove (per-user install). The sensor service task and its Program Files folder need admin: one UAC prompt.
$app = Split-Path -Parent $PSScriptRoot
& (Join-Path $PSScriptRoot 'stop-panel.ps1') | Out-Null
foreach ($lnk in @((Join-Path ([Environment]::GetFolderPath('Programs')) 'ATG Panel.lnk'), (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ATG Panel.lnk'), (Join-Path ([Environment]::GetFolderPath('Startup')) 'ATG Panel.lnk'))) { Remove-Item $lnk -Force -ErrorAction SilentlyContinue }
Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\ATGPanel' -Recurse -Force -ErrorAction SilentlyContinue
if (Get-ScheduledTask -TaskName 'ATG Panel Sensors' -ErrorAction SilentlyContinue) {
  $cmd = "Stop-ScheduledTask -TaskName 'ATG Panel Sensors' -EA 0; Unregister-ScheduledTask -TaskName 'ATG Panel Sensors' -Confirm:`$false -EA 0; Get-CimInstance Win32_Process -Filter `"Name='powershell.exe'`" | ? { `$_.CommandLine -like '*sensor-service.ps1*' } | % { Stop-Process -Id `$_.ProcessId -Force }; Remove-Item (Join-Path `$env:ProgramFiles 'ATG Panel') -Recurse -Force -EA 0"
  try { Start-Process powershell -Verb RunAs -Wait -ArgumentList '-NoProfile', '-EncodedCommand', ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cmd))) } catch {}
}
$t = Join-Path $env:TEMP 'atg-remove.cmd'
Set-Content -Path $t -Encoding ascii -Value "@echo off`r`nping -n 3 127.0.0.1 >nul`r`nrmdir /s /q `"$app`"`r`ndel `"%~f0`""
Start-Process cmd.exe -ArgumentList '/c', "`"$t`"" -WindowStyle Hidden
Write-Host 'ATG Panel kaldirildi / removed. (Ayarlariniz %USERPROFILE%\.atg-panel klasorunde kalir.)'
