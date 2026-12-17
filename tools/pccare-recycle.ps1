# ATG Panel - PC Care: move exact files/folders to the Recycle Bin (never a permanent delete).
# -In: UTF-8 JSON { items: [{ path, base }] }. Each item is checked again here, right before it moves:
# it must be a full, normalized path inside its `base`, and neither it nor any folder between it and `base`
# may be a junction/symlink (reparse point). Windows PowerShell 5.1 compatible.
param([Parameter(Mandatory = $true)][string]$In, [Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'
function Write-AtgResult($o) { [IO.File]::WriteAllText($Out, (ConvertTo-Json -InputObject $o -Depth 5 -Compress), (New-Object Text.UTF8Encoding $false)) }

if (-not (Get-Command Invoke-AtgRecycle -CommandType Function -ErrorAction SilentlyContinue)) {
  function Invoke-AtgRecycle([string]$p, [bool]$dir) {
    # Only fixed drives have a Recycle Bin. AllDialogs: if something is too big for the bin, Windows ASKS before it
    # would delete it for good (OnlyErrorDialogs would silently delete it permanently). "No" = cancelled, nothing lost.
    if (([IO.DriveInfo]::new([IO.Path]::GetPathRoot($p))).DriveType -ne 'Fixed') { throw [IO.DriveNotFoundException]::new('no-recycle-bin') }
    Add-Type -AssemblyName Microsoft.VisualBasic
    if ($dir) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($p, 'AllDialogs', 'SendToRecycleBin') }
    else { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($p, 'AllDialogs', 'SendToRecycleBin') }
  }
}
$S = [IO.Path]::DirectorySeparatorChar
$cmp = $(if ($S -eq '\') { [StringComparison]::OrdinalIgnoreCase } else { [StringComparison]::Ordinal })
function Test-AtgItem([string]$p, [string]$base) {
  if (-not $p -or -not $base -or -not [IO.Path]::IsPathRooted($p) -or -not [IO.Path]::IsPathRooted($base)) { return 'bad_path' }
  $full = [IO.Path]::GetFullPath($p).TrimEnd($S); $b = [IO.Path]::GetFullPath($base).TrimEnd($S)
  if (-not [string]::Equals($full, $p.TrimEnd($S), $cmp)) { return 'bad_path' }
  if (-not $full.StartsWith($b + $S, $cmp)) { return 'outside_root' }
  if (-not (Test-Path -LiteralPath $full)) { return 'missing' }
  $cur = $full
  while ($true) {
    $i = Get-Item -LiteralPath $cur -Force
    if ($i.Attributes -band [IO.FileAttributes]::ReparsePoint) { return 'link' }
    if ([string]::Equals($cur, $b, $cmp)) { break }
    $cur = [IO.Path]::GetDirectoryName($cur); if (-not $cur) { return 'outside_root' }
  }
  return $null
}

$q = [IO.File]::ReadAllText($In, [Text.Encoding]::UTF8) | ConvertFrom-Json
$res = New-Object System.Collections.ArrayList
foreach ($it in @($q.items | Where-Object { $_ })) {
  $p = [string]$it.path
  try {
    $bad = Test-AtgItem $p ([string]$it.base)
    if ($bad) { [void]$res.Add([ordered]@{ path = $p; ok = $false; code = $bad }); continue }
    $isDir = (Get-Item -LiteralPath $p -Force) -is [IO.DirectoryInfo]
    Invoke-AtgRecycle $p $isDir
    [void]$res.Add([ordered]@{ path = $p; ok = (-not (Test-Path -LiteralPath $p)); code = $(if (Test-Path -LiteralPath $p) { 'partly' } else { $null }) })
  } catch {
    $e = $_.Exception; while ($e.InnerException -and $e -is [System.Management.Automation.MethodInvocationException]) { $e = $e.InnerException }   # .NET errors arrive wrapped
    $code = $(if ($e -is [IO.DriveNotFoundException]) { 'no_recycle_bin' } elseif ($e -is [OperationCanceledException]) { 'cancelled' } elseif ($e -is [UnauthorizedAccessException] -or $e -is [Security.SecurityException]) { 'access_denied' } else { 'failed' })
    [void]$res.Add([ordered]@{ path = $p; ok = $false; code = $code; error = $e.Message })
  }
}
Write-AtgResult @{ ok = $true; results = @($res) }
exit 0
