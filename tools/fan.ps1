# ATG Panel fan control through LibreHardwareMonitorLib (any brand the library supports). Needs administrator rights.
# -Pct 30..100 sets every controllable fan; -Pct -1 hands control back to the BIOS / card (automatic).
param([string]$Dll, [int]$Pct)
$ErrorActionPreference = 'Stop'
try { Add-Type -Path $Dll } catch { Write-Output 'ERR dll'; exit 2 }
$c = New-Object LibreHardwareMonitor.Hardware.Computer; $c.IsMotherboardEnabled = $true; $c.IsGpuEnabled = $true; $c.IsControllerEnabled = $true
try { $c.Open() } catch { Write-Output 'ERR admin'; exit 3 }
$n = 0
function Walk($h) { $h.Update(); foreach ($s in $h.Sensors) { if ($s.SensorType -eq 'Control' -and $s.Control) { if ($Pct -lt 0) { $s.Control.SetDefault() } else { $s.Control.SetSoftware([Math]::Max(30, [Math]::Min(100, $Pct))) }; $script:n++ } }; foreach ($sub in $h.SubHardware) { Walk $sub } }
foreach ($h in $c.Hardware) { Walk $h }
Write-Output "OK $n"
