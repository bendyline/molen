import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { pointInPolygon, ringArea } from '../src/polygon';
import { clipPolygonToBox } from '../src/polygon-box-clip';
import { overzoomTerrainSemanticTile } from '../src/semantic-overzoom';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
} from '../src/semantic-types';

const BOX = [0, 0, 1, 1] as const;
const netArea = (polygons: TerrainSemanticPolygon[]): number =>
  polygons.reduce(
    (sum, { outer, holes = [] }) =>
      sum + ringArea(outer) - holes.reduce((inner, hole) => inner + ringArea(hole), 0),
    0,
  );
/** What the renderer fills: the area of earcut's triangles. */
const filledArea = (polygons: TerrainSemanticPolygon[]): number =>
  polygons.reduce((sum, { outer, holes = [] }) => {
    const rings = [outer, ...holes].map((ring) => ring.map(([u, v]) => new THREE.Vector2(u, v)));
    const all = rings.flat();
    return THREE.ShapeUtils.triangulateShape(rings[0] as THREE.Vector2[], rings.slice(1)).reduce(
      (area, [i = 0, j = 0, k = 0]) => {
        const [a, b, c] = [all[i], all[j], all[k]] as THREE.Vector2[];
        if (!a || !b || !c) return area;
        return area + Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
      },
      sum,
    );
  }, 0);
const square = (u0: number, v0: number, u1: number, v1: number): TerrainSemanticRing => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const sea = square(-2, -2, 3, 3);

describe('clipPolygonToBox', () => {
  it('opens the outline where an island lies across the edge, in either winding', () => {
    const island = square(0.5, 0.25, 1.5, 0.75);
    for (const hole of [island, [...island].reverse()])
      for (const outer of [sea, [...sea].reverse()]) {
        const parts = clipPolygonToBox({ outer, holes: [hole] }, BOX);
        expect(parts).toHaveLength(1);
        expect(parts[0]?.holes).toBeUndefined();
        expect(netArea(parts)).toBeCloseTo(0.75, 4);
        expect(filledArea(parts)).toBeCloseTo(0.75, 4);
        expect(pointInPolygon([0.75, 0.5], parts[0] as TerrainSemanticPolygon)).toBe(false);
      }
  });

  it('cuts the sea in two where an island reaches from edge to edge', () => {
    const parts = clipPolygonToBox({ outer: sea, holes: [square(-1, 0.4, 2, 0.6)] }, BOX);
    expect(parts).toHaveLength(2);
    expect(filledArea(parts)).toBeCloseTo(0.8, 4);
  });

  it('keeps an island wholly inside as a hole of the part that holds it', () => {
    const parts = clipPolygonToBox(
      { outer: sea, holes: [square(-1, 0.4, 2, 0.6), square(0.2, 0.7, 0.3, 0.8)] },
      BOX,
    );
    expect(parts.map((part) => part.holes?.length ?? 0).sort()).toEqual([0, 1]);
    expect(filledArea(parts)).toBeCloseTo(0.79, 4);
  });

  it('gives nothing inside a hole, the whole box inside the sea, and nothing beside it', () => {
    expect(clipPolygonToBox({ outer: sea, holes: [square(-1, -1, 2, 2)] }, BOX)).toEqual([]);
    expect(netArea(clipPolygonToBox({ outer: sea }, BOX))).toBeCloseTo(1, 4);
    expect(clipPolygonToBox({ outer: square(2, 2, 3, 3) }, BOX)).toEqual([]);
  });

  it('takes corners that lie exactly on the edge', () => {
    // Two islands whose corners sit on the box's edge, as whole map steps do.
    const holes = [square(0.25, 0, 0.5, 0.5), square(0.75, 0.5, 1, 1)];
    const parts = clipPolygonToBox({ outer: square(0, 0, 1, 1), holes }, BOX);
    expect(filledArea(parts)).toBeCloseTo(1 - 0.125 - 0.125, 4);
  });

  it('fills what ring arithmetic says, for ragged coasts across every edge', () => {
    let state = 11;
    const next = () => {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    };
    const coast = (cu: number, cv: number, radius: number): TerrainSemanticRing =>
      Array.from({ length: 60 }, (_, i): TerrainSemanticPoint => {
        const angle = (i / 60) * Math.PI * 2;
        const r = radius * (0.45 + next() * 0.55);
        // On the grid a map tile keeps its coordinates to.
        return [cu + Math.cos(angle) * r, cv + Math.sin(angle) * r].map(
          (value) => Math.round(value * 1024) / 1024,
        ) as TerrainSemanticPoint;
      });
    for (let n = 0; n < 200; n++) {
      const polygon = {
        outer: square(-0.5, -0.5, 1.5, 1.5),
        holes: [coast(0, 0.2 + next() * 0.1, 0.2), coast(0.9, 0.8, 0.3)],
      };
      const parts = clipPolygonToBox(polygon, BOX);
      expect(filledArea(parts)).toBeCloseTo(netArea(parts), 4);
      for (let i = 0; i < 20; i++) {
        const point: TerrainSemanticPoint = [next(), next()];
        expect(parts.some((part) => pointInPolygon(point, part))).toBe(
          pointInPolygon(point, polygon),
        );
      }
    }
  });
});

describe('semantic overzoom of a sea with islands', () => {
  it('leaves an island across two descendants dry in both', () => {
    const tile = createEmptyTerrainSemanticTile();
    const island: TerrainSemanticRing = [
      [0.3, 0.05],
      [0.7, 0.1],
      [0.65, 0.2],
      [0.35, 0.18],
    ];
    tile.water.push({
      class: 'ocean',
      polygons: [{ outer: square(-0.02, -0.02, 1.02, 1.02), holes: [island] }],
    });
    const from = { level: 13, x: 4664, z: 2372 };
    for (const x of [1, 2]) {
      const to = { level: 15, x: 4664 * 4 + x, z: 2372 * 4 };
      const polygons = overzoomTerrainSemanticTile(tile, from, to).water[0]?.polygons ?? [];
      expect(filledArea(polygons)).toBeCloseTo(netArea(polygons), 4);
      const onIsland: TerrainSemanticPoint = [x === 1 ? 0.8 : 0.2, 0.5];
      expect(polygons.some((polygon) => pointInPolygon(onIsland, polygon))).toBe(false);
    }
  });
});
