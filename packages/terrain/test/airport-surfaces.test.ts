import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { describe, expect, it, vi } from 'vitest';
import { sampleAirportPavement, sampleAirportSupport } from '../src/airport-surfaces';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import { createTerrainSurfaceObject, disposeTerrainSurfaceObject } from '../src/surface-client';
import { SurfaceNetwork } from '../src/surface-network';
import { resolveTerrainSurfaceStyle } from '../src/surface-styles';

const context = (): TerrainPyramidTileLayerContext =>
  ({
    origin: [0, 0],
    tileSize: 1000,
    address: { level: 15, x: 0, z: 0 },
    pyramid: { maxLevel: 15 },
    descriptor: {},
    signal: new AbortController().signal,
    heightfield: new Heightfield(new Float32Array(9), 3, 3, {
      origin: [0, 0],
      worldSize: [1000, 1000],
      height: { min: 0, max: 1 },
    }),
  }) as TerrainPyramidTileLayerContext;

/** Every triangle of `mesh` over plan point (x, z): its height there and color, top first. */
function layersAt(mesh: THREE.Mesh, x: number, z: number): { y: number; color: THREE.Color }[] {
  const position = mesh.geometry.getAttribute('position');
  const color = mesh.geometry.getAttribute('color');
  const index = mesh.geometry.index;
  const count = (index?.count ?? position.count) / 3;
  const layers: { y: number; color: THREE.Color }[] = [];
  for (let t = 0; t < count; t++) {
    const [a, b, c] = [0, 1, 2].map((k) => index?.getX(t * 3 + k) ?? t * 3 + k) as [
      number,
      number,
      number,
    ];
    const ax = position.getX(a),
      az = position.getZ(a),
      bx = position.getX(b),
      bz = position.getZ(b),
      cx = position.getX(c),
      cz = position.getZ(c);
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    if (Math.abs(d) < 1e-9) continue;
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
    const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
    if (u < 0 || v < 0 || u + v > 1) continue;
    const y = u * position.getY(a) + v * position.getY(b) + (1 - u - v) * position.getY(c);
    // A point on a shared edge lies in both triangles: one layer.
    if (layers.some((l) => Math.abs(l.y - y) < 1e-6)) continue;
    layers.push({
      y,
      color: new THREE.Color().fromBufferAttribute(color as THREE.BufferAttribute, a),
    });
  }
  return layers.sort((p, q) => q.y - p.y);
}

describe('airport surfaces', () => {
  it('keeps threshold bars visible through the pavement shader distance fade', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      id: 'airport:test:14/32',
      class: 'runway',
      width: 60,
      lines: [
        [
          [0.5, 0.1],
          [0.5, 0.9],
        ],
      ],
    });
    const group = createTerrainSurfaceObject(tile, context());
    const mesh = group.getObjectByName('surfaces:airport-markings') as THREE.Mesh;
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    for (let i = 0; i < detail.count; i++) expect(detail.getZ(i) % 128).toBeGreaterThan(0);
    disposeTerrainSurfaceObject(group);
  });

  it('renders a measured runway without street fixtures, parking bays or road lanes', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      id: 'airport:test:14/32',
      class: 'aeroway',
      subclass: 'runway',
      ref: '14/32',
      width: 60,
      lines: [
        [
          [0.5, -0.5],
          [0.5, 1.5],
        ],
      ],
    });
    expect(new SurfaceNetwork(tile, 1000, resolveTerrainSurfaceStyle()).roads).toHaveLength(0);
    const group = createTerrainSurfaceObject(tile, context());
    const mesh = group.getObjectByName('surfaces:airport-pavement') as THREE.Mesh;
    mesh.geometry.computeBoundingBox();
    expect(mesh.geometry.boundingBox?.min.x).toBe(470);
    expect(mesh.geometry.boundingBox?.max.x).toBe(530);
    expect(mesh.geometry.boundingBox?.min.z).toBe(0);
    expect(mesh.geometry.boundingBox?.max.z).toBe(1000);
    expect(group.getObjectByName('surfaces:airport-markings')).toBeDefined();
    expect(group.userData.surfaceStats).toMatchObject({
      roads: 0,
      streetlights: 0,
      trafficSignals: 0,
      parkingBays: 0,
      parkedCars: 0,
    });
    disposeTerrainSurfaceObject(group);
  });

  it('does not paint asphalt markings on grass runways or turn taxiways into streets', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      class: 'runway',
      surface: 'GRS',
      width: 25,
      lines: [
        [
          [0.3, 0],
          [0.3, 1],
        ],
      ],
    });
    const group = createTerrainSurfaceObject(tile, context());
    expect(group.getObjectByName('surfaces:airport-markings')).toBeUndefined();
    expect(group.getObjectByName('surfaces:airport-pavement')).toBeDefined();
    tile.transportation.push({
      class: 'taxiway',
      width: 18,
      lines: [
        [
          [0.6, 0],
          [0.6, 1],
        ],
      ],
    });
    expect(new SurfaceNetwork(tile, 1000, resolveTerrainSurfaceStyle()).roads).toHaveLength(0);
    disposeTerrainSurfaceObject(group);
  });

  it('reports the draped pavement height for aircraft standing on it', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      class: 'runway',
      width: 60,
      lines: [
        [
          [0.5, 0.1],
          [0.5, 0.9],
        ],
      ],
    });
    tile.landcover.push({
      class: 'apron',
      polygons: [
        {
          outer: [
            [0.1, 0.4],
            [0.3, 0.4],
            [0.3, 0.6],
            [0.1, 0.6],
          ],
        },
      ],
    });
    const root = new THREE.Group();
    const group = createTerrainSurfaceObject(tile, context());
    // A tile layer sits at its origin under the stream root, above the terrain at 5 m here.
    group.position.set(1000, 5, 2000);
    root.add(group);
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeCloseTo(5.55, 5);
    expect(sampleAirportPavement(root, 1200, 2500, 5)).toBeCloseTo(5.48, 5);
    // Off the pavement, above it, or with the tile hidden or evicted there is none to stand on.
    expect(sampleAirportPavement(root, 1600, 2500, 5)).toBeUndefined();
    expect(sampleAirportPavement(root, 1500, 2500, 5.6)).toBeUndefined();
    expect(sampleAirportPavement(new THREE.Group(), 1500, 2500, 5)).toBeUndefined();
    group.visible = false;
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeUndefined();
    group.visible = true;
    // Ground cutouts swap in indexed geometry.
    const mesh = group.getObjectByName('surfaces:airport-pavement') as THREE.Mesh;
    mesh.geometry = mergeVertices(mesh.geometry);
    expect(mesh.geometry.index).not.toBeNull();
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeCloseTo(5.55, 5);
    root.remove(group);
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeUndefined();
    disposeTerrainSurfaceObject(group);
  });

  it('raises the ground beside the pavement to its edge at a grade, not a ledge', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      class: 'runway',
      width: 60,
      lines: [
        [
          [0.5, 0.1],
          [0.5, 0.9],
        ],
      ],
    });
    const root = new THREE.Group();
    const group = createTerrainSurfaceObject(tile, context());
    group.position.set(1000, 5, 2000);
    root.add(group);
    const shoulder = { grade: 0.08, ground: () => 5 };
    // On the runway (1470 to 1530 m), its own surface.
    expect(sampleAirportSupport(root, 1500, 2500, 5, shoulder)).toBeCloseTo(5.55, 5);
    expect(sampleAirportSupport(root, 1528, 2500, 5, shoulder)).toBeCloseTo(5.55, 5);
    // Beside it, the grass rises to the edge: 8 cm a meter, from its 55 cm lift.
    expect(sampleAirportSupport(root, 1531, 2500, 5, shoulder)).toBeCloseTo(5.47, 2);
    expect(sampleAirportSupport(root, 1534, 2500, 5, shoulder)).toBeCloseTo(5.23, 2);
    expect(sampleAirportSupport(root, 1466, 2500, 5, shoulder)).toBeCloseTo(5.23, 2);
    // From the edge outward it falls steadily, and past its reach it is the terrain's.
    let last = Infinity;
    for (let x = 1530.5; x < 1540; x += 0.5) {
      const height = sampleAirportSupport(root, x, 2500, 5, shoulder) ?? 5;
      expect(height).toBeLessThanOrEqual(last + 1e-9);
      expect(height).toBeGreaterThanOrEqual(5);
      last = height;
    }
    expect(sampleAirportSupport(root, 1540, 2500, 5, shoulder)).toBeUndefined();
    // No grade, no shoulder: the pavement or nothing.
    expect(sampleAirportSupport(root, 1531, 2500, 5, { ...shoulder, grade: 0 })).toBeUndefined();
    // Hidden, nothing to stand on beside it either.
    group.visible = false;
    expect(sampleAirportSupport(root, 1531, 2500, 5, shoulder)).toBeUndefined();
    disposeTerrainSurfaceObject(group);
  });

  it('stands aircraft on paved areas off the airfield: a car park, a paved ramp', () => {
    const tile = createEmptyTerrainSemanticTile();
    // A map override's `paved` ground is land cover of class `pavement`, drawn as a footway area.
    tile.landcover.push({
      class: 'pavement',
      polygons: [
        {
          outer: [
            [0.1, 0.1],
            [0.2, 0.1],
            [0.2, 0.2],
            [0.1, 0.2],
          ],
        },
      ],
    });
    tile.landcover.push({
      class: 'parking',
      polygons: [
        {
          outer: [
            [0.6, 0.6],
            [0.8, 0.6],
            [0.8, 0.8],
            [0.6, 0.8],
          ],
        },
      ],
    });
    const root = new THREE.Group();
    const group = createTerrainSurfaceObject(tile, context());
    group.position.set(1000, 5, 2000);
    root.add(group);
    expect(group.getObjectByName('surfaces:airport-pavement')).toBeUndefined();
    // On each area its drawn surface, where cars beside the aircraft stand too.
    expect(sampleAirportPavement(root, 1150, 2150, 5)).toBeCloseTo(5.4, 5);
    expect(sampleAirportPavement(root, 1700, 2700, 5)).toBeCloseTo(5.3, 5);
    // Off them, the terrain; beside the ramp the ground rises to its edge at the shoulder grade.
    expect(sampleAirportPavement(root, 1400, 2400, 5)).toBeUndefined();
    const shoulder = { grade: 0.08, ground: () => 5 };
    expect(sampleAirportSupport(root, 1150, 2150, 5, shoulder)).toBeCloseTo(5.4, 5);
    expect(sampleAirportSupport(root, 1203, 2150, 5, shoulder)).toBeCloseTo(5.16, 2);
    expect(sampleAirportSupport(root, 1220, 2150, 5, shoulder)).toBeUndefined();
    disposeTerrainSurfaceObject(group);
  });

  it('stacks crossing runways apart, the longer on top, and stops the other runway markings', () => {
    const tile = createEmptyTerrainSemanticTile();
    // As at Las Vegas, where 08L/26R (asphalt) crosses the concrete 01L/19R: the same width, and
    // both drawn at one lift, the crossing broke into light and dark sawteeth.
    tile.transportation.push(
      {
        id: 'airport:test:09/27',
        class: 'aeroway',
        subclass: 'runway',
        ref: '09/27',
        width: 45,
        surface: 'ASP',
        lines: [
          [
            [0.05, 0.5],
            [0.95, 0.5],
          ],
        ],
      },
      {
        id: 'airport:test:18/36',
        class: 'aeroway',
        subclass: 'runway',
        ref: '18/36',
        width: 45,
        surface: 'CON',
        lines: [
          [
            [0.5, 0.2],
            [0.5, 0.8],
          ],
        ],
      },
    );
    const group = createTerrainSurfaceObject(tile, context());
    const pavement = group.getObjectByName('surfaces:airport-pavement') as THREE.Mesh;
    const asphalt = new THREE.Color('#646766'),
      concrete = new THREE.Color('#aaa79e');
    // Every layer at the crossing: the longer runway's asphalt on top, the concrete a step under.
    const crossing = layersAt(pavement, 500, 500);
    expect(crossing).toHaveLength(2);
    expect(crossing[0]?.y).toBeCloseTo(0.55, 5);
    expect(crossing[0]?.color.getHex()).toBe(asphalt.getHex());
    expect(crossing[1]?.y).toBeCloseTo(0.546, 5);
    expect(crossing[1]?.color.getHex()).toBe(concrete.getHex());
    // Clear of the crossing each runway is alone, at its own level.
    expect(layersAt(pavement, 500, 300).map((l) => +l.y.toFixed(4))).toEqual([0.546]);
    expect(layersAt(pavement, 200, 500).map((l) => +l.y.toFixed(4))).toEqual([0.55]);
    // The concrete runway's markings stop at the asphalt runway's edges; its own run on.
    const markings = group.getObjectByName('surfaces:airport-markings') as THREE.Mesh;
    const position = markings.geometry.getAttribute('position');
    let lower = 0;
    for (let i = 0; i < position.count; i += 3) {
      const y = (position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3;
      const z = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
      if (Math.abs(y - 0.561) > 1e-4) continue;
      lower++;
      expect(Math.abs(z - 500)).toBeGreaterThan(22.5);
    }
    expect(lower).toBeGreaterThan(0);
    // Where the two edge lines cross, only the top runway's; outside the crossing, the other's.
    expect(layersAt(markings, 521.9, 478.1).map((l) => +l.y.toFixed(4))).toEqual([0.565]);
    expect(layersAt(markings, 521.9, 470).map((l) => +l.y.toFixed(4))).toEqual([0.561]);
    disposeTerrainSurfaceObject(group);
  });

  it('draws overlapping apron, taxiway and runway outlines at different heights', () => {
    const tile = createEmptyTerrainSemanticTile();
    const square = (from: number, to: number) => ({
      outer: [
        [from, from],
        [to, from],
        [to, to],
        [from, to],
      ] as [number, number][],
    });
    tile.landcover.push(
      { class: 'apron', polygons: [square(0.2, 0.6)] },
      { class: 'taxiway', polygons: [square(0.4, 0.7)] },
      { class: 'runway', polygons: [square(0.5, 0.8)] },
    );
    const group = createTerrainSurfaceObject(tile, context());
    const pavement = group.getObjectByName('surfaces:airport-pavement') as THREE.Mesh;
    expect(layersAt(pavement, 550, 550).map((l) => +l.y.toFixed(4))).toEqual([0.488, 0.484, 0.48]);
    disposeTerrainSurfaceObject(group);
  });

  it('finds pavement published after it was first asked for, and tiles tagged later', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      class: 'runway',
      width: 60,
      lines: [
        [
          [0.5, 0.1],
          [0.5, 0.9],
        ],
      ],
    });
    const root = new THREE.Group();
    const first = createTerrainSurfaceObject(tile, context());
    first.position.set(1000, 5, 2000);
    // Built but not yet under the stream: nothing to stand on, and it stays a candidate.
    let now = 1000;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeUndefined();
    const tileGroup = new THREE.Group();
    root.add(tileGroup);
    tileGroup.add(first);
    // Waiting tiles are tried again a tenth of a second apart, not for every question.
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeUndefined();
    now += 100;
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeCloseTo(5.55, 5);
    clock.mockRestore();
    // Another tile beside it, built after the first question: its pavement is found as well.
    const second = createTerrainSurfaceObject(tile, context());
    second.position.set(2000, 7, 2000);
    root.add(second);
    expect(sampleAirportPavement(root, 2500, 2500, 7)).toBeCloseTo(7.55, 5);
    expect(sampleAirportPavement(root, 1500, 2500, 5)).toBeCloseTo(5.55, 5);
    disposeTerrainSurfaceObject(first);
    disposeTerrainSurfaceObject(second);
  });
});
