#!/usr/bin/env bash
# ATG Panel - environment check (Linux/macOS). Only CHECKS and prints official links; never downloads or installs.
# ATG Panel - ortam kontrolu. Sadece kontrol eder, resmi baglantilari yazar; hicbir sey indirmez/kurmaz.
ok=1
good(){ printf '[ OK ] %s\n' "$1"; }; warn(){ printf '[ -- ] %s\n' "$1"; }; bad(){ printf '[ !! ] %s\n' "$1"; }
say(){ printf '       %s\n       %s\n' "$1" "$2"; }
echo; echo "ATG Panel - check / kontrol"; echo
if command -v node >/dev/null 2>&1; then
  v=$(node --version | sed 's/^v//'); major=${v%%.*}
  if [ "$major" -ge 18 ]; then good "Node.js $v"; else bad "Node.js $v too old / cok eski"; say "Node.js 18+ gerekli: https://nodejs.org/en/download" "Node.js 18+ required: https://nodejs.org/en/download"; ok=0; fi
else bad "Node.js not found / bulunamadi"; say "Kurun: https://nodejs.org/en/download" "Install: https://nodejs.org/en/download"; ok=0; fi
if command -v nvidia-smi >/dev/null 2>&1; then good "nvidia-smi"; else warn "nvidia-smi not found (optional / istege bagli)"; say "NVIDIA surucusuyle gelir; yoksa GPU degerleri simule." "Ships with the NVIDIA driver; otherwise GPU values are simulated."; fi
warn "PresentMon and the real-hardware paths target Windows / PresentMon ve gercek donanim yollari Windows icindir"
say "FPS icin: https://github.com/GameTechDev/PresentMon/releases" "For FPS: https://github.com/GameTechDev/PresentMon/releases"
if command -v curl >/dev/null 2>&1 && curl -fsS -m 2 http://127.0.0.1:8085/data.json >/dev/null 2>&1; then good "LibreHardwareMonitor web server on 8085"; else warn "LibreHardwareMonitor web server not reachable on 8085 (optional)"; say "https://github.com/LibreHardwareMonitor/LibreHardwareMonitor/releases  (Options > Remote Web Server > Run)" "Run it as admin and enable Options > Remote Web Server (port 8085)."; fi
echo
if [ $ok = 1 ]; then echo "Start / Baslat:  node bin/atg-panel.js   (or: npm start)"; else echo "Fix the [ !! ] items, then run again. / [ !! ] maddelerini duzeltip tekrar calistirin."; fi
