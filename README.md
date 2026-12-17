<p align="center"><img src="assets/atg-wordmark.png" alt="ATG Panel" width="420"></p>

<a name="en"></a>
# ATG Panel

**English** | [Türkçe](#tr)

> **Beta.** Expect rough edges and please report them.
> **Games with anti-cheat:** the in-game overlay and PresentMon can be flagged by some anti-cheat systems (e.g. Vanguard, EasyAntiCheat, BattlEye). Use the overlay at your own risk and check the game's rules. The game must run in **borderless windowed** mode, otherwise overlays are hidden. The normal panel window / second monitor / phone screen does not touch the game.

Design the screen on your PC case (AIO LCD, small USB display, second monitor, phone) and an in-game HUD, with a drag-and-drop editor, harmonious colour palettes and live sensors. After the game it tells you **why it stuttered**. Free, open source, runs only on your computer: no cloud, no account, no telemetry.

## Quick start

**Windows:** download `ATG-Panel-Setup-<version>.exe` from the [latest release](https://github.com/atg06/atg-panel/releases/latest) and run it.

**From source** (Node.js 18 or newer, no `npm install` needed). We have no npm account, so the package is not on npm. Do not use `npx atg-panel`: a package with that name there is not ours. Install only from this GitHub repository.

```
git clone https://github.com/atg06/atg-panel.git
cd atg-panel
```

```
node bin/atg-panel.js                                          # the clean panel with live GPU/CPU/RAM sensors, in its own app window (Edge/Chrome/Brave)
node bin/atg-panel.js --edit                                   # open the editor (design tools) instead; the panel has an Edit button (or press E)
node bin/atg-panel.js --browser                                # open as a normal browser tab instead
node bin/atg-panel.js --fullscreen                             # full-screen window, e.g. on a second monitor (F11 leaves it)
node bin/atg-panel.js --presentmon "C:\Tools\PresentMon.exe"   # real FPS, 1% and 0.1% lows (experimental)
node bin/atg-panel.js --lhm http://127.0.0.1:8085/data.json    # CPU temperature, fans, AMD/Intel GPU (LibreHardwareMonitor)
node bin/atg-panel.js --lan                                    # also show the panel on your phone/tablet (same Wi-Fi)
node bin/atg-panel.js --overlay                                # transparent always-on-top overlay (needs Electron, see overlay/README.md)
```

You can also open `ui/index.html` in a browser: it works with simulated values. The UI is available in **English and Turkish** (EN/TR switch in the top bar; it follows your browser language by default).

## What you need for real values

| You want | You need |
|---|---|
| GPU temperature, load, VRAM, clock, power | An NVIDIA GPU (`nvidia-smi` ships with the driver) |
| FPS, frame time, 1% / 0.1% lows, per-game profiles | [Intel PresentMon](https://github.com/GameTechDev/PresentMon) (free, open source) |
| CPU temperature, CPU power, fan speed, AMD/Intel GPU | [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) with its web server enabled (port 8085) |
| Everything else (CPU/RAM/disk load, hardware info, programs) | Nothing |

## Features

- **Editor:** edit mode (drag, resize, snap grid, arrow-key nudge, duplicate, layers, undo) and preview mode.
- **Widgets:** big number, ring gauge, bar (smooth or LED segments), frame-time graph, stat tile, text, clock, image/logo, running programs, bottleneck summary, and an editable **ATG signature**.
- **Sensors:** FPS, frame time, 1% / 0.1% lows, GPU temperature/load/VRAM/clock/power, CPU load/temperature/power, RAM, disk, fan speed.
- **Themes:** 10 colour roles, presets, a **harmonious palette generator** (analogous, complementary, triadic, split, tetradic, monochrome, dark or light), **palette extracted from a wallpaper/photo** (done in your browser, nothing is uploaded), automatic contrast fixing, fonts, glow, corner radius, animated backgrounds (flow, pulse, aurora, scan lines, stars, carbon), image/GIF background with dimming, animation on/off.
- **Templates:** 20, including Dark HUD (default), White cards, ATG Nova HUD (and its Ember variant), Neon Ring, Gamer HUD, Corner Compact, Ember Dashboard, Cockpit, Stealth Carbon, Command Center, Portrait Stack and two dense sensor panels. Ring gauges appear only on the round AIO templates; the rest use big numbers, bars and graphs.
- **Gallery layouts:** 18 ready-made layouts in the `gallery/` folder, all in the cockpit palette: ATG Nova HUD (four sizes), ATG Nova Ember, Neon Ring, Gamer HUD, Ember Dashboard, Cockpit, Stealth Carbon, 3.5" Compact, Command Center (one layout that scales), Portrait Stack, Corner Compact, Corner Detailed, and two dense sensor layouts ("Yoğun sensör paneli" in 1920×480 and 800×480, "Sensör ızgarası" 1024×600; working names).
- **Screens:** round AIO 480x480, square 480x480, 3.5 inch 480x320, 800x480, bar 1280x400, 1080p panel, 1080p transparent overlay.
- **Alerts:** rules such as "GPU temperature above 82" that pulse the widget, show a banner and beep. **Cooling check:** heat building up at steady load, fans maxed out but still hot, thermal throttling, hot at idle.
- **After-game report:** average FPS, 1% low, peak temperatures and power, a plain-language verdict, **who caused the stutter** (which background program was busy during frame-time spikes), **bottleneck analysis** (CPU single-core limit, GPU limit, RAM, GPU slot running at x8/Gen3, single-channel RAM, XMP/EXPO off), **before/after comparison** of two sessions, and a **PNG share card** for Discord/Reddit (no PC name, user name or IP on it).
- **Per-game profiles:** switch layout automatically when a game's process starts.
- **Phone/tablet screen:** `--lan` gives a secret read-only link for your local network.
- **Transparent overlay:** always-on-top, click-through window for borderless-windowed games. **You choose where it sits** (never forced to the screen centre): in the editor, *Look → Advanced → Overlay position* has a 3x3 anchor picker, offsets, size, opacity and an optional dark background, previewed over a game backdrop. In the game press **Ctrl+Alt+E**, drag the overlay with the mouse, use the wheel to resize, press **Ctrl+Alt+E** again to lock (the mouse goes back to the game; it also locks itself after 2 minutes). **Per game:** each per-game profile layout stores its own position, so a shooter can have it top-left and a racing game bottom-centre. Ctrl+Alt+O hides/shows it.
- **System info:** CPU, installed RAM modules (slot, size, DDR type, speed, brand), GPU, motherboard, disks, OS, with a "copy as text" button for forums.
- **Running programs:** which programs use the most CPU, RAM or disk, as a widget or a tab. On Windows a program can be ended from the Monitoring page after you confirm; Windows' own processes and the ones the panel runs on (Node, Edge, Electron, PowerShell) are protected and cannot be ended.
- **Gallery:** import a layout from a URL, or from the community `gallery/` folder in this repo.
- **Save / load / export / import** layouts as JSON. Imported layouts are sanitised before use.
- **Panel window:** opens a clean fullscreen-ready view. Drag it onto your case screen and press F. Edits in the editor update the panel live.
- **Menu:** on the left, in groups: *Watch* (Monitoring, Games), *Case screen* (Themes, Extras, In game), *Control* (Lights and fans, Background features), *System* (Helpers). The detailed editor pages (General, Look, Parts, Alerts, Session, Gallery, Details, Shortcuts) are under "Advanced".

## Screenshots

<table>
<tr><td align="center"><img src="assets/screens/atg-nova-hud-800x480.png" width="300"><br><sub>ATG Nova HUD (800×480)</sub></td><td align="center"><img src="assets/screens/atg-nova-hud-1280x400.png" width="300"><br><sub>ATG Nova HUD (1280×400)</sub></td><td align="center"><img src="assets/screens/atg-nova-hud-round.png" width="300"><br><sub>ATG Nova HUD (round)</sub></td></tr>
<tr><td align="center"><img src="assets/screens/atg-nova-hud-1440p.png" width="300"><br><sub>ATG Nova HUD (1440p)</sub></td><td align="center"><img src="assets/screens/atg-nova-ember.png" width="300"><br><sub>ATG Nova Ember</sub></td><td align="center"><img src="assets/screens/cockpit.png" width="300"><br><sub>Cockpit</sub></td></tr>
<tr><td align="center"><img src="assets/screens/neon-ring.png" width="300"><br><sub>Neon Ring</sub></td><td align="center"><img src="assets/screens/stealth-carbon.png" width="300"><br><sub>Stealth Carbon</sub></td><td align="center"><img src="assets/screens/compact-3-5in.png" width="300"><br><sub>3.5" Compact</sub></td></tr>
<tr><td align="center"><img src="assets/screens/corner-compact.png" width="300"><br><sub>Corner Compact</sub></td><td align="center"><img src="assets/screens/corner-detailed.png" width="300"><br><sub>Corner Detailed</sub></td><td align="center"><img src="assets/screens/gamer-hud.png" width="300"><br><sub>Gamer HUD</sub></td></tr>
<tr><td align="center"><img src="assets/screens/ember-dashboard.png" width="300"><br><sub>Ember Dashboard</sub></td><td align="center"><img src="assets/screens/command-center.png" width="300"><br><sub>Command Center</sub></td><td align="center"><img src="assets/screens/portrait-stack.png" width="300"><br><sub>Portrait Stack</sub></td></tr>
<tr><td align="center"><img src="assets/screens/dense-sensor-panel-800x480.png" width="300"><br><sub>Yoğun sensör paneli (800×480)</sub></td><td align="center"><img src="assets/screens/dense-sensor-panel-1920x480.png" width="300"><br><sub>Yoğun sensör paneli (1920×480)</sub></td><td align="center"><img src="assets/screens/sensor-grid-1024x600.png" width="300"><br><sub>Sensör ızgarası (1024×600)</sub></td></tr>
</table>

Values in the pictures are simulated. Regenerate them with `python3 -I tools/make-screens.py` (needs Playwright and Chrome). / Resimlerdeki değerler simülasyondur.

## Check your setup

`install.ps1` (Windows) **checks** Node, `nvidia-smi`, PresentMon and the LibreHardwareMonitor web server. If PresentMon or LibreHardwareMonitor is missing it offers to download it, and only does so after you say yes:

```
powershell -ExecutionPolicy Bypass -File install.ps1            # asks first
powershell -ExecutionPolicy Bypass -File install.ps1 -Only presentmon -Yes
```

How the download is kept safe: official release pages only (GitHub: `GameTechDev/PresentMon`, `LibreHardwareMonitor/LibreHardwareMonitor`, `electron/electron`; Codeberg: `OpenRGB/OpenRGB`, used by the Helpers page), HTTPS with normal certificate checks, the file name, URL and size are shown before anything is fetched, and the SHA-256 is compared with the value the publisher gives (GitHub's release digest, or Electron's `SHASUMS256.txt`); a mismatch deletes the file. PresentMon's Windows (Authenticode) signature must be valid or the file is deleted. LibreHardwareMonitor and Electron are not code-signed, so for them the matching SHA-256 is the check. OpenRGB publishes neither a checksum nor a signature: only its official Codeberg https address is checked, and the Helpers page says so. Files go to `%USERPROFILE%\.atg-panel\tools\` (no admin needed to unpack) and their paths to `tools.json` there. **PresentMon** needs administrator rights or membership in the *Performance Log Users* group. **LibreHardwareMonitor** needs administrator rights for its sensor driver; then turn on *Options > Remote Web Server > Run* yourself (we do not edit its settings). Windows-only; the selection and hash logic is also tested against a fake local server. Thanks to these projects: see [THIRD-PARTY.md](THIRD-PARTY.md). `install.sh` only checks.

## Desktop shortcut (Windows)

```
powershell -ExecutionPolicy Bypass -File tools\create-shortcut.ps1
```

Creates three shortcuts on your desktop with the ATG icon: **ATG Panel** (the clean panel, nothing else on screen), **ATG Panel Editör** (the design tools) and **ATG Panel (overlay)**. In the panel, move the mouse and a small **Edit** button appears for two seconds (or press **E**); in the editor, **Back to panel** returns. The first time you start it, a short setup wizard runs in the editor, then you land on the clean panel. The panel starts without a console window and opens in its own app window (Edge, Chrome or Brave, no tabs or address bar); closing that window stops the program. Without any of those browsers it falls back to your default browser. It uses a stable address (port 47821, or a free one if busy), so the browser keeps your settings. The window is a separate browser profile, so it never touches your own browsing. Add `-PresentMon "C:\Tools\PresentMon.exe" -Lhm http://127.0.0.1:8085/data.json` to include real sensors. Stop it with `tools\stop-panel.ps1`, remove everything with `tools\remove-shortcut.ps1` (your layouts are kept). No Node installed? See [docs/BUILD-EXE.md](docs/BUILD-EXE.md) for a portable folder.

**Start with Windows (optional):** `powershell -ExecutionPolicy Bypass -File tools\autostart-on.ps1` puts a hidden shortcut in your Startup folder (add `-Overlay` for the in-game overlay, `-OpenBrowser` to open the browser at sign-in). Turn it off with `tools\autostart-off.ps1`.

Theme gallery website (GitHub Pages): `docs-site/`, published by `.github/workflows/pages.yml`.

## Performance (measured, honest)

Measured on a Linux desktop with headless Chrome (software rendering, no GPU), panel page open for 60 seconds, live mode, average load of **one CPU core**. Real Chrome with GPU compositing on a gaming PC will differ, and a game running at the same time changes the picture, so treat these as rough numbers:

| Layout | Full effects | Low power mode |
|---|---|---|
| 800x480 Gamer HUD | about 13% of one core | about 1% |
| 1920x1080 Command Center | about 9% of one core | about 1% |

*Low power mode* (editor, *Look* page; saved in your browser) turns off animated backgrounds, glow and blur and updates every 2 seconds instead of every second. It is **on by default in the in-game overlay**. Memory use was about 2-3 MB of JavaScript heap. Not measured: GPU load, and the Electron overlay itself.

## How it compares (honest)

| | ATG Panel | AIDA64 | HWiNFO | MSI Afterburner | Rainmeter |
|---|---|---|---|---|---|
| Price | Free, Apache-2.0 | Paid | Free for personal use | Free | Free |
| Sensor coverage | Basic: the common ones | **Thousands, plus SMART, voltages** | **Widest coverage** | Good for GPU | Plugin dependent |
| Stress test / benchmarks | No | **Yes** | Limited | Separate tool (Kombustor) | No |
| Overclock / fan curves | No | No | No | **Yes** | No |
| In-game OSD | Overlay (experimental) | Yes | Via RTSS | **Yes, mature** | Not for games |
| Screen designer (themes, palettes, animation) | **Yes, main focus** | SensorPanel | No | Skins only | **Yes, very flexible** |
| Why did my game stutter? | **Yes** | No | No | No | No |
| Turkish UI | **Yes** | varies | varies | varies | community translations |

If you need deep diagnostics or overclocking, use those tools. ATG Panel is the free, good-looking, gamer-oriented one, and it can read sensors from LibreHardwareMonitor.

## Security model

- Everything runs on your computer. The server listens on `127.0.0.1` only, unless you pass `--lan`.
- A random token is created on each start; the API refuses requests without it, and the `Host` header is checked (blocks DNS-rebinding tricks).
- With `--lan` the panel is also served at a **secret read-only link**. Anyone on your local network who has that link can see your panel (sensor values), but cannot change anything, and the editor is never served to the network. Close the program to stop sharing.
- Ending a program needs the panel's token (never available on the `--lan` link), a confirmation in the panel, works on Windows only, and refuses Windows' own processes.
- Layouts from files and URLs are sanitised (colours, ids, widget types, images).
- The panel makes **no outside requests on its own** and has no telemetry or update check. It only goes online when *you* ask: the helper download (PresentMon, LibreHardwareMonitor, Electron, OpenRGB from their official release pages, with your confirmation), importing a gallery layout from a URL you type, and the Extras you add yourself (web page, Twitch chat, a calendar `.ics` address).

## Honest limits

- **Overlay:** the game must be in **borderless windowed** mode; exclusive-fullscreen games usually hide overlays.
- **Anti-cheat:** some online games dislike overlays or PresentMon. Using them is your own responsibility; check the game's rules.
- The phone link is a URL only (no QR code). There is no weather or now-playing music widget by design.
- The XMP/EXPO warning can be a false alarm on some systems (Windows reports speeds differently).
- All thresholds (alerts, cooling check, bottleneck analysis) are educated guesses and adjustable under Background features > Cooling check. Bottleneck and stutter explanations say "likely", not "certain".
- Some case screens only work through their vendor software; ATG Panel targets screens that appear as a normal display.
- Per-game profiles and automatic sessions need PresentMon to detect the game.

## Contributing a theme to the gallery

1. Design a layout and press **Export** to get a `.json` file.
2. Add it to the `gallery/` folder of this repo and add an entry to `gallery/index.json`:
   ```json
   [{ "name": "Neon Ring", "author": "your-name", "file": "neon-ring.json" }]
   ```
3. Open a pull request. Keep images small (under 1 MB) and do not include anything personal.

To use a gallery layout, paste its raw URL into the **Gallery** tab (for example `https://raw.githubusercontent.com/atg06/atg-panel/main/gallery/neon-ring.json`).

## Development

```
npm test        # node --test   (no hardware needed)
```

## License
Apache-2.0. Made under the ATG name.

---

<a name="tr"></a>
# ATG Panel (Türkçe)

[English](#en) | **Türkçe**

PC kasanızın ekranını (AIO LCD, küçük USB ekran, ikinci monitör, telefon) ve oyun içi HUD'u sürükle-bırak editörle, uyumlu renk paletleriyle ve canlı sensörlerle tasarlayın. Oyundan sonra **neden takıldığını** söyler. Ücretsiz, açık kaynak, yalnızca kendi bilgisayarınızda çalışır: bulut yok, hesap yok, veri toplama yok.

> **Beta.** Pürüzler olabilir, lütfen bildirin.
> **Anti-cheat'li oyunlar:** oyun içi overlay ve PresentMon bazı anti-cheat sistemlerince (ör. Vanguard, EasyAntiCheat, BattlEye) sorun sayılabilir. Overlay'i kendi sorumluluğunuzla kullanın, oyunun kurallarına bakın. Oyun **borderless windowed** (çerçevesiz pencere) modunda olmalı, yoksa overlay görünmez. Normal panel penceresi / ikinci monitör / telefon ekranı oyuna dokunmaz.

## Hızlı başlangıç

**Windows:** [son sürümden](https://github.com/atg06/atg-panel/releases/latest) `ATG-Panel-Setup-<sürüm>.exe` dosyasını indirip çalıştırın.

**Kaynaktan** (Node.js 18 veya üstü, `npm install` gerekmez). npm hesabımız yok, paket npm'de değil. `npx atg-panel` kullanmayın: orada bu adla bir paket varsa bizim değil. Yalnızca bu GitHub reposundan kurun.

```
git clone https://github.com/atg06/atg-panel.git
cd atg-panel
```

```
node bin/atg-panel.js                                          # temiz panel + canlı GPU/CPU/RAM sensörleri, kendi uygulama penceresinde (Edge/Chrome/Brave)
node bin/atg-panel.js --edit                                   # temiz panel yerine editörü (tasarım araçları) açar; panelde Düzenle düğmesi var (ya da E tuşu)
node bin/atg-panel.js --browser                                # bunun yerine normal tarayıcı sekmesinde aç
node bin/atg-panel.js --fullscreen                             # tam ekran pencere, örn. ikinci monitörde (F11 ile çıkılır)
node bin/atg-panel.js --presentmon "C:\Tools\PresentMon.exe"   # gerçek FPS, %1 ve %0.1 low (deneysel)
node bin/atg-panel.js --lhm http://127.0.0.1:8085/data.json    # CPU sıcaklığı, fan, AMD/Intel GPU (LibreHardwareMonitor)
node bin/atg-panel.js --lan                                    # paneli telefon/tablette de göster (aynı Wi-Fi)
node bin/atg-panel.js --overlay                                # şeffaf, hep üstte overlay (Electron gerekir, bkz. overlay/README.md)
```

`ui/index.html` dosyasını tarayıcıda açmanız da yeter: simüle değerlerle çalışır, tasarım için idealdir. Arayüz **Türkçe ve İngilizce**'dir (üst çubuktaki EN/TR seçici; varsayılan olarak tarayıcı dilini izler).

## Gerçek değerler için ne gerekir

| İstediğiniz | Gereken |
|---|---|
| GPU sıcaklık, yük, VRAM, saat, güç | NVIDIA ekran kartı (`nvidia-smi` sürücüyle gelir) |
| FPS, kare süresi, %1 / %0.1 low, oyuna özel profil | [Intel PresentMon](https://github.com/GameTechDev/PresentMon) (ücretsiz, açık kaynak) |
| CPU sıcaklığı, CPU gücü, fan hızı, AMD/Intel GPU | Web sunucusu açık [LibreHardwareMonitor](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) (8085 portu) |
| Geri kalan her şey (CPU/RAM/disk yükü, donanım bilgisi, programlar) | Hiçbir şey |

## Özellikler

- **Editör:** düzenleme modu (sürükle, boyutlandır, ızgaraya yapış, ok tuşlarıyla kaydır, çoğalt, katmanlar, geri al) ve önizleme modu.
- **Widget'lar:** büyük sayı, halka gösterge, çubuk (düz ya da LED bölmeli), kare süresi grafiği, bilgi karesi, yazı, saat, resim/logo, çalışan programlar, darboğaz özeti ve düzenlenebilir **ATG imzası**.
- **Sensörler:** FPS, kare süresi, %1 / %0.1 low, GPU sıcaklık/yük/VRAM/saat/güç, CPU yük/sıcaklık/güç, RAM, disk, fan hızı.
- **Tema:** 10 renk rolü, hazır paletler, **uyumlu palet üretici** (analogous, complementary, triadic, split, tetradic, monochrome; koyu ya da açık), **duvar kağıdından/fotoğraftan palet çıkarma** (tarayıcınızda yapılır, hiçbir şey yüklenmez), otomatik kontrast düzeltme, yazı tipi, parlama, köşe yuvarlaklığı, animasyonlu arka planlar (akış, nabız, aurora, tarama çizgisi, yıldız, karbon), karartmalı resim/GIF arka plan, animasyonu aç/kapat.
- **Şablonlar:** 20 adet; Dark HUD (varsayılan), White cards, ATG Nova HUD (ve Ember rengi), Neon Ring, Gamer HUD, Corner Compact, Ember Dashboard, Cockpit, Stealth Carbon, Command Center, Portrait Stack ve iki yoğun sensör paneli dahil. Halka göstergeler yalnızca yuvarlak AIO şablonlarında; diğerleri büyük rakam, çubuk ve grafik kullanır.
- **Galeri yerleşimleri:** `gallery/` klasöründe kokpit paletinde 18 hazır yerleşim: ATG Nova HUD (dört boyut), ATG Nova Ember, Neon Ring, Gamer HUD, Ember Dashboard, Cockpit, Stealth Carbon, 3.5" Compact, Command Center (ölçeklenen tek yerleşim), Portrait Stack, Corner Compact, Corner Detailed ve iki yoğun sensör yerleşimi ("Yoğun sensör paneli" 1920×480 ve 800×480, "Sensör ızgarası" 1024×600; çalışma adları).
- **Ekranlar:** yuvarlak AIO 480x480, kare 480x480, 3.5 inç 480x320, 800x480, bar 1280x400, 1080p panel, 1080p şeffaf overlay.
- **Uyarılar:** "GPU sıcaklığı 82 üstü" gibi kurallar; widget'ı yanıp söndürür, bant gösterir, bip çalar. **Soğutma kontrolü:** sabit yükte ısı birikmesi, fanlar tavanda ama hâlâ sıcak, ısıdan yavaşlama (throttle), boştayken sıcak.
- **Oyun sonu raporu:** ortalama FPS, %1 low, en yüksek sıcaklık ve güç, sade bir yorum, **takılmaya kimin sebep olduğu** (kare süresi sıçramaları sırasında hangi arka plan programı yoğundu), **darboğaz analizi** (CPU tek çekirdek sınırı, GPU sınırı, RAM, x8/Gen3'e düşmüş GPU yuvası, tek kanal RAM, XMP/EXPO kapalı), iki oturumun **önce/sonra karşılaştırması** ve Discord/Reddit için **PNG paylaşım kartı** (kartta PC adı, kullanıcı adı ya da IP yok).
- **Oyuna özel profil:** bir oyunun süreci başlayınca yerleşim otomatik değişir.
- **Telefon/tablet ekranı:** `--lan` yerel ağınız için gizli, salt okunur bir bağlantı verir.
- **Şeffaf overlay:** borderless windowed oyunlar için hep üstte, tıklamayı geçiren pencere. **Nerede duracağını sen seçersin** (ekranın ortasına zorlanmaz): editörde *Görünüm → Gelişmiş → Overlay konumu* bölümünde 3x3 konum seçici, kaydırma, boyut, saydamlık ve isteğe bağlı koyu arka plan var; oyun arka planı üzerinde önizlenir. Oyunda **Ctrl+Alt+E**'ye bas, overlay'i fareyle sürükle, tekerlekle boyutlandır, tekrar **Ctrl+Alt+E** ile kilitle (fare oyuna geri döner; 2 dakika sonra kendiliğinden de kilitlenir). **Oyun başına:** her oyun profilinin düzeni kendi konumunu saklar; örneğin nişancı oyununda sol üst, yarış oyununda alt orta. Ctrl+Alt+O gizler/gösterir.
- **Sistem bilgisi:** işlemci, takılı RAM modülleri (yuva, boyut, DDR tipi, hız, marka), ekran kartı, anakart, diskler, işletim sistemi; forumlar için "metin olarak kopyala" düğmesi.
- **Çalışan programlar:** en çok CPU, RAM ya da disk kullanan programlar; widget ya da sekme olarak. Windows'ta İzleme sayfasından, onayınızla bir program kapatılabilir; Windows'un kendi süreçleri ve panelin üzerinde çalıştığı süreçler (Node, Edge, Electron, PowerShell) korunur, kapatılamaz.
- **Galeri:** URL'den ya da bu depodaki topluluk `gallery/` klasöründen yerleşim içe aktarma.
- Yerleşimleri JSON olarak **kaydet / yükle / dışa aktar / içe aktar**. İçe aktarılan yerleşimler kullanılmadan önce temizlenir.
- **Panel penceresi:** temiz, tam ekrana hazır bir görünüm açar. Kasa ekranınıza sürükleyip F'ye basın. Editördeki değişiklikler panele anında yansır.
- **Menü:** solda, gruplar halinde: *İzle* (İzleme, Oyunlar), *Kasa ekranı* (Temalar, Ekstralar, Oyun üstü), *Kontrol* (Işık ve fan, Arka plan özellikleri), *Sistem* (Yardımcılar). Ayrıntılı editör sayfaları (Genel, Görünüm, Parçalar, Uyarılar, Oturum, Galeri, Ayrıntılar, Kısayollar) "Gelişmiş" altındadır.

## Ekran görüntüleri

<table>
<tr><td align="center"><img src="assets/screens/atg-nova-hud-800x480.png" width="300"><br><sub>ATG Nova HUD (800×480)</sub></td><td align="center"><img src="assets/screens/atg-nova-hud-1280x400.png" width="300"><br><sub>ATG Nova HUD (1280×400)</sub></td><td align="center"><img src="assets/screens/atg-nova-hud-round.png" width="300"><br><sub>ATG Nova HUD (round)</sub></td></tr>
<tr><td align="center"><img src="assets/screens/atg-nova-hud-1440p.png" width="300"><br><sub>ATG Nova HUD (1440p)</sub></td><td align="center"><img src="assets/screens/atg-nova-ember.png" width="300"><br><sub>ATG Nova Ember</sub></td><td align="center"><img src="assets/screens/cockpit.png" width="300"><br><sub>Cockpit</sub></td></tr>
<tr><td align="center"><img src="assets/screens/neon-ring.png" width="300"><br><sub>Neon Ring</sub></td><td align="center"><img src="assets/screens/stealth-carbon.png" width="300"><br><sub>Stealth Carbon</sub></td><td align="center"><img src="assets/screens/compact-3-5in.png" width="300"><br><sub>3.5" Compact</sub></td></tr>
<tr><td align="center"><img src="assets/screens/corner-compact.png" width="300"><br><sub>Corner Compact</sub></td><td align="center"><img src="assets/screens/corner-detailed.png" width="300"><br><sub>Corner Detailed</sub></td><td align="center"><img src="assets/screens/gamer-hud.png" width="300"><br><sub>Gamer HUD</sub></td></tr>
<tr><td align="center"><img src="assets/screens/ember-dashboard.png" width="300"><br><sub>Ember Dashboard</sub></td><td align="center"><img src="assets/screens/command-center.png" width="300"><br><sub>Command Center</sub></td><td align="center"><img src="assets/screens/portrait-stack.png" width="300"><br><sub>Portrait Stack</sub></td></tr>
<tr><td align="center"><img src="assets/screens/dense-sensor-panel-800x480.png" width="300"><br><sub>Yoğun sensör paneli (800×480)</sub></td><td align="center"><img src="assets/screens/dense-sensor-panel-1920x480.png" width="300"><br><sub>Yoğun sensör paneli (1920×480)</sub></td><td align="center"><img src="assets/screens/sensor-grid-1024x600.png" width="300"><br><sub>Sensör ızgarası (1024×600)</sub></td></tr>
</table>

Resimlerdeki değerler simülasyondur. Yeniden üretmek için: `python3 -I tools/make-screens.py` (Playwright ve Chrome gerekir).

## Kurulumunu kontrol et

`install.ps1` (Windows) Node, `nvidia-smi`, PresentMon ve LibreHardwareMonitor web sunucusunu **kontrol eder**. PresentMon veya LibreHardwareMonitor yoksa indirmeyi önerir ve yalnızca siz evet deyince indirir:

```
powershell -ExecutionPolicy Bypass -File install.ps1            # önce sorar
powershell -ExecutionPolicy Bypass -File install.ps1 -Only presentmon -Yes
```

İndirme nasıl güvenli tutulur: yalnızca resmi sürüm sayfaları (GitHub: `GameTechDev/PresentMon`, `LibreHardwareMonitor/LibreHardwareMonitor`, `electron/electron`; Codeberg: `OpenRGB/OpenRGB`, Yardımcılar sayfası kullanır), normal sertifika denetimli HTTPS, bir şey indirilmeden önce dosya adı, adres ve boyut gösterilir, SHA-256 değeri yayıncının verdiği değerle (GitHub sürüm özeti ya da Electron'un `SHASUMS256.txt` dosyası) karşılaştırılır; uyuşmazsa dosya silinir. PresentMon'un Windows (Authenticode) imzası geçerli değilse dosya silinir. LibreHardwareMonitor ve Electron imzasız yayımlanır; onlarda denetim eşleşen SHA-256'dır. OpenRGB ne hash ne imza yayımlar: yalnızca resmi Codeberg https adresi denetlenir, Yardımcılar sayfası bunu açıkça söyler. Dosyalar `%USERPROFILE%\.atg-panel\tools\` altına (açmak için yönetici gerekmez), yolları oradaki `tools.json` dosyasına yazılır. **PresentMon** yönetici hakkı veya *Performance Log Users* grubuna üyelik ister. **LibreHardwareMonitor** sensör sürücüsü için yönetici hakkı ister; sonra *Options > Remote Web Server > Run* ayarını kendiniz açın (ayarlarını biz değiştirmiyoruz). Yalnızca Windows için; seçim ve hash mantığı ayrıca sahte yerel sunucuyla test edildi. Bu projelere teşekkürler: [THIRD-PARTY.md](THIRD-PARTY.md). `install.sh` yalnızca kontrol eder.

## Masaüstü kısayolu (Windows)

```
powershell -ExecutionPolicy Bypass -File tools\create-shortcut.ps1
```

Masaüstüne ATG simgeli üç kısayol koyar: **ATG Panel** (temiz panel, ekranda başka bir şey yok), **ATG Panel Editör** (tasarım araçları) ve **ATG Panel (overlay)**. Panelde fareyi oynatınca iki saniyeliğine küçük bir **Düzenle** düğmesi çıkar (ya da **E** tuşu); editörde **Panele dön** geri götürür. İlk açılışta kısa bir kurulum sihirbazı editörde çalışır, sonra temiz panele geçersiniz. Panel konsol penceresi açmadan başlar ve kendi uygulama penceresinde açılır (Edge, Chrome veya Brave; sekme ve adres çubuğu yok); pencereyi kapatınca program da durur. Bu tarayıcılardan hiçbiri yoksa varsayılan tarayıcınıza düşer. Sabit bir adres kullanır (47821 portu, doluysa boş bir port), böylece tarayıcı ayarlarınızı hatırlar. Pencere ayrı bir tarayıcı profilidir, kendi gezintinize dokunmaz. Gerçek sensörler için `-PresentMon "C:\Tools\PresentMon.exe" -Lhm http://127.0.0.1:8085/data.json` ekleyin. Kapatmak için `tools\stop-panel.ps1`, kaldırmak için `tools\remove-shortcut.ps1` (düzenleriniz korunur). Node kurulu değilse taşınabilir klasör için [docs/BUILD-EXE.md](docs/BUILD-EXE.md).

**Windows ile başlat (isteğe bağlı):** `powershell -ExecutionPolicy Bypass -File tools\autostart-on.ps1` Başlangıç klasörüne gizli bir kısayol koyar (oyun içi overlay için `-Overlay`, açılışta tarayıcıyı açmak için `-OpenBrowser`). Kapatmak için `tools\autostart-off.ps1`.

Tema galerisi sitesi (GitHub Pages): `docs-site/`, `.github/workflows/pages.yml` ile yayınlanır.

## Performans (ölçüldü, dürüst)

Linux masaüstünde başsız (headless) Chrome ile ölçüldü (yazılımsal çizim, GPU yok), panel sayfası 60 saniye açık, canlı mod, **tek CPU çekirdeğinin** ortalama yükü. Oyun makinesinde GPU hızlandırmalı gerçek Chrome farklı çıkar, aynı anda çalışan oyun da tabloyu değiştirir; bunları kabaca sayılar olarak alın:

| Yerleşim | Tüm efektler | Düşük güç modu |
|---|---|---|
| 800x480 Gamer HUD | tek çekirdeğin yaklaşık %13'ü | yaklaşık %1 |
| 1920x1080 Command Center | tek çekirdeğin yaklaşık %9'u | yaklaşık %1 |

*Düşük güç modu* (editör, *Görünüm* sayfası; tarayıcıda saklanır) hareketli arka planı, parlamayı ve bulanıklığı kapatır, saniyede bir yerine 2 saniyede bir günceller. **Oyun içi overlay'de varsayılan olarak açıktır.** Bellek kullanımı yaklaşık 2-3 MB JavaScript yığını. Ölçülmedi: GPU yükü ve Electron overlay'in kendisi.

## Rakiplerle dürüst karşılaştırma

Yukarıdaki İngilizce tabloya bakın. Özet: derin teşhis ve ayrıntılı sensör için **AIDA64** (binlerce sensör, stres testi) ve **HWiNFO** (en geniş sensör kapsamı), ekran kartı overclock'u ve olgun oyun içi OSD için **MSI Afterburner** daha güçlüdür. ATG Panel'in farkı: **ücretsiz, güzel tasarım editörü, oyun analizi ("neden takıldı?") ve Türkçe arayüz.** Sensörleri gerekirse LibreHardwareMonitor'dan okur.

## Güvenlik modeli

- Her şey bilgisayarınızda çalışır. Sunucu `--lan` vermedikçe yalnızca `127.0.0.1` adresini dinler.
- Her başlatmada rastgele bir token üretilir; API tokensiz isteği reddeder ve `Host` başlığı kontrol edilir (DNS rebinding hilelerini engeller).
- `--lan` ile panel ayrıca **gizli, salt okunur bir bağlantıda** sunulur. Yerel ağınızda bu bağlantıya sahip herkes panelinizi (sensör değerlerini) görebilir ama hiçbir şeyi değiştiremez; editör ağa asla sunulmaz. Paylaşımı durdurmak için programı kapatın.
- Program kapatmak panelin token'ını (`--lan` bağlantısında asla yoktur) ve paneldeki onayı ister, yalnızca Windows'ta çalışır ve Windows'un kendi süreçlerini reddeder.
- Dosyadan ve URL'den gelen yerleşimler temizlenir (renkler, kimlikler, widget tipleri, resimler).
- Panel **kendiliğinden hiçbir dış istek yapmaz**; telemetri ve güncelleme kontrolü yoktur. Yalnızca siz isterseniz internete çıkar: yardımcı indirme (PresentMon, LibreHardwareMonitor, Electron, OpenRGB; resmi sürüm sayfalarından, onayınızla), yazdığınız URL'den galeri yerleşimi içe aktarma ve kendi eklediğiniz Ekstralar (web sayfası, Twitch sohbeti, takvim `.ics` adresi).

## Dürüst sınırlar

- **Overlay:** oyun **borderless windowed** (çerçevesiz pencere) modunda olmalı; özel tam ekran (exclusive) oyunlar overlay'i genelde gizler.
- **Anti-cheat:** bazı online oyunlar overlay ya da PresentMon sevmez. Kullanım sorumluluğu size aittir; oyunun kurallarına bakın.
- Telefon bağlantısı yalnızca URL'dir (QR kod yok). Hava durumu ve çalan müzik widget'ı bilerek yoktur.
- XMP/EXPO uyarısı bazı sistemlerde yanlış alarm verebilir (Windows hızları farklı bildirir).
- Tüm eşikler (uyarılar, soğutma kontrolü, darboğaz analizi) tahminidir ve Arka plan özellikleri > Soğutma kontrolü altında ayarlanabilir. Darboğaz ve takılma açıklamaları "büyük olasılıkla" der, "kesin" demez.
- Bazı kasa ekranları yalnızca üreticinin yazılımıyla çalışır; ATG Panel normal ekran olarak görünen ekranları hedefler.
- Oyuna özel profil ve otomatik oturum için oyunun algılanması PresentMon ister.

## Galeriye tema katkısı

1. Bir yerleşim tasarlayın ve **Export** ile `.json` dosyasını alın.
2. Bu deponun `gallery/` klasörüne ekleyin ve `gallery/index.json` içine bir satır yazın:
   ```json
   [{ "name": "Neon Ring", "author": "adiniz", "file": "neon-ring.json" }]
   ```
3. Pull request açın. Resimleri küçük tutun (1 MB altı) ve kişisel hiçbir şey eklemeyin.

Galeri yerleşimini kullanmak için ham URL'yi **Gallery (Galeri)** sekmesine yapıştırın (örnek: `https://raw.githubusercontent.com/atg06/atg-panel/main/gallery/neon-ring.json`).

## Geliştirme

```
npm test        # node --test   (donanım gerekmez)
```

## Lisans
Apache-2.0. ATG imzasıyla yapıldı.
