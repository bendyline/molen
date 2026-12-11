import { mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { retryFileOperation, writeIndex } from '../scripts/structure-model-files.mjs';

vi.mock('node:fs/promises', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, rename: vi.fn(actual.rename) };
});

const actual = await vi.importActual('node:fs/promises');
const platform = Object.getOwnPropertyDescriptor(process, 'platform');
let dir;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'molen-structure-writes-'));
  Object.defineProperty(process, 'platform', { ...platform, value: 'win32' });
});
afterEach(async () => {
  Object.defineProperty(process, 'platform', platform);
  vi.useRealTimers();
  vi.mocked(rename).mockReset().mockImplementation(actual.rename);
  if (!resolve(dir).startsWith(`${resolve(tmpdir())}${sep}`))
    throw new Error('Unexpected fixture directory');
  await rm(dir, { recursive: true, force: true });
});

/** Fake backoff timers, while real file I/O between them still gets event-loop turns. */
async function settleWithFakeTimers(promise) {
  let settled = false;
  promise.then(
    () => (settled = true),
    () => (settled = true),
  );
  while (!settled) {
    await new Promise((done) => setImmediate(done));
    await vi.runOnlyPendingTimersAsync();
  }
  return promise;
}

it('waits out a rename lock that outlasts a few seconds, then cleans its temporary file', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'Date'] });
  const target = join(dir, 'asset.json');
  await writeFile(target, 'old');
  // 25 denials span about 20 s of backoff: longer than the old 21-attempt (4.6 s) budget.
  for (let i = 0; i < 25; i++)
    vi.mocked(rename).mockImplementationOnce(async () => {
      throw Object.assign(new Error('scanner lock'), { code: 'EPERM' });
    });
  await settleWithFakeTimers(writeIndex(target, 'new'));
  expect(rename).toHaveBeenCalledTimes(26);
  expect(await readFile(target, 'utf8')).toBe('new');
  expect(await readdir(dir)).toEqual(['asset.json']);
});

it('gives up on a persistent lock after its budget and says what holds the file', async () => {
  vi.useFakeTimers();
  const operation = vi
    .fn()
    .mockRejectedValue(Object.assign(new Error('operation not permitted'), { code: 'EPERM' }));
  const result = expect(retryFileOperation(operation, 5_000)).rejects.toThrow(
    /operation not permitted \(still locked after 5\.\d s: another process/,
  );
  await vi.runAllTimersAsync();
  await result;
  expect(operation.mock.calls.length).toBeGreaterThan(5);
});

it.each(['ENOENT', 'ENOSPC'])('does not retry %s', async (code) => {
  const error = Object.assign(new Error(code), { code });
  const operation = vi.fn().mockRejectedValue(error);
  await expect(retryFileOperation(operation)).rejects.toBe(error);
  expect(operation).toHaveBeenCalledTimes(1);
});
