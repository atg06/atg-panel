#!/usr/bin/env node
// Builds a portable folder (no Node install needed on the target PC): app files + node.exe + a hidden-window launcher.
// Usage:  node tools/make-portable.mjs "C:\path\to\node.exe"      (download node.exe yourself from https://nodejs.org/dist/ , "win-x64/node.exe")
// Output: dist/atg-panel-portable/   (+ dist/atg-panel-portable.zip if the system `tar` can write zip, e.g. Windows 10+)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nodeExe = process.argv[2];
if (!nodeExe || !fs.existsSync(nodeExe)) { console.error('Give the path to a Windows node.exe / node.exe yolunu verin.\n  node tools/make-portable.mjs "C:\\path\\node.exe"\nOfficial: https://nodejs.org/dist/ (win-x64/node.exe, v18+)'); process.exit(1); }
const out = path.join(root, 'dist', 'atg-panel-portable');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const copy = (a, b) => { const s = fs.statSync(a); if (s.isDirectory()) { fs.mkdirSync(b, { recursive: true }); for (const f of fs.readdirSync(a)) if (f !== 'node_modules') copy(path.join(a, f), path.join(b, f)); } else fs.copyFileSync(a, b); };
for (const d of ['bin', 'src', 'ui', 'gallery', 'assets', 'overlay', 'package.json', 'README.md', 'LICENSE']) { const p = path.join(root, d); if (fs.existsSync(p)) copy(p, path.join(out, d)); }
fs.copyFileSync(nodeExe, path.join(out, 'node.exe'));
fs.writeFileSync(path.join(out, 'ATG Panel.bat'), '@echo off\r\ncd /d "%~dp0"\r\nnode.exe bin\\atg-panel.js %*\r\n');
fs.writeFileSync(path.join(out, 'ATG Panel (no window).vbs'), 'Set fso = CreateObject("Scripting.FileSystemObject")\r\nd = fso.GetParentFolderName(WScript.ScriptFullName)\r\nCreateObject("WScript.Shell").Run "cmd /c cd /d """ & d & """ && node.exe bin\\atg-panel.js", 0, False\r\n');
fs.writeFileSync(path.join(out, 'READ-ME-FIRST.txt'), 'ATG Panel (portable)\r\n\r\nEN: Double-click "ATG Panel.bat" (shows a console) or "ATG Panel (no window).vbs" (hidden; stop it via Task Manager > node.exe).\r\nTR: "ATG Panel.bat" (konsol acar) veya "ATG Panel (no window).vbs" (gizli; Gorev Yoneticisi > node.exe ile kapatin) dosyasina cift tiklayin.\r\n\r\nOptional: PresentMon and LibreHardwareMonitor, see README.md.\r\n');
console.log('Folder ready / klasor hazir:', out);
const z = spawnSync('tar', ['-a', '-c', '-f', path.join(root, 'dist', 'atg-panel-portable.zip'), '-C', path.join(root, 'dist'), 'atg-panel-portable'], { stdio: 'ignore' });
console.log(z.status === 0 ? 'Zip ready / zip hazir: dist/atg-panel-portable.zip' : 'Zip not created (no zip-capable tar): zip the folder yourself. / Klasoru kendiniz zipleyin.');
