# ATG Panel sensor service. Started at sign-in by the scheduled task "ATG Panel Sensors" with administrator rights,
# so temperatures, fan speeds and fan control work without a UAC prompt every time.
# Runs from a folder only administrators can change (see grant.ps1). Writes sensors.json once a second;
# reads fan-request.json (a single number) for fan control. Nothing else.
param([string]$Out)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$mutex = New-Object System.Threading.Mutex($false, 'Global\ATGPanelSensors'); if (-not $mutex.WaitOne(0)) { exit 0 }
Add-Type -Path (Join-Path $here 'LibreHardwareMonitorLib.dll')
$c = New-Object LibreHardwareMonitor.Hardware.Computer
$c.IsCpuEnabled = $true; $c.IsGpuEnabled = $true; $c.IsMemoryEnabled = $true; $c.IsMotherboardEnabled = $true; $c.IsControllerEnabled = $true; $c.IsStorageEnabled = $true
$c.Open()
if (-not (Test-Path $Out)) { New-Item -ItemType Directory -Path $Out -Force | Out-Null }   # before the first write below
try { $c.GetReport() | Set-Content -Path (Join-Path $Out 'lhm-report.txt') -Encoding utf8 } catch {}   # once at start: which drivers and chips the library found (for support)
$file = Join-Path $Out 'sensors.json'; $tmp = $file + '.tmp'; $req = Join-Path $Out 'fan-request.json'; $lastReq = ''
function Each($h, [scriptblock]$f) { $h.Update(); foreach ($s in $h.Sensors) { & $f $s }; foreach ($sub in $h.SubHardware) { Each $sub $f } }
while ($true) {
  try {
    if (Test-Path $req) {
      $raw = (Get-Content $req -Raw -ErrorAction SilentlyContinue)
      if ($raw -and $raw -ne $lastReq) {
        $lastReq = $raw; $m = [regex]::Match($raw, '^\s*(-?\d{1,3})\b'); if (-not $m.Success) { continue }; $pct = [int]$m.Groups[1].Value; if ($pct -lt -1 -or $pct -gt 100) { continue }; $n = 0   # only '<number> <stamp>'; anything else is ignored
        foreach ($h in $c.Hardware) { Each $h { param($s) if ($s.SensorType.ToString() -eq 'Control' -and $s.Control) { if ($pct -lt 0) { $s.Control.SetDefault() } else { $s.Control.SetSoftware([Math]::Max(30, [Math]::Min(100, $pct))) }; $script:n++ } } }
        Set-Content -Path (Join-Path $Out 'fan-ack.json') -Value ("{""pct"":$pct,""fans"":$n}") -Encoding ascii
      }
    }
    $list = New-Object System.Collections.ArrayList
    foreach ($h in $c.Hardware) { Each $h { param($s) if ($s.Value -ne $null) { [void]$list.Add(@{ Text = $s.Name; SensorId = $s.Identifier.ToString(); Value = [double]$s.Value }) } } }
    (@{ Text = 'ATG'; Children = $list; t = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() } | ConvertTo-Json -Depth 4 -Compress) | Set-Content -Path $tmp -Encoding utf8
    Move-Item -Path $tmp -Destination $file -Force
  } catch {}
  Start-Sleep -Milliseconds 1000
}
