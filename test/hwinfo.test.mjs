import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { parseHw } = await import('../src/server.js');

test('OZ-000 parseHw handles arrays, single objects (PowerShell quirk) and XMP detection', () => {
  const raw = {
    cpu: { Name: ' Intel(R) Core(TM) i9 ', NumberOfCores: 24, NumberOfLogicalProcessors: 32, MaxClockSpeed: 3000 },
    ram: [
      { DeviceLocator: 'DIMM_A1', Capacity: 34359738368, Speed: 6000, ConfiguredClockSpeed: 4800, SMBIOSMemoryType: 34, Manufacturer: 'Corsair', PartNumber: 'CMK ' },
      { DeviceLocator: 'DIMM_B1', Capacity: 34359738368, Speed: 6000, ConfiguredClockSpeed: 4800, SMBIOSMemoryType: 34, Manufacturer: 'Corsair', PartNumber: 'CMK ' }],
    gpu: { Name: 'NVIDIA GeForce RTX 4090', AdapterRAM: 4293918720, vramMiB: 24564, driver: '560.0' },
    board: { Manufacturer: 'ASUS', Product: 'PRIME' },
    os: { Caption: 'Microsoft Windows 10 Pro', Version: '10.0.19045' },
    disks: { Model: 'Samsung 990', Size: 2000398934016 },
  };
  const h = parseHw(raw);
  assert.equal(h.cpu.cores, 24);
  assert.equal(h.ram.totalGB, 64);
  assert.equal(h.ram.modules.length, 2);
  assert.equal(h.ram.modules[0].type, 'DDR5');
  assert.equal(h.ram.profileOff, true);
  assert.equal(h.gpus[0].vramGB, 24);
  assert.equal(h.disks.length, 1);
});

test('OZ-000 parseHw copes with empty input', () => {
  const h = parseHw(null);
  assert.equal(h.ram.modules.length, 0);
  assert.equal(h.gpus.length, 0);
});
