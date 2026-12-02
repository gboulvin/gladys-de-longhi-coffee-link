import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { createMachineHub } from '../src/machines.js';
import { CloudError } from '../src/cloud.js';
import { MACHINES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { MACHINE, config, scriptedCloud } from './helpers.js';

const widget = WIDGETS[MACHINES_WIDGET];

test('the content is valid with no credentials, no machine and some machines', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({
    createClient: scriptedCloud([MACHINE, { ...MACHINE, dsn: 'B', online: false }]),
  });
  const empty = await widget.get(gladys, { hub, config: normalizeConfig() });
  assert.deepEqual(validateWidgetContent(empty), []);
  assert.equal(empty.components[0].type, 'text');
  const none = await widget.get(gladys, { hub, config });
  assert.deepEqual(validateWidgetContent(none), []);

  await hub.refresh(gladys, config);
  const content = await widget.get(gladys, { hub, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const colors = content.components[0].items.map((item) => item.color);
  assert.deepEqual(colors, ['success', 'danger']);
});

test('the refresh button reads the cloud and answers a short multi-language toast', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({ createClient: scriptedCloud([MACHINE]) });
  const content = await widget.get(gladys, { hub, config });
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, hub, config });
  assert.ok(toast.en && toast.fr && toast.de && toast.es);
  assert.equal(hub.list().length, 1);
});

test('the refresh button explains a missing account or a cloud failure', async () => {
  const gladys = createFakeGladys();
  const hub = createMachineHub({
    createClient: scriptedCloud(new CloudError('auth', 'refused')),
  });
  const noAccount = await widget.action(gladys, {
    actionKey: 'refresh',
    hub,
    config: normalizeConfig(),
  });
  assert.match(noAccount.en, /account/);
  const refused = await widget.action(gladys, { actionKey: 'refresh', hub, config });
  assert.match(refused.en, /credentials/);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(createFakeGladys(), { actionKey: 'nope', hub: createMachineHub(), config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
