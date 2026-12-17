import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { parseLHM, pickLHM, lows, parsePresentMonLine, computeFps } = await import('../src/server.js');

const root = { Text: 'Sensor', Children: [{ Text: 'PC', Children: [
  { Text: 'Intel Core i9', ImageURL: 'images_icon/cpu.png', Children: [
    { Text: 'Temperatures', Children: [
      { Text: 'Core #1', SensorId: '/intelcpu/0/temperature/0', Value: '55,0 °C', Children: [] },
      { Text: 'CPU Package', SensorId: '/intelcpu/0/temperature/9', Value: '62.5 °C', Children: [] }] },
    { Text: 'Powers', Children: [{ Text: 'CPU Package', SensorId: '/intelcpu/0/power/0', Value: '88,3 W', Children: [] }] }] },
  { Text: 'NVIDIA GeForce RTX 4090', ImageURL: 'images_icon/nvidia.png', Children: [
    { Text: 'Temperatures', Children: [{ Text: 'GPU Core', SensorId: '/gpu-nvidia/0/temperature/0', Value: '67,0 °C', Children: [] }] },
    { Text: 'Load', Children: [{ Text: 'GPU Core', SensorId: '/gpu-nvidia/0/load/0', Value: '98 %', Children: [] }, { Text: 'GPU Memory', SensorId: '/gpu-nvidia/0/load/1', Value: '41 %', Children: [] }] },
    { Text: 'Clocks', Children: [{ Text: 'GPU Core', SensorId: '/gpu-nvidia/0/clock/0', Value: '2730 MHz', Children: [] }] }] },
  { Text: 'Nuvoton NCT6798D', ImageURL: 'images_icon/chip.png', Children: [
    { Text: 'Fans', Children: [{ Text: 'Fan #1', SensorId: '/lpc/nct6798d/0/fan/0', Value: '1250 RPM', Children: [] }, { Text: 'Fan #2', SensorId: '/lpc/nct6798d/0/fan/1', Value: '0 RPM', Children: [] }] }] },
]}]};

test('OZ-000 LibreHardwareMonitor tree is parsed and the right sensors are picked', () => {
  const p = pickLHM(parseLHM(root));
  assert.equal(p.cpu_temp, 62.5);
  assert.equal(p.cpu_power, 88.3);
  assert.equal(p.fan_rpm, 1250);
  assert.equal(p.gpu_temp, 67);
  assert.equal(p.gpu_load, 98);
  assert.equal(p.gpu_clock, 2730);
  assert.equal(p.gpu_vram, 41);
});

test('OZ-000 LibreHardwareMonitor nodes without SensorId are classified from the tree', () => {
  const r = { Text: 'Sensor', Children: [{ Text: 'AMD Radeon', ImageURL: 'images_icon/ati.png', Children: [{ Text: 'Temperatures', Children: [{ Text: 'GPU Hot Spot', Value: '71 °C', Children: [] }] }] }] };
  assert.equal(pickLHM(parseLHM(r)).gpu_temp, 71);
});

test('OZ-000 1% and 0.1% lows need enough frames', () => {
  const ms = Array.from({ length: 1000 }, (_, i) => (i % 100 === 0 ? 50 : 10));
  const l = lows(ms);
  assert.ok(Math.abs(l.p1 - 20) < 0.5);
  assert.ok(l.p01 > 0);
  assert.equal(lows(ms.slice(0, 50)).p1, null);
  assert.equal(lows(ms.slice(0, 500)).p01, null);
});

test('OZ-000 PresentMon lines: header is detected, system processes are ignored, bad lines skipped', () => {
  const st = {}, now = Date.now();
  parsePresentMonLine(st, 'Application,ProcessID,msBetweenPresents,Other', now);
  for (let i = 0; i < 60; i++) parsePresentMonLine(st, 'game.exe,1,16.6,x', now);
  for (let i = 0; i < 200; i++) parsePresentMonLine(st, 'dwm.exe,2,5,x', now);
  parsePresentMonLine(st, 'bad,3,abc,x', now);
  parsePresentMonLine(st, '', now);
  const f = computeFps(now);
  assert.equal(f.app, 'game.exe');
  assert.equal(f.fps, 60);
});
