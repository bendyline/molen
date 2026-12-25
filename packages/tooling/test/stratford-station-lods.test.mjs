import '../../worldgen/scripts/install-deterministic-math.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import * as THREE from 'three';
import { expect, it } from 'vitest';
import {
  createEmptyTerrainSemanticTile,
  heightfieldFromPng,
  wgs84ToWorld,
} from '../../terrain/dist/kernel.mjs';
import { StructureModelLibrary } from '../../worldgen/dist/client.mjs';
import { emptyWorldgenStats } from '../../worldgen/dist/kernel.mjs';
import { hashBytes, modelInputHash } from '../../worldgen/scripts/structure-model-files.mjs';
import { reviewedSourceMapFrame } from '../../worldgen-earth/scripts/reviewed-source-map-frame.mjs';
import { createWorldgenSemanticRenderers } from '../../worldgen-earth/src/client/renderers.ts';
import { createStructureIndex } from '../../worldgen-earth/src/kernel/structure-index.ts';
import { loadDefaultPack } from '../../worldgen-earth/test/helpers/pack.ts';
import { buildModelLandmarkLods } from '../scripts/source-runtime-lods.mjs';
import { runtimeLodFixture } from './fixtures/runtime-lod-fixture.mjs';

const source = resolve('../../content/worldgen/source/places/gc/gcp/stratford_railway_station'),
  installed = source.replace(/([\\/])source([\\/])/, '$1assets$2'),
  runtime = await runtimeLodFixture(installed),
  read = async (p) => JSON.parse(await readFile(p));
async function triangles(path, slot) {
  const d = await new NodeIO().readBinary(await readFile(path));
  return d
    .getRoot()
    .listMeshes()
    .flatMap((m) =>
      m
        .listPrimitives()
        .filter(
          (p) =>
            !slot ||
            (Array.isArray(slot) ? slot : [slot]).includes(
              p.getMaterial()?.getExtras()?.molenSurface?.slot,
            ),
        )
        .flatMap((p) => {
          const a = p.getAttribute('POSITION').getArray(),
            ids = p.getIndices().getArray();
          return Array.from({ length: ids.length / 3 }, (_, i) =>
            Array.from(ids.slice(i * 3, i * 3 + 3), (j) => Array.from(a.slice(j * 3, j * 3 + 3))),
          );
        }),
    );
}
const sub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
  cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
function nearest(ts, o, d, frontOnly = false) {
  return ts.reduce((best, p) => {
    const a = sub(p[1], p[0]),
      b = sub(p[2], p[0]),
      h = cross(d, b),
      det = dot(a, h);
    if (Math.abs(det) < 1e-8 || (frontOnly && det < 0)) return best;
    const q = sub(o, p[0]),
      u = dot(q, h) / det,
      v = dot(d, cross(q, a)) / det,
      t = dot(b, cross(q, a)) / det;
    return u < -1e-7 || v < -1e-7 || u + v > 1 + 1e-7 || t <= 1e-5 ? best : Math.min(best, t);
  }, Infinity);
}

const frame = await read(`${source}/map-frame.json`),
  layout = await read(`${source}/layout.json`),
  site = await read(`${source}/models/site-fit.json`);
it('pins source/import bytes, the signed whole Stratford frame and actual closed floor policy', async () => {
  const m = await read(`${source}/source.json`),
    a = await read(`${installed}/asset.json`),
    p = await read(`${source}/placement-report.json`),
    s = await read(`${source}/spec.json`);
  expect(hashBytes(await readFile(`${source}/models/source.glb`))).toBe(m.files.models[0].sha256);
  expect(a.sourceHash).toBe(m.files.models[0].sha256);
  expect(hashBytes(await readFile(`${installed}/${a.files.main}`))).toBe(a.hash);
  expect(p.inputHash).toBe(await modelInputHash(source, a.id));
  expect(frame.anchor).toEqual([-0.003716824948567502, 51.54138049458524]);
  expect(frame.heading).toBe(Math.PI / 4);
  expect(frame.mappedIdentity.wikidataId).toBe('Q801480');
  expect(frame.mappedIdentity.footbridgeId).toBe(35184502965946);
  expect(layout.nativeMap.ownedParts).toHaveLength(20);
  expect(layout.nativeMap.preservedNeighbors).toHaveLength(2687);
  expect(s.sourceFacts.mainRoofHeight).toBe(16.7);
  expect(s.sourceFacts.canopyFamilies).toBe(9);
  expect(p.entry.groundCutout.outlines).toEqual([p.entry.groundCutout.outline, site.apron]);
  // The footbridge, the Meridian Steps bridge and its bridge steps: OSM ways 130877114, 130877115
  // and 130877117, each plus 2^45 as the planet tiles number them.
  expect(p.entry.replaceRoads.bridgeFeatureIds).toEqual([
    frame.mappedIdentity.footbridgeId,
    35184502965947,
    35184502965949,
  ]);
  expect(
    reviewedSourceMapFrame({
      frameBytes: await readFile(`${source}/map-frame.json`),
      sourceManifest: m,
      spec: s,
      placement: p.entry,
      geographicReviewed: true,
    }),
  ).toBeDefined();
});
it('retains whole canopy families, curved hall, actual floor and complete open-top footbridge in all six GLBs', async () => {
  const { controls } = await import(
      '../../../content/worldgen/source/places/gc/gcp/stratford_railway_station/models/station-model.mjs'
    ),
    a = await read(`${installed}/asset.json`),
    files = [
      { name: 'source', path: `${source}/models/source.glb` },
      { name: 'import', path: `${installed}/${a.files.main}` },
      ...a.runtimeLods.levels.map((l) => ({ name: l.name, path: `${runtime}/${l.file}` })),
    ];
  for (const f of files) {
    const ts = await triangles(f.path),
      top = (x, z, y = 30) => y - nearest(ts, [x, y, z], [0, -1, 0], true);
    // The two far levels give up faces that nothing outside the closed hall can see.
    if (!['skyline', 'district'].includes(f.name))
      expect.soft(top(0, 30, 2), `${f.name} occupied hall floor`).toBeCloseTo(0.65, 2);
    // The hall roof is highest along the glass front and falls toward the tracks.
    expect.soft(top(0, 51), `${f.name} hall roof at the glass front`).toBeGreaterThan(16.3);
    expect.soft(top(0, 51)).toBeLessThan(16.8);
    expect.soft(top(0, 32), `${f.name} middle of the hall roof`).toBeGreaterThan(12.8);
    expect.soft(top(0, 32)).toBeLessThan(13.5);
    expect.soft(top(0, 14), `${f.name} hall roof near the tracks`).toBeLessThan(10);
    for (const r of controls.roofFamilies) {
      for (const t of [0.22, 0.63, 0.82]) {
        const x = r.bounds[0] + (r.bounds[2] - r.bounds[0]) * t,
          hits = [];
        for (const p of r.polys)
          for (const ring of p)
            for (let i = 0; i < ring.length - 1; i++) {
              const a = ring[i],
                b = ring[i + 1];
              if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x))
                hits.push(a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]));
            }
        if (hits.length < 2) continue;
        hits.sort((a, b) => a - b);
        const z = (hits[0] + hits.at(-1)) / 2,
          along = site.platforms[r.name].along,
          upperIndex = along.findIndex(([end]) => end > x),
          [leftX, leftY] = along[Math.max(0, upperIndex - 1)],
          [rightX, rightY] = along[upperIndex],
          level = leftY + ((rightY - leftY) * (x - leftX)) / (rightX - leftX),
          // From below the overhanging hall roof and the footbridge.
          y = top(x, z, 11.4);
        expect.soft(y, `${f.name} canopy ${r.name} at ${t}`).toBeGreaterThan(r.eave + level - 0.48);
        expect.soft(y).toBeLessThan(r.crown + level - 0.12);
      }
    }
    for (let j = 0; j < controls.footbridge.length - 1; j++) {
      const a = controls.footbridge[j],
        b = controls.footbridge[j + 1],
        x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2;
      expect
        .soft(top(x, z, 15), `${f.name} whole open-top bridge segment ${j}`)
        .toBeCloseTo(site.steps.deck, 2);
    }
    expect
      .soft(
        nearest(ts, [0, 0.1, -40], [0, -1, 0], true),
        `${f.name} no invented ground slab across railcorridor`,
      )
      .toBe(Infinity);
  }
}, 60000);
it('uses the production viewer to replace the whole passenger building and preserve all independent native neighbors', async () => {
  const map = await read(`${source}/pmtiles-map.json`),
    frame = await read(`${source}/map-frame.json`),
    placed = (await read(`${source}/placement-report.json`)).entry,
    local = ([lon, lat]) => {
      const E =
          (lon - frame.anchor[0]) * 111319.490793 * Math.cos((frame.anchor[1] * Math.PI) / 180),
        S = -(lat - frame.anchor[1]) * 111319.490793;
      return [
        E * Math.cos(frame.heading) - S * Math.sin(frame.heading),
        E * Math.sin(frame.heading) + S * Math.cos(frame.heading),
      ];
    };
  const c = Math.cos(frame.heading),
    s = Math.sin(frame.heading),
    point = ([x, z]) => [(c * x + s * z + 2000) / 4000, (-s * x + c * z + 2000) / 4000],
    all = [];
  for (const f of map.features.filter(
    (f) => f.layer === 'buildings' && ['Polygon', 'MultiPolygon'].includes(f.geometry.type),
  ))
    for (const rings of f.geometry.type === 'MultiPolygon'
      ? f.geometry.coordinates
      : [f.geometry.coordinates]) {
      const p = rings.map((r) => r.map(local)),
        flat = p.flat(),
        bb = [
          Math.min(...flat.map((p) => p[0])),
          Math.min(...flat.map((p) => p[1])),
          Math.max(...flat.map((p) => p[0])),
          Math.max(...flat.map((p) => p[1])),
        ];
      all.push({
        id: `native-${all.length}`,
        kind: f.properties.kind,
        // Match the production decoder: omit unsupported negative basement heights.
        ...(f.properties.height >= 0 ? { height: f.properties.height } : {}),
        // The production MVT decoder omits negative basement min_height values.
        ...(f.properties.min_height >= 0 ? { minHeight: f.properties.min_height } : {}),
        polygons: [
          {
            outer: p[0].map(point),
            ...(p.length > 1 ? { holes: p.slice(1).map((r) => r.map(point)) } : {}),
          },
        ],
        bb,
      });
    }
  const owned = layout.nativeMap.ownedParts,
    target = owned.map((i) => all[i]),
    neighbor = all.filter((_, i) => !owned.includes(i));
  expect(all).toHaveLength((await read(`${source}/mapped-parts.json`)).parts.length);
  expect(target).toHaveLength(20);
  expect(neighbor).toHaveLength(2687);
  const asset = await read(`${installed}/asset.json`),
    doc = await new NodeIO().readBinary(
      await readFile(`${installed}/${asset.runtimeLods.levels[0].file}`),
    ),
    model = new THREE.Group();
  for (const m of doc.getRoot().listMeshes())
    for (const p of m.listPrimitives()) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(p.getAttribute('POSITION').getArray(), 3),
      );
      geometry.setIndex(Array.from(p.getIndices().getArray()));
      model.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
    }
  const field = heightfieldFromPng(
      await read(`${source}/terrain-review.terrain.json`),
      await readFile(`${source}/terrain-review.height.png`),
    ),
    objects = new StructureModelLibrary(async () => model),
    seen = [],
    seenPolygons = [],
    seenContext = [],
    pack = await loadDefaultPack(),
    renderers = createWorldgenSemanticRenderers(pack, {
      sampleStructureTerrain: (coordinate) => {
        const [e, S] = wgs84ToWorld(1, ...coordinate);
        return field.sampleHeight(e * c - S * s, e * s + S * c);
      },
      structures: createStructureIndex({
        format: 'molen/structure-placements@1',
        title: 'Stratford station actual map replacement',
        entries: [
          {
            ...placed,
            anchor: [0, 0],
            ...(placed.terrainReference
              ? {
                  terrainReference: {
                    ...placed.terrainReference,
                    anchor: [
                      (placed.terrainReference.anchor[0] - frame.anchor[0]) *
                        Math.cos((frame.anchor[1] * Math.PI) / 180),
                      placed.terrainReference.anchor[1] - frame.anchor[1],
                    ],
                  },
                }
              : {}),
            bounds: placed.bounds.map((v, i) =>
              i % 2 === 0
                ? (v - frame.anchor[0]) * Math.cos((frame.anchor[1] * Math.PI) / 180)
                : v - frame.anchor[1],
            ),
            minLevel: 0,
          },
        ],
      }),
      structureObjects: objects,
      roads: { renderTransportation: false },
      generator: {
        generate: async (request) => {
          if (request.features?.buildings) {
            seenContext.push({
              water: request.tile.water,
              transportation: request.tile.transportation,
            });
            seen.push(request.tile.buildings.map((b) => b.id));
            seenPolygons.push(
              request.tile.buildings.map((b) => ({ id: b.id, polygons: b.polygons })),
            );
          }
          return {
            placements: [],
            records: [],
            stats: emptyWorldgenStats(),
            hash: 'sha256:empty',
            skippedByOwnership: 0,
            clippedPieces: 0,
          };
        },
        dispose() {},
      },
    });
  let root;
  try {
    const tile = createEmptyTerrainSemanticTile();
    tile.water = map.features
      .filter((f) => f.layer === 'water' && ['Polygon', 'MultiPolygon'].includes(f.geometry.type))
      .map((f) => ({
        id: f.id,
        class: f.properties.kind,
        polygons: (f.geometry.type === 'MultiPolygon'
          ? f.geometry.coordinates
          : [f.geometry.coordinates]
        ).map((rings) => ({
          outer: rings[0].map((p) => point(local(p))),
          ...(rings.length > 1
            ? { holes: rings.slice(1).map((r) => r.map((p) => point(local(p)))) }
            : {}),
        })),
      }));
    tile.transportation = map.features
      .filter(
        (f) => f.layer === 'roads' && ['LineString', 'MultiLineString'].includes(f.geometry.type),
      )
      .map((f) => ({
        id: f.id,
        class: f.properties.kind,
        subclass: f.properties.kind_detail,
        bridge: f.properties.is_bridge === true,
        lines: (f.geometry.type === 'LineString'
          ? [f.geometry.coordinates]
          : f.geometry.coordinates
        ).map((r) => r.map((p) => point(local(p)))),
      }));
    const originalContext = JSON.parse(
      JSON.stringify({ water: tile.water, transportation: tile.transportation }),
    );
    expect(originalContext.water.length).toBe(
      map.features.filter(
        (f) => f.layer === 'water' && ['Polygon', 'MultiPolygon'].includes(f.geometry.type),
      ).length,
    );
    expect(originalContext.transportation.length).toBeGreaterThan(0);
    tile.buildings = [...target, ...neighbor];
    root = await renderers.humanFeatures.createTile(tile, {
      address: { level: 14, x: 0, z: 0 },
      tileSize: 4000,
      origin: [-2000, -2000],
      pyramid: {
        name: 'stratford_railway_station-native-replacement',
        origin: [-2000, -2000],
        rootSize: 65536000,
        minLevel: 0,
        maxLevel: 14,
        tileResolution: 257,
        height: { min: -10, max: 300 },
        layers: [],
        skirts: false,
      },
      descriptor: {},
      heightfield: field,
      signal: new AbortController().signal,
    });
    const landmark = root?.getObjectByName(`structure:${placed.id}`);
    expect(landmark).toBeDefined();
    expect(
      landmark.position.y,
      'production renderer uses the single shared native terrain datum',
    ).toBeCloseTo(field.sampleHeight(85, 60), 2);
    expect(seen.length).toBeGreaterThan(0);
    const currentContext = seenContext.at(-1),
      independentRoads = (roads) => roads.filter((f) => f.id !== frame.mappedIdentity.footbridgeId);
    expect(currentContext.water).toEqual(originalContext.water);
    expect(independentRoads(currentContext.transportation)).toEqual(
      independentRoads(originalContext.transportation),
    );
    const remaining = new Set(seen.at(-1)),
      expected = new Set(neighbor.map((b) => b.id));
    expect(
      [...expected].filter((id) => !remaining.has(id)),
      'independent native components removed',
    ).toEqual([]);
    expect(
      [...remaining].filter((id) => !expected.has(id)),
      'station components left duplicated',
    ).toEqual([]);
    for (const i of layout.nativeMap.preservedNeighbors)
      expect(neighbor.map((b) => b.id)).toContain(`native-${i}`);
  } finally {
    if (root) renderers.humanFeatures.disposeTile?.(root);
    renderers.dispose();
    objects.dispose();
  }
}, 30000);
it('rebuilds four exact budgeted tiers with existing shared graphs, no image copies and separate GPU streams', async () => {
  const r = await buildModelLandmarkLods(`${runtime}/asset.json`, { force: true }),
    asset = await read(`${installed}/asset.json`);
  expect(r.levels[0].bytes + r.levels[1].bytes).toBeLessThan(3000000);
  for (const [name, cap] of Object.entries({
    skyline: 1000,
    district: 4000,
    street: 16000,
    closeup: 64000,
  })) {
    const l = r.levels.find((l) => l.name === name),
      bytes = await readFile(`${runtime}/${l.file}`),
      g = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
    expect(hashBytes(bytes)).toBe(asset.runtimeLods.levels.find((l) => l.name === name).hash);
    expect(l.triangles).toBeLessThanOrEqual(cap);
    expect(l.drawCalls).toBeLessThanOrEqual(8);
    expect(g.images ?? []).toHaveLength(0);
    if (name !== 'skyline')
      for (const graph of [
        'stone_limestone',
        'stone_granite',
        'metal_standing_seam',
        'metal_painted',
        'window_grid',
      ])
        expect(
          g.materials.some(
            (m) => m.extras?.molenSurface?.ref === `matgraph:molen.worldgen.material.${graph}`,
          ),
        ).toBe(true);
    for (const p of g.meshes.flatMap((m) => m.primitives)) {
      const a = g.accessors[p.attributes.POSITION],
        n = g.accessors[p.attributes.NORMAL];
      expect(a.bufferView).not.toBe(n.bufferView);
      expect(g.bufferViews[a.bufferView].byteStride ?? 12).toBe(12);
      expect(g.bufferViews[n.bufferView].byteStride ?? 12).toBe(12);
    }
  }
}, 40000);
