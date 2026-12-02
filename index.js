// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: SDK wiring only. The work
// lives in src/ (cloud client, machine hub, scenes, widgets). Handlers are
// registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { createCloudClient } from './src/cloud.js';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { createMachineHub } from './src/machines.js';
import { MESSAGES, machinesFound, messageForError } from './src/messages.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const hub = createMachineHub();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

async function publishMachines() {
  await gladys.publishDiscoveredDevices(await hub.discover(gladys, config));
  refreshWidgets(gladys);
}

// Discovery: Gladys asks for the machines of the account.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the machines');
  await publishMachines();
});

// Polling: Gladys polls each device once a minute; the hub reads the cloud at
// the interval the user chose, once for all the machines.
gladys.onPoll(async () => {
  if (await hub.pollIfDue(gladys, config)) refreshWidgets(gladys);
});

// The machines are read-only for now: there is no controllable feature.

// Manifest action: the "Test the connection" button of the Configuration.
gladys.onAction('test_connection', async () => {
  if (!hasCredentials(config)) return MESSAGES.noCredentials;
  try {
    return machinesFound((await createCloudClient(config).listMachines()).length);
  } catch (err) {
    return messageForError(err);
  }
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, hub, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, hub, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, hub, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  try {
    await publishMachines();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Reading the machines failed', err.message);
    await gladys.setConnectionStatus(false, messageForError(err)).catch(() => {});
  }
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    if (!hasCredentials(config)) {
      await gladys.setConnectionStatus(false, MESSAGES.noCredentials);
      return;
    }
    await publishMachines();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // Never log the config: it holds the password.
    logger.error('Post-connection initialization failed', err.message);
    const message = err?.code ? messageForError(err) : MESSAGES.initFailed;
    await gladys.setConnectionStatus(false, message).catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info("Starting the De'Longhi Coffee Link integration...");
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
