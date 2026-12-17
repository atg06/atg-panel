// Windows scripts (tools/*.ps1, installer/*) checked without a real Windows PC.
// Static checks always run. The "pwsh:" tests run the real scripts with PowerShell (pwsh 7 or Windows PowerShell 5.1) when one
// is installed, with Windows-only parts (COM shortcuts, CIM, Start-Process, special folders) replaced by small fakes.
// What they cannot prove (WSH really starting node, Inno Setup really compiling, UAC) is listed as "not verified" in the report.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p));
const text = (p) => read(p).toString('utf8');
const PS1 = [...fs.readdirSync(path.join(root, 'tools')).filter((f) => f.endsWith('.ps1')).map((f) => 'tools/' + f),
  ...fs.readdirSync(path.join(root, 'installer')).filter((f) => f.endsWith('.ps1')).map((f) => 'installer/' + f), 'install.ps1'];

function findPwsh() {
  const c = [process.env.PWSH, 'pwsh', '/opt/pwsh/pwsh', process.platform === 'win32' ? 'powershell.exe' : null].filter(Boolean);
  for (const x of c) { try { const r = spawnSync(x, ['-NoProfile', '-NonInteractive', '-Command', '(Get-Process -Id $PID).Path'], { encoding: 'utf8', timeout: 30000 }); if (r.status === 0 && r.stdout.trim()) return r.stdout.trim(); } catch {} }
  return null;
}
const PWSH = findPwsh();
const ps = (name, fn) => test(name.replace(/^(OZ-\d{3}) /, '$1 pwsh: '), { skip: PWSH ? false : 'no PowerShell on this machine (not verified here)' }, fn);

// ---------- static checks ----------
test('OZ-002 every .ps1 is plain ASCII or UTF-8 with BOM (Windows PowerShell 5.1 reads BOM-less files as ANSI)', () => {
  for (const f of PS1) {
    const b = read(f), bom = b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf;
    assert.ok(bom || b.every((x) => x < 0x80), f + ' has non-ASCII bytes and no BOM');
  }
});
test('OZ-002 VBS launchers are written as Unicode, never ASCII (Turkish letters in paths)', () => {
  for (const f of ['tools/create-shortcut.ps1', 'tools/autostart-on.ps1']) {
    const lines = text(f).split('\n').filter((l) => /Set-Content\b.*\$vbs/.test(l));
    assert.ok(lines.length >= 1, f);
    for (const l of lines) { assert.match(l, /-Encoding Unicode\b/, f); assert.doesNotMatch(l, /-Encoding (ASCII|ascii|Default|OEM)\b/, f); }
  }
});
test('OZ-002 uninstall.ps1 does not write the app path into the ASCII .cmd file', () => {
  const l = text('tools/uninstall.ps1').split('\n').find((x) => /Set-Content.*atg-remove|Set-Content -Path \$t\b/.test(x));
  assert.ok(l); assert.doesNotMatch(l, /\$app/); assert.match(l, /%~1/);
});
test('OZ-002 build.ps1 looks in "Program Files (x86)" with ${env:ProgramFiles(x86)}', () => {
  const s = text('installer/build.ps1');
  assert.ok(s.includes('${env:ProgramFiles(x86)}\\Inno Setup 6\\ISCC.exe'));
  assert.ok(!/(?<!\{)\$env:ProgramFiles\(x86\)/.test(s), 'unbraced $env:ProgramFiles(x86) expands to "...Files(x86)"');
});
test('OZ-002 bundled node.exe is the real binary (process.execPath), not the first PATH hit (a shim)', () => {
  for (const f of ['installer/build.ps1', 'installer/install-local.ps1']) {
    const s = text(f); assert.ok(s.includes('process.execPath'), f); assert.ok(!/\(Get-Command node[^)]*\)\.Source/.test(s), f);
  }
});
test('OZ-002 stop-panel.ps1 never aborts a caller running with ErrorActionPreference=Stop, and also stops the overlay', () => {
  const s = text('tools/stop-panel.ps1');
  assert.match(s, /Stop-Process[^\n]*-ErrorAction SilentlyContinue/);
  assert.match(s, /electron\.exe/);
});
test('OZ-002 tray.ps1 frees the GDI icon handle on every redraw', () => {
  const s = text('tools/tray.ps1');
  assert.match(s, /DestroyIcon/); assert.match(s, /\$bmp\.Dispose\(\)/);
});
test('OZ-002 sensor-service.ps1 creates the output folder before the first write', () => {
  const s = text('tools/sensor-service.ps1');
  assert.ok(s.indexOf('New-Item -ItemType Directory -Path $Out') < s.indexOf("lhm-report.txt"));
});
test('OZ-002 Inno script: stable AppId, user name escaped, uninstall cleans up, referenced files are shipped', () => {
  const s = text('installer/atg-panel.iss');
  assert.match(s, /^AppId=\{\{6E0B7E64-3C1D-4D0B-9C7A-A7C4E2B1F0D9\}$/m, 'AppId must never change, or upgrades install side by side');
  assert.match(s, /^PrivilegesRequired=lowest$/m);
  assert.ok(!s.includes("'{username}'"), '{username} inside a single-quoted PowerShell string breaks on O\'Neil');
  assert.match(s, /function PsUser\(Param: String\): String;[\s\S]*StringChangeEx\(Result, '''', '''''', True\)/);
  const un = s.split('[UninstallRun]')[1].split('\n[')[0];
  assert.match(un, /tools\\uninstall\.ps1"" -FromSetup/);
  assert.match(un, /-ExecutionPolicy Bypass/);
  // every {app}\... file the script starts or shows must be put into dist\app by build.ps1
  const build = text('installer/build.ps1'), dirs = /foreach \(\$d in @\(([^)]*)\)\)/.exec(build)[1];
  for (const m of s.matchAll(/\{app\}\\([\w.\-]+(?:\\[\w.\-]+)*)/g)) {
    const rel = m[1], top = rel.split('\\')[0];
    if (rel === 'launch.vbs') { assert.match(build, /launch\.vbs/); assert.ok(fs.existsSync(path.join(root, 'installer', 'launch.vbs'))); continue; }
    if (!rel.includes('\\')) continue;
    assert.ok(dirs.includes(`'${top}'`), rel + ' is not copied by build.ps1');
    assert.ok(fs.existsSync(path.join(root, ...rel.split('\\'))), rel + ' does not exist');
  }
  // install-local.ps1 must ship the same folders as build.ps1 (same result as setup.exe)
  assert.equal(/foreach \(\$d in @\(([^)]*)\)\)/.exec(text('installer/install-local.ps1'))[1], dirs);
});
test('OZ-002 launch.vbs re-quotes pass-through arguments that contain spaces', () => {
  const s = text('installer/launch.vbs');
  assert.match(s, /InStr\(y, " "\) > 0/); assert.match(s, /y = """" & y & """"/); assert.match(s, /a = a & " " & y/);
});
test('OZ-002 install.sh has no shell syntax errors', { skip: spawnSync('bash', ['--version']).status === 0 ? false : 'no bash' }, () => {
  const r = spawnSync('bash', ['-n', path.join(root, 'install.sh')], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
});

// ---------- PowerShell runs ----------
ps('OZ-002 every .ps1 parses without syntax errors', () => {
  const list = PS1.map((f) => "'" + path.join(root, f).replace(/'/g, "''") + "'").join(',');
  const cmd = `$bad = 0; foreach ($f in @(${list})) { $t = $null; $e = $null; [void][System.Management.Automation.Language.Parser]::ParseFile($f, [ref]$t, [ref]$e); foreach ($x in $e) { $bad++; Write-Output ($f + ':' + $x.Extent.StartLineNumber + ' ' + $x.Message) } }; exit $bad`;
  const r = spawnSync(PWSH, ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

// A fake Windows user profile with spaces, Turkish letters and an apostrophe, and a copy of the app inside it.
function sandbox() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'atg-win-'));
  const home = path.join(base, "Ömer Çağlar'ın PC"), app = path.join(home, 'İndirilenler', 'atg panel şğü');
  const dirs = { Desktop: path.join(home, 'OneDrive', 'Masaüstü'), Startup: path.join(home, 'Start Menu', 'Startup'), Programs: path.join(home, 'Start Menu', 'Programs') };
  for (const d of [...Object.values(dirs), path.join(app, 'tools'), path.join(app, 'bin'), path.join(app, 'assets'), path.join(home, 'AppData', 'Local'), path.join(home, 'Temp'), path.join(base, 'ProgramFiles')]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(app, 'bin', 'atg-panel.js'), '');
  fs.writeFileSync(path.join(app, 'assets', 'atg-panel.ico'), 'ico');
  return { base, home, app, dirs };
}
// Copies the scripts into a sandbox app folder. The only change: [Environment]::GetFolderPath(x) -> (TestFolder x), because
// .NET has no Desktop/Startup folders on Linux. Everything else runs as written.
function install(sb, appDir = sb.app) {
  fs.mkdirSync(path.join(appDir, 'tools'), { recursive: true }); fs.mkdirSync(path.join(appDir, 'bin'), { recursive: true });
  fs.writeFileSync(path.join(appDir, 'bin', 'atg-panel.js'), ''); fs.mkdirSync(path.join(appDir, 'assets'), { recursive: true }); fs.writeFileSync(path.join(appDir, 'assets', 'atg-panel.ico'), 'ico');
  for (const f of fs.readdirSync(path.join(root, 'tools')).filter((x) => x.endsWith('.ps1'))) {
    fs.writeFileSync(path.join(appDir, 'tools', f), text('tools/' + f).replace(/\[Environment\]::GetFolderPath\(/g, '(TestFolder '));
  }
}
const HARNESS = String.raw`
param([string]$Script, [string]$ArgsJson)
$ErrorActionPreference = 'Stop'
$global:log = @()
if ($env:ATG_TEST_PF) { $env:ProgramFiles = $env:ATG_TEST_PF }   # Windows PowerShell 5.1 resets ProgramFiles to the real folder at start
function global:TestFolder([string]$n) { $v = [Environment]::GetEnvironmentVariable('ATG_TEST_' + $n); if (-not $v) { throw "no test folder $n" }; $v }
function global:New-Object { param([string]$ComObject, [Parameter(ValueFromRemainingArguments = $true)]$rest)
  if ($ComObject -eq 'WScript.Shell') {
    $o = [pscustomobject]@{}
    $o | Add-Member ScriptMethod CreateShortcut { param($p) $l = [pscustomobject]@{ FullName = $p; TargetPath = ''; Arguments = ''; WorkingDirectory = ''; IconLocation = ''; Description = '' }
      $l | Add-Member ScriptMethod Save { [IO.File]::WriteAllText($this.FullName, ($this | Select-Object FullName, TargetPath, Arguments, WorkingDirectory | ConvertTo-Json)) }; $l }
    return $o }
  if ($ComObject) { throw "COM $ComObject" }
  Microsoft.PowerShell.Utility\New-Object @rest }
function global:Get-CimInstance { param($ClassName, $Filter, $ErrorAction)
  $n = ([regex]'Name=''([^'']+)''').Match($Filter).Groups[1].Value
  @(Get-Content -Raw -Encoding UTF8 $env:ATG_TEST_PROCS | ConvertFrom-Json) | ForEach-Object { $_ } | Where-Object { $_.Name -eq $n } }
function global:Stop-Process { param($Id, [switch]$Force, $ErrorAction) [IO.File]::AppendAllText($env:ATG_TEST_LOG, ('kill ' + $Id + [Environment]::NewLine), [Text.UTF8Encoding]::new($false)) }
function global:Start-Process { param($FilePath, $ArgumentList, $WindowStyle, $Verb, [switch]$Wait) [IO.File]::AppendAllText($env:ATG_TEST_LOG, ('start ' + $FilePath + ' ' + (@($ArgumentList) -join ' ') + ' verb=' + $Verb + [Environment]::NewLine), [Text.UTF8Encoding]::new($false)) }
function global:Get-ScheduledTask { param($TaskName, $ErrorAction) if ($env:ATG_TEST_TASK) { [pscustomobject]@{ TaskName = $TaskName } } }
$a = @{}; if ($ArgsJson) { ($ArgsJson | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $a[$_.Name] = $_.Value } }
& $Script @a
`;
function runPs(sb, script, args = {}, extra = {}) {
  const h = path.join(sb.base, 'harness.ps1'); fs.writeFileSync(h, HARNESS);
  const procs = path.join(sb.base, 'procs.json'); if (!fs.existsSync(procs)) fs.writeFileSync(procs, '[]');
  const env = { ...process.env, HOME: sb.home, USERPROFILE: sb.home, LOCALAPPDATA: path.join(sb.home, 'AppData', 'Local'), TEMP: path.join(sb.home, 'Temp'), ProgramFiles: path.join(sb.base, 'ProgramFiles'), WINDIR: path.join(sb.base, 'Windows'), SystemRoot: path.join(sb.base, 'Windows'), POWERSHELL_TELEMETRY_OPTOUT: '1', POWERSHELL_UPDATECHECK: 'Off',
    ATG_TEST_PF: path.join(sb.base, 'ProgramFiles'), ATG_TEST_Desktop: sb.dirs.Desktop, ATG_TEST_Startup: sb.dirs.Startup, ATG_TEST_Programs: sb.dirs.Programs, ATG_TEST_PROCS: procs, ATG_TEST_LOG: path.join(sb.base, 'log.txt'), ...extra };
  const r = spawnSync(PWSH, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', h, script, JSON.stringify(args)], { encoding: 'utf8', env, timeout: 60000 });
  assert.equal(r.status, 0, script + '\n' + r.stdout + r.stderr);
  return r.stdout;
}
const lauDir = (sb) => path.join(sb.home, 'AppData', 'Local', 'ATG Panel');
function readVbs(p) { const b = fs.readFileSync(p); assert.ok(b[0] === 0xff && b[1] === 0xfe, p + ' must be UTF-16 LE with BOM'); return b.subarray(2).toString('utf16le'); }
const tree = (d) => { const out = []; const walk = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); out.push(path.relative(d, p) + (e.isDirectory() ? '/' : '=' + fs.readFileSync(p).toString('base64'))); if (e.isDirectory()) walk(p); } }; if (fs.existsSync(d)) walk(d); return out.sort(); };

ps('OZ-002 create-shortcut.ps1 under a Turkish user name: launchers keep the exact path, running twice changes nothing', () => {
  const sb = sandbox(); install(sb);
  runPs(sb, path.join(sb.app, 'tools', 'create-shortcut.ps1'), { PresentMon: 'C:\\Program Files\\Present Mon\\PresentMon.exe', Lhm: 'http://127.0.0.1:8085/data.json?a=1&b=2' });
  const first = [...tree(lauDir(sb)), ...tree(sb.dirs.Desktop)];
  const vbs = readVbs(path.join(lauDir(sb), 'start-panel.vbs'));
  assert.ok(vbs.includes('cd /d ""' + sb.app + '""'), vbs);
  assert.ok(vbs.includes('--presentmon ""C:\\Program Files\\Present Mon\\PresentMon.exe""'), vbs);
  assert.ok(vbs.includes('--lhm ""http://127.0.0.1:8085/data.json?a=1&b=2""'), 'an & in the --lhm URL must be quoted for cmd');
  assert.ok(!vbs.includes('?mer'), 'no letters lost');
  assert.deepEqual(fs.readdirSync(sb.dirs.Desktop).sort(), ['ATG Panel (overlay).lnk', 'ATG Panel Editör.lnk', 'ATG Panel.lnk']);
  runPs(sb, path.join(sb.app, 'tools', 'create-shortcut.ps1'), { PresentMon: 'C:\\Program Files\\Present Mon\\PresentMon.exe', Lhm: 'http://127.0.0.1:8085/data.json?a=1&b=2' });
  assert.deepEqual([...tree(lauDir(sb)), ...tree(sb.dirs.Desktop)], first, 'second run must give the same files');
});
ps('OZ-002 installed copy (with its own node.exe) needs no Node.js on PATH and starts the bundled node.exe', () => {
  const sb = sandbox(); install(sb); fs.writeFileSync(path.join(sb.app, 'node.exe'), '');
  const env = { PATH: path.dirname(PWSH) };   // only PowerShell's own folder: no node on PATH
  runPs(sb, path.join(sb.app, 'tools', 'autostart-on.ps1'), {}, env);
  const vbs = readVbs(path.join(lauDir(sb), 'autostart.vbs'));
  assert.ok(vbs.includes('""' + path.join(sb.app, 'node.exe') + '""'), vbs);
});
ps('OZ-002 autostart on/off twice, and remove-shortcut keeps a running autostart working; nothing is left at the end', () => {
  const sb = sandbox(); install(sb); const t = (n) => path.join(sb.app, 'tools', n);
  runPs(sb, t('autostart-on.ps1')); runPs(sb, t('autostart-on.ps1'));
  assert.deepEqual(fs.readdirSync(sb.dirs.Startup), ['ATG Panel (autostart).lnk']);
  runPs(sb, t('create-shortcut.ps1')); runPs(sb, t('remove-shortcut.ps1'));
  assert.ok(fs.existsSync(path.join(lauDir(sb), 'autostart.vbs')), 'remove-shortcut must not delete the launcher the Startup shortcut still runs');
  assert.deepEqual(fs.readdirSync(sb.dirs.Desktop), []);
  runPs(sb, t('autostart-off.ps1')); runPs(sb, t('autostart-off.ps1'));
  assert.deepEqual(fs.readdirSync(sb.dirs.Startup), []);
  assert.equal(fs.existsSync(lauDir(sb)), false, 'launcher folder left behind');
});
ps('OZ-002 stop-panel.ps1 stops the panel node and the overlay electron only', () => {
  const sb = sandbox(); install(sb);
  fs.writeFileSync(path.join(sb.base, 'procs.json'), JSON.stringify([
    { Name: 'node.exe', ProcessId: 11, CommandLine: '"C:\\Users\\Ömer\\AppData\\Local\\Programs\\ATG Panel\\node.exe" "C:\\Users\\Ömer\\AppData\\Local\\Programs\\ATG Panel\\bin\\atg-panel.js" --edit' },
    { Name: 'node.exe', ProcessId: 12, CommandLine: 'node C:\\work\\other\\server.js' },
    { Name: 'electron.exe', ProcessId: 13, CommandLine: '"C:\\x\\electron.exe" "C:\\Users\\Ömer\\AppData\\Local\\Programs\\ATG Panel\\overlay\\main.js" http://127.0.0.1:47821/?panel=1&overlay=1' },
    { Name: 'electron.exe', ProcessId: 14, CommandLine: '"C:\\x\\electron.exe" C:\\dev\\otherapp\\main.js' },
  ]));
  runPs(sb, path.join(sb.app, 'tools', 'stop-panel.ps1'));
  assert.deepEqual(fs.readFileSync(path.join(sb.base, 'log.txt'), 'utf8').trim().split(/\r?\n/), ['kill 11', 'kill 13']);
});
ps('OZ-002 uninstall.ps1: removes this copy\'s launchers and Startup entry, keeps another copy\'s, passes the folder to cmd as an argument', () => {
  const sb = sandbox(); install(sb); const other = path.join(sb.home, 'src', 'atg-panel'); install(sb, other);
  runPs(sb, path.join(sb.app, 'tools', 'autostart-on.ps1'));
  runPs(sb, path.join(other, 'tools', 'create-shortcut.ps1'));   // a source checkout's desktop shortcuts: not ours to delete
  runPs(sb, path.join(sb.app, 'tools', 'uninstall.ps1'));
  assert.deepEqual(fs.readdirSync(sb.dirs.Startup), [], 'autostart of the removed copy would fail at every sign-in');
  assert.deepEqual(fs.readdirSync(lauDir(sb)).filter((f) => f.endsWith('.vbs')).sort(), ['start-editor.vbs', 'start-overlay.vbs', 'start-panel.vbs']);
  const cmdFile = fs.readFileSync(path.join(sb.home, 'Temp', 'atg-remove.cmd'));
  assert.ok(cmdFile.every((x) => x < 0x80)); assert.ok(cmdFile.toString().includes('rmdir /s /q "%~1"'));
  const log = fs.readFileSync(path.join(sb.base, 'log.txt'), 'utf8');
  assert.ok(log.includes('start cmd.exe /c ""' + path.join(sb.home, 'Temp', 'atg-remove.cmd') + '" "' + sb.app + '""'), log);
  assert.ok(!/verb=RunAs/.test(log), 'no UAC prompt when there is no sensor task');
});
ps('OZ-002 uninstall.ps1 -FromSetup: asks for admin only when the sensor task exists, and leaves the files to Inno Setup', () => {
  const sb = sandbox(); install(sb);
  runPs(sb, path.join(sb.app, 'tools', 'uninstall.ps1'), { FromSetup: true }, { ATG_TEST_TASK: '1' });
  const log = fs.readFileSync(path.join(sb.base, 'log.txt'), 'utf8');
  assert.match(log, /start powershell -NoProfile -EncodedCommand \S+ verb=RunAs/); assert.doesNotMatch(log, /cmd\.exe/);
  assert.equal(fs.existsSync(path.join(sb.home, 'Temp', 'atg-remove.cmd')), false);
});
ps('OZ-002 build.ps1 finds Inno Setup in "Program Files (x86)"', () => {
  const sb = sandbox(), pf86 = path.join(sb.base, 'Program Files (x86)'); fs.mkdirSync(path.join(pf86, 'Inno Setup 6'), { recursive: true });
  fs.writeFileSync(path.join(pf86, 'Inno Setup 6', 'ISCC.exe'), '');
  const line = text('installer/build.ps1').split('\n').find((l) => l.startsWith('$iscc = @('));
  const r = spawnSync(PWSH, ['-NoProfile', '-NonInteractive', '-Command', line.replace(/\\/g, '/') + '; Write-Output $iscc'], { encoding: 'utf8', env: { ...process.env, 'ProgramFiles(x86)': pf86, ProgramFiles: path.join(sb.base, 'nope'), LOCALAPPDATA: path.join(sb.base, 'nope') } });
  assert.equal(r.stdout.trim().replace(/\\/g, '/'), path.join(pf86, 'Inno Setup 6', 'ISCC.exe').replace(/\\/g, '/'), r.stderr);
});
