// The gate behind `pnpm source:check`: a model that has never been checked is named, a rebuilt one is not.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { modelStamp, uncheckedModels, uncheckedProblem } from '../structure-model-checks.mjs';

const sidecar = (street = 'sha256:c') => ({
  hash: 'sha256:a',
  runtimeLods: { levels: [{ hash: 'sha256:b' }, { hash: street }] },
});
const model = (id, street) => ({ id, stamp: modelStamp(sidecar(street)) });

test('a model that has passed once stays passed when it is rebuilt', () => {
  const { stamp } = model('mill');
  const rebuilt = model('mill', 'sha256:d');
  assert.notEqual(rebuilt.stamp, stamp);
  for (const mill of [model('mill'), rebuilt])
    assert.deepEqual(uncheckedModels([mill], { passed: { mill: stamp }, known: {} }), []);
});

test('known faults stand when the model is rebuilt', () => {
  const known = { mill: `${model('mill').stamp} flicker street` };
  for (const mill of [model('mill'), model('mill', 'sha256:d')])
    assert.deepEqual(uncheckedModels([mill], { passed: {}, known }), []);
});

test('a new model has to pass', () => {
  const added = model('constructor');
  assert.deepEqual(uncheckedModels([added], { passed: { mill: 'x' }, known: {} }), [added]);
});

test('the message names the command to run', () => {
  assert.equal(uncheckedProblem([]), undefined);
  assert.match(uncheckedProblem([{ id: 'mill' }, { id: 'tower' }]), /--ids=mill,tower/);
  const many = Array.from({ length: 40 }, (_, i) => ({ id: `m${i}` }));
  assert.match(uncheckedProblem(many), /^40 structure models .*--unchecked/s);
});
