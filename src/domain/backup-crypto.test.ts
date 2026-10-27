// @vitest-environment node

import { expect, test } from 'vitest';
import { calculateSha256 } from './backup-crypto';

test('calculates the lowercase SHA-256 hash used by mobile backups', async () => {
  await expect(calculateSha256('abc')).resolves.toBe(
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});
