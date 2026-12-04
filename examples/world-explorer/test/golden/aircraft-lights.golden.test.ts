import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { it } from 'vitest';

it('lights aircraft by their types: red left and green right, flashing strobes, landing lights on the runway, seen from afar, small by day', async () => {
  await promisify(execFile)(
    process.execPath,
    [resolve('test/visual/capture-aircraft-lights.mjs')],
    {
      cwd: process.cwd(),
      env: process.env,
      timeout: 300000,
      maxBuffer: 4 * 1024 * 1024,
    },
  );
});
