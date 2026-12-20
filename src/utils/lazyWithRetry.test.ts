import assert from 'node:assert/strict';
import test from 'node:test';
import { importWithRetry } from './lazyWithRetry';

test('importWithRetry resolves immediately on first success', async () => {
  let calls = 0;
  const result = await importWithRetry(async () => {
    calls += 1;
    return { default: 'ok' };
  }, [1, 1]);

  assert.deepEqual(result, { default: 'ok' });
  assert.equal(calls, 1);
});

test('importWithRetry retries transient failures and resolves when module recovers', async () => {
  let calls = 0;
  const result = await importWithRetry(async () => {
    calls += 1;
    if (calls < 3) {
      throw new TypeError('Failed to fetch dynamically imported module');
    }
    return { default: 'recovered' };
  }, [1, 1]);

  assert.deepEqual(result, { default: 'recovered' });
  assert.equal(calls, 3);
});

test('importWithRetry rethrows the last error after exhausting retries', async () => {
  let calls = 0;
  await assert.rejects(
    () =>
      importWithRetry(async () => {
        calls += 1;
        throw new TypeError(`fail-${calls}`);
      }, [1, 1]),
    /fail-3/
  );
  assert.equal(calls, 3);
});
