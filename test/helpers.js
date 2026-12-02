// Shared test fixtures: a config and a scripted cloud, no network.
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({
  email: 'user@example.com',
  password: 'secret',
  app_id: 'app',
  app_secret: 'appsecret',
});

export const MACHINE = { dsn: 'AC000W001', name: 'Eletta', model: 'ECAM', online: true };

/** Hub dependency: each read answers the next scripted list (the last one repeats). */
export function scriptedCloud(...lists) {
  let calls = 0;
  const createClient = () => ({
    async listMachines() {
      const list = lists[Math.min(calls, lists.length - 1)];
      calls += 1;
      if (list instanceof Error) throw list;
      return list;
    },
  });
  createClient.calls = () => calls;
  return createClient;
}
