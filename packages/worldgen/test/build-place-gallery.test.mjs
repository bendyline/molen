import { describe, expect, it } from 'vitest';
import { placeReviewLabel } from '../scripts/build-place-gallery.mjs';
import { hashBytes } from '../scripts/structure-model-files.mjs';

const asset = 'molen.worldgen.structure.test';
const passed = { status: 'passed' };
function bundle(changes = {}) {
  const placement = { id: 'place', asset, status: 'preview', anchor: [1, 2], ...changes };
  return {
    asset,
    placement,
    sidecar: { sourceHash: 'new', hash: 'runtime', runtimeLods: { recipeHash: 'recipe' } },
    qa: {
      assetId: asset,
      inputHash: 'reviewed',
      sourceHash: 'old',
      runtimeHash: 'runtime',
      visualReview: passed,
      fidelityReview: passed,
      runtimeLodReview: { ...passed, recipeHash: 'recipe' },
      geographicReview: { ...passed, placementHash: hashBytes(JSON.stringify(placement)) },
    },
  };
}

describe('geographic gallery review labels', () => {
  it('labels a symbolic exhibit even when its old placement passed review', () => {
    const symbolic = { label: 'Symbolic representation of the experience' };
    expect(placeReviewLabel({ ...bundle(), symbolic })).toBe(symbolic.label);
  });

  it('keeps model approval after a rebuild and accepts older hash-bound records without placementId', () => {
    const record = bundle();
    expect(placeReviewLabel(record)).toBe('Model and placement reviewed');
    record.qa.mediumFiReview = { status: 'pending' };
    expect(placeReviewLabel(record)).toContain('medium-fi review pending');
  });

  it('does not infer a full model approval from missing, unrelated or partial records', () => {
    const record = bundle();
    for (const qa of [
      undefined,
      { ...record.qa, assetId: 'other' },
      { ...record.qa, inputHash: undefined },
      { ...record.qa, fidelityReview: undefined },
      { ...record.qa, visualReview: { status: 'pending' } },
    ])
      expect(placeReviewLabel({ ...record, qa })).toBe('Imported model · review pending');
    const qa = { assetId: asset, inputHash: 'input', mediumFiReview: passed };
    expect(placeReviewLabel({ asset, qa })).toContain('no separate visual or fidelity review');
  });

  it('checks placement status, identity and hash even with a ready catalog record', () => {
    const record = bundle();
    for (const entry of [
      bundle({ status: 'draft' }),
      { ...record, placement: { ...record.placement, anchor: [1, 3] } },
      { ...record, qa: { ...record.qa, geographicReview: { status: 'pending' } } },
      {
        ...record,
        qa: {
          ...record.qa,
          geographicReview: { ...record.qa.geographicReview, placementId: 'other' },
        },
      },
    ])
      for (const reviewed of [undefined, { readiness: 'ready' }])
        expect(placeReviewLabel({ ...entry, reviewed })).toContain('placement review pending');
  });

  it('distinguishes historical and proposed placements from active previews', () => {
    const history = bundle({ status: 'historical', appearance: { representedDate: '1930' } });
    expect(placeReviewLabel(history)).toBe('Historical placement · 1930');
    expect(placeReviewLabel(bundle({ status: 'proposal' }))).toContain('Opt-in proposal');
  });

  it('does not imply placement approval for reusable or unplaced models', () => {
    const { qa } = bundle();
    expect(placeReviewLabel({ asset, qa, reusable: true })).toBe('Reusable model reviewed');
    expect(placeReviewLabel({ asset, qa })).toContain('no authored placement');
    qa.geographicReview = { status: 'pending-placement' };
    expect(placeReviewLabel({ asset, qa })).toBe('Model reviewed · placement pending');
  });

  it('preserves the additional catalog and World Heritage requirements', () => {
    const record = bundle();
    const catalog = (placementKind, readiness = 'ready') =>
      placeReviewLabel({ ...record, reviewed: { readiness, geographic: { placementKind } } });
    expect(catalog('native-water')).toContain('native Earth');
    expect(catalog('map-category')).toContain('rule integration');
    expect(catalog('preview')).toBe('Exterior, rendering and placement reviewed');
    expect(catalog('preview', 'pending')).toBe('Catalog review pending');
    record.heritage = { placementId: 'place' };
    record.qa.geographicReview.placementId = 'place';
    expect(placeReviewLabel(record)).toBe('Model and placement reviewed');
    record.qa.sourceHash = record.sidecar.sourceHash;
    expect(placeReviewLabel(record)).toContain('World Heritage feature');
  });
});
