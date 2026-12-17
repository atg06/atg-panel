#!/usr/bin/env node
// Builds a portable folder (no Node install needed on the target PC): app files + node.exe + a hidden-window launcher.
// Usage:  node tools/make-portable.mjs "C:\path\to\node.exe" [output folder]     (download node.exe yourself from https://nodejs.org/dist/ , "win-x64/node.exe")
// Output: dist/atg-panel-portable/ (or the given folder)  (+ <folder>.zip next to it if the system `tar` can write zip, e.g. Windows 10+)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nodeExe = process.argv[2];
if (!nodeExe || !fs.existsSync(nodeExe)) { console.error('Give the path to a Windows node.exe / node.exe yolunu verin.\n  node tools/make-portable.mjs "C:\\path\\node.exe"\nOfficial: https://nodejs.org/dist/ (win-x64/node.exe, v18+)'); process.exit(1); }
const out = path.resolve(process.argv[3] || path.join(root, 'dist', 'atg-panel-portable'));
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const skip = new Set(['node_modules', path.join('assets', 'screens')]);   // README screenshots are not needed at runtime (same as installer/build.ps1)
const copy = (a, b, rel) => { if (skip.has(rel)) return; const s = fs.statSync(a); if (s.isDirectory()) { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) copy(path.join(a, f), path.join(b, f), path.join(rel, f)); } else fs.copyFileSync(a, b); };
// tools/ is needed at runtime: the server imports tools/fetch-tools.mjs (Helpers page) and runs toast.ps1, tray.ps1, grant.ps1, fan.ps1.
for (const d of ['bin', 'src', 'ui', 'gallery', 'assets', 'overlay', 'tools', 'docs', 'package.json', 'README.md', 'LICENSE', 'THIRD-PARTY.md', 'CHANGELOG.md']) { const p = path.join(root, d); if (fs.existsSync(p)) copy(p, path.join(out, d), d); }
fs.copyFileSync(nodeExe, path.join(out, 'node.exe'));
fs.writeFileSync(path.join(out, 'ATG Panel.bat'), '@echo off\r\ncd /d "%~dp0"\r\nif exist "ATG Panel.exe" (start "" "ATG Panel.exe" & exit /b)\r\nnode.exe bin\\atg-panel.js %*\r\n');
fs.writeFileSync(path.join(out, 'ATG Panel (no window).vbs'), 'Set fso = CreateObject("Scripting.FileSystemObject")\r\nd = fso.GetParentFolderName(WScript.ScriptFullName)\r\nIf fso.FileExists(d & "\\ATG Panel.exe") Then\r\n  CreateObject("WScript.Shell").Run """" & d & "\\ATG Panel.exe""", 0, False\r\nElse\r\n  CreateObject("WScript.Shell").Run "cmd /c cd /d """ & d & """ && node.exe bin\\atg-panel.js", 0, False\r\nEnd If\r\n');
fs.writeFileSync(path.join(out, 'READ-ME-FIRST.txt'), 'ATG Panel (portable)\r\n\r\nEN: Double-click "ATG Panel.bat" (shows a console) or "ATG Panel (no window).vbs" (hidden; stop it via Task Manager > node.exe).\r\nTR: "ATG Panel.bat" (konsol acar) veya "ATG Panel (no window).vbs" (gizli; Gorev Yoneticisi > node.exe ile kapatin) dosyasina cift tiklayin.\r\n\r\nOptional: PresentMon and LibreHardwareMonitor, see README.md.\r\n');
console.log('Folder ready / klasor hazir:', out);
const zip = out + '.zip'; fs.rmSync(zip, { force: true });
const z = spawnSync('tar', ['-a', '-c', '-f', zip, '-C', path.dirname(out), path.basename(out)], { stdio: 'ignore' });
// GNU tar (Linux) has no zip format: it may exit 0 but write a tar file. Keep only a real zip (starts with "PK").
const isZip = z.status === 0 && fs.existsSync(zip) && fs.readFileSync(zip).subarray(0, 2).toString() === 'PK';
if (!isZip) fs.rmSync(zip, { force: true });
console.log(isZip ? 'Zip ready / zip hazir: ' + zip : 'Zip not created (no zip-capable tar): zip the folder yourself. / Klasoru kendiniz zipleyin.');
