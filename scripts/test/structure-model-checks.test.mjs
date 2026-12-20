// The gate behind `pnpm source:check`: a model rebuilt since it last passed the check is named.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { modelStamp, uncheckedModels, uncheckedProblem } from '../structure-model-checks.mjs';

const sidecar = (street = 'sha256:c') => ({
  hash: 'sha256:a',
  runtimeLods: { levels: [{ hash: 'sha256:b' }, { hash: street }] },
});
const model = (id, street) => ({ id, stamp: modelStamp(sidecar(street)) });

test('a model passes while every file is the one that was checked', () => {
  const { stamp } = model('mill');
  assert.deepEqual(uncheckedModels([model('mill')], { passed: { mill: stamp }, known: {} }), []);
  const rebuilt = model('mill', 'sha256:d');
  assert.deepEqual(uncheckedModels([rebuilt], { passed: { mill: stamp }, known: {} }), [rebuilt]);
});

test('known faults stand only until the model is rebuilt', () => {
  const known = { mill: `${model('mill').stamp} flicker street` };
  assert.deepEqual(uncheckedModels([model('mill')], { passed: {}, known }), []);
  assert.equal(uncheckedModels([model('mill', 'sha256:d')], { passed: {}, known }).length, 1);
});

test('the message names the command to run', () => {
  assert.equal(uncheckedProblem([]), undefined);
  assert.match(uncheckedProblem([{ id: 'mill' }, { id: 'tower' }]), /--ids=mill,tower/);
  const many = Array.from({ length: 40 }, (_, i) => ({ id: `m${i}` }));
  assert.match(uncheckedProblem(many), /^40 structure models .*--unchecked/s);
});
