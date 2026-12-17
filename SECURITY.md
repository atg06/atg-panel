# Security policy / Güvenlik politikası

## Reporting a vulnerability / Açık bildirme

Please **do not open a public issue** for security problems. Use GitHub's private reporting: *Security → Report a vulnerability* on this repository. Describe what you found, how to reproduce it and which version. I will answer as soon as I can and credit you if you wish.

Güvenlik sorunları için **herkese açık issue açmayın**. Bu deponun *Security → Report a vulnerability* özelliğiyle özel bildirim yapın; ne bulduğunuzu, nasıl yeniden üretileceğini ve sürümü yazın.

## Scope / Kapsam

In scope / kapsamda:
- **Local server** (`127.0.0.1`): per-run token, `Host` header check, path handling, anything that lets a web page or another user on the PC read or change the panel.
- **LAN mode** (`--lan`): the read-only link must never allow changes and must never serve the editor or the helper-install endpoints.
- **Imports:** layouts from files or URLs must be sanitised (colours, ids, widget types, images).
- **Helper download** (PresentMon, LibreHardwareMonitor, Electron, OpenRGB): official release pages only, SHA-256 checks (OpenRGB publishes none), Windows signature check for PresentMon, safe zip extraction.
- **Electron overlay:** must only load `127.0.0.1` and block navigation.

Out of scope / kapsam dışı: problems in PresentMon, LibreHardwareMonitor, Electron or Windows themselves (report those upstream); anyone who already has full control of your PC; the LAN link being seen by people you gave it to.

## Design facts / Tasarım gerçekleri

- No telemetry, no accounts, no automatic update check. The panel goes online only when you confirm a helper download, import a layout from a URL, or add an online Extra yourself (web page, Twitch chat, calendar `.ics` address).
- The panel never runs commands you type. It can end a program (Windows only) after a confirmation in the panel, only with the local token, never from the `--lan` link, and never Windows' own processes.
- Telemetri yok, hesap yok, otomatik güncelleme denetimi yok. Panel yalnızca siz bir yardımcı indirmeyi onaylarsanız, URL'den yerleşim içe aktarırsanız ya da çevrimiçi bir Ekstra eklerseniz (web sayfası, Twitch sohbeti, takvim `.ics` adresi) internete çıkar.
- Panel yazdığınız komutları asla çalıştırmaz. Bir programı (yalnızca Windows'ta) paneldeki onaydan sonra, yalnızca yerel token ile kapatabilir; `--lan` bağlantısından asla, Windows'un kendi süreçlerini asla.
- This is a **beta**; real-Windows paths are still being tested.
