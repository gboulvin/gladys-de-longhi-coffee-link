// Dashboard widget: the connection state of every machine, plus a refresh
// button. Declarative content, rendered by the Gladys core.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { MESSAGES, machinesFound, messageForError } from './messages.js';

const logger = createLogger({ name: 'widgets' });

export const MACHINES_WIDGET = 'machines_status';
const ACTIONS = { REFRESH: 'refresh' };

const STATE_LABELS = {
  online: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
  offline: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
};

export const WIDGETS = {
  [MACHINES_WIDGET]: {
    async get(gladys, { hub, config }) {
      logger.debug(`onWidgetGet <- ${MACHINES_WIDGET}`);
      const machines = hub.list();
      const components = [];
      if (machines.length === 0) {
        components.push({
          type: 'text',
          text: hasCredentials(config)
            ? {
                en: 'No machine found yet.',
                fr: 'Aucune machine trouvée pour le moment.',
                de: 'Noch keine Maschine gefunden.',
                es: 'Aún no se ha encontrado ninguna máquina.',
              }
            : MESSAGES.noCredentials,
        });
      } else {
        components.push({
          type: 'status',
          // The status component holds 10 rows at most.
          items: machines.slice(0, 10).map((machine) => ({
            label: machine.name,
            icon: 'coffee',
            value: machine.online ? STATE_LABELS.online : STATE_LABELS.offline,
            color: machine.online ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.DANGER,
          })),
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // Safety net: the nudge below re-pulls the content on each cloud read.
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, hub, config }) {
      logger.info(`onWidgetAction <- ${MACHINES_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!hasCredentials(config)) return MESSAGES.noCredentials;
      try {
        return machinesFound((await hub.refresh(gladys, config)).length);
      } catch (err) {
        return messageForError(err);
      }
    },
  },
};

/** Ask the core to re-pull every widget now (fire-and-forget, rate-limited). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
