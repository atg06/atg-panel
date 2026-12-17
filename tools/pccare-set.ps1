# ATG Panel - PC Care: change the game-boost settings of the CURRENT USER (no administrator needed).
# -In: UTF-8 JSON { writes: [{ hive, path, name, type, value | remove }], power: { duplicate: { from, to }, setactive }, applyAnimation }
# Only the exact values in $Allow can be written; anything else is refused before any change is made.
# Never touches Defender, UAC, Windows Update, SmartScreen or the firewall. Windows PowerShell 5.1 compatible.
param([Parameter(Mandatory = $true)][string]$In, [Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'

$Allow = @(
  'HKCU\Software\Microsoft\GameBar|AutoGameModeEnabled',
  'HKCU\System\GameConfigStore|GameDVR_Enabled',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\GameDVR|AppCaptureEnabled',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\GameDVR|HistoricalCaptureEnabled',
  'HKCU\Control Panel\Desktop\WindowMetrics|MinAnimate',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced|TaskbarAnimations',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects|VisualFXSetting',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\BackgroundAccessApplications|GlobalUserDisabled',
  'HKCU\Software\Microsoft\Windows\CurrentVersion\Search|BackgroundAppGlobalToggle')
$PowerAllow = @('381b4222-f694-41f0-9685-ff5bb260df2e', '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c', 'e9a42b02-d5df-448d-aa00-03f14749eb61', 'a1841308-3541-4fab-bc81-f71556f20b4a', '0a7c0606-a7c0-4a7c-a7c0-a7c06a7c0606', '0a7c0606-a7c0-4a7c-a7c0-a7c06a7c0607')

function Write-AtgResult($o) { [IO.File]::WriteAllText($Out, (ConvertTo-Json -InputObject $o -Depth 5 -Compress), (New-Object Text.UTF8Encoding $false)) }

if (-not (Get-Command Set-AtgValue -CommandType Function -ErrorAction SilentlyContinue)) {
  function Set-AtgValue([string]$p, [string]$n, [string]$type, $v) {
    if (-not (Test-Path -LiteralPath $p)) { New-Item -Path $p -Force | Out-Null }
    if ($type -eq 'String') { New-ItemProperty -LiteralPath $p -Name $n -PropertyType String -Value ([string]$v) -Force | Out-Null }
    else { New-ItemProperty -LiteralPath $p -Name $n -PropertyType DWord -Value ([int]$v) -Force | Out-Null }
  }
}
if (-not (Get-Command Remove-AtgValue -CommandType Function -ErrorAction SilentlyContinue)) {
  function Remove-AtgValue([string]$p, [string]$n) { if (Test-Path -LiteralPath $p) { Remove-ItemProperty -LiteralPath $p -Name $n -ErrorAction SilentlyContinue } }
}
if (-not (Get-Command Invoke-AtgPowercfg -CommandType Function -ErrorAction SilentlyContinue)) {
  function Invoke-AtgPowercfg([string[]]$a) { & powercfg.exe @a 2>&1 | Out-Null; $LASTEXITCODE }
}
if (-not (Get-Command Invoke-AtgAnimation -CommandType Function -ErrorAction SilentlyContinue)) {
  # Tell Windows now (SPI_SETANIMATION), so minimize/maximize animations change without signing out.
  function Invoke-AtgAnimation([bool]$on) {
    Add-Type -Namespace AtgPc -Name Spi -MemberDefinition '[StructLayout(LayoutKind.Sequential)] public struct AI { public uint cbSize; public int iMinAnimate; } [DllImport("user32.dll", SetLastError = true)] public static extern bool SystemParametersInfo(uint a, uint b, ref AI c, uint d);' -ErrorAction SilentlyContinue
    $ai = New-Object AtgPc.Spi+AI; $ai.cbSize = 8; $ai.iMinAnimate = [int]$on
    [void][AtgPc.Spi]::SystemParametersInfo(0x0049, 8, [ref]$ai, 3)
  }
}

$q = [IO.File]::ReadAllText($In, [Text.Encoding]::UTF8) | ConvertFrom-Json
$writes = @($q.writes | Where-Object { $_ })
foreach ($w in $writes) {   # check everything first: all-or-nothing on a bad request
  if (($w.hive + '\' + $w.path + '|' + $w.name) -notin $Allow) { Write-AtgResult @{ ok = $false; error = 'not-allowed'; what = ($w.hive + '\' + $w.path + '|' + $w.name) }; exit 3 }
  if (-not $w.remove -and $w.type -notin @('DWord', 'String')) { Write-AtgResult @{ ok = $false; error = 'bad-type' }; exit 3 }
}
if ($q.power) {
  foreach ($g in @($q.power.setactive, $q.power.duplicate.from, $q.power.duplicate.to) | Where-Object { $_ }) { if ([string]$g -notin $PowerAllow) { Write-AtgResult @{ ok = $false; error = 'not-allowed-plan' }; exit 3 } }
}
$done = New-Object System.Collections.ArrayList; $errors = New-Object System.Collections.ArrayList
foreach ($w in $writes) {
  $p = 'HKCU:\' + $w.path
  try { if ($w.remove) { Remove-AtgValue $p $w.name } else { Set-AtgValue $p $w.name $w.type $w.value }; [void]$done.Add($w.name) }
  catch { [void]$errors.Add(@{ name = $w.name; error = $_.Exception.Message }) }
}
if ($q.applyAnimation) { try { $mv = @($writes | Where-Object { $_.name -eq 'MinAnimate' })[0]; if ($mv) { Invoke-AtgAnimation ([string]$mv.value -ne '0') } } catch {} }
$powerResult = $null
if ($q.power) {
  if ($q.power.duplicate -and $q.power.duplicate.from) { $c = Invoke-AtgPowercfg @('-duplicatescheme', [string]$q.power.duplicate.from, [string]$q.power.duplicate.to); if ($c -ne 0) { [void]$errors.Add(@{ name = 'power-duplicate'; error = "exit $c" }) } }
  if ($q.power.setactive) { $c = Invoke-AtgPowercfg @('/setactive', [string]$q.power.setactive); $powerResult = $c; if ($c -ne 0) { [void]$errors.Add(@{ name = 'power-setactive'; error = "exit $c" }) } }
}
Write-AtgResult @{ ok = ($errors.Count -eq 0); done = @($done); errors = @($errors); power = $powerResult }
exit 0
