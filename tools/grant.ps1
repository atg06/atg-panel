# ATG Panel one-time permission (run with administrator rights, one UAC prompt):
# 1) adds the user to "Performance Log Users" (SID S-1-5-32-559) so PresentMon can read FPS without admin (after the next sign-in)
# 2) copies the sensor service and LibreHardwareMonitorLib into Program Files (only administrators can change it there)
# 3) registers the scheduled task "ATG Panel Sensors" (at sign-in, highest rights) and starts it now
param([string]$User, [string]$Lhm, [string]$Out)
$ErrorActionPreference = 'Continue'
if ($Out) { New-Item -ItemType Directory -Path $Out -Force -ErrorAction SilentlyContinue | Out-Null }   # %USERPROFILE%\.atg-panel may not exist yet; the log goes there
$log = Join-Path $Out 'grant.log'; function L($m) { Add-Content -Path $log -Value ("{0} {1}" -f (Get-Date -Format s), $m) }
if ($User -notmatch '^[\w .@-]{1,64}$') { L 'bad user'; exit 2 }
try { Add-LocalGroupMember -SID 'S-1-5-32-559' -Member $User -ErrorAction Stop; L 'group added' } catch { L ('group: ' + $_.Exception.Message) }
$src = Split-Path -Parent $MyInvocation.MyCommand.Path
$dst = Join-Path $env:ProgramFiles 'ATG Panel\sensors'
if ($Lhm -and (Test-Path $Lhm)) {
  Stop-ScheduledTask -TaskName 'ATG Panel Sensors' -ErrorAction SilentlyContinue
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*sensor-service.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 500
  New-Item -ItemType Directory -Path $dst -Force | Out-Null
  Copy-Item -Path (Join-Path $src 'sensor-service.ps1') -Destination $dst -Force
  Get-ChildItem -Path (Split-Path -Parent $Lhm) -Filter *.dll | Copy-Item -Destination $dst -Force
  $ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $a = New-ScheduledTaskAction -Execute $ps -Argument ('-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}" -Out "{1}"' -f (Join-Path $dst 'sensor-service.ps1'), $Out)
  $t = New-ScheduledTaskTrigger -AtLogOn -User $User
  $p = New-ScheduledTaskPrincipal -UserId $User -RunLevel Highest -LogonType Interactive
  $s = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
  try { Register-ScheduledTask -TaskName 'ATG Panel Sensors' -Action $a -Trigger $t -Principal $p -Settings $s -Force | Out-Null; Start-ScheduledTask -TaskName 'ATG Panel Sensors'; L 'task ok' } catch { L ('task: ' + $_.Exception.Message) }
} else { L 'lhm missing' }
L 'done'
