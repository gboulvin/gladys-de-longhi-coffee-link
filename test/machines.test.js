import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import {
  SCENE_TRIGGER_KEYS,
  TRIGGER_OFFLINE,
  TRIGGER_ONLINE,
  buildDevice,
  createMachineHub,
} from '../src/machines.js';
import { MACHINE, config, scriptedCloud } from './helpers.js';

test('the discovery payload is accepted by Gladys and carries every column', async () => {
  const gladys = createFakeGladys();
  const device = buildDevice(gladys, MACHINE);
  for (const feature of device.features) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.name}.${key}`);
    }
  }
  await gladys.publishDiscoveredDevices([device]);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('the external id is built from the serial number, not the name', () => {
  const gladys = createFakeGladys();
  const renamed = buildDevice(gladys, { ...MACHINE, name: 'Kitchen' });
  assert.equal(renamed.external_id, buildDevice(gladys, MACHINE).external_id);
  assert.ok(renamed.external_id.includes(MACHINE.dsn));
});

test('discover reads the cloud, publishes the state and returns the devices', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({ createClient: scriptedCloud([MACHINE]) });
  const devices = await hub.discover(gladys, config);
  assert.equal(devices.length, 1);
  assert.equal(gladys.fake.states.at(-1).state, 1);
  assert.equal(hub.list().length, 1);
});

test('discover without credentials reads nothing', async () => {
  const gladys = createFakeGladys();
  const createClient = scriptedCloud([MACHINE]);
  const hub = createMachineHub({ createClient });
  assert.deepEqual(await hub.discover(gladys, normalizeConfig()), []);
  assert.equal(createClient.calls(), 0);
});

test('a transition fires one scene event, the first read and a repeat fire none', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({
    createClient: scriptedCloud(
      [MACHINE],
      [{ ...MACHINE, online: false }],
      [{ ...MACHINE, online: false }],
      [MACHINE],
    ),
  });
  await hub.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first sighting is not a transition');
  await hub.refresh(gladys, config);
  await hub.refresh(gladys, config);
  await hub.refresh(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [TRIGGER_OFFLINE, TRIGGER_ONLINE],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.machine, MACHINE.name);
  assert.equal(gladys.fake.sceneEvents[0].data.device, buildDevice(gladys, MACHINE).external_id);
});

test('a failed read publishes nothing and keeps the last known machines', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({ createClient: scriptedCloud([MACHINE], new Error('down')) });
  await hub.refresh(gladys, config);
  const states = gladys.fake.states.length;
  await assert.rejects(hub.refresh(gladys, config), /down/);
  assert.equal(gladys.fake.states.length, states);
  assert.equal(hub.list().length, 1);
});

test('pollIfDue reads the cloud once for all devices, at the configured interval', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  const createClient = scriptedCloud([MACHINE]);
  const hub = createMachineHub({ createClient });
  const cfg = { ...config, poll_frequency: 300 };
  assert.equal(await hub.pollIfDue(gladys, cfg), true);
  assert.equal(await hub.pollIfDue(gladys, cfg), false, 'a second device in the same tick');
  t.mock.timers.tick(240_000);
  assert.equal(await hub.pollIfDue(gladys, cfg), false, 'not due yet');
  t.mock.timers.tick(60_000);
  assert.equal(await hub.pollIfDue(gladys, cfg), true);
  assert.equal(createClient.calls(), 2);
  assert.equal(await hub.pollIfDue(gladys, normalizeConfig()), false, 'no credentials');
});

test('the declared trigger keys are the ones the hub fires', () => {
  assert.deepEqual(SCENE_TRIGGER_KEYS, [TRIGGER_ONLINE, TRIGGER_OFFLINE]);
});
