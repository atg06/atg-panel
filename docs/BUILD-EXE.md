# Making ATG Panel run without installing Node / Node kurmadan çalıştırmak

**Status / Durum:** none of this has been run on real Windows yet. Not tested. / Hiçbiri gerçek Windows'ta denenmedi.

## Option A: portable folder (recommended, simple) / Taşınabilir klasör (önerilen)

Needs no code changes and no extra packages.
Kod değişikliği ve ek paket gerektirmez.

1. Download `node.exe` (win-x64, v18 or newer) from <https://nodejs.org/dist/> / <https://nodejs.org/dist/> adresinden `node.exe` indirin.
2. In the project folder / proje klasöründe:
   ```
   node tools/make-portable.mjs "C:\path\to\node.exe"
   ```
3. Result / Sonuç: `dist/atg-panel-portable/` (and `dist/atg-panel-portable.zip` if your `tar` can write zips; Windows 10+ usually can).
   Double-click `ATG Panel.bat`, or `ATG Panel (no window).vbs` for a hidden start.
   Çift tıklayın: `ATG Panel.bat` veya penceresiz `ATG Panel (no window).vbs`.

The layout step was checked on Linux with a stand-in file; the launcher files were not run on Windows. / Klasör düzeni Linux'ta sahte bir dosyayla denendi; başlatıcılar Windows'ta çalıştırılmadı.

## Option B: single `.exe` with Node SEA (experimental) / Tek `.exe` (deneysel)

Node 20+ can embed a script into a copy of `node.exe` ("Single Executable Applications", <https://nodejs.org/api/single-executable-applications.html>). It does **not** work out of the box here:

- the app is ES modules and reads `ui/index.html` and `gallery/` from disk, but SEA wants **one CommonJS file** and embeds extra files only as "assets" read through `node:sea`;
- so you must first bundle `bin/atg-panel.js` + `src/server.js` to one CJS file (for example with `esbuild`) and change the code that reads `ui/index.html` to read the embedded asset;
- then: `node --experimental-sea-config sea-config.json`, copy `node.exe`, and inject the blob with `npx postject app.exe NODE_SEA_BLOB sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2` (see the Node page above for the exact current steps).

Because of those code changes we did **not** ship Option B. If you try it, expect some trial and error; also note that an unsigned `.exe` may trigger Windows SmartScreen / antivirus warnings, and the Electron overlay cannot be embedded this way.

Kod değişikliği gerektirdiği için B seçeneğini hazır sunmadık; denerseniz biraz deneme-yanılma gerekir. İmzasız `.exe` Windows SmartScreen/antivirüs uyarısı verebilir; Electron overlay bu yolla gömülemez.
