# Stops a hidden ATG Panel (only node.exe processes whose command line contains atg-panel).
# Gizli calisan ATG Panel'i kapatir (yalnizca komut satirinda atg-panel gecen node.exe islemleri).   NOT TESTED on real Windows yet.
$found = $false
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -match 'atg-panel' } | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force; $found = $true; Write-Host "Stopped / Kapatildi: PID $($_.ProcessId)" }
if (-not $found) { Write-Host "No running ATG Panel found. / Calisan ATG Panel yok." }
