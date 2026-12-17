// PC Care PowerShell scripts run for real with pwsh (when installed); the Windows-only calls (registry, Start-Process,
// Recycle Bin, powercfg, DO cmdlet) are replaced by small fakes through the Get-Atg*/Invoke-Atg* hooks the scripts
// define only when missing. Real Windows behaviour (UAC, Recycle Bin, DISM, uninstallers) is NOT verified here.
import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as C from '../src/pccare-core.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
function findPwsh() {
  for (const x of [process.env.PWSH, 'pwsh', '/opt/pwsh/pwsh', process.platform === 'win32' ? 'powershell.exe' : null].filter(Boolean)) {
    try { const r = spawnSync(x, ['-NoProfile', '-NonInteractive', '-Command', '$PSVersionTable.PSVersion.Major'], { encoding: 'utf8', timeout: 30000 }); if (r.status === 0) return x; } catch {}
  }
  return null;
}
const PWSH = findPwsh();
const ps = (name, fn) => test(name.replace(/^(OZ-\d{3}) /, '$1 pwsh: '), { skip: PWSH ? false : 'no PowerShell on this machine (not verified here)' }, fn);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'atg-pcps-'));
const mk = (p, size = 0) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(size, 1)); };

// mocks: PowerShell text defining global functions; params: script parameters; input: written to -In
function run(script, { mocks = '', post = '', params = {}, input = null, env = {} } = {}) {
  const d = tmp(), h = path.join(d, 'h.ps1'), out = path.join(d, 'out.json'), log = path.join(d, 'log.txt');
  const p = { ...params, Out: out }; if (input) { fs.writeFileSync(path.join(d, 'in.json'), JSON.stringify(input)); p.In = path.join(d, 'in.json'); }
  fs.writeFileSync(h, '\uFEFF' + `param([string]$S, [string]$A)\n$ErrorActionPreference='Stop'\nfunction global:L([string]$t) { Add-Content -LiteralPath $env:ATG_LOG -Value $t -Encoding utf8 }\n${mocks}\n$prm=@{}; ($A | ConvertFrom-Json).PSObject.Properties | % { $prm[$_.Name] = $_.Value }\n${post}\n& $S @prm\nexit $LASTEXITCODE\n`);
  const r = spawnSync(PWSH, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', h, path.join(root, 'tools', script), JSON.stringify(p)], { encoding: 'utf8', timeout: 90000, env: { ...process.env, ATG_LOG: log, POWERSHELL_TELEMETRY_OPTOUT: '1', ...env } });
  let res = null; try { res = JSON.parse(fs.readFileSync(out, 'utf8')); } catch {}
  return { status: r.status, out: res, log: fs.existsSync(log) ? fs.readFileSync(log, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean) : [], stderr: r.stderr + r.stdout };
}

ps('OZ-013 recycle: moves only normalized paths inside their base; links, "..", outside and missing refused', () => {
  const b = tmp(), base = path.join(b, 'Steam', 'steamapps', 'shadercache'), victim = path.join(b, 'victim');
  mk(path.join(base, '730', 'a.foz'), 10); mk(path.join(victim, 'precious.txt'), 5); fs.symlinkSync(victim, path.join(base, '570'), 'dir');
  mk(path.join(b, 'outside', 'x'), 1);
  const bin = path.join(b, 'bin'); fs.mkdirSync(bin);
  mk(path.join(base, '440', 'big.foz'), 1);
  const mocks = `function global:Invoke-AtgRecycle([string]$p, [bool]$dir) { if ($p -like '*440') { [Threading.CancellationToken]::new($true).ThrowIfCancellationRequested() }; L ("recycle " + $p + " " + $dir); Move-Item -LiteralPath $p -Destination (Join-Path '${bin}' ([guid]::NewGuid())) }`;
  const items = [path.join(base, '730'), path.join(base, '570'), path.join(base, '730', '..', '570'), path.join(b, 'outside'), path.join(base, '999')].map((p) => ({ path: p, base }));
  items[2].path = base + '/730/../570'; items.push({ path: path.join(base, '440'), base });   // "too big for the bin, delete for good?" -> No
  const r = run('pccare-recycle.ps1', { mocks, input: { items } });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.out.results.map((x) => x.code), [null, 'link', 'bad_path', 'outside_root', 'missing', 'cancelled']);
  assert.ok(fs.existsSync(path.join(base, '440', 'big.foz')), 'cancelled item kept');
  assert.equal(r.out.results[0].ok, true); assert.equal(r.log.length, 1);
  assert.ok(fs.existsSync(path.join(victim, 'precious.txt')) && !fs.existsSync(path.join(base, '730')));
});

ps('OZ-011 query apps: registry entries + Store apps come out as UTF-8 JSON the panel can read (Turkish names intact)', () => {
  const mocks = String.raw`
function global:Get-AtgSubKeyNames([string]$p) { if ($p -eq 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall') { @('Kale_is1', 'Hidden') } elseif ($p -like 'HKCU:\SOFTWARE\Microsoft*') { @('Çay') } else { @() } }
function global:Get-AtgProps([string]$p) {
  if ($p -like '*\Kale_is1') { return [pscustomobject]@{ DisplayName = 'Kale Savunması'; Publisher = 'Ufuk Stüdyo'; EstimatedSize = 1536; InstallDate = '20261201'; UninstallString = '"C:\Games\Kale\unins000.exe"'; QuietUninstallString = '"C:\Games\Kale\unins000.exe" /VERYSILENT'; InstallLocation = 'C:\Games\Kale\' } }
  if ($p -like '*\Hidden') { return [pscustomobject]@{ DisplayName = 'Bileşen'; SystemComponent = 1; UninstallString = 'x' } }
  if ($p -like '*\Çay') { return [pscustomobject]@{ DisplayName = 'Çay Saati'; UninstallString = 'C:\Users\Ömer\AppData\Local\Cay\u.exe' } }
}
function global:Get-AtgAppx { [pscustomobject]@{ Name = 'Microsoft.BingWeather'; PackageFullName = 'Microsoft.BingWeather_1_x64__8wekyb3d8bbwe'; PackageFamilyName = 'Microsoft.BingWeather_8wekyb3d8bbwe'; Publisher = 'CN=Microsoft Corporation'; Version = '4.53.1'; SignatureKind = 'Store'; IsFramework = $false; NonRemovable = $false } }`;
  const r = run('pccare-query.ps1', { mocks, params: { Action: 'apps' } });
  assert.equal(r.status, 0, r.stderr);
  const apps = C.parseApps(r.out);
  assert.deepEqual(apps.map((a) => a.name), ['Çay Saati', 'Kale Savunması', 'Microsoft.BingWeather']);
  const k = apps.find((a) => a.name === 'Kale Savunması'); assert.equal(k.sizeBytes, 1536 * 1024); assert.equal(k.publisher, 'Ufuk Stüdyo'); assert.equal(k.scope, 'machine');
  assert.equal(apps[0].scope, 'user');
  assert.deepEqual(C.uninstallPlan(k, true), { ok: true, kind: 'exe', exe: 'C:\\Games\\Kale\\unins000.exe', args: '/VERYSILENT', silent: true });
  const chk = run('pccare-query.ps1', { mocks, params: { Action: 'appcheck' }, input: k._key }); assert.deepEqual(chk.out, { ok: true, exists: true });
  const bad = run('pccare-query.ps1', { mocks, params: { Action: 'appcheck' }, input: { hive: 'HKLM', view: '64', name: '..\\..\\Run' } }); assert.equal(bad.out.ok, false);
});

ps('OZ-012 query boost: values, power list and build read for the panel', () => {
  const mocks = String.raw`
$global:R = @{ 'HKCU:\Software\Microsoft\GameBar|AutoGameModeEnabled' = 0; 'HKCU:\Control Panel\Desktop\WindowMetrics|MinAnimate' = '1' }
function global:Get-AtgValue([string]$p, [string]$n) { $k = $p + '|' + $n; if ($global:R.ContainsKey($k)) { @{ exists = $true; value = $global:R[$k] } } else { @{ exists = $false; value = $null } } }
function global:Get-AtgPowerList { "Güç Düzeni GUID'si: 381b4222-f694-41f0-9685-ff5bb260df2e  (Dengeli) *" }`;
  const r = run('pccare-query.ps1', { mocks, params: { Action: 'boost' }, input: { values: C.readSpec() } });
  assert.equal(r.status, 0, r.stderr);
  const st = C.boostState(r.out, {}); const g = st.find((x) => x.id === 'gameMode');
  assert.deepEqual([g.values[0].exists, g.values[0].value, g.on], [true, 0, false]);
  assert.equal(st.find((x) => x.id === 'animations').values[0].value, '1');
  assert.equal(st.find((x) => x.id === 'power').active, C.POWER.balanced);
  assert.equal(typeof r.out.build, 'number');
});

const SET_MOCKS = String.raw`
function global:Set-AtgValue([string]$p, [string]$n, [string]$type, $v) { L ("set $p|$n=$v ($type)") }
function global:Remove-AtgValue([string]$p, [string]$n) { L ("remove $p|$n") }
function global:Invoke-AtgPowercfg([string[]]$a) { L ("powercfg " + ($a -join ' ')); 0 }
function global:Invoke-AtgAnimation([bool]$on) { L ("animation $on") }`;
ps('OZ-012 set: only allow-listed HKCU values; anything else (HKLM, Defender...) refused before ANY change', () => {
  const rd = { values: [] }, p = C.planToggle('animations', true, rd, {}), pw = C.planToggle('power', 'ultimate', { power: '' }, {});
  const ok = run('pccare-set.ps1', { mocks: SET_MOCKS, input: { writes: p.writes, power: pw.power, applyAnimation: true } });
  assert.equal(ok.status, 0, ok.stderr); assert.equal(ok.out.ok, true);
  assert.deepEqual(ok.log, ['set HKCU:\\Control Panel\\Desktop\\WindowMetrics|MinAnimate=0 (String)', 'set HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced|TaskbarAnimations=0 (DWord)',
    'set HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects|VisualFXSetting=3 (DWord)', 'animation False',
    `powercfg -duplicatescheme ${C.POWER.ultimate} ${C.ATG_ULTIMATE}`, `powercfg /setactive ${C.ATG_ULTIMATE}`]);
  for (const evil of [{ hive: 'HKLM', path: 'SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers', name: 'HwSchMode', type: 'DWord', value: 2 },
    { hive: 'HKCU', path: 'Software\\Policies\\Microsoft\\Windows Defender', name: 'DisableAntiSpyware', type: 'DWord', value: 1 },
    { hive: 'HKCU', path: 'Software\\Microsoft\\GameBar', name: 'AutoGameModeEnabled', type: 'Binary', value: 1 }]) {
    const r = run('pccare-set.ps1', { mocks: SET_MOCKS, input: { writes: [p.writes[0], evil] } });
    assert.equal(r.status, 3, JSON.stringify(evil)); assert.equal(r.out.ok, false); assert.deepEqual(r.log, [], 'nothing written');
  }
  const badPlan = run('pccare-set.ps1', { mocks: SET_MOCKS, input: { writes: [], power: { setactive: 'deadbeef-0000-0000-0000-000000000000' } } });
  assert.equal(badPlan.status, 3); assert.deepEqual(badPlan.log, []);
});

ps('OZ-011 uninstall: MSI uses /x (+ /qn only when silent), exe runs with its own arguments, bad input refused', () => {
  const mocks = `function global:Start-Process { param($FilePath, $ArgumentList, [switch]$Wait, [switch]$PassThru) L ("start " + $FilePath + " | " + (@($ArgumentList) -join ' ') + " | wait=" + $Wait); [pscustomobject]@{ ExitCode = 0 } }`;
  let r = run('pccare-uninstall.ps1', { mocks, input: { kind: 'msi', guid: '{AAAAAAAA-2222-3333-4444-555555555555}', silent: true } });
  assert.deepEqual(r.log, ['start msiexec.exe | /x {AAAAAAAA-2222-3333-4444-555555555555} /qn /norestart | wait=True']); assert.equal(r.out.exitCode, 0);
  r = run('pccare-uninstall.ps1', { mocks, input: { kind: 'msi', guid: '{AAAA}; calc', silent: false } }); assert.equal(r.status, 3); assert.deepEqual(r.log, []);
  const b = tmp(), exe = path.join(b, 'Kale Oyun', 'unins000.exe'); mk(exe, 1);
  r = run('pccare-uninstall.ps1', { mocks, input: { kind: 'exe', exe, args: '/VERYSILENT /NORESTART' } }); assert.deepEqual(r.log, [`start ${exe} | /VERYSILENT /NORESTART | wait=True`]);
  r = run('pccare-uninstall.ps1', { mocks, input: { kind: 'exe', exe: path.join(b, 'gone.exe'), args: '' } }); assert.equal(r.out.error, 'missing-uninstaller');
  const uacNo = `function global:Start-Process { param($FilePath, $ArgumentList, [switch]$Wait, [switch]$PassThru) throw [ComponentModel.Win32Exception]::new(1223) }`;
  r = run('pccare-uninstall.ps1', { mocks: uacNo, input: { kind: 'exe', exe, args: '' } }); assert.equal(r.out.error, 'uac_declined');
  r = run('pccare-uninstall.ps1', { mocks, input: { kind: 'exe', exe: 'notepad.exe', args: '' } }); assert.equal(r.status, 3); assert.equal(r.out.error, 'bad-exe');
});

ps('OZ-013 admin do-cache: Windows\' own cmdlet, size measured before/after without following links', () => {
  const b = tmp(), sr = path.join(b, 'Windows'), cache = path.join(sr, 'ServiceProfiles', 'NetworkService', 'AppData', 'Local', 'Microsoft', 'Windows', 'DeliveryOptimization', 'Cache');
  mk(path.join(cache, 'a', 'f1'), 4000); mk(path.join(cache, 'f2'), 96); mk(path.join(b, 'big', 'x'), 99999); fs.symlinkSync(path.join(b, 'big'), path.join(cache, 'lnk'), 'dir');
  const post = `$env:SystemRoot = '${sr}'`;   // set after PowerShell started: a fake SystemRoot in the child's environment stops it from starting
  const mocks = `function global:Delete-DeliveryOptimizationCache { param([switch]$Force) L 'do-delete'; Remove-Item -LiteralPath (Join-Path '${cache}' 'a') -Recurse -Force; Remove-Item -LiteralPath (Join-Path '${cache}' 'f2') -Force }`;
  const r = run('pccare-admin.ps1', { mocks, post, params: { Action: 'do-cache' } });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual([r.out.beforeBytes, r.out.afterBytes, r.out.freedBytes], [4096, 0, 4096]); assert.deepEqual(r.log, ['do-delete']);
  assert.ok(fs.existsSync(path.join(b, 'big', 'x')), 'the linked folder was not touched');
  assert.equal(run('pccare-admin.ps1', { params: { Action: 'format' } }).status, 2);
});

ps('OZ-014 query health: disks, volumes, memory, pending restart and last update in the shape the panel reads', () => {
  const mocks = String.raw`
function global:Get-PhysicalDisk { [pscustomobject]@{ FriendlyName = 'Samsung SSD 990 PRO'; MediaType = 'SSD'; BusType = 'NVMe'; HealthStatus = 'Healthy'; OperationalStatus = @('OK'); Size = 2000398934016 } }
function global:Get-StorageReliabilityCounter { process { [pscustomobject]@{ Temperature = 38; Wear = 1; ReadErrorsUncorrected = 0 } } }
function global:Get-CimInstance { param($ClassName, $Filter, $ErrorAction) if ($ClassName -eq 'Win32_LogicalDisk') { [pscustomobject]@{ DeviceID = 'C:'; VolumeName = 'Sistem'; Size = 1000204886016; FreeSpace = 80000000000 } } else { [pscustomobject]@{ TotalVisibleMemorySize = 67108864; FreePhysicalMemory = 16777216 } } }
function global:Get-AtgValue([string]$p, [string]$n) { if ($n -eq 'PendingFileRenameOperations') { @{ exists = $true; value = 'x' } } else { @{ exists = $false; value = $null } } }
function global:New-Object { param([string]$TypeName, [switch]$ComObject, [object[]]$ArgumentList) if ($ComObject) { throw 'no COM in the test' }; if ($ArgumentList) { Microsoft.PowerShell.Utility\New-Object -TypeName $TypeName -ArgumentList $ArgumentList } else { Microsoft.PowerShell.Utility\New-Object -TypeName $TypeName } }
function global:Get-HotFix { [pscustomobject]@{ HotFixID = 'KB1'; InstalledOn = [datetime]'2026-12-10 12:00' } }`;
  const r = run('pccare-query.ps1', { mocks, params: { Action: 'health' } });
  assert.equal(r.status, 0, r.stderr);
  const h = C.parseHealth(r.out);
  assert.deepEqual([h.disks[0].media, h.disks[0].level, h.disks[0].temperatureC], ['SSD', 'ok', 38]);
  assert.equal(h.volumes[0].level, 'low'); assert.equal(h.memory.usedPct, 75); assert.ok(h.memory.top.length > 0, 'real Get-Process');
  assert.deepEqual(h.pending, { required: false, reasons: ['rename'] }); assert.equal(h.lastUpdate.slice(0, 10), '2026-12-10'); assert.equal(h.lastUpdateSource, 'hotfix');
});
