import { describe, expect, it } from 'vitest';
import { identicalModelProblems } from '../../worldgen-earth/scripts/accept-identical-models.mjs';
import { acceptedInputHashes, acceptsInput } from '../scripts/review-inputs.mjs';

const record = {
  acceptedOn: '2026-12-18',
  reviewedInputHash: 'old',
  inputHash: 'new',
  sourceHash: 's',
  runtimeHash: 'r',
};
const qa = { inputHash: 'old', sourceHash: 's', runtimeHash: 'r', identicalModel: [record] };

describe('reviews of an identical model', () => {
  it('stand on their own inputs, or through a record for the current ones', () => {
    expect([...acceptedInputHashes({ ...qa, identicalModel: undefined }, 'new')]).toEqual(['new']);
    expect([...acceptedInputHashes(qa, 'new')].sort()).toEqual(['new', 'old']);
    expect([...acceptedInputHashes(undefined, undefined)]).toEqual([]);
  });

  it('reopen with the next edit, a new model or a new review', () => {
    expect(acceptedInputHashes(qa, 'newer').has('old')).toBe(false);
    for (const change of [{ runtimeHash: 'r2' }, { sourceHash: 's2' }, { inputHash: 'older' }])
      expect(acceptedInputHashes({ ...qa, ...change }, 'new').has('old')).toBe(false);
  });

  it('stand for good once the visual review has passed', () => {
    const passed = { inputHash: 'old', visualReview: { status: 'passed' } };
    expect([...acceptedInputHashes(passed, 'newer')].sort()).toEqual(['newer', 'old']);
    const pending = { ...passed, visualReview: { status: 'pending' } };
    expect(acceptedInputHashes(pending, 'newer').has('old')).toBe(false);
    expect([...acceptedInputHashes(passed, undefined)]).toEqual([]);
  });

  it('compare a plain hash as before', () => {
    expect(acceptsInput('a', 'a')).toBe(true);
    expect(acceptsInput('a', 'b')).toBe(false);
    expect(acceptsInput(new Set(), undefined)).toBe(false);
  });

  it('need disk, build stamp and review to agree, on unchanged sources', () => {
    const same = { source: 's', runtime: 'r' };
    const check = (extra = {}) =>
      identicalModelProblems({ qa, disk: same, stamped: same, changed: [], ...extra }).join();
    expect(check()).toBe('');
    expect(check({ disk: { ...same, source: 'x' } })).toMatch(/model changed/);
    expect(check({ stamped: { ...same, runtime: 'x' } })).toMatch(/did not make this model/);
    expect(check({ changed: ['recipe.mjs'] })).toMatch(/recipe\.mjs/);
    expect(check({ qa: { inputHash: 'old' }, disk: {}, stamped: {} })).toMatch(/names no model/);
  });
});
