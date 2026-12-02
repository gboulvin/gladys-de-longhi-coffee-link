// Scene actions (manifest `scene_actions`). The triggers are fired by the
// machine hub (src/machines.js). Throwing fails this action only.

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { MESSAGES } from './messages.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now instead of waiting for the next poll, and tell the
  // scene how many machines there are and how many are connected.
  async refresh_machines(gladys, { hub, config }) {
    logger.info('Scene action refresh_machines');
    if (!hasCredentials(config)) {
      throw new Error(MESSAGES.noCredentials.en);
    }
    const machines = await hub.refresh(gladys, config);
    return {
      machines: machines.length,
      online: machines.filter((machine) => machine.online).length,
    };
  },
};
