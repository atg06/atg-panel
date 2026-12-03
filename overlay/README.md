# ATG Panel overlay (experimental)

Shows your panel as a transparent, click-through window above your game.

**Not tested on real games yet.** Treat it as a starting point.

## Setup
```
cd overlay
npm install
cd ..
node bin/atg-panel.js --overlay --presentmon PATH_TO_PresentMon.exe
```
`--overlay` runs `npx electron overlay/main.js <url>?panel=1&overlay=1`.

Use the "Overlay 1080p (transparent)" screen in the editor for your layout.

## Notes
- Your game must run in **borderless windowed** mode. Exclusive fullscreen hides overlays.
- Ctrl+Alt+O shows or hides the overlay.
- Only 127.0.0.1 URLs are loaded. Navigation away is blocked.
- Some anti-cheat systems dislike overlays. Check the game's rules. This tool only draws its own window; it does not touch game memory.

## Getting back to the normal panel window

The overlay is click-through, so there are four ways back (all **not tested on real Windows yet**, the logic is unit-tested):

1. The **Panel | In game** switch at the top of the ATG Panel window (it shows `Now: Panel window` / `Now: In game`).
2. **Ctrl+Alt+P** anywhere, also inside a game.
3. The **tray icon** near the clock: right click, then *Back to the panel*, *Close the overlay*, *Move the position* or *Quit*.
4. Rest the mouse in the **top-right corner** of the screen for one second, a small *Back to the panel* button appears and takes clicks for 6 seconds.

For the first 8 seconds after the overlay starts it shows a small card with the Ctrl+Alt+P hint. Closing the overlay opens the panel window again.
Other keys: Ctrl+Alt+O show/hide, Ctrl+Alt+E move mode. The keys are listed once in `overlay/keys.js` and checked for duplicates and reserved Windows combinations in `test/overlay.test.mjs`.

Electron is not bundled. Install it once with `npm i -g electron`. The switch uses `npx --no-install electron`, so nothing is downloaded behind your back.
