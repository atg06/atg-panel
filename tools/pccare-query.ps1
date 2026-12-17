# ATG Panel - PC Care: read-only queries. Writes one UTF-8 JSON file (-Out), never changes anything.
#   -Action apps     installed programs (HKLM/HKCU Uninstall keys, 64 + 32 bit) and Store apps of this user
#   -Action appcheck does one Uninstall key still exist? (-In: JSON { hive, view, name })
#   -Action boost    registry values listed in -In (JSON { values: [{ hive, path, name }] }), powercfg /list, Windows build
#   -Action health   disks (Get-PhysicalDisk), free space, RAM + top programs, pending restart, last Windows Update
#   -Action steam    Steam install folder (HKCU\Software\Valve\Steam SteamPath)
# Windows PowerShell 5.1 compatible. Small Get-Atg* helpers can be replaced by tests (they are only defined when missing).
param([Parameter(Mandatory = $true)][string]$Action, [string]$In = '', [Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'

function Write-AtgResult($o) {
  $j = ConvertTo-Json -InputObject $o -Depth 6 -Compress
  [IO.File]::WriteAllText($Out, $j, (New-Object Text.UTF8Encoding $false))
}
function Read-AtgInput { if ($In -and (Test-Path -LiteralPath $In)) { return ([IO.File]::ReadAllText($In, [Text.Encoding]::UTF8) | ConvertFrom-Json) } return $null }

if (-not (Get-Command Get-AtgSubKeyNames -CommandType Function -ErrorAction SilentlyContinue)) {
  function Get-AtgSubKeyNames([string]$p) { if (Test-Path -LiteralPath $p) { @(Get-ChildItem -LiteralPath $p -ErrorAction SilentlyContinue | ForEach-Object { $_.PSChildName }) } else { @() } }
}
if (-not (Get-Command Get-AtgProps -CommandType Function -ErrorAction SilentlyContinue)) {
  function Get-AtgProps([string]$p) { try { Get-ItemProperty -LiteralPath $p -ErrorAction Stop } catch { $null } }
}
if (-not (Get-Command Get-AtgValue -CommandType Function -ErrorAction SilentlyContinue)) {
  function Get-AtgValue([string]$p, [string]$n) {
    try { $k = Get-Item -LiteralPath $p -ErrorAction Stop; if (@($k.GetValueNames()) -contains $n) { return @{ exists = $true; value = $k.GetValue($n) } } } catch {}
    @{ exists = $false; value = $null }
  }
}
if (-not (Get-Command Get-AtgAppx -CommandType Function -ErrorAction SilentlyContinue)) {
  function Get-AtgAppx { try { @(Get-AppxPackage -ErrorAction Stop) } catch { @() } }
}
if (-not (Get-Command Get-AtgPowerList -CommandType Function -ErrorAction SilentlyContinue)) {
  function Get-AtgPowerList { try { (& powercfg.exe /list 2>$null) -join "`n" } catch { '' } }
}

$UninstallRoots = @(
  @{ Hive = 'HKLM'; View = '64'; Path = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ Hive = 'HKLM'; View = '32'; Path = 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ Hive = 'HKCU'; View = '64'; Path = 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall' },
  @{ Hive = 'HKCU'; View = '32'; Path = 'HKCU:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall' })
$Fields = 'DisplayName', 'DisplayVersion', 'Publisher', 'InstallDate', 'InstallLocation', 'UninstallString', 'QuietUninstallString', 'EstimatedSize', 'SystemComponent', 'ParentKeyName', 'ReleaseType', 'WindowsInstaller', 'NoRemove', 'DisplayIcon'

switch ($Action) {
  'apps' {
    $win32 = New-Object System.Collections.ArrayList
    foreach ($r in $UninstallRoots) {
      foreach ($k in @(Get-AtgSubKeyNames $r.Path)) {
        $p = Get-AtgProps ($r.Path + '\' + $k); if ($null -eq $p) { continue }
        $o = [ordered]@{ Hive = $r.Hive; View = $r.View; KeyName = [string]$k }
        foreach ($f in $Fields) { $v = $p.$f; if ($null -ne $v) { $o[$f] = $(if ($v -is [int] -or $v -is [long]) { $v } else { [string]$v }) } }
        [void]$win32.Add($o)
      }
    }
    $appx = New-Object System.Collections.ArrayList
    foreach ($a in @(Get-AtgAppx)) {
      [void]$appx.Add([ordered]@{ Name = [string]$a.Name; PackageFullName = [string]$a.PackageFullName; PackageFamilyName = [string]$a.PackageFamilyName; Publisher = [string]$a.Publisher;
        Version = [string]$a.Version; InstallLocation = [string]$a.InstallLocation; SignatureKind = [string]$a.SignatureKind; IsFramework = [bool]$a.IsFramework;
        IsResourcePackage = [bool]$a.IsResourcePackage; NonRemovable = [bool]$a.NonRemovable })
    }
    Write-AtgResult @{ win32 = @($win32); appx = @($appx) }
  }
  'appcheck' {
    $q = Read-AtgInput
    $root = @($UninstallRoots | Where-Object { $_.Hive -eq $q.hive -and $_.View -eq $q.view })[0]
    if (-not $root -or [string]$q.name -match '[\\/]' -or -not $q.name) { Write-AtgResult @{ ok = $false; error = 'bad-key' }; break }
    Write-AtgResult @{ ok = $true; exists = [bool](@(Get-AtgSubKeyNames $root.Path) -contains [string]$q.name) }
  }
  'boost' {
    $q = Read-AtgInput
    $vals = New-Object System.Collections.ArrayList
    foreach ($v in @($q.values)) {
      if ($v.hive -notin @('HKCU', 'HKLM')) { continue }
      $r = Get-AtgValue ($v.hive + ':\' + $v.path) $v.name
      $val = $r.value; if ($null -ne $val -and -not ($val -is [int] -or $val -is [long])) { $val = [string]$val }
      [void]$vals.Add([ordered]@{ hive = $v.hive; path = $v.path; name = $v.name; exists = [bool]$r.exists; value = $val })
    }
    Write-AtgResult @{ values = @($vals); power = [string](Get-AtgPowerList); build = [Environment]::OSVersion.Version.Build }
  }
  'steam' {
    $r = Get-AtgValue 'HKCU:\Software\Valve\Steam' 'SteamPath'
    Write-AtgResult @{ steamPath = $(if ($r.exists) { ([string]$r.value) -replace '/', '\' } else { $null }) }
  }
  'health' {
    $disks = New-Object System.Collections.ArrayList
    try {
      foreach ($d in @(Get-PhysicalDisk -ErrorAction Stop)) {
        $o = [ordered]@{ FriendlyName = [string]$d.FriendlyName; MediaType = [string]$d.MediaType; BusType = [string]$d.BusType; HealthStatus = [string]$d.HealthStatus; OperationalStatus = (@($d.OperationalStatus) -join ','); Size = [long]$d.Size }
        try { $c = $d | Get-StorageReliabilityCounter -ErrorAction Stop; $o.Temperature = $c.Temperature; $o.Wear = $c.Wear; $o.ReadErrorsUncorrected = $c.ReadErrorsUncorrected } catch {}   # needs administrator: left out otherwise
        [void]$disks.Add($o)
      }
    } catch {}
    $vols = @(); try { $vols = @(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' -ErrorAction Stop | ForEach-Object { [ordered]@{ DeviceID = $_.DeviceID; VolumeName = [string]$_.VolumeName; Size = [long]$_.Size; FreeSpace = [long]$_.FreeSpace } }) } catch {}
    $mem = $null; try { $os = Get-CimInstance Win32_OperatingSystem -ErrorAction Stop; $mem = @{ TotalVisibleMemorySize = [long]$os.TotalVisibleMemorySize; FreePhysicalMemory = [long]$os.FreePhysicalMemory } } catch {}
    $top = @(); try { $top = @(Get-Process -ErrorAction Stop | Group-Object ProcessName | ForEach-Object { [ordered]@{ Name = $_.Name; Count = $_.Count; Bytes = [long](($_.Group | Measure-Object WorkingSet64 -Sum).Sum) } } | Sort-Object { $_.Bytes } -Descending | Select-Object -First 10) } catch {}
    $pending = @{
      cbs = [bool](Test-Path -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending')
      wu = [bool](Test-Path -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired')
      rename = [bool]((Get-AtgValue 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager' 'PendingFileRenameOperations').exists)
      computerName = $false
    }
    try { $a = (Get-AtgValue 'HKLM:\SYSTEM\CurrentControlSet\Control\ComputerName\ActiveComputerName' 'ComputerName').value; $b = (Get-AtgValue 'HKLM:\SYSTEM\CurrentControlSet\Control\ComputerName\ComputerName' 'ComputerName').value; $pending.computerName = [bool]($a -and $b -and $a -ne $b) } catch {}
    $last = $null; $src = $null
    try {
      $s = (New-Object -ComObject Microsoft.Update.Session).CreateUpdateSearcher(); $n = $s.GetTotalHistoryCount()
      if ($n -gt 0) { $h = @($s.QueryHistory(0, [Math]::Min($n, 100)) | Where-Object { $_.Operation -eq 1 -and $_.ResultCode -eq 2 } | Sort-Object Date -Descending); if ($h.Count) { $last = $h[0].Date.ToUniversalTime().ToString('o'); $src = 'wu-history' } }
    } catch {}
    if (-not $last) { try { $hf = @(Get-HotFix -ErrorAction Stop | Where-Object { $_.InstalledOn } | Sort-Object InstalledOn -Descending); if ($hf.Count) { $last = ([datetime]$hf[0].InstalledOn).ToUniversalTime().ToString('o'); $src = 'hotfix' } } catch {} }
    Write-AtgResult @{ disks = @($disks); volumes = $vols; mem = $mem; top = $top; pending = $pending; lastUpdate = $last; lastUpdateSource = $src }
  }
  default { Write-AtgResult @{ ok = $false; error = 'unknown-action' }; exit 2 }
}
exit 0
