# Starts ATG Panel automatically when you sign in to Windows (hidden, no console window).
# Windows acilisinda ATG Panel'i otomatik baslatir (gizli, konsol penceresi yok).
#   powershell -ExecutionPolicy Bypass -File tools\autostart-on.ps1 [-Overlay] [-OpenBrowser] [-PresentMon "C:\Tools\PresentMon.exe"] [-Lhm "http://127.0.0.1:8085/data.json"]
# By default no window is opened at sign-in (add -OpenBrowser to open the panel's own app window). Later use the desktop shortcut.
# Remove with tools\autostart-off.ps1.
param([switch]$Overlay, [switch]$OpenBrowser, [string]$PresentMon = "", [string]$Lhm = "")
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$cli  = Join-Path $root 'bin\atg-panel.js'
$ico  = Join-Path $root 'assets\atg-panel.ico'
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
New-Item -ItemType Directory -Force -Path $data | Out-Null
if (Test-Path $ico) { Copy-Item $ico (Join-Path $data 'atg-panel.ico') -Force }
$node = Join-Path $root 'node.exe'                               # the setup.exe / install-local copy brings its own node.exe
if (-not (Test-Path $node)) { $node = 'node'; if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js not found / bulunamadi: https://nodejs.org/en/download" } }
if (-not (Test-Path $cli)) { throw "bin\atg-panel.js not found next to tools\ / bulunamadi" }

function Esc([string]$s) { $s.Replace('"', '""') }
$flags = ""
if (-not $OpenBrowser) { $flags += " --no-open" }
if ($PresentMon) { $flags += " --presentmon `"$PresentMon`"" }
if ($Lhm)        { $flags += " --lhm `"$Lhm`"" }
if ($Overlay)    { $flags += " --overlay" }

$vbs = Join-Path $data 'autostart.vbs'
$cmd = "cmd /c cd /d `"$root`" && `"$node`" `"$cli`"$flags"
# Unicode (UTF-16 LE with BOM) is the only non-ANSI encoding Windows Script Host reads; ASCII would turn a path like C:\Users\Omer Caglar with Turkish letters into '?'.
Set-Content -Path $vbs -Encoding Unicode -Value @("Set sh = CreateObject(""WScript.Shell"")", "sh.Run ""$(Esc $cmd)"", 0, False")

$startup = [Environment]::GetFolderPath('Startup')
$lnk = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $startup 'ATG Panel (autostart).lnk'))
$lnk.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$lnk.Arguments = "`"$vbs`""
$lnk.WorkingDirectory = $root
if (Test-Path (Join-Path $data 'atg-panel.ico')) { $lnk.IconLocation = (Join-Path $data 'atg-panel.ico') + ',0' }
$lnk.Description = 'ATG Panel - starts hidden at sign-in'
$lnk.Save()
Write-Host "Autostart is ON / Otomatik baslatma ACIK: $($lnk.FullName)"
Write-Host "Turn off / Kapat: tools\autostart-off.ps1"
