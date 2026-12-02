// -----------------------------------------------------------------------------
// De'Longhi cloud client.
//
// The Coffee Link app talks to an Ayla Networks IoT cloud. This client only
// uses the standard Ayla user API: sign in, then list the account devices with
// their connection status. Brewing commands travel as proprietary packets and
// are NOT handled here.
//
// `fetchImpl` is injectable so the tests never touch the network. Credentials
// and tokens are never logged or put in error messages.
// -----------------------------------------------------------------------------

export const CLOUD_HOSTS = {
  eu: {
    user: 'https://user-field-eu.aylanetworks.com',
    devices: 'https://ads-eu.aylanetworks.com',
  },
  us: {
    user: 'https://user-field.aylanetworks.com',
    devices: 'https://ads-field.aylanetworks.com',
  },
};

const REQUEST_TIMEOUT_MS = 15_000;

export class CloudError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CloudError';
    // 'auth' (refused credentials) | 'network' (unreachable, bad answer)
    this.code = code;
  }
}

async function request(fetchImpl, url, options) {
  let response;
  try {
    response = await fetchImpl(url, {
      ...options,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new CloudError('network', "The De'Longhi cloud is unreachable");
  }
  return response;
}

/**
 * @param {import('./config.js').DEFAULT_CONFIG} config normalized config
 * @param {{ fetchImpl?: typeof fetch }} [deps]
 */
export function createCloudClient(config, { fetchImpl = fetch } = {}) {
  const hosts = CLOUD_HOSTS[config.region] ?? CLOUD_HOSTS.eu;
  let token = null;

  async function signIn() {
    const response = await request(fetchImpl, `${hosts.user}/users/sign_in.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user: {
          email: config.email,
          password: config.password,
          application: { app_id: config.app_id, app_secret: config.app_secret },
        },
      }),
    });
    if (response.status === 401 || response.status === 403) {
      throw new CloudError('auth', "The De'Longhi cloud refused the credentials");
    }
    if (!response.ok) {
      throw new CloudError('network', `Sign-in failed (HTTP ${response.status})`);
    }
    const body = await response.json().catch(() => ({}));
    if (!body.access_token) {
      throw new CloudError('network', 'Sign-in answered without a token');
    }
    token = body.access_token;
  }

  async function fetchDevices() {
    return request(fetchImpl, `${hosts.devices}/apiv1/devices.json`, {
      headers: { Authorization: `auth_token ${token}` },
    });
  }

  /**
   * The machines of the account: `[{ dsn, name, model, online }]`. `dsn` is the
   * serial number the cloud gives the machine, the stable platform id.
   */
  async function listMachines() {
    if (!token) await signIn();
    let response = await fetchDevices();
    if (response.status === 401) {
      // Expired token: sign in again once.
      await signIn();
      response = await fetchDevices();
    }
    if (!response.ok) {
      throw new CloudError('network', `Listing the machines failed (HTTP ${response.status})`);
    }
    const body = await response.json().catch(() => null);
    if (!Array.isArray(body)) {
      throw new CloudError('network', 'The cloud answered an unexpected device list');
    }
    return body
      .map((entry) => entry.device)
      .filter((device) => device && device.dsn)
      .map((device) => ({
        dsn: String(device.dsn),
        name: device.product_name || device.model || `De'Longhi ${device.dsn}`,
        model: device.model ?? '',
        online: device.connection_status === 'Online',
      }));
  }

  return { listMachines };
}
