import { describe, expect, it } from 'vitest';
import { hashEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import { hashBytes } from '../../worldgen/scripts/structure-model-files.mjs';
import { reviewedProposalPlacement } from '../scripts/reviewed-proposal-placement.mjs';

const placement = {
  id: 'plan.tower',
  status: 'proposal',
  asset: 'plan.tower',
  anchor: [10, 10],
  bounds: [9.99, 9.99, 10.01, 10.01],
  orientation: 'fixed',
  heading: 0.2,
};
const placementHash = hashBytes(JSON.stringify(placement));
const inputHash = hashBytes('design source');
const mapBytes = JSON.stringify({ anchor: placement.anchor, heading: placement.heading });
const sidecar = {
  hash: hashBytes('runtime master'),
  runtimeLods: {
    levels: ['skyline', 'district', 'street', 'closeup'].map((name) => ({
      name,
      hash: hashBytes(name),
    })),
  },
};
const image = Buffer.from('review frame');
const validReport = {
  format: 'molen/structure-proposal-review@1',
  inputHash,
  assetId: placement.asset,
  runtimeHash: sidecar.hash,
  placementHash,
  selectedProposal: placement.id,
  siteFrameHash: hashEvidenceText(mapBytes),
  defaultView: { proposalRequests: 0 },
  dateOnlyView: { proposalRequests: 0 },
  failedLoad: { fallbackRetained: true },
  levels: sidecar.runtimeLods.levels.map(({ name, hash }) => ({
    level: name,
    modelHash: hash,
    visibleDraws: 3,
    liveGeometriesAfterUnload: 0,
    groundRestored: true,
    surroundingsRetained: true,
    signedControlErrorsMeters: [0.001, 0.002, 0.003],
    inspectedFrames: [{ path: `shots/proposal/${name}.png`, hash: hashBytes(image) }],
  })),
};
const check = (report, readImage = async () => image, signed = false) => {
  const reportBytes = JSON.stringify(report);
  return reviewedProposalPlacement({
    placement,
    placementHash,
    inputHash,
    sidecar,
    qa: {
      reviewedOn: signed ? '2026-12-26' : undefined,
      geographicReview: {
        status: 'passed',
        placementHash,
        proposalReportHash: hashEvidenceText(reportBytes),
      },
    },
    reportBytes,
    mapBytes,
    readImage,
  });
};

function recheck(report = validReport) {
  const archived = structuredClone(validReport);
  archived.levels[0].modelHash = hashBytes('previous skyline');
  const reportBytes = JSON.stringify(archived);
  const recheckBytes = JSON.stringify(report);
  const signed = (bytes) => ({
    reviewedOn: '2026-12-26',
    geographicReview: {
      status: 'passed',
      placementHash,
      proposalReportHash: hashEvidenceText(bytes),
    },
  });
  return {
    placement,
    placementHash,
    inputHash,
    sidecar,
    mapBytes,
    qa: signed(reportBytes),
    supplement: signed(recheckBytes),
    reportBytes,
    recheckBytes,
    readImage: async () => image,
  };
}

describe('reviewed proposal placements', () => {
  it('checks archived proposal frames against a signed report and rejects mismatched local files', async () => {
    const absent = async () => undefined;
    expect(await check(validReport, absent)).toBe(false);
    expect(await check(validReport, absent, true)).toBe(true);
    expect(await check(validReport, async () => Buffer.from('different'), true)).toBe(false);
    const broken = structuredClone(validReport);
    broken.levels[0].inspectedFrames[0].hash = 'bad';
    expect(await check(broken, absent, true)).toBe(false);
  });
  it('requires current site and model evidence in all four levels', async () => {
    expect(await check(validReport)).toBe(true);
    expect(await check({ ...validReport, selectedProposal: 'unrelated' })).toBe(false);
    expect(await check({ ...validReport, siteFrameHash: hashBytes('old map') })).toBe(false);
    expect(await check({ ...validReport, levels: validReport.levels.slice(1) })).toBe(false);
    expect(await check(validReport, async () => Buffer.from('changed image'))).toBe(false);
  });

  it('rejects default model requests and missing fallback on load failure', async () => {
    expect(await check({ ...validReport, defaultView: { proposalRequests: 1 } })).toBe(false);
    expect(await check({ ...validReport, dateOnlyView: { proposalRequests: 1 } })).toBe(false);
    expect(await check({ ...validReport, failedLoad: { fallbackRetained: false } })).toBe(false);
  });

  it('refreshes stale LOD captures using only the separately inspected proposal shots', async () => {
    const input = recheck();
    expect(await reviewedProposalPlacement({ ...input, supplement: undefined })).toBe(false);
    const paths = [];
    input.readImage = async (path) => {
      paths.push(path);
      return image;
    };
    expect(await reviewedProposalPlacement(input)).toBe(true);
    expect(paths).toEqual(
      sidecar.runtimeLods.levels.map(({ name }) => `shots/supplement/proposal/${name}.png`),
    );
    input.readImage = async () => undefined;
    expect(await reviewedProposalPlacement(input)).toBe(true);
    input.readImage = async () => Buffer.from('different pixels');
    expect(await reviewedProposalPlacement(input)).toBe(false);
  });

  it('requires both signed reviews for the same placement and both intact reports', async () => {
    for (const key of ['qa', 'supplement']) {
      const unsigned = recheck();
      delete unsigned[key].reviewedOn;
      expect(await reviewedProposalPlacement(unsigned)).toBe(false);
      for (const change of [
        { status: 'pending' },
        { placementHash: hashBytes('another site') },
        { proposalReportHash: hashBytes('different report') },
      ]) {
        const input = recheck();
        Object.assign(input[key].geographicReview, change);
        expect(await reviewedProposalPlacement(input)).toBe(false);
      }
    }
    for (const key of ['reportBytes', 'recheckBytes']) {
      const input = recheck();
      delete input[key];
      expect(await reviewedProposalPlacement(input)).toBe(false);
    }
  });

  it('applies the same site, fallback, LOD and frame checks to a signed recheck', async () => {
    for (const change of [
      { inputHash: hashBytes('old design') },
      { placementHash: hashBytes('other site') },
      { siteFrameHash: hashBytes('old map') },
      { failedLoad: { fallbackRetained: false } },
      { dateOnlyView: { proposalRequests: 1 } },
      { levels: validReport.levels.slice(1) },
    ])
      expect(await reviewedProposalPlacement(recheck({ ...validReport, ...change }))).toBe(false);
    for (const change of [
      { modelHash: hashBytes('stale skyline') },
      { signedControlErrorsMeters: [0, 0, 0.051] },
      { groundRestored: false },
      {
        inspectedFrames: [
          { path: 'shots/supplement/proposal/skyline.png', hash: hashBytes(image) },
        ],
      },
    ]) {
      const report = structuredClone(validReport);
      Object.assign(report.levels[0], change);
      expect(await reviewedProposalPlacement(recheck(report))).toBe(false);
    }
  });
});
