import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import type { TerrainSemanticTile, TerrainTransportationFeature } from '../src/semantic-types';
import { createTerrainSurfaceObject } from '../src/surface-client';
import { SurfaceNetwork } from '../src/surface-network';
import { resolveTerrainSurfaceStyle } from '../src/surface-styles';
import {
  isTracklessRail,
  isTrackTransport,
  isUnpavedTransport,
  TRACK_WIDTH,
  transportKind,
  transportWidth,
} from '../src/transport-features';

/**
 * Farm and forest tracks (OSM highway=track): Protomaps files them with footpaths, so they were
 * drawn as 2.4 m concrete walkways through fields and forests. They are dirt with wheel ruts.
 */

const SIZE = 200;
/** A way straight across the tile at z = 100. */
const across = (extra: Partial<TerrainTransportationFeature>): TerrainTransportationFeature => ({
  class: 'path',
  lines: [
    [
      [-0.1, 0.5],
      [1.1, 0.5],
    ],
  ],
  ...extra,
});
const PROTOMAPS_TRACK = across({ class: 'path', subclass: 'track' });
const OPENMAPTILES_TRACK = across({ class: 'track' });
const FOOTWAY = across({ class: 'path', subclass: 'footway' });

function tile(...transportation: TerrainTransportationFeature[]): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [],
    water: [],
    buildings: [],
    transportation,
  };
}

/** A finest-level tile 200 m across, so the painter draws its detail (ruts among it). */
function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: SIZE,
    origin: [0, 0],
    pyramid: {
      name: 'track-test',
      origin: [0, 0],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(9), 3, 3, {
      origin: [0, 0],
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
  };
}

/** How many of the tile's surface vertices are painted each colour. */
function paintedVertices(semantic: TerrainSemanticTile, colors: Record<string, string>) {
  const object = createTerrainSurfaceObject(semantic, context(), { details: { roadSigns: false } });
  const wanted = Object.entries(colors).map(([name, hex]) => [name, new THREE.Color(hex)] as const);
  const counts = Object.fromEntries(Object.keys(colors).map((name) => [name, 0]));
  object.traverse((child) => {
    const color = (
      (child as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
    )?.getAttribute('color');
    if (!color) return;
    for (let i = 0; i < color.count; i++)
      for (const [name, target] of wanted)
        if (
          Math.abs(color.getX(i) - target.r) < 1e-3 &&
          Math.abs(color.getY(i) - target.g) < 1e-3 &&
          Math.abs(color.getZ(i) - target.b) < 1e-3
        )
          counts[name] = (counts[name] ?? 0) + 1;
  });
  return counts;
}

describe('tracks', () => {
  it('recognizes a track in Protomaps and OpenMapTiles alike, and classes it with paths', () => {
    expect(isTrackTransport(PROTOMAPS_TRACK)).toBe(true);
    expect(isTrackTransport(OPENMAPTILES_TRACK)).toBe(true);
    expect(isTrackTransport(across({ class: 'path', tags: { highway: 'track' } }))).toBe(true);
    expect(isTrackTransport(FOOTWAY)).toBe(false);
    expect(transportKind(PROTOMAPS_TRACK)).toBe('path');
    // OpenMapTiles' class used to fall through to a street.
    expect(transportKind(OPENMAPTILES_TRACK)).toBe('path');
  });

  it('is a vehicle wide, unless mapped wider', () => {
    expect(transportWidth(PROTOMAPS_TRACK)).toBe(TRACK_WIDTH);
    expect(transportWidth(OPENMAPTILES_TRACK)).toBe(TRACK_WIDTH);
    expect(transportWidth(FOOTWAY)).toBe(2.4);
    expect(transportWidth({ ...PROTOMAPS_TRACK, width: 4.5 })).toBe(4.5);
  });

  it('is dirt unless its surface is tagged paved', () => {
    expect(isUnpavedTransport(PROTOMAPS_TRACK)).toBe(true);
    expect(isUnpavedTransport({ ...PROTOMAPS_TRACK, surface: 'grass' })).toBe(true);
    expect(isUnpavedTransport({ ...PROTOMAPS_TRACK, surface: 'compacted' })).toBe(true);
    expect(isUnpavedTransport({ ...PROTOMAPS_TRACK, surface: 'concrete:plates' })).toBe(false);
    expect(isUnpavedTransport({ ...PROTOMAPS_TRACK, surface: 'asphalt' })).toBe(false);
    // Footpaths and roads as before: unpaved only when tagged so.
    expect(isUnpavedTransport(FOOTWAY)).toBe(false);
    expect(isUnpavedTransport({ ...FOOTWAY, surface: 'dirt' })).toBe(true);
    expect(isUnpavedTransport(across({ class: 'minor_road', subclass: 'residential' }))).toBe(
      false,
    );
  });

  it('takes the platform of a bus or tram stop for a path, and one beside a railway for its own', () => {
    // Protomaps files a stop's platform as `other`: read as a street, it was 6 m of asphalt.
    expect(transportKind(across({ class: 'other', subclass: 'platform' }))).toBe('path');
    expect(transportKind(across({ class: 'rail', subclass: 'platform' }))).toBe('rail');
    expect(isTracklessRail({ class: 'rail', subclass: 'platform' })).toBe(true);
    expect(isTracklessRail({ class: 'rail', subclass: 'station' })).toBe(true);
    for (const subclass of ['rail', 'tram', 'light_rail', 'subway', 'disused'])
      expect(isTracklessRail({ class: 'rail', subclass })).toBe(false);
  });

  it('enters the surface network as an unpaved path', () => {
    const style = resolveTerrainSurfaceStyle();
    const roads = new SurfaceNetwork(tile(PROTOMAPS_TRACK), SIZE, style).roads;
    expect(roads.length).toBeGreaterThan(0);
    for (const road of roads) {
      expect(road.kind).toBe('path');
      expect(road.unpaved).toBe(true);
      expect(road.width).toBe(TRACK_WIDTH);
    }
    const [footway] = new SurfaceNetwork(tile(FOOTWAY), SIZE, style).roads;
    expect(footway?.unpaved).toBe(false);
  });

  it('is painted dirt with wheel ruts, where a footway is a paved path without them', () => {
    const style = resolveTerrainSurfaceStyle();
    // The ruts' ink, as the painter draws them down every unpaved road.
    const inks = { dirt: style.dirt, path: style.path, rut: '#8c795b' };
    const track = paintedVertices(tile(PROTOMAPS_TRACK), inks);
    expect(track.dirt).toBeGreaterThan(0);
    expect(track.rut).toBeGreaterThan(0);
    expect(track.path).toBe(0);
    const footway = paintedVertices(tile(FOOTWAY), inks);
    expect(footway.path).toBeGreaterThan(0);
    expect(footway.dirt).toBe(0);
    expect(footway.rut).toBe(0);
    // A track tagged concrete keeps a path's paving, and no ruts.
    const plates = paintedVertices(tile({ ...PROTOMAPS_TRACK, surface: 'concrete:plates' }), inks);
    expect(plates.path).toBeGreaterThan(0);
    expect(plates.rut).toBe(0);
  });
});
