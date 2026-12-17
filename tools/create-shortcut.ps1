# Creates desktop shortcuts with the ATG icon: "ATG Panel" (the clean panel), "ATG Panel Editor" (design tools) and "ATG Panel (overlay)".
# The panel starts with NO console window and opens in its own app window (Edge, Chrome or Brave); closing that window stops the program.
# Masaustune "ATG Panel" kisayolu olusturur (konsol penceresi acilmaz, tarayici kendisi acilir).
#   powershell -ExecutionPolicy Bypass -File tools\create-shortcut.ps1 [-Overlay] [-PresentMon "C:\Tools\PresentMon.exe"] [-Lhm "http://127.0.0.1:8085/data.json"]
param([switch]$Overlay, [string]$PresentMon = "", [string]$Lhm = "")
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot                       # package/repo root
$cli  = Join-Path $root 'bin\atg-panel.js'
$ico  = Join-Path $root 'assets\atg-panel.ico'
$data = Join-Path $env:LOCALAPPDATA 'ATG Panel'
New-Item -ItemType Directory -Force -Path $data | Out-Null
Copy-Item $ico (Join-Path $data 'atg-panel.ico') -Force        # keep the icon even if the folder moves
$node = Join-Path $root 'node.exe'                               # the setup.exe / install-local copy brings its own node.exe
if (-not (Test-Path $node)) { $node = 'node'; if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js not found / bulunamadi: https://nodejs.org/en/download" } }
if (-not (Test-Path $cli)) { throw "bin\atg-panel.js not found next to tools\ / bulunamadi" }

function Esc([string]$s) { $s.Replace('"', '""') }               # VBS string escaping
$extra = ""
if ($PresentMon) { $extra += " --presentmon `"$PresentMon`"" }
if ($Lhm)        { $extra += " --lhm `"$Lhm`"" }

function Make-Launcher([string]$name, [string]$flags) {
  $vbs = Join-Path $data "$name.vbs"
  $cmd = "cmd /c cd /d `"$root`" && `"$node`" `"$cli`"$extra$flags"
  # window style 0 = hidden, False = do not wait. Unicode (UTF-16 LE + BOM): Windows Script Host cannot read UTF-8, and ASCII turns Turkish letters in the path into '?'.
  Set-Content -Path $vbs -Encoding Unicode -Value @("Set sh = CreateObject(""WScript.Shell"")", "sh.Run ""$(Esc $cmd)"", 0, False")
  return $vbs
}
function Make-Link([string]$title, [string]$vbs) {
  $desktop = [Environment]::GetFolderPath('Desktop')
  $lnk = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $desktop "$title.lnk"))
  $lnk.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
  $lnk.Arguments = "`"$vbs`""
  $lnk.WorkingDirectory = $root
  $lnk.IconLocation = (Join-Path $data 'atg-panel.ico') + ',0'
  $lnk.Description = 'ATG Panel - PC case screen and in-game HUD'
  $lnk.Save(); Write-Host "Created / Olusturuldu: $title.lnk"
}
Make-Link 'ATG Panel' (Make-Launcher 'start-panel' ' --exit-on-close')   # own app window (Edge/Chrome/Brave); closing the window stops the program
Make-Link ('ATG Panel Edit' + [char]0x00F6 + 'r') (Make-Launcher 'start-editor' ' --edit --exit-on-close')   # the editor (design tools); the "ATG Panel" shortcut is the clean panel
Make-Link 'ATG Panel (overlay)' (Make-Launcher 'start-overlay' ' --overlay')
Write-Host "`n'ATG Panel' = clean panel. 'ATG Panel Editor' = design tools. / 'ATG Panel' = temiz panel. 'ATG Panel Editor' = duzenleme."
Write-Host "`nThe panel opens in its own window; closing the window stops it. If it was started another way: tools\stop-panel.ps1."
Write-Host "Panel kendi penceresinde acilir; pencereyi kapatinca program da durur. Baska yolla basladiysa: tools\stop-panel.ps1."
Write-Host "The overlay shortcut needs Electron, see overlay\README.md. / Overlay kisayolu Electron ister."
