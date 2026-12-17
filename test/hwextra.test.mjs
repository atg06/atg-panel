import './_env.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const S = await import('../src/server.js');

test('OZ-000 pickLHM reads Vcore and DIMM voltage (comma decimals too)', () => {
  const tree = { Text: 'PC', Children: [
    { Text: 'Board', ImageURL: 'images_icon/mainboard.png', Children: [{ Text: 'Chip', ImageURL: 'images_icon/chip.png', Children: [{ Text: 'Voltages', Children: [
      { Text: 'Vcore', SensorId: '/lpc/nct6798d/0/voltage/0', Value: '1,250 V' },
      { Text: 'DIMM', SensorId: '/lpc/nct6798d/0/voltage/5', Value: '1,350 V' },
      { Text: '+12V', SensorId: '/lpc/nct6798d/0/voltage/1', Value: '12,096 V' }] }] }] }] };
  const r = S.pickLHM(S.parseLHM(tree));
  assert.equal(r.cpu_vcore, 1.25);
  assert.equal(r.ram_vdimm, 1.35);
});

test('OZ-000 network parsers and rate maths', () => {
  const txt = 'Inter-|   Receive\n face |bytes packets errs drop fifo frame compressed multicast|bytes packets errs drop fifo colls carrier compressed\n    lo: 999 1 0 0 0 0 0 0 999 1 0 0 0 0 0 0\n  eth0: 1000 1 0 0 0 0 0 0 4000 1 0 0 0 0 0 0\ndocker0: 777 1 0 0 0 0 0 0 777 1 0 0 0 0 0 0\n';
  assert.deepEqual(S.parseNetDev(txt), { rx: 1000, tx: 4000 });
  assert.deepEqual(S.parseNetStats({ ReceivedBytes: 5, SentBytes: 6 }), { rx: 5, tx: 6 });
  assert.deepEqual(S.parseNetStats([{ ReceivedBytes: 5, SentBytes: 6 }, { ReceivedBytes: 1, SentBytes: 1 }]), { rx: 6, tx: 7 });
  const r = S.netMbps({ t: 0, rx: 0, tx: 0 }, { t: 2000, rx: 25e6, tx: 5e6 });
  assert.equal(Math.round(r.down), 100); assert.equal(Math.round(r.up), 20);
  assert.deepEqual(S.netMbps(null, { t: 1, rx: 1, tx: 1 }), { down: null, up: null });
  assert.deepEqual(S.netMbps({ t: 0, rx: 10, tx: 10 }, { t: 1000, rx: 5, tx: 5 }), { down: null, up: null }); // counter reset
});

test('OZ-000 parseDisks and parseSmartctl', () => {
  const d = S.parseDisks([
    { FriendlyName: 'Samsung SSD 990 PRO 2TB', Size: 2000398934016, MediaType: 'SSD', HealthStatus: 'Healthy', Temperature: 47, Wear: 3, ReadErrorsTotal: 0, PowerOnHours: 1200 },
    { FriendlyName: 'WD Blue', Size: 1000204886016, MediaType: 'HDD', HealthStatus: 'Warning', Temperature: null, Wear: null },
  ]);
  assert.equal(d.disks.length, 2); assert.equal(d.hottest, 47); assert.equal(d.disks[0].wearPct, 3); assert.equal(d.disks[1].tempC, null);
  assert.equal(S.parseDisks({ FriendlyName: 'Solo', Size: 1e12 }).disks.length, 1); // PowerShell single-object quirk
  assert.equal(S.parseDisks(null).available, false);
  const p = S.parseSmartctl({ model_name: 'NVMe X', user_capacity: { bytes: 5e11 }, device: { protocol: 'NVMe' }, smart_status: { passed: true }, temperature: { current: 41 }, nvme_smart_health_information_log: { percentage_used: 7, media_errors: 0 }, power_on_time: { hours: 90 } });
  const d2 = S.parseDisks([p]);
  assert.equal(d2.disks[0].health, 'Healthy'); assert.equal(d2.disks[0].tempC, 41); assert.equal(d2.disks[0].wearPct, 7);
});

test('OZ-000 parseHw returns displays', () => {
  const h = S.parseHw({ displays: { Name: 'RTX 4090', CurrentHorizontalResolution: 2560, CurrentVerticalResolution: 1440, CurrentRefreshRate: 165 }, monitors: [{ name: 'LG 27GP850' }, { name: 'Dell P2419H' }] });
  assert.equal(h.displays.length, 2);
  assert.deepEqual(h.displays[0], { name: 'LG 27GP850', width: 2560, height: 1440, refreshHz: 165, primary: true });
  assert.equal(h.displays[1].primary, false);
  assert.equal(S.parseHw(null).displays.length, 0);
});
