# Third-party software / Üçüncü taraf yazılımlar

ATG Panel does not bundle these. The optional installer (`install.ps1`) can download them for you, only after you agree.
ATG Panel bunları pakete dahil etmez. İsteğe bağlı kurulum betiği (`install.ps1`) yalnızca onayınızla indirebilir.

| Project | What we use it for / Ne için | License / Lisans | Link |
|---|---|---|---|
| Intel PresentMon | Real FPS, frame times, 1% / 0.1% lows | MIT | https://github.com/GameTechDev/PresentMon |
| LibreHardwareMonitor | CPU temperature, fans, voltages, AMD/Intel GPU (via its web server) | MPL-2.0 | https://github.com/LibreHardwareMonitor/LibreHardwareMonitor |
| NVIDIA `nvidia-smi` | NVIDIA GPU values (ships with the driver, not downloaded by us) | NVIDIA driver license | https://www.nvidia.com/Download/index.aspx |
| Electron (optional overlay) | Transparent always-on-top overlay, installed by you via `npx electron` | MIT | https://github.com/electron/electron |

Thank you to the authors and contributors of these projects. ATG Panel is not affiliated with or endorsed by them.
Bu projelerin yazarlarına ve katkıcılarına teşekkürler. ATG Panel onlarla bağlantılı değildir ve onlar tarafından onaylanmamıştır.

Each project keeps its own license; read it at the link above before redistributing.

## Fonts and artwork / Yazı tipleri ve görseller

- **No fonts are bundled or downloaded.** The panel and editor use your system fonts (system-ui, Segoe UI, Roboto, Trebuchet MS, etc.). It never loads fonts from the internet.
- The **ATG logo, wordmark and the handwritten "atg" signature are original artwork**, drawn as pen strokes by `assets/build_logo.py` (MIT, same as the project).
- Small text in the badge and social-preview images (not in the panel) was converted to outlines using **Inter** (SIL Open Font License 1.1, https://github.com/rsms/inter). Only the outlines are in the images; no font file is shipped.

- **Hiçbir yazı tipi pakete eklenmez ve indirilmez.** Panel ve editör sistem yazı tiplerinizi kullanır; internetten yazı tipi yüklemez.
- **ATG logosu, yazısı ve el yazısı "atg" imzası özgün çalışmadır**, `assets/build_logo.py` ile kalem darbeleri olarak çizilmiştir (proje ile aynı MIT lisansı).
- Rozet ve sosyal önizleme görsellerindeki küçük yazılar (panelde değil) **Inter** (SIL Open Font License 1.1) ile çizgiye çevrilmiştir. Görsellerde yalnızca çizgiler vardır; yazı tipi dosyası dağıtılmaz.
