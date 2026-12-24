/** Register explicit authored geographic proposals; never promote coordinate-only candidates. */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { matchesEvidenceText } from '../../worldgen/scripts/evidence-text-hash.mjs';
import {
  authoredMapMatchRadius,
  distinctMappedCollectionPlacement,
  readAuthoringCollections,
} from '../../worldgen/scripts/structure-collections.mjs';
import { structurePlacementId } from '../../worldgen/scripts/structure-identity.mjs';
import {
  authoredModels,
  content,
  hashBytes,
  readOptionalJson,
  registerSourceDocuments,
  writeIndex,
} from '../../worldgen/scripts/structure-model-files.mjs';
import { createStructureIndex } from '../dist/kernel.mjs';
import { hasAuthoredGroundContact } from './authored-ground-contact.mjs';
import { checkPlacementSources } from './build-placement-catalogs.mjs';
import { authoredHistoricalAppearance } from './historical-placement.mjs';
import { readStructurePlacements, writeStructurePlacement } from './placement-sources.mjs';

if (!process.argv.some((arg) => arg.startsWith('--ids=')))
  throw new Error('Select an explicit authored batch with --ids=tower_of_hercules,kopu_lighthouse');
const catalog = await readStructurePlacements();
const project = JSON.parse(await readFile(resolve(content, 'project.json'), 'utf8'));
const check = process.argv.includes('--check');
const collections = await readAuthoringCollections(
  resolve(content, 'source/structure-catalog/collections.json'),
);
for (const { dir, spec, sourceHash, inputHash } of await authoredModels()) {
  const proposal = spec.geographicProposal;
  if (!proposal) throw new Error(`${spec.id}: no authored geographic proposal`);
  if (!/^Q[1-9][0-9]*$/.test(spec.wikidataId ?? ''))
    throw new Error(`${spec.id}: authored placement needs an explicit valid Wikidata identity`);
  if (proposal.wikidataId && proposal.wikidataId !== spec.wikidataId)
    throw new Error(`${spec.id}: geographic proposal and source identity disagree`);
  if (
    spec.appearance?.currentWorldEligible === false &&
    ['preview-proposal', 'source-map-preview'].includes(proposal.status)
  )
    throw new Error(
      `${spec.id}: dated historical geometry cannot activate as a current-world preview`,
    );
  const sidecarPath = project.assets?.[spec.assetId];
  if (!sidecarPath) throw new Error(`${spec.id}: runtime asset is not registered`);
  const sidecar = await readOptionalJson(resolve(content, sidecarPath));
  if (sidecar?.sourceHash !== sourceHash)
    throw new Error(`${spec.id}: import current geometry first`);

  const existing = catalog.entries.find((item) => item.asset === spec.assetId);
  const reportPath = resolve(dir, 'placement-report.json');
  const previous = await readOptionalJson(reportPath);
  if (proposal.status === 'source-map-preview') {
    const { mapGeometrySource, mapGeometryHash, ...entry } = proposal;
    entry.status = 'preview';
    checkPlacementSources([entry], () => `${spec.id} geographicProposal`);
    if (
      entry.asset !== spec.assetId ||
      entry.mapIdentity?.wikidata !== spec.wikidataId ||
      previous?.format !== 'molen/structure-placement-review@1' ||
      previous.candidateId !== spec.id ||
      previous.placementId !== entry.id ||
      previous.placementHash !== hashBytes(JSON.stringify(entry)) ||
      mapGeometrySource !== 'map-frame.json' ||
      !matchesEvidenceText(await readFile(resolve(dir, mapGeometrySource)), mapGeometryHash)
    )
      throw new Error(`${spec.id}: missing or stale source map placement evidence`);
    if (existing && JSON.stringify(existing) !== JSON.stringify(entry))
      throw new Error(`${spec.id}: existing placement differs from the reviewed source map`);
    if (!existing) {
      if (check) throw new Error(`${spec.id}: missing source map placement`);
      createStructureIndex({ ...catalog, entries: [...catalog.entries, entry] });
      await writeStructurePlacement(entry);
      catalog.entries.push(entry);
    }
    console.log(`${spec.id}: verified source map preview ${entry.id}`);
    continue;
  }
  if (spec.collectionId) {
    const duplicate = catalog.entries.find(
      (item) =>
        item.asset !== spec.assetId &&
        item.mapIdentity?.wikidata === spec.wikidataId &&
        !distinctMappedCollectionPlacement(spec, proposal, item, collections),
    );
    if (duplicate) throw new Error(`${spec.id}: reuse existing placed identity ${duplicate.id}`);
  }
  const absolute = proposal.elevationMode === 'sea-level';
  if (absolute && !Number.isFinite(proposal.elevationMeters))
    throw new Error(`${spec.id}: absolute placement needs an explicit finite sea-level elevation`);
  const minLevel = proposal.minLevel ?? ((spec.actualBounds?.max?.[1] ?? 0) > 150 ? 11 : 13);
  if (!Number.isInteger(minLevel) || minLevel < 0 || minLevel > 26)
    throw new Error(`${spec.id}: invalid minimum terrain level`);
  const preview =
    proposal.status === 'preview-proposal' &&
    (proposal.elevationMode === 'terrain-contact' || absolute);
  const appearance = authoredHistoricalAppearance(spec);
  const historical =
    appearance !== undefined && (proposal.elevationMode === 'terrain-contact' || absolute);
  const active = preview || historical;
  const entry = {
    id: structurePlacementId(spec.assetId),
    title: spec.title,
    asset: spec.assetId,
    anchor: proposal.anchor,
    heading: proposal.heading ?? 0,
    datum: absolute ? 'sea-level' : 'terrain',
    elevation: absolute ? proposal.elevationMeters : 0,
    orientation: 'fixed',
    mapIdentity: { wikidata: spec.wikidataId, maxDistance: authoredMapMatchRadius(proposal) },
    replaceFootprint: active && proposal.replaceFootprint !== false,
    ...(historical ? { appearance } : {}),
    ...(proposal.groundCutout ? { groundCutout: proposal.groundCutout } : {}),
    ...(proposal.buildingCutout ? { buildingCutout: proposal.buildingCutout } : {}),
    ...(proposal.waterCutout ? { waterCutout: proposal.waterCutout } : {}),
    ...(proposal.terrainReference ? { terrainReference: proposal.terrainReference } : {}),
    ...(proposal.bounds ? { bounds: proposal.bounds } : {}),
    ...(proposal.replaceRoads ? { replaceRoads: proposal.replaceRoads } : {}),
    ...(proposal.surfacePassageIds ? { surfacePassageIds: proposal.surfacePassageIds } : {}),
    minLevel,
    status: preview ? 'preview' : historical ? 'historical' : 'draft',
    source: proposal.source,
    note: `${proposal.notes} ${historical ? 'Historical placement requires an explicit viewingDate within the recorded appearance interval; excluded from the default current world.' : preview ? (absolute ? 'Preview places the authored base at the recorded absolute sea-level elevation; local tide and terrain resolution remain host-dependent.' : 'Preview uses the host terrain sample at the authored base; ground slope, facade azimuth and final site fit remain review items.') : 'Draft is discoverable but never rendered; resolve the recorded placement uncertainty before activation.'}`,
  };
  if (active && !hasAuthoredGroundContact(spec))
    throw new Error(
      `${spec.id}: geographic placement needs an origin-aligned base or a reviewed contact plane with its source basis`,
    );
  createStructureIndex({ ...catalog, entries: [entry] });
  // The proposal is copied verbatim; reject keys the compiler would refuse, in --check too.
  checkPlacementSources([entry], () => `${spec.id} geographicProposal`);
  const entryHash = hashBytes(JSON.stringify(entry));
  if (check) {
    if (
      JSON.stringify(existing) !== JSON.stringify(entry) ||
      previous?.inputHash !== inputHash ||
      previous?.placementHash !== entryHash
    )
      throw new Error(`${spec.id}: missing or stale authored placement`);
  } else {
    if (existing && JSON.stringify(existing) !== JSON.stringify(entry)) {
      if (previous?.placementHash !== hashBytes(JSON.stringify(existing)))
        throw new Error(
          `${spec.id}: catalog placement was edited independently; preserve and review it`,
        );
      catalog.entries[catalog.entries.indexOf(existing)] = entry;
    } else if (!existing) catalog.entries.push(entry);
    createStructureIndex(catalog);
    await writeStructurePlacement(entry);
    await writeIndex(
      reportPath,
      `${JSON.stringify(
        {
          format: 'molen/structure-placement-report@1',
          assetId: spec.assetId,
          inputHash,
          placementHash: entryHash,
          entry,
          review:
            'Explicit authoring proposal; registration is not geographic or maximum-fidelity approval.',
        },
        null,
        2,
      )}\n`,
    );
    await registerSourceDocuments(dir, ['placement-report.json']);
  }
  console.log(
    `${spec.id}: ${entry.status} at ${entry.anchor.join(', ')}; heading ${entry.heading}`,
  );
}
