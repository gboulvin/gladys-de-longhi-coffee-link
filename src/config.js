// Configuration filled in by the user from the manifest `config_schema`.
// DEFAULT_CONFIG must stay consistent with the manifest `default` values.

export const DEFAULT_CONFIG = {
  region: 'eu', // 'eu' | 'us': which cloud datacenter holds the account
  email: '',
  password: '',
  app_id: '',
  app_secret: '',
  // Seconds between two cloud reads. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see MachineHub.pollIfDue).
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const text = (key) => String(raw[key] ?? DEFAULT_CONFIG[key]).trim();
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    region: raw.region === 'us' ? 'us' : 'eu',
    email: text('email'),
    password: String(raw.password ?? ''),
    app_id: text('app_id'),
    app_secret: text('app_secret'),
    poll_frequency: Number.isFinite(frequency) ? Math.max(60, frequency) : 300,
  };
}

/** True when every credential the cloud sign-in needs is filled in. */
export function hasCredentials(config) {
  return Boolean(config.email && config.password && config.app_id && config.app_secret);
}
