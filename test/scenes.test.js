import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createMachineHub, SCENE_TRIGGER_KEYS } from '../src/machines.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { MACHINE, config, scriptedCloud } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('refresh_machines reads the cloud and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({
    createClient: scriptedCloud([MACHINE, { ...MACHINE, dsn: 'B', online: false }]),
  });
  const outputs = await SCENE_ACTIONS.refresh_machines(gladys, { hub, config });
  assert.deepEqual(outputs, { machines: 2, online: 1 });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_machines').outputs);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('refresh_machines fails without credentials, and when the cloud fails', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({ createClient: scriptedCloud(new Error('down')) });
  await assert.rejects(
    SCENE_ACTIONS.refresh_machines(gladys, { hub, config: normalizeConfig() }),
    /account/,
  );
  await assert.rejects(SCENE_ACTIONS.refresh_machines(gladys, { hub, config }), /down/);
});

test('trigger data only carries keys the triggers declare', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({
    createClient: scriptedCloud([MACHINE], [{ ...MACHINE, online: false }]),
  });
  await hub.refresh(gladys, config);
  await hub.refresh(gladys, config);
  const [event] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((t) => t.key === event.key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(event.data)) {
    assert.ok(declared.includes(key), `data.${key} would be dropped by the core`);
    assert.equal(typeof value, 'string');
  }
  assert.deepEqual(SCENE_TRIGGER_KEYS, keysOf(manifest.scene_triggers));
});
