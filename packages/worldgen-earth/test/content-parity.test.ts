import { describe, expect, it } from 'vitest';
import { PLACES } from './helpers/pack';

// Pins the business catalog identity. It is a renderer cache key, and the catalog decides which
// generic storefront a mapped business gets. It moved into the molen.earth pack unchanged.
// Generated geometry is pinned separately by the us-retail and sammamish fixture tests.
describe('earth content parity', () => {
  it('keeps the business catalog hash', () => {
    expect(PLACES.businesses.hash).toBe(
      'sha256:0e42d3eddfa8204b0272f8261154dbdd204c3473e845cf198d8e90129f7e3f95',
    );
  });
});
