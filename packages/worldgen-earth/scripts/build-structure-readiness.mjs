/** Offline evidence ledger. File existence is never treated as a completed visual review. */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matchesEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import { formatJson } from '../../worldgen/scripts/format-json.mjs';
import { acceptedInputHashes } from '../../worldgen/scripts/review-inputs.mjs';
import { validateStructureCollections } from '../../worldgen/scripts/structure-collections.mjs';
import { structureReleaseCandidates } from '../../worldgen/scripts/structure-identity.mjs';
import { modelInputHash, writeIndex } from '../../worldgen/scripts/structure-model-files.mjs';
import {
  knownSourceEntries,
  structureSourceDirectory,
} from '../../worldgen/scripts/structure-source-paths.mjs';
import { collectionReadiness } from './collection-readiness.mjs';
import { readGroundSources } from './ground-sources.mjs';
import {
  hasHistoricalPlacementCapture,
  hasUsableStructurePlacement,
  historicalIdentityResolved,
} from './historical-placement.mjs';
import { reviewedMediumFi } from './medium-fi-readiness.mjs';
import { readStructurePlacements } from './placement-sources.mjs';
import { readinessRefresh } from './readiness-refresh.mjs';
import { readinessSourceIdentity } from './readiness-source-identity.mjs';
import { reviewedCategoryRules } from './reviewed-category-rules.mjs';
import {
  currentSupplement,
  retainedPreviews,
  reviewedFramesMatch,
  supplementPath,
} from './reviewed-frames.mjs';
import { reviewedNativeWater } from './reviewed-native-water.mjs';
import { reviewedProposalPlacement } from './reviewed-proposal-placement.mjs';
import {
  nativePointSourcePath,
  reviewedOrientationFrame,
  reviewedSourceMapFrame,
} from './reviewed-source-map-frame.mjs';
import { subterraneanIdentityResolved } from './reviewed-subterranean-placement.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const catalog = await readJson('content/worldgen/source/structure-catalog/candidates.json');
const releaseCandidates = structureReleaseCandidates(catalog);
const details = await readJson('content/earth/structures/evidence/wikidata-details.json');
const geographic = await readJson('content/earth/structures/georeferencing.json');
const identityReview = await readJson('content/earth/structures/identity-review.json');
const placements = await readStructurePlacements();
const mapRules = await readJson('content/earth/structures/map-rules.json');
const waterFeatures = (await readGroundSources('water-features')).map(({ record }) => record);
const project = await readJson('content/worldgen/project.json');
const geoById = new Map(geographic.candidates.map((entry) => [entry.candidateId, entry]));
const reviewedById = new Map(identityReview.reviews.map((entry) => [entry.candidateId, entry]));
const sourceEntries = knownSourceEntries();
const hash = (buffer) => `sha256:${createHash('sha256').update(buffer).digest('hex')}`;
const bytes = async (path) =>
  readFile(resolve(root, path)).catch((error) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
const plainPath = (path) => path.replaceAll('\\', '/');
async function imageFiles(directory) {
  const entries = await readdir(resolve(root, directory), { withFileTypes: true }).catch(
    (error) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    },
  );
  return retainedPreviews(entries).map((name) => `${directory}/${name}`);
}
const collectionPath = 'content/worldgen/source/structure-catalog/collections.json';
const collectionBytes = await bytes(collectionPath);
const collections = validateStructureCollections(JSON.parse(collectionBytes), catalog.candidates);
const selectedArguments = process.argv.filter((argument) => argument.startsWith('--ids='));
if (process.argv.includes('--ids') || selectedArguments.length > 1)
  throw new Error(
    'Use one --ids=stari_most,pont_de_normandie argument for a selected readiness refresh.',
  );
const selectedArgument = selectedArguments[0];
if (selectedArgument && process.argv.includes('--check'))
  throw new Error('--check always verifies the full ledger; omit --ids.');
const refresh = selectedArgument
  ? readinessRefresh(
      releaseCandidates,
      await readJson('content/earth/structures/readiness.json'),
      selectedArgument.slice(6).split(','),
      { collections, hash: hash(collectionBytes) },
    )
  : undefined;
async function modelReadiness(candidate, geo) {
  if (geo?.wikidataId !== candidate.wikidataId)
    throw new Error(`${candidate.id}: stale geographic identity; regenerate georeferencing`);
  const sourceIdentity = readinessSourceIdentity(candidate, geo, sourceEntries);
  const { asset, key } = sourceIdentity;
  const sourceDirectory =
    sourceIdentity.sourcePath ?? plainPath(relative(root, structureSourceDirectory(key)));
  const registeredSidecar = project.assets?.[asset];
  const sidecarPath = registeredSidecar ? `content/worldgen/${registeredSidecar}` : undefined;
  const sidecarBytes = sidecarPath ? await bytes(sidecarPath) : undefined;
  const sidecar = sidecarBytes ? JSON.parse(sidecarBytes) : undefined;
  const runtimePath =
    sidecarPath && sidecar?.files?.main
      ? plainPath(relative(root, resolve(root, dirname(sidecarPath), sidecar.files.main)))
      : null;
  const sourcePath = `${sourceDirectory}/models/source.glb`;
  const [source, runtime, sourceManifestBytes, reviewBytes, specBytes, captureBytes] =
    await Promise.all([
      bytes(sourcePath),
      runtimePath ? bytes(runtimePath) : undefined,
      bytes(`${sourceDirectory}/source.json`),
      bytes(`${sourceDirectory}/qa.json`),
      bytes(`${sourceDirectory}/spec.json`),
      bytes(`${sourceDirectory}/capture-report.json`),
    ]);
  const sourceManifest = sourceManifestBytes ? JSON.parse(sourceManifestBytes) : undefined;
  const qa = reviewBytes ? JSON.parse(reviewBytes) : undefined;
  const spec = specBytes ? JSON.parse(specBytes) : undefined;
  // Reviews bind to the model's inputs, not to GLB bytes, so a rebuild on any machine keeps them.
  const inputHash = sourceManifest
    ? await modelInputHash(resolve(root, sourceDirectory), asset)
    : undefined;
  const images = await imageFiles(sourceDirectory);
  const placement = placements.entries.find((entry) => entry.asset === asset);
  const placementHash = placement ? hash(JSON.stringify(placement)) : null;
  // A review made against older inputs stands while the shipped model is the one reviewed.
  const accepted = acceptedInputHashes(qa, inputHash);
  const reviewMatches = Boolean(source && runtime && accepted.has(qa?.inputHash));
  // A model hash alone does not bind a review to the actual renders the reviewer saw.
  // Keep the report and every reviewed frame in the evidence chain as well.
  const readImage = (path) => bytes(`${sourceDirectory}/${path}`);
  const documents = sourceManifest?.files?.documents ?? [];
  const supplementBytes = documents.includes('review-supplement.json')
    ? await bytes(`${sourceDirectory}/review-supplement.json`)
    : undefined;
  const supplement = currentSupplement({
    supplement: supplementBytes && JSON.parse(supplementBytes),
    reviewBytes,
    source,
    runtime,
    sidecar,
    inputHash,
  });
  const readSupplementImage = (path) => readImage(supplementPath(path));
  // Only the indicated scopes use new reports. In particular, a new visual
  // inspection cannot grant geographic, identity or fidelity approval.
  const visual = supplement?.visualReview;
  const portableBytes = visual
    ? await bytes(`${sourceDirectory}/capture-supplement.json`)
    : captureBytes;
  const capture = portableBytes ? JSON.parse(portableBytes) : undefined;
  const currentCapture = (report) =>
    report?.assetId === asset &&
    report.inputHash === inputHash &&
    report.sourceHash === supplement.sourceHash &&
    report.runtimeHash === supplement.runtimeHash;
  const capturesMatch = Boolean(
    portableBytes &&
      matchesEvidenceText(
        portableBytes,
        visual ? visual.captureReportHash : qa?.captureReportHash,
      ) &&
      (!visual || currentCapture(capture)) &&
      accepted.has(capture?.inputHash) &&
      (await reviewedFramesMatch(
        visual ?? qa?.visualReview,
        capture?.frames,
        visual ? readSupplementImage : readImage,
      )),
  );
  const secondary = supplement?.sharedSurfaceReview;
  const sharedReview = secondary ?? qa?.sharedSurfaceReview;
  const sharedCaptureBytes = await bytes(
    `${sourceDirectory}/${secondary ? 'shared-capture-supplement' : 'shared-capture-report'}.json`,
  );
  const sharedCapture = sharedCaptureBytes ? JSON.parse(sharedCaptureBytes) : undefined;
  const needsSharedReview = (spec?.sharedSurfaces?.length ?? 0) > 0;
  let sharedMatches = Boolean(
    sharedCaptureBytes &&
      matchesEvidenceText(sharedCaptureBytes, sharedReview?.captureReportHash) &&
      (!secondary ||
        (currentCapture(sharedCapture) && sharedCapture.placementHash === placementHash)) &&
      accepted.has(sharedCapture?.inputHash) &&
      (await reviewedFramesMatch(
        sharedReview,
        sharedCapture?.frames,
        secondary ? readSupplementImage : readImage,
      )),
  );
  for (const graph of Object.values(sharedCapture?.materialGraphs ?? {})) {
    const data = await bytes(`content/worldgen/${graph.path}`);
    if (!matchesEvidenceText(data, graph.hash)) sharedMatches = false;
  }
  const sharedReviewed =
    reviewMatches && sharedMatches && qa.sharedSurfaceReview?.status === 'passed';
  const visualReviewed = reviewMatches && capturesMatch && qa.visualReview?.status === 'passed';
  const category =
    reviewMatches &&
    (await reviewedCategoryRules({
      spec,
      sourceEntry: sourceEntries.find((e) => e.assetId === asset),
      sourceManifest,
      sidecar,
      qa,
      rules: mapRules.rules ?? [],
      placements: placements.entries,
      reportBytes: await bytes(`${sourceDirectory}/category-integration-report.json`),
      exampleBytes: await bytes(`${sourceDirectory}/map-example.json`),
      readImage: (path) => bytes(`${sourceDirectory}/${path}`),
    }));
  const proposalMapPath = spec?.geographicProposal?.mapEvidence;
  const proposalSupplement = supplement?.geographicReview ? supplement : undefined;
  const proposalReviewed =
    reviewMatches &&
    placement?.status === 'proposal' &&
    proposalMapPath === 'site-frame.json' &&
    sourceManifest?.files?.definitions?.includes(proposalMapPath) &&
    (await reviewedProposalPlacement({
      placement,
      placementHash,
      inputHash,
      sidecar,
      qa,
      reportBytes: await bytes(`${sourceDirectory}/placement-report.json`),
      supplement: proposalSupplement,
      recheckBytes:
        proposalSupplement && documents.includes('placement-recheck.json')
          ? await bytes(`${sourceDirectory}/placement-recheck.json`)
          : undefined,
      mapBytes: await bytes(`${sourceDirectory}/${proposalMapPath}`),
      readImage,
    }));
  const geographicReviewed =
    reviewMatches &&
    (placement?.status !== 'proposal' || proposalReviewed) &&
    hasHistoricalPlacementCapture(placement, sharedCapture, placementHash) &&
    Boolean(placementHash) &&
    qa.geographicReview?.status === 'passed' &&
    qa.geographicReview?.placementHash === placementHash;
  const fidelityTarget = spec?.fidelityTarget === 'medium-fi' ? 'medium-fi' : 'maximum';
  const extraContext = supplement?.mediumFiReview;
  const mediumFiReviewed =
    fidelityTarget === 'medium-fi' &&
    sidecar &&
    (await reviewedMediumFi({
      qa: extraContext ? supplement : qa,
      reportBytes: await bytes(
        `${sourceDirectory}/${extraContext ? 'medium-fi-supplement' : 'medium-fi-report'}.json`,
      ),
      sidecar,
      readImage: extraContext ? readSupplementImage : readImage,
    }));
  const fidelity =
    fidelityTarget === 'medium-fi' && extraContext && supplement.fidelityReview
      ? supplement.fidelityReview
      : qa?.fidelityReview;
  const fidelityReviewed =
    reviewMatches &&
    fidelity?.target === fidelityTarget &&
    (fidelityTarget !== 'medium-fi' || mediumFiReviewed) &&
    fidelity?.status === 'passed' &&
    typeof fidelity.notes === 'string' &&
    fidelity.notes.trim().length > 0;
  const sourceFrameBytes =
      spec?.geographicProposal?.mapGeometrySource === 'map-frame.json'
        ? await bytes(`${sourceDirectory}/map-frame.json`)
        : undefined,
    nativePointFile = nativePointSourcePath(sourceFrameBytes);
  const orientation = supplement?.orientationReview;
  const correctedFrame =
    orientation &&
    secondary &&
    sharedReviewed &&
    reviewedOrientationFrame({
      review: orientation,
      placementHash,
      capture: sharedCapture,
      originalFrame: sourceFrameBytes,
      placementReport: await bytes(`${sourceDirectory}/placement-report.json`),
      frameBytes: await bytes(`${sourceDirectory}/map-frame-supplement.json`),
      sourceManifest,
      spec,
      placement,
      geographicReviewed,
    });
  const localFrame =
    correctedFrame ||
    reviewedSourceMapFrame({
      frameBytes: sourceFrameBytes,
      nativeNodeBytes: nativePointFile
        ? await bytes(`${sourceDirectory}/${nativePointFile}`)
        : undefined,
      sourceManifest,
      spec,
      placement,
      geographicReviewed,
    });
  const recommendation = reviewedById.get(candidate.id);
  const rejected =
    recommendation?.original.wikidataId === candidate.wikidataId ? recommendation : undefined;
  const nativeMap =
    spec?.geographicProposal?.status === 'native-terrain-and-hydrology'
      ? 'models/landscape.json'
      : 'models/lake-terrain.json';
  const waterSupplement =
    supplement?.nativeWaterReview && documents.includes('native-water-supplement.jpg');
  const nativeWater =
    reviewMatches &&
    rejected?.reasonCode === 'natural-feature' &&
    qa?.nativeWaterReview?.status === 'passed' &&
    sourceManifest?.files?.definitions?.includes(nativeMap) &&
    !hasUsableStructurePlacement(placement) &&
    reviewedNativeWater({
      spec,
      qa: waterSupplement ? supplement : qa,
      anchor: geo.referenceAnchor,
      waterFeatures,
      mapBytes: await bytes(`${sourceDirectory}/${nativeMap}`),
      previewBytes: await bytes(
        `${sourceDirectory}/${waterSupplement ? 'native-water-supplement.jpg' : 'native-preview.webp'}`,
      ),
    });
  const blockers = [];
  if (
    rejected &&
    !nativeWater &&
    !(rejected.reasonCode === 'unbuilt' && geographicReviewed && proposalReviewed) &&
    !(rejected.reasonCode === 'category' && category) &&
    !historicalIdentityResolved(rejected, placement, geographicReviewed) &&
    !subterraneanIdentityResolved({
      recommendation: rejected,
      placement,
      placementHash,
      geographicReviewed,
      sharedReviewed,
      runtimeHash: sidecar?.hash,
      inspectedFrames: sharedReview?.inspectedFrames ?? [],
      capture: sharedCapture,
    })
  )
    blockers.push(`identity:${rejected.reasonCode}`);
  if (!source) blockers.push('source-model-missing');
  if (!runtime || !sidecar) blockers.push('runtime-import-missing');
  if (!visualReviewed) blockers.push('visual-review-missing-or-unbound');
  if (needsSharedReview && !sharedReviewed)
    blockers.push('shared-surface-review-missing-or-unbound');
  if (!fidelityReviewed) blockers.push(`${fidelityTarget}-fidelity-review-missing-or-unbound`);
  if (
    geo.orientationStatus === 'unresolved' &&
    !localFrame &&
    !category &&
    !nativeWater &&
    !proposalReviewed
  )
    blockers.push('orientation-unresolved');
  if (!geographicReviewed && !category && !nativeWater)
    blockers.push('geographic-review-missing-or-unbound');
  if (!hasUsableStructurePlacement(placement) && !category && !nativeWater && !proposalReviewed)
    blockers.push('runtime-placement-inactive');
  const assetRegistered = typeof project.assets?.[asset] === 'string';
  if (source && !assetRegistered) blockers.push('asset-registry-missing');
  return {
    candidateId: candidate.id,
    wikidataId: candidate.wikidataId,
    title: candidate.title,
    ...(candidate.replaces
      ? { replaces: candidate.replaces, replacementReason: candidate.reason }
      : {}),
    asset,
    readiness: blockers.length ? 'incomplete' : 'ready',
    blockers,
    sourceFacts: {
      available: Boolean(details.entities[candidate.wikidataId]),
      path: 'evidence/wikidata-details.json',
      heights: geo.facts.height.length,
      widths: geo.facts.width.length,
      lengths: geo.facts.length.length,
    },
    model: {
      quality: spec?.quality ?? null,
      inputHash: inputHash ?? null,
      source: { present: Boolean(source), path: sourcePath },
      runtime: {
        present: Boolean(runtime && sidecar),
        path: runtimePath,
        triangles: sidecar?.stats?.triangles ?? null,
      },
      assetRegistered,
    },
    geographic: {
      disposition: nativeWater ? 'native-water' : geo.disposition,
      orientationEvidence: proposalReviewed
        ? 'reviewed-proposed-site-frame'
        : nativeWater
          ? nativeWater.landformFeatureId
            ? 'reviewed-native-terrain-and-water'
            : 'reviewed-native-water-polygon'
          : category
            ? 'reviewed-map-category-rule'
            : localFrame
              ? 'reviewed-source-frame'
              : geo.orientationStatus,
      anchor: category ? null : (placement?.anchor ?? geo.anchor ?? geo.referenceAnchor),
      heading: placement?.heading ?? geo.heading ?? null,
      mappedFeatureIds: localFrame
        ? (localFrame.elements ?? []).map((p) => `${p.type}/${p.id}`)
        : (geo.featureIds ?? []),
      ...(localFrame
        ? {
            sourceFrame: {
              path: `${sourceDirectory}/${correctedFrame ? orientation.mapGeometrySource : 'map-frame.json'}`,
              hash: correctedFrame
                ? orientation.mapGeometryHash
                : spec.geographicProposal.mapGeometryHash,
              sourceUrl: localFrame.sourceUrl,
            },
          }
        : {}),
      verified: geographicReviewed || Boolean(category || nativeWater),
      ...(nativeWater ? { placementKind: 'native-water', nativeWater } : {}),
      ...(category
        ? {
            placementKind: 'map-category',
            activeRules: category.rules,
            ruleHash: category.ruleHash,
            exampleFeatureId: category.example,
            orientationLimit: category.orientationLimit,
          }
        : {}),
      activePlacement: placement?.status === 'preview' ? placement.id : null,
      ...(proposalReviewed
        ? { proposalPlacement: placement.id, placementKind: 'opt-in-proposal' }
        : {}),
      ...(placement?.status === 'historical'
        ? { historicalPlacement: placement.id, appearance: placement.appearance }
        : {}),
      catalogPlacement: placement?.id ?? null,
      placementStatus: placement?.status ?? null,
      placementHash,
    },
    visualQa: {
      ...(supplement ? { supplement: `${sourceDirectory}/review-supplement.json` } : {}),
      captureFiles: images.map(plainPath),
      captureFilesExist: images.length > 0,
      reviewedCaptureHashesMatch: capturesMatch,
      hashBoundReviewPassed: visualReviewed,
      note: 'Existing images are inspectable evidence, but their presence alone does not establish review against the current model inputs.',
    },
    fidelityQa: {
      target: fidelityTarget,
      hashBoundReviewPassed: fidelityReviewed,
      declaredQuality: spec?.quality ?? null,
      notes: fidelity?.notes ?? null,
    },
    sharedSurfaceQa: {
      required: needsSharedReview,
      reviewedCaptureHashesMatch: sharedMatches,
      hashBoundReviewPassed: sharedReviewed,
      captureFiles:
        sharedCapture?.frames?.map(
          ({ path }) => `${sourceDirectory}/${secondary ? supplementPath(path) : path}`,
        ) ?? [],
    },
    ...(rejected
      ? {
          currentWorldReview: {
            reasonCode: rejected.reasonCode,
            reason: rejected.reason,
            recommendation: 'identity-review.json',
            suggestedReplacement: rejected.suggestedReplacement.wikidataId,
          },
        }
      : {}),
  };
}
const records = [];
for (const candidate of releaseCandidates) {
  if (refresh && !refresh.selected.has(candidate.id)) {
    records.push(refresh.records.get(candidate.id));
    continue;
  }
  const collection = collections.find((entry) => entry.id === candidate.id);
  if (!collection) {
    const geo = candidate.replaces
      ? {
          wikidataId: candidate.wikidataId,
          asset: candidate.modelRef,
          disposition: 'reference-only',
          orientationStatus: 'unresolved',
          referenceAnchor: [
            candidate.referenceCoordinate.longitude,
            candidate.referenceCoordinate.latitude,
          ],
          facts: { height: [], width: [], length: [] },
        }
      : geoById.get(candidate.id);
    records.push(await modelReadiness(candidate, geo));
    continue;
  }
  const members = [];
  for (const member of collection.members) {
    members.push(
      await modelReadiness(
        member,
        geoById.get(member.id) ?? {
          wikidataId: member.wikidataId,
          asset: member.assetId,
          disposition: 'collection-member',
          orientationStatus: 'unresolved',
          referenceAnchor: [
            member.referenceCoordinate.longitude,
            member.referenceCoordinate.latitude,
          ],
          facts: { height: [], width: [], length: [] },
        },
      ),
    );
  }
  const aggregate = collectionReadiness(collection, members, {
    path: collectionPath,
    hash: hash(collectionBytes),
  });
  const originalReview = reviewedById.get(candidate.id);
  if (originalReview?.original.wikidataId === candidate.wikidataId) {
    aggregate.currentWorldReview = {
      reasonCode: originalReview.reasonCode,
      reason: originalReview.reason,
      recommendation: 'identity-review.json',
      resolution:
        'Explicit independent members; the collection has no geographic placement and is ready only when all member reviews pass.',
    };
  }
  records.push(aggregate);
}
const individualRecords = [
  ...new Map(
    records
      .flatMap((record) => record.collection?.members ?? [record])
      .map((record) => [record.asset, record]),
  ).values(),
];
const counts = {
  candidates: records.length,
  sourceFacts: records.filter((record) => record.sourceFacts.available).length,
  sourceModels: records.filter((record) => record.model.source.present).length,
  runtimeModels: records.filter((record) => record.model.runtime.present).length,
  mapAxes: records.filter((record) => record.geographic.orientationEvidence === 'axis-only').length,
  identityReview: records.filter((record) => record.currentWorldReview).length,
  visualReviews: records.filter((record) => record.visualQa.hashBoundReviewPassed).length,
  sharedSurfaceReviews: records.filter((record) => record.sharedSurfaceQa.hashBoundReviewPassed)
    .length,
  previewPlacements: records.filter(
    (record) =>
      record.geographic.activePlacement ||
      (record.geographic.activePlacements?.length === record.collection?.requiredCount &&
        record.collection),
  ).length,
  authoredAssets: individualRecords.filter((record) => record.model.source.present).length,
  importedAssets: individualRecords.filter((record) => record.model.runtime.present).length,
  placedAssets: individualRecords.filter((record) => record.geographic.activePlacement).length,
  activeCategoryModels: individualRecords.filter((record) => record.geographic.activeRules?.length)
    .length,
  reviewedProposals: individualRecords.filter((record) => record.geographic.proposalPlacement)
    .length,
  fidelityReviews: records.filter((record) => record.fidelityQa.hashBoundReviewPassed).length,
  ready: records.filter((record) => record.readiness === 'ready').length,
};
const output = {
  format: 'molen/structure-readiness@1',
  title: 'structure catalog structure production and placement readiness',
  policy:
    'All current catalog identities remain visible. Missing geometry, undirected map axes, missing datum/facade review and unbound screenshots remain explicit blockers. Readiness requires hash-bound fidelity, visual and geographic review plus an active runtime placement, or a deliberately reusable type with hash-bound current map rules and inspected real-map integration including negative matches, all four LODs, failure and eviction. A proposed design needs native site captures in all four levels and checks for default exclusion and failed-load fallback. Reusable types never receive a fabricated unique anchor. New medium-fi reviews bind all four runtime LODs and the required context captures. Legacy maximum-fidelity reviews retain their original meaning.',
  counts,
  candidates: records,
};
const path = resolve(root, 'content/earth/structures/readiness.json');
const serialized = `${formatJson(output)}\n`;
if (process.argv.includes('--check')) {
  if ((await readFile(path, 'utf8')).replaceAll('\r\n', '\n') !== serialized)
    throw new Error(
      'Structure readiness ledger is stale: run node packages/worldgen-earth/scripts/build-structure-readiness.mjs',
    );
} else await writeIndex(path, serialized);
const progressPath = resolve(root, 'content/worldgen/source/structure-catalog/PROGRESS.md');
const reviewed = (value) => (value ? 'Passed' : 'Pending');
const cells = (text) => String(text).replaceAll('|', '\\|');
const progress = `# All 1,000 structure models — production progress

Generated from source masters, imported sidecars, geographic placements and hash-bound reviews.
The scope remains **all 1,000 candidates**. Collections require every declared independent member.
There are ${counts.authoredAssets} authored assets, ${counts.importedAssets} imported assets and ${counts.placedAssets} active geographic asset previews.
There are ${counts.activeCategoryModels} reviewed reusable map-category models; they have rule-based instances rather than a unique landmark anchor.
A candidate is complete only after its current source/runtime,
portable render, shared-material render, geographic fit and its declared fidelity standard pass.
New models follow [medium-fi](../../../../docs-src/guide/medium-fi.md); older maximum-fidelity
approvals retain their original scope and are not automatically medium-fi approvals.

| Stage | Models |
| --- | ---: |
| Source GLBs authored | ${counts.sourceModels} |
| Runtime GLBs imported | ${counts.runtimeModels} |
| Portable visual reviews passed | ${counts.visualReviews} |
| Shared-material reviews passed | ${counts.sharedSurfaceReviews} |
| Active geographic previews | ${counts.previewPlacements} |
| Reviewed proposal placements | ${counts.reviewedProposals} |
| Declared fidelity reviews passed | ${counts.fidelityReviews} |
| Complete | ${counts.ready} |
| Source models still to author | ${counts.candidates - counts.sourceModels} |

## Authored models

Review labels bind each model's source inputs (its spec, evidence and recipe files) to the inspected
captures. Editing those inputs invalidates older approvals; rebuilding the same inputs does not.
See the [gallery](gallery.html) for renders and the [full readiness ledger](../../../earth/structures/readiness.json)
for exact blockers, identity issues and all 1,000 candidates.

| ID | Model | Runtime triangles | Visual | Shared materials | Placement review | Declared fidelity | Complete |
| --- | --- | ---: | --- | --- | --- | --- | --- |
${records
  .filter((record) => record.model.source.present || record.collection?.sourceCount > 0)
  .map((record) => {
    const readme = plainPath(
      relative(
        dirname(progressPath),
        resolve(root, dirname(record.model.source.path ?? ''), '../README.md'),
      ),
    );
    if (record.collection)
      return `| ${record.candidateId} | [${cells(record.title)}](collections.json) (${record.collection.readyCount}/${record.collection.requiredCount} members complete) | ${record.model.runtime.triangles ?? 'Pending'} | ${reviewed(record.visualQa.hashBoundReviewPassed)} | ${reviewed(record.sharedSurfaceQa.hashBoundReviewPassed)} | ${reviewed(record.geographic.verified)} | ${reviewed(record.fidelityQa.hashBoundReviewPassed)} | ${record.readiness === 'ready' ? 'Yes' : 'Pending'} |`;
    return `| ${record.candidateId} | [${cells(record.title)}](${readme}) | ${record.model.runtime.triangles ?? 'Pending'} | ${reviewed(record.visualQa.hashBoundReviewPassed)} | ${record.sharedSurfaceQa.required ? reviewed(record.sharedSurfaceQa.hashBoundReviewPassed) : 'Not required'} | ${reviewed(record.geographic.verified)} | ${reviewed(record.fidelityQa.hashBoundReviewPassed)} | ${record.readiness === 'ready' ? 'Yes' : 'Pending'} |`;
  })
  .join('\n')}

Regenerate with \`node packages/worldgen-earth/scripts/build-structure-readiness.mjs\`.
`;
if (process.argv.includes('--check')) {
  if ((await readFile(progressPath, 'utf8')).replaceAll('\r\n', '\n') !== progress)
    throw new Error('Structure production progress is stale; rebuild the readiness ledger.');
} else await writeIndex(progressPath, progress);
console.log(JSON.stringify(counts));
if (refresh)
  console.log(
    `Refreshed ${[...refresh.selected].join(', ')}; retained ${records.length - refresh.selected.size} previously checked candidate records. Full verification requires --check without --ids.`,
  );
