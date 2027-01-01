import { existsSync } from 'node:fs';
import { readFile, unlink } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { createStructureStream } from '../dist/client.mjs';
import { createStructureIndex } from '../dist/kernel.mjs';
import {
  checkPlacementSources,
  checkSymbolicLandmarks,
  compilePlacementCatalog,
  placementSourceIssues,
  readNightSheets,
  runtimePlacement,
  withNight,
} from '../scripts/build-placement-catalogs.mjs';
import {
  placementSourcePath,
  readPlacementSourcesSync,
  readStructurePlacements,
  writeStructurePlacement,
} from '../scripts/placement-sources.mjs';

const withoutDocumentation = (value) =>
  value === undefined
    ? undefined
    : JSON.parse(
        JSON.stringify(value, (key, field) =>
          key === 'basis' || key === 'note' ? undefined : field,
        ),
      );

describe('placement source checks', () => {
  const hall = {
    id: 'placement-check-hall',
    title: 'Check hall',
    asset: 'molen.worldgen.structure.check_hall',
    anchor: [2.88535, 50.851155],
    datum: 'sea-level',
    elevation: 0,
    bounds: [2.884, 50.85, 2.887, 50.852],
    buildingCutout: {
      outline: [
        [-10, -10],
        [10, -10],
        [10, 10],
        [-10, 10],
      ],
      basis: 'Mapped hall footprint.',
    },
    status: 'preview',
    source: 'https://example.com/hall',
    note: 'Source notes stay in the record.',
  };

  it('keeps archived exhibits out of every placement mode and terrain grades', () => {
    const record = {
      format: 'molen/symbolic-landmark@1',
      representation: 'symbolic',
      label: 'Symbolic representation of the experience',
      reason: 'Open chamber',
      formerPlacement: hall,
    };
    const check = (entries, gradeIds) =>
      checkSymbolicLandmarks([[hall.id + '.json', record]], entries, gradeIds, {
        [hall.asset]: {},
      });
    expect(() => check([], [])).not.toThrow();
    expect(() => check([{ ...hall, id: 'other', status: 'draft' }], [])).toThrow(/conflicts/);
    expect(() => check([{ ...hall, asset: 'other' }], [])).toThrow(/conflicts/);
    expect(() => check([], [hall.id])).toThrow(/conflicts/);
  });

  it('accepts source evidence the compiler drops', () => {
    expect(placementSourceIssues(hall)).toEqual([]);
    const evidence = {
      ...hall,
      mapIdentity: { wikidata: 'Q1923610', provider: 'OpenStreetMap', scope: 'Named footprint.' },
    };
    expect(placementSourceIssues(evidence)).toEqual([]);
    // Evidence without an identity is kept in the source and dropped from runtime data.
    const evidenceOnly = { ...hall, mapIdentity: { provider: 'OpenStreetMap', way: 188066455 } };
    expect(placementSourceIssues(evidenceOnly)).toEqual([]);
    expect(runtimePlacement(evidenceOnly).mapIdentity).toBeUndefined();
  });

  it('accepts every authored source record', async () => {
    const catalog = await readStructurePlacements();
    expect(() => checkPlacementSources(catalog.entries)).not.toThrow();
  }, 120_000); // Reads all 7,834 source records one at a time: 5-8 s alone, past 30 s in a full run.

  it('requires each numeric way to have its tile ID on the same deck and in the same list', () => {
    const deck = { length: 40, width: 3, outline: hall.buildingCutout.outline };
    const packed = 35184379314203;
    const roads = {
      ...deck,
      bridgeFeatureIds: [7225371],
      approachFeatureIds: [packed],
      additionalDecks: [{ ...deck, bridgeFeatureIds: [packed], approachFeatureIds: [7225371] }],
    };
    expect(placementSourceIssues({ ...hall, replaceRoads: roads })).toEqual([
      'replaceRoads.bridgeFeatureIds: add packed way ID 35184379314203 beside 7225371',
      'replaceRoads.additionalDecks.0.approachFeatureIds: add packed way ID 35184379314203 beside 7225371',
    ]);
    roads.bridgeFeatureIds.push(packed);
    roads.additionalDecks[0].approachFeatureIds.push(packed);
    expect(placementSourceIssues({ ...hall, replaceRoads: roads })).toEqual([]);
    expect(
      placementSourceIssues({ ...hall, replaceRoads: { ...deck, bridgeFeatureIds: ['local'] } }),
    ).toEqual([]);
  });

  it('rejects keys and values the compiler would refuse', () => {
    expect(placementSourceIssues({ ...hall, roof: 'slate' })).toEqual(['Unrecognized key: "roof"']);
    expect(
      placementSourceIssues({ ...hall, buildingCutout: { ...hall.buildingCutout, courts: [] } }),
    ).toEqual(['buildingCutout: Unrecognized key: "courts"']);
    expect(placementSourceIssues({ ...hall, orientation: 'mapped' })).toEqual([
      'mapped orientation requires a confirmed source identity',
    ]);
    // Evidence alone is no runtime identity; the runtime fields keep their types.
    const evidenceOnly = { ...hall, orientation: 'mapped', mapIdentity: { provider: 'OSM' } };
    expect(placementSourceIssues(evidenceOnly)).toEqual([
      'mapped orientation requires a confirmed source identity',
    ]);
    expect(placementSourceIssues({ ...hall, mapIdentity: { wikidata: '1923610' } })).toEqual([
      'mapIdentity.wikidata: Invalid string: must match pattern /^Q[1-9][0-9]*$/',
    ]);
    // Explanations stay required where the schema asks for them.
    const { basis: _basis, ...unexplained } = hall.buildingCutout;
    expect(placementSourceIssues({ ...hall, buildingCutout: unexplained })).toEqual([
      'buildingCutout.basis: Invalid input: expected string, received undefined',
    ]);
  });

  it('keeps portals for runtime and refuses ones a walker could not use', () => {
    const base = { id: 'base', title: 'Ground', position: [22, 0, 0], snap: 'ground' };
    const deck = {
      id: 'deck',
      title: 'Observation level',
      position: [15, 158.5, 0],
      facing: [1, 0],
      area: { circle: { radius: 17.6 }, rail: 1.5 },
    };
    const elevator = { id: 'elevator', kind: 'elevator', title: 'Elevator', stops: [base, deck] };
    const tower = { ...hall, portals: [elevator] };
    expect(placementSourceIssues(tower)).toEqual([]);
    expect(runtimePlacement(tower).portals).toEqual([elevator]);
    expect(() =>
      createStructureIndex({
        format: 'molen/structure-placement-data@1',
        title: 'Portals',
        entries: [runtimePlacement(tower)],
      }),
    ).not.toThrow();
    const issues = (stops, extra = {}) =>
      placementSourceIssues({ ...hall, portals: [{ ...elevator, ...extra, stops }] });
    expect(issues([base, { ...deck, lift: 2 }])).toEqual([
      'portals.0.stops.1: Unrecognized key: "lift"',
    ]);
    expect(issues([base, { ...deck, id: 'base' }])).toEqual([
      'portals.0.stops.1.id: duplicate stop base',
    ]);
    const { area: _area, ...floating } = deck;
    expect(issues([base, floating])).toEqual([
      'portals.0.stops.1: a stop above 3 m needs an area to stand on',
    ]);
    expect(issues([base, { ...deck, position: [30, 158.5, 0] }])).toEqual([
      'portals.0.stops.1: the stop must stand inside its area',
    ]);
    expect(issues([{ ...base, area: deck.area }, deck])).toEqual([
      'portals.0.stops.0.area: a ground stop has no area',
    ]);
    expect(
      issues([
        base,
        {
          ...deck,
          area: {
            ...deck.area,
            outline: [
              [0, 0],
              [1, 0],
              [0, 1],
            ],
          },
        },
      ]),
    ).toEqual(['portals.0.stops.1.area: give exactly one of circle or outline']);
    expect(issues([base, { ...deck, facing: [0, 0] }])).toEqual([
      'portals.0.stops.1.facing: facing must be a nonzero [x, z] direction',
    ]);
    // The runtime index refuses the same records the schema does.
    expect(() =>
      createStructureIndex({
        format: 'molen/structure-placement-data@1',
        title: 'Portals',
        entries: [
          runtimePlacement({ ...tower, portals: [{ ...elevator, stops: [base, floating] }] }),
        ],
      }),
    ).toThrow(/invalid portals placement-check-hall: portals\.0\.stops\.1: a stop above 3 m/);
  });

  it('lists every failing record by its description', () => {
    expect(() =>
      checkPlacementSources(
        [hall, { ...hall, id: 'a', roof: 1 }, { ...hall, id: 'b', title: '' }],
        (entry) => `${entry.id}.json`,
      ),
    ).toThrow(/^Invalid placement sources \(2\):\na\.json: .*roof.*\nb\.json: title: /);
    expect(() => checkPlacementSources([hall])).not.toThrow();
  });

  it('refuses to write a record the compiler would refuse', async () => {
    const entry = { ...hall, buildingCutout: { ...hall.buildingCutout, courts: [] } };
    const path = placementSourcePath(entry);
    try {
      await expect(writeStructurePlacement(entry)).rejects.toThrow(
        /placement-check-hall\.json: buildingCutout: Unrecognized key: "courts"/,
      );
      expect(existsSync(path)).toBe(false);
    } finally {
      if (existsSync(path)) await unlink(path);
    }
  });
});

describe('placement compiler', () => {
  it('retains all source evidence and projects the full catalog without altering geometry', async () => {
    const source = await readStructurePlacements();
    expect(readPlacementSourcesSync().catalog).toEqual(source);
    const before = JSON.stringify(source);
    const built = compilePlacementCatalog(source);
    expect(JSON.stringify(source)).toBe(before);
    expect(built.document.entries).toHaveLength(source.entries.length);
    expect(JSON.stringify(built.document)).not.toMatch(/"(?:basis|note)":/);
    for (let i = 0; i < source.entries.length; i++) {
      const original = source.entries[i],
        entry = built.document.entries[i];
      expect(entry).toEqual(runtimePlacement(original));
      expect(entry.anchor).toEqual(original.anchor);
      // Documentation (basis/note) is dropped at any depth; appearance values are kept.
      expect(entry.appearance).toEqual(withoutDocumentation(original.appearance));
      expect(entry.source).toBe(original.source);
    }
    const full = createStructureIndex(built.document);
    const stream = createStructureStream(built.directory, async (path) =>
      JSON.parse(built.files.get(path)),
    );
    for (const bounds of [
      [-180, -90, 180, 90],
      [-122.4, 47.5, -122.2, 47.7],
      [-0.3, 51.4, 0.1, 51.6],
      [170, -80, -170, 80],
    ]) {
      for (const options of [{}, { includeDraft: true }, { viewingDate: '1920-01-01' }]) {
        const ids = (entries) => entries.map((e) => e.id).sort();
        expect(ids(await stream.queryAsync(bounds, options))).toEqual(
          ids(full.query(bounds, options)),
        );
      }
    }
    stream.dispose();
  }, 120_000); // Reads every source record twice and queries the full catalog: 16 s alone.

  it('emits deterministic files, subdivides dense regions, and matches built outputs', async () => {
    const source = await readStructurePlacements();
    const nights = readNightSheets(source);
    const built = compilePlacementCatalog(source, { nights });
    expect([
      ...compilePlacementCatalog({ ...source, entries: [...source.entries].reverse() }, { nights })
        .files,
    ]).toEqual([...built.files]);
    for (const [path, text] of built.files)
      expect(
        await readFile(new URL(`../../../content/earth/${path}`, import.meta.url), 'utf8'),
      ).toBe(text);
    const divided = compilePlacementCatalog(source, { maxShardBytes: 32 * 1024 });
    expect(Object.keys(divided.directory.shards).length).toBeGreaterThan(
      Object.keys(built.directory.shards).length,
    );
    expect(
      Object.values(divided.directory.shards).reduce((sum, shard) => sum + shard.count, 0),
    ).toBe(source.entries.length);
  }, 120_000); // Reads every source record and compiles the full catalog three times: 10 s alone.

  it('joins each night sheet into its runtime placement without its references', async () => {
    const source = await readStructurePlacements();
    const nights = readNightSheets(source);
    for (const [id, sheet] of nights) {
      const entry = source.entries.find((candidate) => candidate.id === id);
      expect(entry, id).toBeDefined();
      // A sheet never sits in the placement source, so the placement's review stands.
      expect(entry.night).toBeUndefined();
      const joined = withNight(runtimePlacement(entry), sheet);
      expect(joined.night).toBeDefined();
      expect(joined.night).not.toHaveProperty('sources');
      expect(joined.night).not.toHaveProperty('format');
      expect(joined.night).not.toHaveProperty('id');
      const { format: _f, id: _i, sources: _s, ...look } = sheet;
      expect(joined.night).toEqual(look);
    }
    const one = source.entries[0];
    const sheet = {
      format: 'molen/landmark-night@1',
      id: one.id,
      windows: 'late',
      sources: [{ url: 'https://example.com', title: 'Example', accessed: '2026-12-09' }],
    };
    const built = compilePlacementCatalog(
      { ...source, entries: [one] },
      { nights: new Map([[one.id, sheet]]) },
    );
    expect(built.document.entries[0].night).toEqual({ windows: 'late' });
    // A source record may not carry a night look.
    expect(placementSourceIssues({ ...one, night: { windows: 'late' } }).length).toBeGreaterThan(0);
  }, 120_000);

  it('indexes extended bounds and identity neighborhoods across boundaries and at the poles', async () => {
    const entry = (id, anchor) => ({
      id,
      anchor,
      title: id,
      asset: `test.${id}`,
      status: 'preview',
      source: 'https://example.com',
    });
    const entries = [
      { ...entry('bridge', [-0.01, 51]), bounds: [-0.02, 50.99, 0.02, 51.01], datum: 'sea-level' },
      {
        ...entry('dateline', [179.9995, 0]),
        orientation: 'mapped',
        mapIdentity: { wikidata: 'Q42', maxDistance: 200 },
      },
      {
        ...entry('polar', [0, 89.9999]),
        orientation: 'mapped',
        mapIdentity: { wikidata: 'Q43', maxDistance: 200 },
      },
    ];
    const built = compilePlacementCatalog({
      format: 'molen/structure-placements@1',
      title: 'Boundaries',
      entries,
    });
    const stream = createStructureStream(built.directory, async (path) =>
      JSON.parse(built.files.get(path)),
    );
    expect((await stream.queryAsync([0.005, 50.99, 0.015, 51.01])).map((e) => e.id)).toEqual([
      'bridge',
    ]);
    expect((await stream.queryAsync([-180, -0.001, -179.9995, 0.001])).map((e) => e.id)).toEqual([
      'dateline',
    ]);
    expect((await stream.queryAsync([170, 89.9998, 171, 90])).map((e) => e.id)).toEqual(['polar']);
    stream.dispose();
  });
});
