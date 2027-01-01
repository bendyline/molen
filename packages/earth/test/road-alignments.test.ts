import {
  createTerrainPackageSemanticLayers,
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileLayerContext,
} from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  type TerrainPackageDescriptor,
  type TerrainSemanticPoint,
  webMercatorTileBounds,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import {
  createStructureIndex,
  type StructurePlacement,
} from '@bendyline/molen-worldgen-earth/kernel';
import { describe, expect, it } from 'vitest';
import catalogEntry from '../../../content/earth/source/placements/s1/s17/osun.grove.road.gate.json';
import alignmentCatalog from '../../../content/earth/terrain/road-alignments.json';
import { createEarthRoadAlignments, readEarthRoadAlignments } from '../src/client/road-alignments';

const entry = catalogEntry as StructurePlacement;
// The shipped catalog no longer moves the grove gate, which now stands on the mapped road, so
// these tests shift that placement synthetically along the same archived road segment.
const roadSegment: [number, number][] = [
  [4.5506036281585684, 7.759034118402914],
  [4.55007791519165, 7.7585477677363786],
];
const shifted: [number, number] = [entry.anchor[0] + 0.00002, entry.anchor[1] - 0.00001];
const alignments = readEarthRoadAlignments({
  format: 'molen/earth-road-alignments@1',
  alignments: [
    {
      title: 'Synthetic grove road shift',
      tile: [15, 16798, 15675],
      featureId: 35184592490060,
      from: roadSegment,
      via: [[(roadSegment[0][0] + shifted[0]) / 2, (roadSegment[0][1] + shifted[1]) / 2], shifted],
      rejoin: 0.4,
      placement: {
        id: entry.id,
        fallback: entry.anchor,
        anchor: shifted,
        bounds: [
          shifted[0] - 0.00005,
          shifted[1] - 0.00005,
          shifted[0] + 0.00005,
          shifted[1] + 0.00005,
        ],
      },
    },
  ],
});
const edit = alignments.alignments[0];
const [level, x, z] = edit.tile;
const address = { level, x, z };
const [west, north, east] = webMercatorTileBounds({ level, x, y: z });
const size = east - west;
const toTile = (point: [number, number]): TerrainSemanticPoint => {
  const [px, pz] = wgs84ToWebMercator(...point);
  return [(px - west) / size, (pz - north) / size];
};
const [start, end] = edit.from.map(toTile);
const descriptor: TerrainPackageDescriptor = {
  format: 'molen/terrain-package@1',
  name: 'Grove road alignment fixture',
  version: '1',
  coordinateSpace: {
    kind: 'geospatial',
    crs: 'EPSG:3857',
    ellipsoid: 'WGS84',
    bounds: [-180, -85, 180, 85],
  },
  tileMatrix: { scheme: 'xyz', minLevel: 15, maxLevel: 16, rootTiles: [1, 1], tileResolution: 33 },
  elevation: {
    source: { kind: 'pmtiles', path: 'elevation.pmtiles' },
    encoding: 'png16',
    height: { min: 0, max: 1000 },
  },
  features: {
    source: { kind: 'pmtiles', path: 'world.pmtiles' },
    encoding: 'mvt',
    profile: 'protomaps-basemap@1',
    layers: ['transportation'],
  },
  attribution: [],
  provenance: { compiler: 'fixture', compilerVersion: '1', sources: [] },
  files: [],
};

function fixtureTile() {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation = [
    { id: edit.featureId, class: 'minor_road', lanes: 2, lines: [[start, end]] },
    { id: 11, class: 'minor_road', lines: [[start, [0.4, 0.5]]] },
  ];
  return tile;
}

function fixtureIndex() {
  return createStructureIndex({
    format: 'molen/structure-placements@1',
    title: 'Grove',
    entries: [entry],
  });
}

describe('Earth road alignments', () => {
  it('reads the shipped catalog and leaves the grove gate on its mapped road', () => {
    const shipped = readEarthRoadAlignments(alignmentCatalog);
    expect(shipped.alignments.length).toBeGreaterThan(0);
    expect(shipped.alignments.some((item) => item.placement.id === entry.id)).toBe(false);
  });

  it('matches both portal coordinates and resolves the geographic section in either direction', () => {
    const row = {
      from: [9.676643, 46.6805569],
      to: [9.6758169, 46.6788381],
      mouth: [9.6766431, 46.6805561],
      inside: [9.6766986, 46.6804951],
      elevation: 1056.35,
      grade: 0.02,
      width: 3.32,
      springHeight: 3.67,
      archRise: 1.66,
      liningLength: 8,
      transitionLength: 12,
      liningFloorWidth: 3,
      liningPlacement: 'landwasser-viaduct',
    } as const;
    const options = {
      format: 'molen/earth-road-alignments@1',
      alignments: [],
      tunnelPortals: [row],
    };
    const alignment = createEarthRoadAlignments(readEarthRoadAlignments(options), descriptor);
    assert(alignment?.tunnelPortalAt);
    const pyramid = { metersPerUnit: 0.686 } as TerrainPyramidDescriptor;
    const position = ([lon, lat]: readonly [number, number]): TerrainSemanticPoint => {
      const [x, z] = wgs84ToWebMercator(lon, lat);
      return [x * 0.686, z * 0.686];
    };
    const a = position(row.from),
      b = position(row.to);
    const portal = alignment.tunnelPortalAt(pyramid, a, b);
    expect(portal?.end).toBe(0);
    expect(portal?.width).toBeCloseTo(3.32, 2);
    expect(portal?.liningPlacement).toBe(row.liningPlacement);
    expect(portal?.mouth).toEqual(position(row.mouth));
    expect(alignment.tunnelPortalAt(pyramid, b, a)).toEqual({ ...portal, end: 1 });
    expect(alignment.tunnelPortalAt(pyramid, a, [b[0] + 2, b[1]])).toBeUndefined();
    expect(() =>
      readEarthRoadAlignments({
        ...options,
        tunnelPortals: [{ ...row, inside: row.mouth }],
      }),
    ).toThrow('Invalid Earth tunnel portal');
  });

  it('keeps the junction, road direction and neighboring feature when moving the gate', () => {
    const alignment = createEarthRoadAlignments(alignments, descriptor);
    assert(alignment);
    const structures = alignment.withStructures(fixtureIndex());
    const source = fixtureTile();
    source.transportation[0].lines = [[end, start]];
    const corrected = alignment.transformFeatures(source, address, level);
    const road = corrected.transportation[0];
    expect(road.lines[0][0]).toBe(end);
    expect(road.lines[0].at(-1)).toBe(start);
    expect(road.lines[0].slice(2, -1)).toEqual(edit.via.map(toTile).reverse());
    expect(road.lanes).toBe(2);
    expect(corrected.transportation[1]).toBe(source.transportation[1]);
    expect(source.transportation[0].lines[0]).toEqual([end, start]);
    const gate = structures.query(edit.placement.bounds)[0];
    expect(gate).toMatchObject({
      id: entry.id,
      anchor: edit.placement.anchor,
      heading: entry.heading,
      terrainReference: { anchor: edit.placement.anchor, modelHeight: 0 },
    });
    expect(gate.bounds).toBeUndefined();
  });

  it('moves the clipping bounds of an extended placement along with its anchor', () => {
    const alignment = createEarthRoadAlignments(alignments, descriptor);
    assert(alignment);
    const [longitude, latitude] = entry.anchor;
    const structures = alignment.withStructures(
      createStructureIndex({
        format: 'molen/structure-placements@1',
        entries: [
          {
            ...entry,
            bounds: [longitude - 0.0001, latitude - 0.0001, longitude + 0.0001, latitude + 0.0001],
          },
        ],
      }),
    );
    alignment.transformFeatures(fixtureTile(), address, level);
    expect(structures.query(edit.placement.bounds)[0].bounds).toEqual(edit.placement.bounds);
  });

  it('keeps the fallback when the source geometry differs or the archive has finer tiles', () => {
    const alignment = createEarthRoadAlignments(alignments, descriptor);
    assert(alignment);
    const structures = alignment.withStructures(fixtureIndex());
    const source = fixtureTile();
    expect(alignment.transformFeatures(source, address, level + 1)).toBe(source);
    expect(structures.query(edit.placement.bounds)[0].anchor).toEqual(entry.anchor);
    expect(alignment.transformFeatures(source, address, level)).not.toBe(source);
    source.transportation[0].lines = [[start, [end[0] + 0.005, end[1]]]];
    expect(alignment.transformFeatures(source, address, level)).toBe(source);
    expect(structures.query(edit.placement.bounds)[0].anchor).toEqual(entry.anchor);
  });

  it('uses the corrected road and model together when a real layer overzooms its source tile', async () => {
    const alignment = createEarthRoadAlignments(alignments, descriptor);
    assert(alignment);
    const structures = alignment.withStructures(fixtureIndex());
    const source = fixtureTile();
    const rendered: { road: TerrainSemanticPoint[][]; anchor: [number, number] }[] = [];
    const loaded = await createTerrainPackageSemanticLayers(descriptor, {
      featuresArchive: {
        async getHeader() {
          return { minZoom: level, maxZoom: level, tileType: 1 };
        },
        async getZxy() {
          return { data: new Uint8Array([1]).buffer };
        },
      },
      decoder: { decode: () => source },
      transformFeatures: alignment.transformFeatures,
      featuresLayer: {
        renderer: {
          createTile(tile) {
            const road = tile.transportation.find((feature) => feature.id === edit.featureId);
            assert(road);
            rendered.push({
              road: road.lines,
              anchor: structures.query(edit.placement.bounds)[0].anchor,
            });
            return undefined;
          },
        },
      },
    });
    const [u, v] = toTile(edit.placement.anchor);
    const dx = Math.floor(u * 2);
    const dz = Math.floor(v * 2);
    const context = {
      address: { level: level + 1, x: x * 2 + dx, z: z * 2 + dz },
      origin: [0, 0],
      tileSize: 600,
      signal: new AbortController().signal,
    } as TerrainPyramidTileLayerContext;
    const features = loaded.layers.find((layer) => layer.category === 'human-feature');
    assert(features);
    await features.createTile(context);
    expect(rendered[0].anchor).toEqual(edit.placement.anchor);
    expect(
      rendered[0].road
        .flat()
        .some((p) => Math.hypot(p[0] - (u * 2 - dx), p[1] - (v * 2 - dz)) < 1e-7),
    ).toBe(true);
  });

  it('adjusts only the exact bridge line and preserves surveyed station heights when reversed', () => {
    const featureId = edit.featureId;
    const other: TerrainSemanticPoint[] = [start, [end[0] + 0.001, end[1]]];
    const document = {
      format: 'molen/earth-road-alignments@1',
      alignments: [],
      grades: [
        {
          tile: edit.tile,
          featureId,
          kind: 'bridge',
          stations: [
            { coordinate: edit.from[0], elevation: 14, flatness: 1 },
            { coordinate: edit.from[1], elevation: 16, flatness: 0, ground: 15, anchor: 1 },
          ],
          surface: 'stone',
        },
      ],
    };
    const alignment = createEarthRoadAlignments(readEarthRoadAlignments(document), descriptor);
    assert(alignment);
    const source = createEmptyTerrainSemanticTile();
    const bridge = { id: featureId, class: 'path', bridge: true, lines: [[end, start], other] };
    const ground = { id: featureId, class: 'path', lines: [[end, start]] };
    const surveyed = { ...bridge, lines: [[end, start]], deckElevation: 17 };
    source.transportation = [bridge, ground, surveyed];
    expect(alignment.transformFeatures(source, address, level + 1)).toBe(source);
    const adjusted = alignment.transformFeatures(source, address, level).transportation;
    expect(adjusted[0]).toMatchObject({
      id: featureId,
      lines: [[end, start]],
      surface: 'stone',
      bridge: true,
      bridgeApproachProfile: [
        { point: end, elevation: 16, flatness: 0, ground: 15, anchor: 1 },
        { point: start, elevation: 14, flatness: 1 },
      ],
    });
    expect(adjusted[1]).toEqual({ ...bridge, lines: [other] });
    expect(adjusted[2]).toBe(ground);
    expect(adjusted[3]).toBe(surveyed);
    expect(source.transportation[0].lines).toEqual([[end, start], other]);
  });

  it('meets the Novakovića Brod boardwalk at the last step in both map archives', () => {
    const alignment = createEarthRoadAlignments(
      readEarthRoadAlignments(alignmentCatalog),
      descriptor,
    );
    assert(alignment);
    // OSM steps in the published and HD Qualla tiles, in 4096-unit tile coordinates.
    for (const [level, x, z, points] of [
      [
        13,
        4451,
        2950,
        [
          [846, 87],
          [853, 87],
          [865, 80],
        ],
      ],
      [
        15,
        17804,
        11800,
        [
          [3383, 349],
          [3413, 347],
          [3437, 336],
          [3458, 319],
        ],
      ],
    ] as const) {
      const line = points.map(([u, v]): TerrainSemanticPoint => [u / 4096, v / 4096]);
      const source = createEmptyTerrainSemanticTile();
      source.transportation = [
        { id: 35184520686874, class: 'path', subclass: 'steps', bridge: true, lines: [line] },
      ];
      const [steps] = alignment.transformFeatures(source, { level, x, z }, level).transportation;
      const profile = steps?.bridgeApproachProfile;
      expect(profile).toHaveLength(points.length);
      expect(profile?.at(-1)?.elevation).toBeCloseTo(515.24142, 2);
      expect(profile?.[0]?.elevation).toBeGreaterThan(513.5);
    }
  });

  it('rejects invalid road grade stations', () => {
    const document = {
      format: 'molen/earth-road-alignments@1',
      alignments: [],
      grades: [
        {
          tile: edit.tile,
          featureId: edit.featureId,
          kind: 'bridge',
          stations: [
            { coordinate: edit.from[0], elevation: 14, flatness: 1, anchor: 1 },
            { coordinate: edit.from[1], elevation: 16, flatness: 2 },
          ],
        },
      ],
    };
    expect(() => readEarthRoadAlignments(document)).toThrow('Invalid Earth road grade');
  });

  it('opts an exact absolute ground line into terrain cutting', () => {
    const grade = {
      tile: edit.tile,
      featureId: edit.featureId,
      kind: 'ground',
      cutGround: true,
      stations: edit.from.map((coordinate) => ({ coordinate, elevation: 14, flatness: 1 })),
    };
    const document = { format: 'molen/earth-road-alignments@1', alignments: [], grades: [grade] };
    const alignment = createEarthRoadAlignments(readEarthRoadAlignments(document), descriptor);
    assert(alignment);
    const source = createEmptyTerrainSemanticTile();
    const rail = { id: edit.featureId, class: 'rail', lines: [[end, start]] };
    const separate = {
      ...rail,
      lines: [[start, [end[0] + 0.001, end[1]] as TerrainSemanticPoint]],
    };
    source.transportation = [rail, separate];
    const adjusted = alignment.transformFeatures(source, address, level).transportation;
    expect(adjusted[0]).toMatchObject({ cutGroundToGrade: true });
    expect(adjusted[1]).toBe(separate);
    expect(() =>
      readEarthRoadAlignments({ ...document, grades: [{ ...grade, kind: 'bridge' }] }),
    ).toThrow('Invalid Earth road grade');
  });
});

import assert from 'node:assert/strict';
