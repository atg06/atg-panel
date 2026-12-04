# Changelog

## 0.1.1 — first release

0.1.0 was tagged but never published: its installer build stopped on a test hang. 0.1.1 is the same code plus these fixes:

- Tests no longer hang on Windows, and they run on Node 20 there too.
- CI and release jobs now stop after a time limit instead of running for hours.
- Release notes show only the released version's changes.

What is new in this first release:

- **Sensor service:** one Windows permission (one UAC prompt) installs a small service that runs at sign-in with administrator rights.
  - After that, temperatures, fan speeds and voltages work without further prompts.
  - The service runs from `Program Files\ATG Panel\sensors`, which only administrators can change.
  - It uses LibreHardwareMonitorLib directly, so the LibreHardwareMonitor window and its web server are no longer needed.
- **FPS without admin:** the same permission adds you to Windows' "Performance Log Users" group, which PresentMon needs. It takes effect after signing out and back in.
- **Program list fixed on PCs without the performance-counter WMI class:** these PCs reported "Invalid class" and the list stayed empty. CPU %, RAM and disk rate now come from two Win32_Process samples.
- LibreHardwareMonitor releases are not code-signed, so its download is now accepted when it matches GitHub's SHA-256 digest.
- Panel CPU temperature now prefers "CPU Package". The fan value is the CPU fan, not the pump.
- Helpers page: tells you when the PawnIO driver is missing (CPU temperature, motherboard fans) and links to pawnio.eu. ATG Panel does not install drivers silently.
- **Fan and RGB control are turned off by default:**
  - "Automatic" also handed the graphics card back its zero-rpm mode, which looked like stopped fans.
  - Without the SMBus driver, OpenRGB reached only some devices and the lights went dark.
  - Both will come back with per-device control, curves and a preview. Until then you can turn them on with `ATG_FAN_CONTROL=1` / `ATG_RGB_CONTROL=1` at your own risk.
- New design: graphite surfaces, one signal colour, grouped navigation. The case-screen themes themselves did not change.
- New per-user installer without Inno Setup (`installer/install-local.ps1`), with an entry in Windows "Apps" and an uninstaller that also removes the sensor service.

## Earlier — big feature round

- **Monitoring page** (opens first): CPU and GPU cards (load, temperature, clock, fan, power, busiest program), RAM in GB, network with live graphs, every drive, a sortable program table (CPU, GPU, RAM, disk, connections) and a system card with driver version and a saveable report. Programs can be ended after a confirmation; Windows' own processes are protected.
- **Games page**: per-game history (average FPS, 1% low, time below 30 FPS, total / average / longest session, peak temperatures, FPS + temperature chart per session, last 30 games).
- **Benchmark**: start/stop from the Games page or Ctrl+Alt+B in game; average FPS, 1% and 0.1% lows from every frame.
- **In-game overlay**: pick what it shows (FPS, lows, frame time, GPU/CPU temperature, load, clock, power, VRAM, RAM, download, battery, time played, clock) and an optional frame-time graph. Opens and closes by itself with the game.
- **Two new themes** in the style of popular sensor panels: Dark HUD and White cards, with their own 1920×480 and 800×480 layouts. CPU / GPU names are read from the PC.
- **Extras** for the case screen: pictures / GIF / video slideshow, web page, app shortcuts, stopwatch, notes, Twitch chat (no login), calendar (own events and Google/Outlook .ics). A full panel gets a second page that switches by itself or on a tap.
- **Lights and fans**: RGB for every brand OpenRGB supports (OpenRGB SDK Server); fan presets through LibreHardwareMonitorLib (admin, never below 30 %, back to automatic at GPU 85 °C / CPU 90 °C).
- **Alerts**: Windows notification and "only after N seconds" for any rule; temperature icon next to the clock (tray).
- Theme files can be shared from the Themes page. GPU warnings now 85 °C (yellow) / 90 °C (red); 80 °C counts as normal.
- No separate installs: Electron (overlay window) and OpenRGB (lights) are now installed by the Helpers step with the other tools, from their official release pages. Electron is checked against its published SHA-256; OpenRGB publishes no checksum or signature, so only its official Codeberg https origin is checked. OpenRGB is started in the background when lights are changed.
- Not yet tested on real Windows: tray icon, notifications, fans, OpenRGB, program shortcuts, ending programs, overlay hotkeys.

## 0.1.0-beta
- First public beta: designer, themes and palettes, live sensors (CPU/RAM/GPU via nvidia-smi), PresentMon FPS and 1% / 0.1% lows, LibreHardwareMonitor sensors.
- Templates for case screens (round AIO, small USB displays down to 240x240), 1080p / 1440p / 4K / portrait monitors and corner overlays; fit layout to any screen.
- Session summary, before/after comparison, share card, bottleneck and cooling checks, stutter culprit card, running programs, alerts, per-game profiles.
- In-game overlay position (Electron, untested), second-monitor button, read-only LAN page for phones.
- English / Turkish interface, Helpers & Check page, first-run wizard, in-app helper download (asks first).
- Opens as a clean panel by default; `--edit`, the Edit button or the E key open the editor, which has a left menu and an "Advanced" section on each page.
- No weather, QR or music widgets, by design. No telemetry.
- Not yet tested on real Windows hardware (see README, Honest limits).

## Unreleased
- Panel | In game switch in the top bar with a clear "Now:" label; Ctrl+Alt+P, tray icon menu and top-right hot corner lead back to the panel window; overlay exit opens the panel again.
