# Third-party software / Üçüncü taraf yazılımlar

ATG Panel does not bundle these. The Helpers page (or `install.ps1` for PresentMon and LibreHardwareMonitor) can download them for you from their official release pages, only after you agree.
ATG Panel bunları pakete dahil etmez. Yardımcılar sayfası (PresentMon ve LibreHardwareMonitor için `install.ps1` de) yalnızca onayınızla, resmi sürüm sayfalarından indirebilir.

| Project | What we use it for / Ne için | License / Lisans | Link |
|---|---|---|---|
| Intel PresentMon | Real FPS, frame times, 1% / 0.1% lows | MIT | https://github.com/GameTechDev/PresentMon |
| LibreHardwareMonitor | CPU temperature, fans, voltages, AMD/Intel GPU (via its web server) | MPL-2.0 | https://github.com/LibreHardwareMonitor/LibreHardwareMonitor |
| NVIDIA `nvidia-smi` | NVIDIA GPU values (ships with the driver, not downloaded by us) | NVIDIA driver license | https://www.nvidia.com/Download/index.aspx |
| Electron (optional overlay) | Transparent always-on-top overlay (Helpers page download, checked against its `SHASUMS256.txt`) | MIT | https://github.com/electron/electron |
| OpenRGB (optional) | RGB lights of every brand (SDK server); off by default | GPL-2.0 | https://codeberg.org/OpenRGB/OpenRGB |

Thank you to the authors and contributors of these projects. ATG Panel is not affiliated with or endorsed by them.
Bu projelerin yazarlarına ve katkıcılarına teşekkürler. ATG Panel onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır.

Each project keeps its own license; read it at the link above before redistributing.

## Fonts and artwork / Yazı tipleri ve görseller

- **No fonts are bundled or downloaded.** The panel and editor use your system fonts (system-ui, Segoe UI, Roboto, Trebuchet MS, etc.). It never loads fonts from the internet.
- The **ATG logo, wordmark and the handwritten "atg" signature are original artwork**, drawn as pen strokes by `assets/build_logo.py` (Apache-2.0, same as the project).
- Small text in the badge and social-preview images (not in the panel) was converted to outlines using **Inter** (SIL Open Font License 1.1, https://github.com/rsms/inter). Only the outlines are in the images; no font file is shipped.

- **Hiçbir yazı tipi pakete eklenmez ve indirilmez.** Panel ve editör sistem yazı tiplerinizi kullanır; internetten yazı tipi yüklemez.
- **ATG logosu, yazısı ve el yazısı "atg" imzası özgün çalışmadır**, `assets/build_logo.py` ile kalem darbeleri olarak çizilmiştir (proje ile aynı Apache-2.0 lisansı).
- Rozet ve sosyal önizleme görsellerindeki küçük yazılar (panelde değil) **Inter** (SIL Open Font License 1.1) ile çizgiye çevrilmiştir. Görsellerde yalnızca çizgiler vardır; yazı tipi dosyası dağıtılmaz.

## PC Care / PC Bakım

No third-party code. Ideas only from Bulk Crap Uninstaller (Apache-2.0), winutil (MIT), BleachBit (GPL-3.0, ideas only), Optimizer by hellzerg (GPL-3.0, ideas only) and Microsoft PC Manager (feature list only).
