# ATG Panel - PC Care: run ONE program's own uninstaller and wait for it.
# -In: UTF-8 JSON, built by the panel from the program's registry entry (never typed by the user or the browser):
#   { kind: 'exe', exe, args }  |  { kind: 'msi', guid, silent }  |  { kind: 'appx', fullName }
# Start-Process uses ShellExecute, so uninstallers that need administrator rights show the normal UAC prompt.
# Windows PowerShell 5.1 compatible.
param([Parameter(Mandatory = $true)][string]$In, [Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'
function Write-AtgResult($o) { [IO.File]::WriteAllText($Out, (ConvertTo-Json -InputObject $o -Depth 4 -Compress), (New-Object Text.UTF8Encoding $false)) }

$q = [IO.File]::ReadAllText($In, [Text.Encoding]::UTF8) | ConvertFrom-Json
try {
  switch ([string]$q.kind) {
    'msi' {
      if ([string]$q.guid -notmatch '^\{[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}\}$') { Write-AtgResult @{ ok = $false; error = 'bad-guid' }; exit 3 }
      $a = @('/x', [string]$q.guid); if ($q.silent) { $a += @('/qn', '/norestart') }
      $p = Start-Process -FilePath 'msiexec.exe' -ArgumentList $a -Wait -PassThru
      Write-AtgResult @{ ok = $true; exitCode = $p.ExitCode }
    }
    'exe' {
      $exe = [string]$q.exe
      if (-not [IO.Path]::IsPathRooted($exe) -or $exe -notmatch '\.exe$') { Write-AtgResult @{ ok = $false; error = 'bad-exe' }; exit 3 }
      if (-not (Test-Path -LiteralPath $exe)) { Write-AtgResult @{ ok = $false; error = 'missing-uninstaller' }; exit 0 }
      $p = $(if ([string]$q.args) { Start-Process -FilePath $exe -ArgumentList ([string]$q.args) -Wait -PassThru } else { Start-Process -FilePath $exe -Wait -PassThru })
      Write-AtgResult @{ ok = $true; exitCode = $p.ExitCode }
    }
    'appx' {
      Remove-AppxPackage -Package ([string]$q.fullName) -ErrorAction Stop
      Write-AtgResult @{ ok = $true; exitCode = 0 }
    }
    default { Write-AtgResult @{ ok = $false; error = 'bad-kind' }; exit 3 }
  }
} catch {
  $e = $_.Exception; while ($e.InnerException -and -not ($e -is [ComponentModel.Win32Exception])) { $e = $e.InnerException }
  $declined = ($e -is [ComponentModel.Win32Exception] -and $e.NativeErrorCode -eq 1223)   # ERROR_CANCELLED: the user said No to UAC
  Write-AtgResult @{ ok = $false; error = $(if ($declined) { 'uac_declined' } else { 'failed' }); message = $_.Exception.Message }
}
exit 0
