// -----------------------------------------------------------------------------
// Machines: the coffee machines of the De'Longhi account, as Gladys devices.
//
// One device per machine, keyed by the serial number the cloud gives it. The
// hub keeps the last known list, publishes the connection state and fires the
// `machine_online` / `machine_offline` scene triggers on a real transition.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { createCloudClient } from './cloud.js';
import { hasCredentials } from './config.js';

const logger = createLogger({ name: 'machines' });

export const DEVICE_TYPE = 'machine';
export const FEATURE_ONLINE = 'online';
export const TRIGGER_ONLINE = 'machine_online';
export const TRIGGER_OFFLINE = 'machine_offline';
export const SCENE_TRIGGER_KEYS = [TRIGGER_ONLINE, TRIGGER_OFFLINE];

// Gladys' poll ticks drift by a few ms: a read due within the next half-minute
// runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;
const HEARTBEAT_MS = 30 * 60 * 1000;

/** Discovery payload of one machine. */
export function buildDevice(gladys, machine) {
  const ids = gladys.externalIds(DEVICE_TYPE, machine.dsn);
  return {
    name: machine.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Connected to the cloud',
        external_id: ids.feature(FEATURE_ONLINE),
        category: DEVICE_FEATURE_CATEGORIES.PRESENCE_SENSOR,
        type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/**
 * @param {{ createClient?: typeof createCloudClient }} [deps]
 */
export function createMachineHub({ createClient = createCloudClient } = {}) {
  /** @type {Map<string, {dsn: string, name: string, model: string, online: boolean}>} */
  let machines = new Map();
  let lastRefresh;

  /**
   * Read the cloud, publish the states and fire the transition triggers.
   * Throws CloudError when the cloud cannot be read: nothing is published.
   */
  async function refresh(gladys, config) {
    const listed = await createClient(config).listMachines();
    const previous = machines;
    machines = new Map(listed.map((machine) => [machine.dsn, machine]));
    lastRefresh = Date.now();

    await gladys.publishChangedStates(
      listed.map((machine) => ({
        device_feature_external_id: gladys
          .externalIds(DEVICE_TYPE, machine.dsn)
          .feature(FEATURE_ONLINE),
        state: machine.online ? 1 : 0,
      })),
      { heartbeat: HEARTBEAT_MS },
    );

    // A scene event only on a TRANSITION of a machine already known: the first
    // read after a restart is not "the machine came online".
    for (const machine of listed) {
      const before = previous.get(machine.dsn);
      if (before && before.online !== machine.online) {
        try {
          await gladys.publishSceneEvent(machine.online ? TRIGGER_ONLINE : TRIGGER_OFFLINE, {
            device: gladys.externalIds(DEVICE_TYPE, machine.dsn).device,
            machine: machine.name,
          });
        } catch (err) {
          logger.error('Scene event publication failed', err);
        }
      }
    }
    return listed;
  }

  return {
    refresh,

    /** Known machines (last successful read). */
    list: () => [...machines.values()],

    /** Discovery payloads: reads the cloud first. No credentials, no devices. */
    async discover(gladys, config) {
      if (!hasCredentials(config)) return [];
      const listed = await refresh(gladys, config);
      return listed.map((machine) => buildDevice(gladys, machine));
    },

    /**
     * Poll entry point, called once per device: one cloud read serves them all,
     * at the interval of the config. Resolves true when the cloud was read.
     */
    async pollIfDue(gladys, config) {
      if (!hasCredentials(config)) return false;
      const due =
        lastRefresh === undefined ||
        Date.now() - lastRefresh >= config.poll_frequency * 1000 - POLL_TOLERANCE_MS;
      if (!due) return false;
      await refresh(gladys, config);
      return true;
    },
  };
}
