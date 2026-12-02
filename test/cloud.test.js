import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLOUD_HOSTS, CloudError, createCloudClient } from '../src/cloud.js';
import { config } from './helpers.js';

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
const DEVICES = [
  { device: { dsn: 'AC1', product_name: 'Eletta', model: 'ECAM', connection_status: 'Online' } },
  { device: { dsn: 'AC2', connection_status: 'Offline' } },
  { device: null },
];

function fakeFetch(handler) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return handler(url, options, calls.length);
  };
  fetchImpl.calls = calls;
  return fetchImpl;
}

test('listMachines signs in then maps the devices', async () => {
  const fetchImpl = fakeFetch((url) =>
    url.endsWith('sign_in.json') ? json(200, { access_token: 'tok' }) : json(200, DEVICES),
  );
  const machines = await createCloudClient(config, { fetchImpl }).listMachines();
  assert.deepEqual(machines, [
    { dsn: 'AC1', name: 'Eletta', model: 'ECAM', online: true },
    { dsn: 'AC2', name: "De'Longhi AC2", model: '', online: false },
  ]);
  assert.ok(fetchImpl.calls[0].url.startsWith(CLOUD_HOSTS.eu.user));
  assert.equal(fetchImpl.calls[1].options.headers.Authorization, 'auth_token tok');
});

test('the US region uses the US hosts', async () => {
  const fetchImpl = fakeFetch(() => json(200, { access_token: 't' }));
  await createCloudClient({ ...config, region: 'us' }, { fetchImpl })
    .listMachines()
    .catch(() => {});
  assert.ok(fetchImpl.calls[0].url.startsWith(CLOUD_HOSTS.us.user));
});

test('a refused sign-in is an auth error that never leaks the password', async () => {
  const fetchImpl = fakeFetch(() => json(401, {}));
  await assert.rejects(createCloudClient(config, { fetchImpl }).listMachines(), (err) => {
    assert.ok(err instanceof CloudError);
    assert.equal(err.code, 'auth');
    assert.ok(!err.message.includes(config.password));
    return true;
  });
});

test('an expired token triggers one new sign-in', async () => {
  let devices = 0;
  const fetchImpl = fakeFetch((url) => {
    if (url.endsWith('sign_in.json')) return json(200, { access_token: 'tok' });
    devices += 1;
    return devices === 1 ? json(401, {}) : json(200, DEVICES);
  });
  const machines = await createCloudClient(config, { fetchImpl }).listMachines();
  assert.equal(machines.length, 2);
  assert.equal(fetchImpl.calls.filter((c) => c.url.endsWith('sign_in.json')).length, 2);
});

test('network failures and bad answers are network errors', async () => {
  const down = async () => {
    throw new Error('ECONNREFUSED');
  };
  await assert.rejects(createCloudClient(config, { fetchImpl: down }).listMachines(), {
    code: 'network',
  });
  const bad = fakeFetch((url) =>
    url.endsWith('sign_in.json') ? json(200, { access_token: 't' }) : json(200, { oops: true }),
  );
  await assert.rejects(createCloudClient(config, { fetchImpl: bad }).listMachines(), {
    code: 'network',
  });
  const noToken = fakeFetch(() => json(200, {}));
  await assert.rejects(createCloudClient(config, { fetchImpl: noToken }).listMachines(), {
    code: 'network',
  });
});
