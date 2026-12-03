import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchesEvidenceText } from '../../../../packages/worldgen/scripts/evidence-text-hash.mjs';
import {
  hashBytes,
  readOptionalJson,
  writeIndex,
} from '../../../../packages/worldgen/scripts/structure-model-files.mjs';
import { readPlacementSourcesSync } from '../../../../packages/worldgen-earth/scripts/placement-sources.mjs';
import { normalize } from '../qualla-structures/classify.mjs';
import { readImportantLandmarks } from '../qualla-structures/work-ownership.mjs';
import {
  createLandmarkOverlapIndex,
  landmarkDistanceKm,
  loadLandmarkCoverage,
} from './important-landmark-overlaps.mjs';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const path = fileURLToPath(new URL('./WORLD-HERITAGE.json', import.meta.url));
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const [propertiesPath, wikidataPath, option] = process.argv.slice(2);
assert(
  propertiesPath && wikidataPath && (!option || option === '--check'),
  'Usage: node refresh-world-heritage-backlog.mjs <property-facts.json> <wikidata-p757.json> [--check]',
);

const backlog = read(path);
const properties = read(propertiesPath).sort((a, b) => Number(a.id) - Number(b.id));
const propertyById = new Map(properties.map((site) => [site.id, site]));
assert.equal(propertyById.size, properties.length, 'UNESCO property numbers must be unique');
const records = new Map(
  properties.map(({ id }) => [id, { models: new Set(), reservations: new Set() }]),
);
const placements = readPlacementSourcesSync(resolve(root, 'content/earth/source/placements'))
  .catalog.entries;
const coverage = loadLandmarkCoverage(root, placements);
const important = readImportantLandmarks(root);
const registered = read('content/worldgen/project.json').assets;
const sourceModels = new Map(
  coverage
    .filter((row) => row.hasModel && registered[row.assetId])
    .map((row) => [row.assetId, row]),
);
const placedAssets = new Set(placements.map((row) => row.asset));
const placementsById = new Map(placements.map((placement) => [placement.id, placement]));
const propertyIdsByQid = new Map();
for (const binding of read(wikidataPath).results.bindings) {
  const id = binding.unesco.value.match(/^\d+/)?.[0];
  const qid = binding.item.value.split('/').at(-1);
  if (!records.has(id) || !/^Q[1-9]\d*$/.test(qid)) continue;
  if (!propertyIdsByQid.has(qid)) propertyIdsByQid.set(qid, new Set());
  propertyIdsByQid.get(qid).add(id);
}

const names = new Map();
for (const site of properties) {
  assert(/^\d+$/.test(site.id) && ['Cultural', 'Mixed', 'Natural'].includes(site.category));
  const name = normalize(site.title);
  if (!names.has(name)) names.set(name, []);
  names.get(name).push(site);
}

function link(id, match, queue) {
  const record = records.get(id);
  if (!record) return;
  const asset = match.assetId ?? `molen.worldgen.structure.${match.id}`;
  if (sourceModels.has(asset)) record.models.add(asset);
  else if (match.id && queue) record.reservations.add(`${queue}:${match.id}`);
}

function overlap(match, queue) {
  for (const qid of match.wikidata) {
    for (const id of propertyIdsByQid.get(qid) ?? []) link(id, match, queue);
  }
  if (!match.anchor) return;
  for (const title of match.names) {
    for (const site of names.get(normalize(title)) ?? []) {
      if (site.coordinates.some((point) => landmarkDistanceKm(point, match.anchor) <= 3)) {
        link(site.id, match, queue);
      }
    }
  }
}

for (const row of coverage) {
  const queue =
    row.source === 'original structure catalog'
      ? 'structure-catalog'
      : row.source.startsWith('qualla-') || row.source === 'Qualla build queue'
        ? 'qualla'
        : undefined;
  overlap(row, queue);
}
for (const [assetId, model] of sourceModels) {
  const spec = await readOptionalJson(resolve(root, model.source, 'spec.json'));
  for (const url of spec?.referencePages ?? []) {
    const id =
      typeof url === 'string'
        ? url.match(/^https:\/\/whc\.unesco\.org\/[a-z-]+\/list\/(\d+)(?:[/?#]|$)/i)?.[1]
        : undefined;
    if (id) link(id, { assetId });
  }
}
for (const entry of important.entries) {
  const match = {
    ...entry,
    assetId: entry.modelRef,
    names: [entry.title, ...(entry.aliases ?? [])],
    wikidata: entry.wikidataId ? [entry.wikidataId] : [],
    anchor: [entry.referenceCoordinate.longitude, entry.referenceCoordinate.latitude],
  };
  link(entry.unescoId, match, 'important-landmarks');
  overlap(match, 'important-landmarks');
  coverage.push({
    ...match,
    assetId: match.assetId ?? `molen.worldgen.structure.${match.id}`,
    source: 'important-landmarks',
  });
}

for (const { unescoId, assetId } of backlog.confirmedMemberships) {
  assert(
    propertyById.has(unescoId) && sourceModels.has(assetId),
    `Invalid member link: ${unescoId} ${assetId}`,
  );
  link(unescoId, { assetId });
}

const targetsById = new Map(backlog.targets.map((target) => [target.id, target]));
assert.equal(targetsById.size, backlog.targets.length, 'Duplicate World Heritage target IDs');
const terrainByProperty = new Map();
const terrainByTarget = new Map();
for (const { unescoId, report } of backlog.terrainReviews ?? []) {
  const property = propertyById.get(unescoId);
  const bytes = readFileSync(resolve(root, report));
  const evidence = JSON.parse(bytes);
  const landscape = targetsById.get(evidence.targetId);
  const authoredTerrain =
    property?.category === 'Cultural' &&
    evidence.authoredFeatures?.some(({ targetId }) => {
      const target = targetsById.get(targetId);
      const model = sourceModels.get(target?.assetId);
      const placement = placementsById.get(target?.placementId);
      return (
        target?.status === 'reviewed' &&
        target.unescoId === unescoId &&
        evidence.componentId !== undefined &&
        target.componentId === evidence.componentId &&
        placement?.groundCutout &&
        model &&
        read(`${model.source}/spec.json`).category === 'natural-feature'
      );
    });
  assert(
    property &&
      (property.category !== 'Cultural' ||
        landscape?.representation === 'landscape' ||
        authoredTerrain),
    `Terrain review must name a natural or mixed property or a scoped cultural landscape: ${unescoId}`,
  );
  assert.equal(evidence.format, 'molen/world-heritage-terrain-review@1');
  assert.equal(evidence.unescoId, unescoId);
  assert(evidence.scope?.trim() && evidence.reviewedOn && evidence.views?.length, report);
  assert.equal(evidence.status, 'reviewed', report);
  assert(
    evidence.views.every(({ sha256 }) => /^sha256:[0-9a-f]{64}$/.test(sha256)),
    `Missing capture hashes: ${report}`,
  );
  if (evidence.targetId !== undefined) {
    assert(landscape?.representation === 'landscape' && landscape.status === 'reviewed', report);
    assert.equal(landscape.unescoId, unescoId);
    assert.equal(landscape.componentId, evidence.componentId);
    assert.equal(landscape.review, report);
    assert(
      matchesEvidenceText(bytes, landscape.reviewHash),
      `Landscape review has changed: ${report}`,
    );
    assert(!terrainByTarget.has(landscape.id), `Duplicate landscape review: ${landscape.id}`);
    terrainByTarget.set(landscape.id, report);
  }
  for (const feature of evidence.authoredFeatures ?? []) {
    const target = targetsById.get(feature.targetId);
    assert(target?.status === 'reviewed', `Missing reviewed terrain feature: ${feature.targetId}`);
    assert(
      target.unescoId === unescoId ||
        backlog.confirmedMemberships.some(
          (member) => member.unescoId === unescoId && member.assetId === target.assetId,
        ),
      `Terrain feature ${feature.targetId} has no confirmed membership in ${unescoId}`,
    );
    assert.equal(feature.placementId, target.placementId);
    const placement = placementsById.get(feature.placementId);
    assert.equal(placement?.asset, target.assetId);
    if (feature.anchor) assert.deepEqual(feature.anchor, placement.anchor);
    const review = read(target.review);
    if (feature.sourceHash) assert.equal(feature.sourceHash, review.sourceHash);
    assert(
      matchesEvidenceText(
        readFileSync(resolve(root, feature.review)),
        review.geographicReview.reportHash,
      ),
      `Terrain feature placement review has changed: ${feature.targetId}`,
    );
  }
  const reports = terrainByProperty.get(unescoId) ?? [];
  assert(!reports.includes(report), `Duplicate terrain review: ${report}`);
  terrainByProperty.set(unescoId, [...reports, report]);
}

const targetsByProperty = new Map();
const targetCounts = { queued: 0, claimed: 0, reviewed: 0 };
const findOverlap = createLandmarkOverlapIndex(coverage);
for (const target of backlog.targets) {
  assert(propertyById.has(target.unescoId), `Unknown property for target ${target.id}`);
  assert(Object.hasOwn(targetCounts, target.status), `Invalid status for ${target.id}`);
  targetCounts[target.status]++;
  if (target.status === 'reviewed' && target.representation === 'landscape') {
    assert(terrainByTarget.has(target.id), `Missing landscape review for ${target.id}`);
  } else if (target.status === 'reviewed') {
    const model = sourceModels.get(target.assetId);
    const placement = placementsById.get(target.placementId);
    assert(
      model && placement?.asset === target.assetId,
      `Missing model or placement for ${target.id}`,
    );
    assert.equal(target.sourceBundle, `${model.source}/source.json`);
    const review = read(target.review);
    const sidecar = read(`content/worldgen/${registered[target.assetId]}`);
    assert.equal(review.assetId, target.assetId);
    assert.equal(review.sourceHash, sidecar.sourceHash);
    assert.equal(review.runtimeHash, sidecar.hash);
    assert.equal(review.geographicReview?.status, 'passed', `${target.id} needs geographic review`);
    const placementHash = hashBytes(JSON.stringify(placement));
    assert.equal(review.geographicReview.placementHash, placementHash, target.id);
    let modelReview = review;
    if (review.format === 'molen/structure-placement-qa@1') {
      assert.equal(review.candidateId, target.id);
      assert.equal(review.placementId, target.placementId);
      assert.deepEqual(review.geographicReview.anchor, placement.anchor);
      assert.equal(review.assetReview, `${model.source}/qa.json`);
      const assetReview = readFileSync(resolve(root, review.assetReview));
      assert(matchesEvidenceText(assetReview, review.assetReviewHash), target.id);
      modelReview = JSON.parse(assetReview);
      assert.equal(modelReview.assetId, target.assetId);
      for (const key of ['sourceHash', 'runtimeHash', 'inputHash'])
        assert.equal(review[key], modelReview[key], `${target.id} ${key}`);
      const report = readFileSync(resolve(root, target.placementReport));
      assert(matchesEvidenceText(report, review.geographicReview.reportHash), target.id);
      const reportDoc = JSON.parse(report);
      assert.equal(reportDoc.placementId, target.placementId);
      assert.equal(reportDoc.assetId, target.assetId);
      assert.deepEqual(reportDoc.anchor, placement.anchor);
      assert.equal(reportDoc.placementHash, placementHash);
    } else {
      assert.equal(review.geographicReview.placementId, target.placementId);
    }
    for (const name of ['geometryValidation', 'fidelityReview', 'runtimeLodReview']) {
      assert.equal(modelReview[name]?.status, 'passed', `${target.id} needs ${name}`);
    }
    link(target.unescoId, target);
  } else if (target.status === 'queued') {
    const conflict = findOverlap(target);
    assert(
      !conflict,
      `${target.id} overlaps ${conflict?.id ?? conflict?.assetId} in ${conflict?.source}`,
    );
  } else {
    assert(target.owner?.trim(), `Missing claim owner for ${target.id}`);
  }
  if (!targetsByProperty.has(target.unescoId)) targetsByProperty.set(target.unescoId, []);
  targetsByProperty.get(target.unescoId).push(target.id);
}

const reviewedPropertyScopes = new Map();
for (const review of backlog.propertyReviews ?? []) {
  const { unescoId, reference, components } = review;
  assert(propertyById.has(unescoId) && !reviewedPropertyScopes.has(unescoId));
  assert(reference.startsWith(`https://whc.unesco.org/en/list/${unescoId}/`));
  assert(components.length && new Set(components).size === components.length);
  const scoped = backlog.targets.filter((target) => target.unescoId === unescoId);
  assert(
    scoped.every((target) => target.status === 'reviewed'),
    `Open targets for ${unescoId}`,
  );
  for (const component of components) {
    assert(
      scoped.some((target) => target.componentId === component),
      `No reviewed feature for ${component}`,
    );
  }
  reviewedPropertyScopes.set(unescoId, review);
}

const counts = {
  comparedProperties: properties.length,
  registeredModels: sourceModels.size,
  modelEvidence: 0,
  existingQueue: 0,
  needsFeatureReview: 0,
  natural: 0,
  reviewedPropertyScopes: reviewedPropertyScopes.size,
};
const sites = properties.map(({ id, title, category }) => {
  const { models, reservations } = records.get(id);
  const modelIds = [...models].sort();
  const modelTargets = targetsByProperty.get(id);
  const terrainReviews = terrainByProperty.get(id);
  const status =
    category === 'Natural'
      ? 'natural'
      : models.size
        ? 'modelEvidence'
        : reservations.size
          ? 'existingQueue'
          : 'needsFeatureReview';
  counts[status]++;
  return {
    id,
    title,
    category,
    status,
    ...(modelIds.length
      ? { models: modelIds, placed: modelIds.filter((assetId) => placedAssets.has(assetId)) }
      : {}),
    ...(reservations.size ? { reservations: [...reservations].sort() } : {}),
    ...(modelTargets ? { targets: modelTargets } : {}),
    ...(terrainReviews ? { terrainReviews } : {}),
    ...(reviewedPropertyScopes.has(id) ? { propertyReview: reviewedPropertyScopes.get(id) } : {}),
  };
});
const output = `${JSON.stringify({ ...backlog, counts, targetCounts, sites }, null, 2)}\n`;
if (option === '--check') {
  assert.equal(
    readFileSync(path, 'utf8').replaceAll('\r\n', '\n'),
    output,
    'Refresh the World Heritage backlog',
  );
} else {
  await writeIndex(path, output);
}
console.log({ ...counts, targets: targetCounts });
