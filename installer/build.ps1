# Builds dist\ATG-Panel-Setup-<version>.exe. Needs Node.js (its node.exe is bundled) and Inno Setup 6 (https://jrsoftware.org/isdl.php).
# The GitHub "release" workflow runs this same script on a Windows machine, so normally you never run it yourself.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$ver = (Get-Content package.json -Raw | ConvertFrom-Json).version
$app = Join-Path $root 'dist\app'
if (Test-Path $app) { Remove-Item $app -Recurse -Force }
New-Item -ItemType Directory -Force -Path $app | Out-Null
foreach ($d in @('bin', 'src', 'ui', 'overlay', 'gallery', 'assets', 'tools', 'docs')) { if (Test-Path $d) { Copy-Item $d (Join-Path $app $d) -Recurse -Force } }
Remove-Item (Join-Path $app 'assets\screens') -Recurse -Force -ErrorAction SilentlyContinue
foreach ($f in @('package.json', 'README.md', 'LICENSE', 'THIRD-PARTY.md', 'CHANGELOG.md')) { if (Test-Path $f) { Copy-Item $f $app -Force } }
Copy-Item (Join-Path $PSScriptRoot 'launch.vbs') $app -Force
# The real node.exe, not what is first on PATH: that can be a shim (Scoop's node.exe, a node.cmd / node.ps1) that does not work once copied.
$node = (& node -p "process.execPath").Trim()
if (-not $node -or -not (Test-Path $node)) { throw 'Node.js not found: https://nodejs.org/en/download' }
Copy-Item $node (Join-Path $app 'node.exe') -Force
Write-Host "Bundled Node.js $(node --version) from $node"
# The braces are needed: without them PowerShell reads $env:ProgramFiles and then the text "(x86)", i.e. "C:\Program Files(x86)", which never exists.
$iscc = @("${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe", "$env:ProgramFiles\Inno Setup 6\ISCC.exe", "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $iscc) { $c = Get-Command iscc -ErrorAction SilentlyContinue; if ($c) { $iscc = $c.Source } }
if (-not $iscc) { throw 'Inno Setup 6 not found: https://jrsoftware.org/isdl.php' }
& $iscc "/DAppVer=$ver" (Join-Path $PSScriptRoot 'atg-panel.iss')
if ($LASTEXITCODE -ne 0) { throw "ISCC failed ($LASTEXITCODE)" }
Get-ChildItem (Join-Path $root 'dist') -Filter 'ATG-Panel-Setup-*.exe' | ForEach-Object { Write-Host "Built: $($_.FullName)  SHA-256: $((Get-FileHash $_.FullName -Algorithm SHA256).Hash)" }
