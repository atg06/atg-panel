# Making ATG Panel run without installing Node / Node kurmadan çalıştırmak

## Option A: portable folder (recommended, simple) / Taşınabilir klasör (önerilen)

Needs no code changes and no extra packages.
Kod değişikliği ve ek paket gerektirmez.

1. Download `node.exe` (win-x64, v18 or newer) from <https://nodejs.org/dist/> / <https://nodejs.org/dist/> adresinden `node.exe` indirin.
2. In the project folder / proje klasöründe:
   ```
   node tools/make-portable.mjs "C:\path\to\node.exe"
   ```
   An optional second argument is the output folder / isteğe bağlı ikinci argüman çıktı klasörüdür.
3. Result / Sonuç: `dist/atg-panel-portable/` (and `dist/atg-panel-portable.zip` if your `tar` can write zips; Windows 10+ usually can).
   Double-click `ATG Panel.bat`, or `ATG Panel (no window).vbs` for a hidden start.
   Çift tıklayın: `ATG Panel.bat` veya penceresiz `ATG Panel (no window).vbs`.

The test suite (`test/cli-portable.test.mjs`) builds the folder on Linux with the test's own `node` as `node.exe`, starts `bin/atg-panel.js` from it and loads the page; the `.bat` / `.vbs` launchers were not run on Windows. / Test, klasörü Linux'ta kurar, içindeki `bin/atg-panel.js`'i başlatır ve sayfayı yükler; `.bat` / `.vbs` başlatıcılar Windows'ta çalıştırılmadı.

## Option B: single `.exe` with Node SEA (experimental) / Tek `.exe` (deneysel)

Node 20+ can embed a script into a copy of `node.exe` ("Single Executable Applications", <https://nodejs.org/api/single-executable-applications.html>). It does **not** work out of the box here:

- the app is ES modules and reads `ui/index.html` and `gallery/` from disk, but SEA wants **one CommonJS file** and embeds extra files only as "assets" read through `node:sea`;
- so you must first bundle `bin/atg-panel.js` + `src/server.js` to one CJS file (for example with `esbuild`) and change the code that reads `ui/index.html` to read the embedded asset;
- then: `node --experimental-sea-config sea-config.json`, copy `node.exe`, and inject the blob with `npx postject app.exe NODE_SEA_BLOB sea-prep.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2` (see the Node page above for the exact current steps).

Because of those code changes we did **not** ship Option B. If you try it, expect some trial and error; also note that an unsigned `.exe` may trigger Windows SmartScreen / antivirus warnings, and the Electron overlay cannot be embedded this way.

Kod değişikliği gerektirdiği için B seçeneğini hazır sunmadık; denerseniz biraz deneme-yanılma gerekir. İmzasız `.exe` Windows SmartScreen/antivirüs uyarısı verebilir; Electron overlay bu yolla gömülemez.
