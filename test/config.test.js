import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, hasCredentials } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims, coerces and bounds the values', () => {
  const config = normalizeConfig({ email: ' a@b.c ', region: 'us', poll_frequency: '600' });
  assert.equal(config.email, 'a@b.c');
  assert.equal(config.region, 'us');
  assert.equal(config.poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 5 }).poll_frequency, 60);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
  assert.equal(normalizeConfig({ region: 'xx' }).region, 'eu');
});

test('hasCredentials needs the four credential fields', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  const full = { email: 'a', password: 'b', app_id: 'c', app_secret: 'd' };
  assert.equal(hasCredentials(normalizeConfig(full)), true);
  assert.equal(hasCredentials(normalizeConfig({ ...full, app_secret: '' })), false);
});
