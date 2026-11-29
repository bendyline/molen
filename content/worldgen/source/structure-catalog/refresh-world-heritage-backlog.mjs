import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  readOptionalJson,
  writeIndex,
} from '../../../../packages/worldgen/scripts/structure-model-files.mjs';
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
const coverage = loadLandmarkCoverage(root);
const important = readImportantLandmarks(root);
const registered = read('content/worldgen/project.json').assets;
const sourceModels = new Map(
  coverage
    .filter((row) => row.hasModel && registered[row.assetId])
    .map((row) => [row.assetId, row]),
);
const placedAssets = new Set(
  coverage.filter((row) => row.source === 'Earth placement catalog').map((row) => row.assetId),
);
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

const terrainByProperty = new Map();
for (const { unescoId, report } of backlog.terrainReviews ?? []) {
  const property = propertyById.get(unescoId);
  assert(
    property && property.category !== 'Cultural',
    `Terrain review must name a natural or mixed property: ${unescoId}`,
  );
  const evidence = read(report);
  assert.equal(evidence.format, 'molen/world-heritage-terrain-review@1');
  assert.equal(evidence.unescoId, unescoId);
  assert(evidence.scope?.trim() && evidence.reviewedOn && evidence.views?.length, report);
  assert.equal(evidence.status, 'reviewed', report);
  assert(
    evidence.views.every(({ sha256 }) => /^sha256:[0-9a-f]{64}$/.test(sha256)),
    `Missing capture hashes: ${report}`,
  );
  const reports = terrainByProperty.get(unescoId) ?? [];
  assert(!reports.includes(report), `Duplicate terrain review: ${report}`);
  terrainByProperty.set(unescoId, [...reports, report]);
}

const targetsByProperty = new Map();
const targetIds = new Set();
const targetCounts = { queued: 0, claimed: 0, reviewed: 0 };
const findOverlap = createLandmarkOverlapIndex(coverage);
for (const target of backlog.targets) {
  assert(propertyById.has(target.unescoId), `Unknown property for target ${target.id}`);
  assert(!targetIds.has(target.id), `Duplicate target: ${target.id}`);
  targetIds.add(target.id);
  assert(Object.hasOwn(targetCounts, target.status), `Invalid status for ${target.id}`);
  targetCounts[target.status]++;
  if (target.status === 'reviewed') {
    const model = sourceModels.get(target.assetId);
    assert(
      model && placedAssets.has(target.assetId),
      `Missing model or placement for ${target.id}`,
    );
    assert.equal(target.sourceBundle, `${model.source}/source.json`);
    const review = read(target.review);
    const sidecar = read(`content/worldgen/${registered[target.assetId]}`);
    assert.equal(review.assetId, target.assetId);
    assert.equal(review.sourceHash, sidecar.sourceHash);
    assert.equal(review.runtimeHash, sidecar.hash);
    assert.equal(review.geographicReview.placementId, target.placementId);
    for (const name of [
      'geometryValidation',
      'fidelityReview',
      'runtimeLodReview',
      'geographicReview',
    ]) {
      assert.equal(review[name]?.status, 'passed', `${target.id} needs ${name}`);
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

const counts = {
  comparedProperties: properties.length,
  registeredModels: sourceModels.size,
  modelEvidence: 0,
  existingQueue: 0,
  needsFeatureReview: 0,
  natural: 0,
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
