# ATG Panel - PC Care: the few jobs that need administrator rights. Started through UAC (Start-Process -Verb RunAs);
# the user can say no. Uses Windows' own tools only, and measures before/after itself (it can read folders the
# normal user cannot). Writes one UTF-8 JSON file (-Out).
#   -Action hags-on | hags-off | hags-remove   Hardware-accelerated GPU scheduling (HwSchMode 2 / 1 / remove value); restart needed
#   -Action dism-analyze                       DISM /AnalyzeComponentStore (report only)
#   -Action dism-cleanup                       DISM /StartComponentCleanup (no /ResetBase: installed updates can still be removed)
#   -Action do-cache                           Delete-DeliveryOptimizationCache (Windows' own cmdlet)
#   -Action windows-old                        Disk Cleanup (cleanmgr /sagerun) with ONLY "Previous Installations" + "Temporary Setup Files"
# Windows PowerShell 5.1 compatible.
param([Parameter(Mandatory = $true)][string]$Action, [Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'
function Write-AtgResult($o) { [IO.File]::WriteAllText($Out, (ConvertTo-Json -InputObject $o -Depth 5 -Compress), (New-Object Text.UTF8Encoding $false)) }

# Folder size without following junctions/symlinks (Windows.old is full of junctions).
function Measure-AtgDir([string]$p) {
  $r = @{ exists = $false; bytes = [long]0; files = 0; denied = 0 }
  if (-not (Test-Path -LiteralPath $p)) { return $r }
  $r.exists = $true
  $stack = New-Object System.Collections.Stack; $stack.Push((New-Object IO.DirectoryInfo $p))
  while ($stack.Count) {
    $d = $stack.Pop()
    try { $items = $d.GetFileSystemInfos() } catch { $r.denied++; continue }
    foreach ($i in $items) {
      if ($i.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
      if ($i -is [IO.DirectoryInfo]) { $stack.Push($i) } else { $r.bytes += $i.Length; $r.files++ }
    }
  }
  $r
}
function Invoke-AtgCapture([string]$exe, [string[]]$a) { $o = (& $exe @a 2>&1 | Out-String); @{ code = $LASTEXITCODE; text = $o } }

$HagsKey = 'HKLM:\SYSTEM\CurrentControlSet\Control\GraphicsDrivers'
$VC = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\VolumeCaches'
$Sage = 6517   # our own Disk Cleanup profile number; the StateFlags values are removed again afterwards

try {
  switch ($Action) {
    'hags-on' { New-ItemProperty -LiteralPath $HagsKey -Name HwSchMode -PropertyType DWord -Value 2 -Force | Out-Null; Write-AtgResult @{ ok = $true; reboot = $true } }
    'hags-off' { New-ItemProperty -LiteralPath $HagsKey -Name HwSchMode -PropertyType DWord -Value 1 -Force | Out-Null; Write-AtgResult @{ ok = $true; reboot = $true } }
    'hags-remove' { Remove-ItemProperty -LiteralPath $HagsKey -Name HwSchMode -ErrorAction SilentlyContinue; Write-AtgResult @{ ok = $true; reboot = $true } }
    'dism-analyze' { $a = Invoke-AtgCapture 'dism.exe' @('/Online', '/Cleanup-Image', '/AnalyzeComponentStore'); Write-AtgResult @{ ok = ($a.code -eq 0); exitCode = $a.code; before = $a.text } }
    'dism-cleanup' {
      $b = Invoke-AtgCapture 'dism.exe' @('/Online', '/Cleanup-Image', '/AnalyzeComponentStore')
      $c = Invoke-AtgCapture 'dism.exe' @('/Online', '/Cleanup-Image', '/StartComponentCleanup', '/NoRestart')
      $a = Invoke-AtgCapture 'dism.exe' @('/Online', '/Cleanup-Image', '/AnalyzeComponentStore')
      Write-AtgResult @{ ok = ($c.code -eq 0); exitCode = $c.code; before = $b.text; after = $a.text; log = ($c.text -split "`n" | Select-Object -Last 5) -join "`n" }
    }
    'do-cache' {
      $p = Join-Path $env:SystemRoot 'ServiceProfiles\NetworkService\AppData\Local\Microsoft\Windows\DeliveryOptimization\Cache'
      $b = Measure-AtgDir $p
      Delete-DeliveryOptimizationCache -Force -ErrorAction Stop
      $a = Measure-AtgDir $p
      Write-AtgResult @{ ok = $true; beforeBytes = $b.bytes; afterBytes = $a.bytes; freedBytes = [Math]::Max([long]0, $b.bytes - $a.bytes); denied = $b.denied + $a.denied }
    }
    'windows-old' {
      $sd = $env:SystemDrive + '\'
      $paths = @((Join-Path $sd 'Windows.old'), (Join-Path $sd '$Windows.~BT'), (Join-Path $sd '$Windows.~WS'))
      $b = [long]0; foreach ($p in $paths) { $b += (Measure-AtgDir $p).bytes }
      $handlers = @('Previous Installations', 'Temporary Setup Files')
      foreach ($h in $handlers) { if (Test-Path -LiteralPath "$VC\$h") { New-ItemProperty -LiteralPath "$VC\$h" -Name ("StateFlags{0:D4}" -f $Sage) -PropertyType DWord -Value 2 -Force | Out-Null } }
      try { $pr = Start-Process -FilePath (Join-Path $env:SystemRoot 'System32\cleanmgr.exe') -ArgumentList ('/sagerun:' + $Sage) -Wait -PassThru; $code = $pr.ExitCode }
      finally { foreach ($h in $handlers) { Remove-ItemProperty -LiteralPath "$VC\$h" -Name ("StateFlags{0:D4}" -f $Sage) -ErrorAction SilentlyContinue } }
      $a = [long]0; foreach ($p in $paths) { $a += (Measure-AtgDir $p).bytes }
      Write-AtgResult @{ ok = $true; exitCode = $code; beforeBytes = $b; afterBytes = $a; freedBytes = [Math]::Max([long]0, $b - $a) }
    }
    default { Write-AtgResult @{ ok = $false; error = 'unknown-action' }; exit 2 }
  }
} catch { Write-AtgResult @{ ok = $false; error = $_.Exception.Message }; exit 1 }
exit 0
