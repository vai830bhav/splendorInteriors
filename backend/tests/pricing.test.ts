import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPinCodeServiceability } from '../src/utils/pricing.js';

test('PIN code serviceability classifies Rajamahendravaram 533xxx locally', () => {
  const res = checkPinCodeServiceability('533105');
  assert.equal(res.serviceable, true);
  assert.equal(res.zone, 'LOCAL_RAJAMAHENDRAVARAM');
  assert.equal(res.installationAvailable, true);
});

test('PIN code serviceability rejects invalid PIN codes', () => {
  const res = checkPinCodeServiceability('0123');
  assert.equal(res.serviceable, false);
  assert.equal(res.zone, 'INVALID');
});
