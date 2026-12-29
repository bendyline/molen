import Pbf from 'pbf';
import { describe, expect, it } from 'vitest';
import {
  createProtomapsTerrainMvtDecoder,
  createTerrainMvtSemanticDecoder,
} from '../src/mvt-semantic-decoder';
import { assertTerrainSemanticTile } from '../src/semantic-types';
import { groupTransportationFeatures } from '../src/transport-features';

interface TestPoint {
  x: number;
  y: number;
}

interface TestFeature {
  id: number;
  type: 1 | 2 | 3;
  properties: Record<string, string | number | boolean>;
  geometry: TestPoint[][];
}

interface TestLayer {
  name: string;
  features: TestFeature[];
}

interface EncodedLayer extends TestLayer {
  keys: string[];
  values: Array<string | number | boolean>;
}

function valueKey(value: string | number | boolean): string {
  return `${typeof value}:${String(value)}`;
}

function encodedLayer(layer: TestLayer): EncodedLayer {
  const keys = [...new Set(layer.features.flatMap((feature) => Object.keys(feature.properties)))];
  const values: Array<string | number | boolean> = [];
  const seen = new Set<string>();
  for (const feature of layer.features) {
    for (const value of Object.values(feature.properties)) {
      const key = valueKey(value);
      if (!seen.has(key)) {
        seen.add(key);
        values.push(value);
      }
    }
  }
  return { ...layer, keys, values };
}

function zigzag(value: number): number {
  return (value << 1) ^ (value >> 31);
}

function geometryCommands(feature: TestFeature): number[] {
  const commands: number[] = [];
  let cursorX = 0;
  let cursorY = 0;
  for (const path of feature.geometry) {
    const first = path[0];
    if (first === undefined) continue;
    commands.push((1 << 3) | 1, zigzag(first.x - cursorX), zigzag(first.y - cursorY));
    cursorX = first.x;
    cursorY = first.y;
    if (path.length > 1) {
      commands.push(((path.length - 1) << 3) | 2);
      for (const point of path.slice(1)) {
        commands.push(zigzag(point.x - cursorX), zigzag(point.y - cursorY));
        cursorX = point.x;
        cursorY = point.y;
      }
    }
    if (feature.type === 3) commands.push((1 << 3) | 7);
  }
  return commands;
}

function writeValue(value: string | number | boolean, pbf: Pbf): void {
  if (typeof value === 'string') pbf.writeStringField(1, value);
  else if (typeof value === 'number') pbf.writeDoubleField(3, value);
  else pbf.writeBooleanField(7, value);
}

function writeFeature(input: { feature: TestFeature; layer: EncodedLayer }, pbf: Pbf): void {
  const { feature, layer } = input;
  const tags: number[] = [];
  for (const [key, value] of Object.entries(feature.properties)) {
    tags.push(
      layer.keys.indexOf(key),
      layer.values.findIndex((item) => valueKey(item) === valueKey(value)),
    );
  }
  pbf.writeVarintField(1, feature.id);
  pbf.writePackedVarint(2, tags);
  pbf.writeVarintField(3, feature.type);
  pbf.writePackedVarint(4, geometryCommands(feature));
}

function writeLayer(layer: EncodedLayer, pbf: Pbf): void {
  pbf.writeStringField(1, layer.name);
  for (const feature of layer.features) pbf.writeMessage(2, writeFeature, { feature, layer });
  for (const key of layer.keys) pbf.writeStringField(3, key);
  for (const value of layer.values) pbf.writeMessage(4, writeValue, value);
  pbf.writeVarintField(5, 4096);
  pbf.writeVarintField(15, 2);
}

function encodeTile(layers: TestLayer[]): Uint8Array {
  const pbf = new Pbf();
  for (const layer of layers.map(encodedLayer)) pbf.writeMessage(3, writeLayer, layer);
  return pbf.finish();
}

it('retains signage cues and normalizes reverse and implicit motorway travel', () => {
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'roads',
        features: [
          {
            id: 501,
            type: 2,
            properties: {
              kind: 'highway',
              kind_detail: 'motorway_link',
              oneway: '-1',
              ref: 'I 90',
              'junction:ref': '17B',
              destination: 'Lake City;Downtown',
              'destination:ref': 'WA 900',
              'destination:colour': 'green;brown',
              maxspeed: '60 mph',
            },
            geometry: [
              [
                { x: 0, y: 1024 },
                { x: 4096, y: 1024 },
              ],
            ],
          },
          {
            id: 502,
            type: 2,
            properties: {
              kind: 'highway',
              kind_detail: 'motorway',
              shield_text: '90',
              network: 'US:I',
            },
            geometry: [
              [
                { x: 0, y: 2048 },
                { x: 4096, y: 2048 },
              ],
            ],
          },
        ],
      },
      {
        name: 'pois',
        features: [
          {
            id: 503,
            type: 1,
            properties: { highway: 'motorway_junction', ref: 17, exit_to: 'Riverside', layer: 1 },
            geometry: [[{ x: 2048, y: 1024 }]],
          },
          {
            id: 504,
            type: 1,
            properties: { highway: 'stop', stop: 'all' },
            geometry: [[{ x: 2048, y: 2048 }]],
          },
        ],
      },
    ]),
    {
      address: { level: 15, x: 0, z: 0 },
      content: 'all',
      encoding: 'mvt',
      layers: ['transportation', 'poi'],
    },
  );
  expect(tile.transportation[0]).toMatchObject({
    oneway: true,
    ref: 'I 90',
    junctionRef: '17B',
    destination: 'Lake City;Downtown',
    destinationRef: 'WA 900',
    destinationColour: 'green;brown',
    maxspeed: '60 mph',
    lines: [
      [
        [1, 0.25],
        [0, 0.25],
      ],
    ],
  });
  expect(tile.transportation[1]).toMatchObject({
    oneway: true,
    ref: '90',
    shieldText: '90',
    network: 'US:I',
  });
  expect(tile.transportation[1]?.junctionRef).toBeUndefined();
  expect(tile.pois?.[0]).toMatchObject({
    class: 'motorway_junction',
    ref: '17',
    exitTo: 'Riverside',
    layer: 1,
  });
  expect(tile.pois?.[1]).toMatchObject({ class: 'stop', stop: 'all' });
});

it('draws no dock over the sea it is a berth of, and keeps one the coastline leaves out', () => {
  const box = (x0: number, x1: number): TestPoint[] => [
    { x: x0, y: 1024 },
    { x: x1, y: 1024 },
    { x: x1, y: 2048 },
    { x: x0, y: 2048 },
  ];
  const water = (kind: string, id: number, ring: TestPoint[]) => ({
    id,
    type: 3 as const,
    properties: { kind },
    geometry: [ring],
  });
  const sea = [
    { x: 2048, y: 0 },
    { x: 4096, y: 0 },
    { x: 4096, y: 4096 },
    { x: 2048, y: 4096 },
  ];
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'water',
        features: [
          water('dock', 1, box(2600, 3000)),
          water('dock', 2, box(400, 900)),
          water('lake', 3, box(3100, 3300)),
          water('ocean', 4, sea),
        ],
      },
    ]),
    { address: { level: 15, x: 0, z: 0 }, content: 'all', encoding: 'mvt', layers: ['water'] },
  );
  expect(tile.water.map((feature) => [feature.class, feature.id])).toEqual([
    ['dock', 2],
    ['lake', 3],
    ['ocean', 4],
  ]);
});

const outer: TestPoint[] = [
  { x: 0, y: 0 },
  { x: 4096, y: 0 },
  { x: 4096, y: 4096 },
  { x: 0, y: 4096 },
];
const hole: TestPoint[] = [
  { x: 1024, y: 1024 },
  { x: 1024, y: 2048 },
  { x: 2048, y: 2048 },
  { x: 2048, y: 1024 },
];

function fixture(): Uint8Array {
  return encodeTile([
    {
      name: 'landcover',
      features: [{ id: 1, type: 3, properties: { kind: 'forest' }, geometry: [outer, hole] }],
    },
    {
      name: 'landuse',
      features: [
        {
          id: 2,
          type: 3,
          properties: { kind: 'park', density: 0.5 },
          geometry: [outer],
        },
      ],
    },
    {
      name: 'water',
      features: [
        {
          id: 3,
          type: 3,
          properties: { kind: 'lake', kind_detail: 'reservoir' },
          geometry: [outer],
        },
        {
          id: 4,
          type: 2,
          properties: { kind: 'river', width: 12 },
          geometry: [
            [
              { x: -128, y: 2048 },
              { x: 4224, y: 2048 },
            ],
          ],
        },
      ],
    },
    {
      name: 'roads',
      features: [
        {
          id: 5,
          type: 2,
          properties: {
            kind: 'major_road',
            kind_detail: 'secondary',
            surface: 'asphalt',
            lanes: '4',
            oneway: 'yes',
            layer: 1,
            width: '11.5 m',
            is_bridge: true,
          },
          geometry: [
            [
              { x: -64, y: 1024 },
              { x: 4096, y: 1024 },
            ],
          ],
        },
        {
          id: 6,
          type: 2,
          properties: {
            kind: 'minor_road',
            is_tunnel: true,
            tunnel_floor_elevation: '-12 m',
            tunnel_clearance: '6.5 m',
          },
          geometry: [
            [
              { x: 0, y: 3072 },
              { x: 4096, y: 3072 },
            ],
          ],
        },
      ],
    },
    {
      name: 'buildings',
      features: [
        {
          id: 7,
          type: 3,
          properties: { kind: 'commercial', height: '24 m', min_height: 3, levels: 7 },
          geometry: [outer],
        },
      ],
    },
  ]);
}

describe('MVT terrain semantic decoder', () => {
  it('reads the cliffs of the earth layer with the land cover, and only as lines', () => {
    const data = encodeTile([
      {
        name: 'earth',
        features: [
          {
            id: 1,
            type: 3,
            properties: { kind: 'earth' },
            geometry: [
              [
                { x: 0, y: 0 },
                { x: 4096, y: 0 },
                { x: 4096, y: 4096 },
              ],
            ],
          },
          {
            id: 2,
            type: 2,
            properties: { kind: 'cliff' },
            geometry: [
              [
                { x: 0, y: 1024 },
                { x: 2048, y: 1024 },
              ],
            ],
          },
        ],
      },
    ]);
    const read = (decoder: ReturnType<typeof createProtomapsTerrainMvtDecoder>, content: string) =>
      decoder.decode(data, {
        address: { level: 13, x: 0, z: 0 },
        content: content as 'landcover',
        encoding: 'mvt',
        layers: ['landcover'],
      });
    const protomaps = createProtomapsTerrainMvtDecoder();
    expect(read(protomaps, 'landcover')).toMatchObject({
      landcover: [],
      cliffs: [
        [
          [0, 0.25],
          [0.5, 0.25],
        ],
      ],
    });
    expect(read(protomaps, 'features')).not.toHaveProperty('cliffs');
    expect(read(createTerrainMvtSemanticDecoder(), 'landcover')).not.toHaveProperty('cliffs');
  });

  it('decodes Protomaps landcover polygons, holes, and landuse classes', () => {
    const decoder = createProtomapsTerrainMvtDecoder();
    const tile = decoder.decode(fixture(), {
      address: { level: 13, x: 1318, z: 2861 },
      content: 'landcover',
      encoding: 'mvt',
      layers: ['landcover'],
    });
    expect(tile).not.toBeInstanceOf(Promise);
    if (tile instanceof Promise) return;
    expect(tile.landcover).toHaveLength(2);
    expect(tile.landcover[0]).toMatchObject({ id: 1, class: 'forest' });
    expect(tile.landcover[0]?.polygons[0]?.holes).toHaveLength(1);
    expect(tile.landcover[0]?.polygons[0]?.outer).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    expect(tile.landcover[1]).toMatchObject({ id: 2, class: 'park', density: 0.5 });
    // Protomaps' `landcover` layer classifies imagery; its `landuse` layer is mapped.
    expect(tile.landcover[0]?.evidence).toBe('classified');
    expect(tile.landcover[1]?.evidence).toBeUndefined();
    const plain = createProtomapsTerrainMvtDecoder({ classifiedLandcoverLayers: [] }).decode(
      fixture(),
      {
        address: { level: 13, x: 1318, z: 2861 },
        content: 'landcover',
        encoding: 'mvt',
        layers: ['landcover'],
      },
    );
    if (plain instanceof Promise) return;
    expect(plain.landcover.map((feature) => feature.evidence)).toEqual([undefined, undefined]);
  });

  it('decodes requested water, roads, bridge/tunnel flags, and building metrics', () => {
    const decoder = createProtomapsTerrainMvtDecoder();
    const tile = decoder.decode(fixture(), {
      address: { level: 13, x: 1318, z: 2861 },
      content: 'features',
      encoding: 'mvt',
      layers: ['water', 'transportation', 'building'],
    });
    if (tile instanceof Promise) throw new Error('expected synchronous MVT decoding');
    expect(tile.water).toHaveLength(2);
    // The finer kind is kept: it says how deep a walker finds the water (water-depth.ts).
    expect(tile.water[0]).toMatchObject({ id: 3, class: 'lake', subclass: 'reservoir' });
    expect(tile.water[1]).toMatchObject({ id: 4, class: 'river', width: 12 });
    expect(tile.water[1]?.subclass).toBeUndefined();
    expect(tile.water[1]?.lines?.[0]).toEqual([
      [-0.03125, 0.5],
      [1.03125, 0.5],
    ]);
    expect(tile.transportation).toHaveLength(2);
    expect(tile.transportation[0]).toMatchObject({
      id: 5,
      class: 'major_road',
      width: 11.5,
      subclass: 'secondary',
      surface: 'asphalt',
      lanes: 4,
      oneway: true,
      layer: 1,
      bridge: true,
    });
    expect(tile.transportation[1]).toMatchObject({
      id: 6,
      tunnel: true,
      tunnelFloorElevation: -12,
      tunnelClearance: 6.5,
    });
    expect(tile.buildings).toEqual([
      expect.objectContaining({
        id: 7,
        class: 'commercial',
        height: 24,
        minHeight: 3,
        levels: 7,
      }),
    ]);
  });

  it('supports source-layer overrides, semantic filtering, and decode budgets', () => {
    const decoder = createTerrainMvtSemanticDecoder({
      layers: { transportation: ['roads'] },
      limits: { maxFeaturesPerTile: 1 },
    });
    expect(() =>
      decoder.decode(fixture(), {
        address: { level: 1, x: 0, z: 0 },
        content: 'features',
        encoding: 'mvt',
        layers: ['transportation'],
      }),
    ).toThrow(/exceeds 1 features/);

    const buildingsOnly = createProtomapsTerrainMvtDecoder().decode(fixture(), {
      address: { level: 1, x: 0, z: 0 },
      content: 'features',
      encoding: 'mvt',
      layers: ['building'],
    });
    if (buildingsOnly instanceof Promise) throw new Error('expected synchronous MVT decoding');
    expect(buildingsOnly.buildings).toHaveLength(1);
    expect(buildingsOnly.water).toEqual([]);
    expect(buildingsOnly.transportation).toEqual([]);

    const combined = createProtomapsTerrainMvtDecoder().decode(fixture(), {
      address: { level: 1, x: 0, z: 0 },
      content: 'all',
      encoding: 'mvt',
      layers: ['landcover', 'water', 'transportation', 'building'],
    });
    if (combined instanceof Promise) throw new Error('expected synchronous MVT decoding');
    expect(combined.landcover).toHaveLength(2);
    expect(combined.water).toHaveLength(2);
    expect(combined.transportation).toHaveLength(2);
    expect(combined.buildings).toHaveLength(1);
  });

  it('rejects raster input and invalid configuration explicitly', () => {
    expect(() => createTerrainMvtSemanticDecoder({ linearUnitScale: 0 })).toThrow(
      /linearUnitScale/,
    );
    expect(() =>
      createTerrainMvtSemanticDecoder().decode(new Uint8Array(), {
        address: { level: 0, x: 0, z: 0 },
        content: 'landcover',
        encoding: 'png8',
        layers: ['landcover'],
      }),
    ).toThrow(/cannot decode png8/);
  });
});

describe('MVT decoder subclass, layer, and name', () => {
  it('keeps who may use a road, which does not split roads that look alike', () => {
    const road = (id: number, y: number, access: Record<string, string>) => ({
      id,
      type: 2 as const,
      properties: { kind: 'minor_road', kind_detail: 'service', ...access },
      geometry: [
        [
          { x: 0, y },
          { x: 4096, y },
        ],
      ],
    });
    const decoded = createProtomapsTerrainMvtDecoder().decode(
      encodeTile([
        { name: 'roads', features: [road(1, 1024, { access: 'no' }), road(2, 2048, {})] },
      ]),
      {
        address: { level: 1, x: 0, z: 0 },
        content: 'features',
        encoding: 'mvt',
        layers: ['transportation'],
      },
    );
    if (decoded instanceof Promise) throw new Error('expected synchronous MVT decoding');
    assertTerrainSemanticTile(decoded);
    expect(decoded.transportation.map((f) => f.access)).toEqual(['no', undefined]);
    const grouped = groupTransportationFeatures(decoded.transportation);
    expect(grouped).toHaveLength(1);
    expect(grouped[0]?.lines).toHaveLength(2);
  });

  it('decodes kind_detail, layer, and name when present', () => {
    const tile = encodeTile([
      {
        name: 'buildings',
        features: [
          {
            id: 8,
            type: 3,
            properties: { kind: 'building', kind_detail: 'garage', layer: -1, name: 'Old Barn' },
            geometry: [outer],
          },
        ],
      },
      {
        name: 'landuse',
        features: [
          {
            id: 9,
            type: 3,
            properties: {
              kind: 'residential',
              kind_detail: 'suburban',
              crop: 'dates',
              trees: 'date_palms',
              irrigated: 'yes',
            },
            geometry: [outer],
          },
        ],
      },
    ]);
    const decoded = createProtomapsTerrainMvtDecoder().decode(tile, {
      address: { level: 1, x: 0, z: 0 },
      content: 'all',
      encoding: 'mvt',
      layers: ['landcover', 'building'],
    });
    if (decoded instanceof Promise) throw new Error('expected synchronous MVT decoding');
    expect(decoded.buildings[0]).toMatchObject({
      id: 8,
      class: 'building',
      subclass: 'garage',
      layer: -1,
      name: 'Old Barn',
    });
    expect(decoded.landcover[0]).toMatchObject({
      id: 9,
      class: 'residential',
      subclass: 'suburban',
      crop: 'dates',
      trees: 'date_palms',
      irrigated: true,
    });
  });
});

it('leaves cable cars and lifts out of the ways on the ground, in either schema', () => {
  const line = [
    [
      { x: 0, y: 1024 },
      { x: 4096, y: 1024 },
    ],
  ];
  const ways = (name: string, features: Record<string, string>[]): Uint8Array =>
    encodeTile([
      {
        name,
        features: features.map((properties, i) => ({
          id: i + 1,
          type: 2,
          properties,
          geometry: line,
        })),
      },
    ]);
  const context = {
    address: { level: 15, x: 1, z: 1 },
    content: 'features',
    encoding: 'mvt',
  } as const;
  const protomaps = createProtomapsTerrainMvtDecoder().decode(
    ways('roads', [
      { kind: 'aerialway', kind_detail: 'cable_car', name: 'Table Mountain Cableway' },
      { kind: 'aerialway', kind_detail: 'chair_lift' },
      { kind: 'minor_road', kind_detail: 'residential', name: 'Tafelberg Road' },
    ]),
    { ...context, layers: ['transportation'] },
  );
  expect(protomaps.transportation.map((way) => way.name)).toEqual(['Tafelberg Road']);
  const openMapTiles = createTerrainMvtSemanticDecoder().decode(
    ways('transportation', [
      { class: 'aerialway', subclass: 'gondola' },
      { class: 'minor', subclass: 'residential' },
    ]),
    { ...context, layers: ['transportation'] },
  );
  expect(openMapTiles.transportation.map((way) => way.class)).toEqual(['minor']);
});

it('preserves parking polygons, aisle subtypes, and turning-link flags', () => {
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'landuse',
        features: [{ id: 10, type: 3, properties: { kind: 'parking' }, geometry: [outer, hole] }],
      },
      {
        name: 'roads',
        features: [
          {
            id: 11,
            type: 2,
            properties: { kind: 'minor_road', kind_detail: 'service', service: 'parking_aisle' },
            geometry: [
              [
                { x: 0, y: 512 },
                { x: 4096, y: 512 },
              ],
            ],
          },
          {
            id: 12,
            type: 2,
            properties: { kind: 'major_road', kind_detail: 'secondary_link', is_link: true },
            geometry: [
              [
                { x: 0, y: 1024 },
                { x: 4096, y: 1024 },
              ],
            ],
          },
        ],
      },
    ]),
    {
      address: { level: 15, x: 5276, z: 11442 },
      content: 'all',
      encoding: 'mvt',
      layers: ['transportation'],
    },
  );
  if (tile instanceof Promise) throw new Error('expected synchronous decoding');
  expect(tile.landcover[0]?.class).toBe('parking');
  expect(tile.landcover[0]?.polygons[0]?.holes).toHaveLength(1);
  expect(tile.transportation[0]?.service).toBe('parking_aisle');
  expect(tile.transportation[1]?.link).toBe(true);
});

it('preserves POI identity, detail and measured props independently of label min_zoom', () => {
  const decoder = createProtomapsTerrainMvtDecoder({ linearUnitScale: 2 });
  const bytes = encodeTile([
    {
      name: 'pois',
      features: [
        {
          id: 101,
          type: 1,
          properties: {
            name: "McDonald's",
            kind: 'fast_food',
            kind_detail: 'burger',
            'brand:wikidata': 'Q38076',
            min_zoom: 18,
          },
          geometry: [[{ x: 1024, y: 2048 }]],
        },
        {
          id: 102,
          type: 1,
          properties: {
            kind: 'tree',
            height: 12,
            diameter_crown: 5,
            leaf_type: 'needleleaved',
            species: 'Picea abies',
            genus: 'Picea',
            direction: 90,
          },
          geometry: [[{ x: 2048, y: 1024 }]],
        },
        {
          id: 103,
          type: 1,
          properties: { kind: 'bicycle_parking', capacity: 12 },
          geometry: [[{ x: 512, y: 512 }]],
        },
      ],
    },
  ]);
  const context = {
    address: { level: 15, x: 0, z: 0 },
    content: 'all' as const,
    encoding: 'mvt' as const,
    layers: ['poi'],
  };
  const tile = decoder.decode(bytes, context);
  if (tile instanceof Promise) throw new Error('expected synchronous decode');
  expect(tile.pois).toHaveLength(3);
  expect(tile.pois?.[0]).toMatchObject({
    id: 101,
    name: "McDonald's",
    class: 'fast_food',
    subclass: 'burger',
    brandId: 'Q38076',
    point: [0.25, 0.5],
  });
  expect(tile.pois?.[1]).toMatchObject({
    class: 'tree',
    height: 24,
    crownDiameter: 10,
    leafType: 'needleleaved',
    species: 'Picea abies',
    genus: 'Picea',
    heading: Math.PI / 2,
  });
  expect(tile.pois?.[2]?.capacity).toBe(12);
  const omitted = decoder.decode(bytes, { ...context, layers: ['building'] });
  if (omitted instanceof Promise) throw new Error('expected synchronous decode');
  expect(omitted.pois).toBeUndefined();
  expect(() =>
    createProtomapsTerrainMvtDecoder({ limits: { maxGeometryPointsPerTile: 1 } }).decode(
      bytes,
      context,
    ),
  ).toThrow(/geometry points/);
});

it('reads settlement and district labels with the POIs, and no other place labels', () => {
  const place = (id: number, properties: TestFeature['properties'], x: number): TestFeature => ({
    id,
    type: 1,
    properties,
    geometry: [[{ x, y: 2048 }]],
  });
  const bytes = encodeTile([
    {
      name: 'places',
      features: [
        place(
          1,
          { kind: 'locality', kind_detail: 'village', name: 'Buena', population: 990 },
          1024,
        ),
        place(
          2,
          { kind: 'neighbourhood', kind_detail: 'suburb', name: 'Fremont', population: 0 },
          2048,
        ),
        place(
          3,
          {
            kind: 'locality',
            kind_detail: 'city',
            name: 'Seattle',
            'name:en': 'Seattle',
            population: 737015,
          },
          3072,
        ),
        place(4, { kind: 'locality', name: 'München', 'name:en': 'Munich' }, 512),
        // A state, a country and an unnamed locality name no place a viewer is in.
        place(5, { kind: 'region', name: 'Washington' }, 100),
        place(6, { kind: 'country', name: 'United States' }, 200),
        place(7, { kind: 'locality', kind_detail: 'hamlet' }, 300),
      ],
    },
  ]);
  const decoder = createProtomapsTerrainMvtDecoder();
  const context = {
    address: { level: 13, x: 0, z: 0 },
    content: 'all' as const,
    encoding: 'mvt' as const,
    layers: ['poi'],
  };
  const tile = decoder.decode(bytes, context);
  if (tile instanceof Promise) throw new Error('expected synchronous decode');
  expect(tile.places).toEqual([
    {
      id: 1,
      class: 'locality',
      subclass: 'village',
      point: [0.25, 0.5],
      name: 'Buena',
      population: 990,
    },
    { id: 2, class: 'neighbourhood', subclass: 'suburb', point: [0.5, 0.5], name: 'Fremont' },
    {
      id: 3,
      class: 'locality',
      subclass: 'city',
      point: [0.75, 0.5],
      name: 'Seattle',
      population: 737015,
    },
    { id: 4, class: 'locality', point: [0.125, 0.5], name: 'München', nameLatin: 'Munich' },
  ]);
  // Place labels come with POIs only.
  const roadsOnly = decoder.decode(bytes, { ...context, layers: ['transportation'] });
  if (roadsOnly instanceof Promise) throw new Error('expected synchronous decode');
  expect(roadsOnly.places).toBeUndefined();
  // OpenMapTiles names the layer `place` and the kind `class`.
  const omt = createTerrainMvtSemanticDecoder().decode(
    encodeTile([{ name: 'place', features: [place(8, { class: 'town', name: 'Zillah' }, 2048)] }]),
    context,
  );
  if (omt instanceof Promise) throw new Error('expected synchronous decode');
  expect(omt.places).toEqual([{ id: 8, class: 'town', point: [0.5, 0.5], name: 'Zillah' }]);
});

it('rejoins a name Protomaps split into script runs and keeps the English name beside it', () => {
  const poi = (id: number, properties: TestFeature['properties']): TestFeature => ({
    id,
    type: 1,
    properties: { kind: 'restaurant', ...properties },
    geometry: [[{ x: 1024, y: 1024 }]],
  });
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'pois',
        features: [
          // Latin beside Han: no space, as Japanese writes it.
          poi(1, { name: 'CoCo', name2: '壱番屋', script2: 'Han' }),
          // Three runs, kana and Han and Latin.
          poi(2, {
            name: '嵐山',
            script: 'Han',
            name2: 'OMOKAGE',
            name3: 'テラス',
            script3: 'Katakana',
          }),
          // Scripts that space their words keep a space at the join.
          poi(3, { name: 'Café', name2: 'Кафе', script2: 'Cyrillic', 'name:en': 'Cafe' }),
          // No local name: the English one stands in, and is not repeated as nameLatin.
          poi(4, { 'name:en': 'Corner Shop' }),
          poi(5, { name: 'ローソン', script: 'Katakana', 'name:en': 'Lawson' }),
        ],
      },
    ]),
    { address: { level: 15, x: 0, z: 0 }, content: 'all', encoding: 'mvt', layers: ['poi'] },
  );
  if (tile instanceof Promise) throw new Error('expected synchronous decode');
  expect(tile.pois?.map((p) => [p.name, p.nameLatin])).toEqual([
    ['CoCo壱番屋', undefined],
    ['嵐山OMOKAGEテラス', undefined],
    ['Café Кафе', 'Cafe'],
    ['Corner Shop', undefined],
    ['ローソン', 'Lawson'],
  ]);
});

it('preserves windmill and named structure identity without copying arbitrary map properties', () => {
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'pois',
        features: [
          {
            id: 1,
            type: 1,
            properties: {
              man_made: 'windmill',
              wikidata: 'Q42',
              direction: 'NE',
              note: 'not copied',
            },
            geometry: [[{ x: 2000, y: 2000 }]],
          },
        ],
      },
      {
        name: 'buildings',
        features: [
          {
            id: 2,
            type: 3,
            properties: {
              kind: 'building',
              kind_detail: 'windmill',
              wikidata: 'Q123',
              'building:direction': 90,
            },
            geometry: [outer],
          },
        ],
      },
      {
        name: 'roads',
        features: [
          {
            id: 3,
            type: 2,
            properties: {
              kind: 'major_road',
              name: 'Named bridge',
              wikidata: 'Q456',
              is_bridge: true,
            },
            geometry: [
              [
                { x: 0, y: 0 },
                { x: 4096, y: 4096 },
              ],
            ],
          },
        ],
      },
    ]),
    {
      address: { level: 15, x: 0, z: 0 },
      encoding: 'mvt',
      content: 'all',
      layers: ['poi', 'building', 'transportation'],
    },
  );
  expect(tile.pois?.[0]).toMatchObject({
    class: 'windmill',
    wikidata: 'Q42',
    tags: { man_made: 'windmill' },
    heading: Math.PI * 0.75,
  });
  expect(tile.pois?.[0]?.tags).not.toHaveProperty('note');
  expect(tile.buildings[0]).toMatchObject({
    subclass: 'windmill',
    wikidata: 'Q123',
    heading: Math.PI / 2,
  });
  expect(tile.transportation[0]).toMatchObject({
    name: 'Named bridge',
    wikidata: 'Q456',
    bridge: true,
  });
});

it('reads Protomaps level counts back out of zoom-15 heights, keeping the height', () => {
  const square = (x: number): TestPoint[] => [
    { x, y: 100 },
    { x: x + 200, y: 100 },
    { x: x + 200, y: 300 },
    { x, y: 300 },
  ];
  const building = (id: number, properties: Record<string, string | number>): TestFeature => ({
    id,
    type: 3,
    properties: { kind: 'building', ...properties },
    geometry: [square(id * 250)],
  });
  const bytes = encodeTile([
    {
      name: 'buildings',
      features: [
        building(1, { height: 8 }),
        building(2, { height: 5 }),
        building(3, { height: 98 }),
        // Not the basemap's shape: a measurement, or past the last count read back.
        building(4, { height: 9.5 }),
        building(5, { height: 101 }),
        building(6, { height: 2 }),
        // A part and a raised piece keep what the map says.
        building(7, { kind: 'building_part', height: 11, min_height: 5 }),
        building(8, { height: 11, min_height: 3 }),
      ],
    },
  ]);
  const decode = (level: number, scale = 1) =>
    createProtomapsTerrainMvtDecoder({ linearUnitScale: scale }).decode(bytes, {
      address: { level, x: 0, z: 0 },
      encoding: 'mvt',
      content: 'features',
      layers: ['building'],
    });
  const fine = decode(15);
  const read = (id: number) => fine.buildings.find((feature) => feature.id === id);
  expect(fine.buildingsGeneralized).toBeUndefined();
  expect(read(1)).toMatchObject({
    height: 8,
    levels: 2,
    tags: { 'molen:levels-from-height': 'protomaps' },
  });
  expect(read(2)).toMatchObject({ height: 5, levels: 1 });
  expect(read(3)).toMatchObject({ height: 98, levels: 32 });
  for (const id of [4, 5, 6, 7, 8]) {
    expect(read(id)?.levels).toBeUndefined();
    expect(read(id)?.tags).toBeUndefined();
  }
  // A package in other units: the basemap's meters are read before they are scaled.
  const scaled = decode(15, 2).buildings.find((feature) => feature.id === 1);
  expect(scaled).toMatchObject({ height: 16, levels: 2 });
  // Coarser tiles round their heights: nothing is read back.
  const coarse = decode(14);
  expect(coarse.buildingsGeneralized).toBe(true);
  expect(coarse.buildings.every((feature) => feature.levels === undefined)).toBe(true);
});

it('reads what a building is and looks like from richer sources: its class, roof and facade', () => {
  const square = (x: number): TestPoint[] => [
    { x, y: 100 },
    { x: x + 200, y: 100 },
    { x: x + 200, y: 300 },
    { x, y: 300 },
  ];
  const building = (id: number, properties: Record<string, string | number>): TestFeature => ({
    id,
    type: 3,
    properties: { kind: 'building', ...properties },
    geometry: [square(id * 250)],
  });
  const tile = createProtomapsTerrainMvtDecoder().decode(
    encodeTile([
      {
        name: 'buildings',
        features: [
          // Overture's fields, as the building tiles carry them.
          building(1, {
            class: 'church',
            subtype: 'religious',
            roof_shape: 'gabled',
            roof_material: 'slate',
            roof_color: '#445566',
            facade_material: 'stone',
            facade_color: '#AABBCC',
          }),
          building(2, { subtype: 'medical' }),
          building(3, { class: 'house', roof_color: 'red', facade_material: 'Brick' }),
          building(4, {}),
        ],
      },
    ]),
    {
      address: { level: 15, x: 0, z: 0 },
      encoding: 'mvt',
      content: 'features',
      layers: ['building'],
    },
  );
  const read = (id: number) => tile.buildings.find((feature) => feature.id === id);
  expect(read(1)).toMatchObject({
    class: 'building',
    subclass: 'church',
    appearance: {
      roofShape: 'gabled',
      roofMaterial: 'slate',
      roofColor: '#445566',
      wallMaterial: 'stone',
      wallColor: '#aabbcc',
    },
  });
  // The broader word stands where there is no class; a color that is not `#rrggbb` says nothing.
  expect(read(2)?.subclass).toBe('medical');
  expect(read(2)?.appearance).toBeUndefined();
  expect(read(3)?.appearance).toEqual({ wallMaterial: 'brick' });
  expect(read(4)?.subclass).toBeUndefined();
  expect(read(4)?.appearance).toBeUndefined();
});
