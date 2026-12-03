# ATG Panel - environment check (Windows PowerShell). It CHECKS first. For a missing PresentMon / LibreHardwareMonitor it can
# download them from the official GitHub Releases, but ONLY after you say yes (file, URL, size shown; SHA-256 and signature checked).
#   powershell -ExecutionPolicy Bypass -File install.ps1 [-Yes] [-Only presentmon|lhm] [-NoDownload] [-AllowUnsigned] [-Shortcut]
# ATG Panel - ortam kontrolu. Once KONTROL eder; eksik PresentMon / LibreHardwareMonitor'u resmi GitHub Releases'ten SADECE onayinizla indirir.
# NOT TESTED on real Windows yet. / Windows'ta henuz test edilmedi.
param([switch]$Shortcut, [switch]$Yes, [ValidateSet('presentmon','lhm')][string]$Only, [switch]$NoDownload, [switch]$AllowUnsigned)
$ok = $true
function Say($tr, $en) { Write-Host "    $tr" ; Write-Host "    $en" -ForegroundColor DarkGray }
function Good($m) { Write-Host "[ OK ] $m" -ForegroundColor Green }
function Warn($m) { Write-Host "[ -- ] $m" -ForegroundColor Yellow }
function Bad($m)  { Write-Host "[ !! ] $m" -ForegroundColor Red }

Write-Host "`nATG Panel - check / kontrol`n"

# 1) Node.js (required, >= 18)
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
  $v = (& node --version) -replace '^v',''
  if ([int]($v.Split('.')[0]) -ge 18) { Good "Node.js $v" }
  else { Bad "Node.js $v is too old / cok eski"; Say "Node.js 18 veya uzeri gerekli: https://nodejs.org/en/download" "Node.js 18+ required: https://nodejs.org/en/download"; $ok = $false }
} else { Bad "Node.js not found / bulunamadi"; Say "Kurun: https://nodejs.org/en/download (LTS)" "Install: https://nodejs.org/en/download (LTS)"; $ok = $false }

# 2) nvidia-smi (optional: NVIDIA GPU values)
$smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
if (-not $smi -and (Test-Path "$env:ProgramFiles\NVIDIA Corporation\NVSMI\nvidia-smi.exe")) { $smi = $true }
if ($smi) { Good "nvidia-smi (GPU temp/load/VRAM)" }
else { Warn "nvidia-smi not found / bulunamadi (optional / istege bagli)"; Say "NVIDIA surucusuyle gelir. GPU degerleri simule kalir: https://www.nvidia.com/Download/index.aspx" "Ships with the NVIDIA driver. GPU values stay simulated: https://www.nvidia.com/Download/index.aspx" }

# 3) PresentMon (optional: real FPS)
$pm = Get-Command PresentMon* -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $pm) { $pm = Get-ChildItem -Path "$env:USERPROFILE\Downloads","$env:ProgramFiles\PresentMon","C:\Tools" -Filter "PresentMon*.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 }
if ($pm) { Good "PresentMon: $($pm.Source)$($pm.FullName)"; Say "Kullanim: npx atg-panel --presentmon `"<yol>`"" "Use: npx atg-panel --presentmon `"<path>`"" }
else { Warn "PresentMon not found / bulunamadi (optional / istege bagli)"; Say "Gercek FPS ve 1% low icin: https://github.com/GameTechDev/PresentMon/releases" "For real FPS and 1% lows: https://github.com/GameTechDev/PresentMon/releases" }

# 4) LibreHardwareMonitor + Remote Web Server (optional: CPU temp, fans)
$lhmUp = $false
try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://127.0.0.1:8085/data.json; if ($r.StatusCode -eq 200) { $lhmUp = $true } } catch {}
if ($lhmUp) { Good "LibreHardwareMonitor web server answers on port 8085"; Say "Kullanim: npx atg-panel --lhm http://127.0.0.1:8085/data.json" "Use: npx atg-panel --lhm http://127.0.0.1:8085/data.json" }
else {
  Warn "LibreHardwareMonitor web server not reachable on 8085 / 8085 portunda yanit yok (optional / istege bagli)"
  Say "Indirin: https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases  ->  yonetici olarak acin  ->  Options > Remote Web Server > Run  (port 8085)" "Download it, run as administrator, then Options > Remote Web Server > Run (port 8085)."
}

$missing = @()
if (-not $pm -and (-not $Only -or $Only -eq 'presentmon')) { $missing += 'presentmon' }
if (-not $lhmUp -and -not (Test-Path "$env:USERPROFILE\.atg-panel\tools\lhm\LibreHardwareMonitor.exe") -and (-not $Only -or $Only -eq 'lhm')) { $missing += 'lhm' }
if ($ok -and -not $NoDownload -and $missing.Count -gt 0) {
  Write-Host "`nMissing optional tools / Eksik istege bagli araclar: $($missing -join ', ')" -ForegroundColor Cyan
  Write-Host "They can be downloaded from the official GitHub Releases into $env:USERPROFILE\.atg-panel\tools (no admin needed). You will be asked first." -ForegroundColor DarkGray
  Write-Host "Resmi GitHub Releases'ten $env:USERPROFILE\.atg-panel\tools icine indirilebilir (yonetici gerekmez). Once sorulur." -ForegroundColor DarkGray
  foreach ($m in $missing) {
    $a = @("$PSScriptRoot\tools\fetch-tools.mjs", '--only', $m)
    if ($Yes) { $a += '--yes' }; if ($AllowUnsigned) { $a += '--allow-unsigned' }
    & node @a
  }
}

Write-Host ""
if ($ok) {
  Write-Host "Start / Baslat:" -ForegroundColor Cyan
  Write-Host "    npx atg-panel                      (or inside this folder: npm start)"
  Write-Host "    npx atg-panel --presentmon `"C:\Tools\PresentMon.exe`" --lhm http://127.0.0.1:8085/data.json"
} else { Write-Host "Fix the red items first, then run this again. / Once kirmizi maddeleri duzeltin, sonra tekrar calistirin." -ForegroundColor Red }

if ($ok -and $Shortcut) { & "$PSScriptRoot\tools\create-shortcut.ps1" }
elseif ($ok) { Write-Host "`nDesktop shortcut / Masaustu kisayolu: powershell -ExecutionPolicy Bypass -File tools\create-shortcut.ps1" -ForegroundColor DarkGray }
