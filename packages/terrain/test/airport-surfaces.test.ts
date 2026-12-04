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
