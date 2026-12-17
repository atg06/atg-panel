# ATG Panel - install on this PC without Inno Setup (same result as the setup.exe: per-user, no admin).
# Copies the app to %LOCALAPPDATA%\Programs\ATG Panel, bundles this PC's node.exe, makes Start menu + desktop
# shortcuts and an entry in Windows "Apps" so it can be removed there.
$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $PSScriptRoot
$app = Join-Path $env:LOCALAPPDATA 'Programs\ATG Panel'
$ver = (Get-Content (Join-Path $src 'package.json') -Raw | ConvertFrom-Json).version
Write-Host "ATG Panel $ver kuruluyor / installing -> $app"
& (Join-Path $src 'tools\stop-panel.ps1') | Out-Null
if (Test-Path $app) { Get-ChildItem $app -Exclude 'node.exe' | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue }
New-Item -ItemType Directory -Force -Path $app | Out-Null
foreach ($d in @('bin', 'src', 'ui', 'overlay', 'gallery', 'assets', 'tools', 'docs')) { if (Test-Path (Join-Path $src $d)) { Copy-Item (Join-Path $src $d) (Join-Path $app $d) -Recurse -Force } }
Remove-Item (Join-Path $app 'assets\screens') -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item (Join-Path $app 'tools\wintest*.mjs'), (Join-Path $app 'tools\izin.mjs') -Force -ErrorAction SilentlyContinue
foreach ($f in @('package.json', 'README.md', 'LICENSE', 'THIRD-PARTY.md', 'CHANGELOG.md')) { if (Test-Path (Join-Path $src $f)) { Copy-Item (Join-Path $src $f) $app -Force } }
Copy-Item (Join-Path $PSScriptRoot 'launch.vbs') $app -Force
$null = Get-Command node -ErrorAction Stop
$node = (& node -p "process.execPath").Trim()     # the real node.exe, not a shim (Scoop's node.exe, node.cmd) that breaks once copied
Copy-Item $node (Join-Path $app 'node.exe') -Force
$sh = New-Object -ComObject WScript.Shell
$wscript = Join-Path $env:SystemRoot 'System32\wscript.exe'; $ico = Join-Path $app 'assets\atg-panel.ico'
foreach ($lnk in @((Join-Path ([Environment]::GetFolderPath('Programs')) 'ATG Panel.lnk'), (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ATG Panel.lnk'))) {
  $s = $sh.CreateShortcut($lnk); $s.TargetPath = $wscript; $s.Arguments = '"' + (Join-Path $app 'launch.vbs') + '" --edit --exit-on-close'; $s.WorkingDirectory = $app; if (Test-Path $ico) { $s.IconLocation = $ico }; $s.Save()
}
$k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\ATGPanel'
New-Item -Path $k -Force | Out-Null
$ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$props = @{ DisplayName = 'ATG Panel'; DisplayVersion = $ver; Publisher = 'ATG'; InstallLocation = $app; DisplayIcon = $ico; NoModify = 1; NoRepair = 1
  UninstallString = '"' + $ps + '" -NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $app 'tools\uninstall.ps1') + '"' }
foreach ($p in $props.GetEnumerator()) { New-ItemProperty -Path $k -Name $p.Key -Value $p.Value -Force | Out-Null }
Write-Host 'Kuruldu / Installed. Masaustunde "ATG Panel" var.'
Start-Process $wscript -ArgumentList ('"' + (Join-Path $app 'launch.vbs') + '" --edit --exit-on-close')
