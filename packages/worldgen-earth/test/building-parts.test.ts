import type { TerrainBuildingFeature } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { buildingPieces } from '../src/kernel/building-parts';
import { MAP_OVERRIDE_TAG } from '../src/kernel/map-override-tags';

const rect = (u0: number, v0: number, u1: number, v1: number): [number, number][] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

describe('building outlines and their mapped parts', () => {
  const outline: TerrainBuildingFeature = {
    id: 20,
    class: 'building',
    subclass: 'apartments',
    polygons: [{ outer: rect(0.1, 0.1, 0.5, 0.3) }],
  };
  const part: TerrainBuildingFeature = {
    id: 21,
    class: 'building_part',
    height: 8,
    polygons: [{ outer: rect(0.1, 0.1, 0.3, 0.3) }],
  };

  it('gives a mapped outline its parts and what remains around them', () => {
    const pieces = buildingPieces([outline, part]);
    expect(pieces.map((piece) => piece.feature.id)).toEqual([20, 21]);
    expect(pieces[0]?.remainder).toBe(0);
    expect(pieces[0]?.polygon.outer.every((point) => point[0] >= 0.3 - 1e-9)).toBe(true);
    expect(pieces[1]?.groundPolygon).toBe(outline.polygons[0]);
    expect(pieces[1]?.labels).toEqual(['apartments']);
  });

  it("leaves a host's building whole, adopting no mapped part", () => {
    // The same outline as a map override declares it, over a part the map still holds.
    const host: TerrainBuildingFeature = {
      ...outline,
      id: 'override:lot:flats',
      tags: { [MAP_OVERRIDE_TAG]: 'lot' },
    };
    const pieces = buildingPieces([host, part]);
    expect(pieces).toHaveLength(2);
    expect(pieces[0]?.feature).toBe(host);
    expect(pieces[0]?.polygon).toBe(host.polygons[0]);
    expect(pieces[0]?.remainder).toBeUndefined();
    expect(pieces[0]?.groundPolygon).toBeUndefined();
    // The orphaned part keeps its own ground and labels: it is not the host's.
    expect(pieces[1]?.groundPolygon).toBeUndefined();
    expect(pieces[1]?.labels).toEqual(['building']);
    // A mapped outline beside it still takes the part.
    const withMapped = buildingPieces([host, outline, part]);
    expect(withMapped.map((piece) => piece.remainder)).toEqual([undefined, 0, undefined]);
    expect(withMapped[2]?.groundPolygon).toBe(outline.polygons[0]);
  });
});

describe('buildings mapped inside other buildings', () => {
  const building = (
    id: number,
    outer: [number, number][],
    extra: Partial<TerrainBuildingFeature> = {},
  ): TerrainBuildingFeature => ({
    id,
    class: 'building',
    polygons: [{ outer }],
    ...extra,
  });
  const area = (pieces: ReturnType<typeof buildingPieces>, id: number) =>
    pieces
      .filter((piece) => piece.feature.id === id)
      .reduce((sum, piece) => {
        const ring = piece.polygon.outer;
        let twice = 0;
        for (let i = 0; i < ring.length; i++) {
          const [u0, v0] = ring[i] as [number, number];
          const [u1, v1] = ring[(i + 1) % ring.length] as [number, number];
          twice += u0 * v1 - u1 * v0;
        }
        return sum + Math.abs(twice) / 2;
      }, 0);

  it('keeps one of two copies of a footprint, the one that says more', () => {
    // Miami's "North Terminal" relation and its "Concourse D" are drawn on the same ways.
    const grouping = building(30, rect(0.1, 0.1, 0.6, 0.4), {
      name: 'North Terminal',
    });
    const concourse = building(31, rect(0.1, 0.1, 0.6, 0.4), {
      name: 'Concourse D',
      height: 9,
    });
    for (const order of [
      [grouping, concourse],
      [concourse, grouping],
    ]) {
      const pieces = buildingPieces(order);
      expect(pieces.map((piece) => piece.feature.id)).toEqual([31]);
      expect(pieces[0]?.remainder).toBeUndefined();
      expect(pieces[0]?.groundPolygon).toBe(grouping.polygons[0]);
    }
    // Copies that say as much as each other: the same one is kept whichever comes first.
    const a = building(40, rect(0.1, 0.1, 0.3, 0.3));
    const b = building(41, rect(0.1, 0.1, 0.3, 0.3));
    expect(buildingPieces([a, b]).map((piece) => piece.feature.id)).toEqual([40]);
    expect(buildingPieces([b, a]).map((piece) => piece.feature.id)).toEqual([40]);
  });

  it('draws a grouping of buildings as the buildings it groups', () => {
    // "South Terminal" over Concourses H and J, with a short link of its own between them.
    const terminal = building(50, rect(0.1, 0.1, 0.61, 0.3), {
      subclass: 'terminal',
    });
    const h = building(51, rect(0.1, 0.1, 0.3, 0.3));
    const j = building(52, rect(0.31, 0.1, 0.61, 0.3), { height: 12 });
    const pieces = buildingPieces([terminal, h, j]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [50, 0],
      [51, undefined],
      [52, undefined],
    ]);
    expect(area(pieces, 50)).toBeCloseTo(0.01 * 0.2, 9);
    expect(pieces.find((piece) => piece.feature.id === 51)?.groundPolygon).toBe(
      terminal.polygons[0],
    );
    // A generic building takes its grouping's use.
    expect(pieces.find((piece) => piece.feature.id === 51)?.labels).toEqual(['terminal']);
    expect(pieces.find((piece) => piece.feature.id === 52)?.labels).toEqual(['terminal']);
  });

  it('cuts a taller building out of the podium it stands on', () => {
    const podium = building(60, rect(0.1, 0.1, 0.5, 0.5), { height: 12 });
    const tower = building(61, rect(0.2, 0.2, 0.3, 0.3), { height: 80 });
    const pieces = buildingPieces([podium, tower]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [60, 0],
      [61, undefined],
    ]);
    expect(pieces[0]?.polygon.holes).toHaveLength(1);
    expect(pieces[1]?.groundPolygon).toBe(podium.polygons[0]);
  });

  it('leaves a building inside a taller one with ground of its own', () => {
    // A shop in a hall, a kiosk under a canopy: cut out, it would open a pit in the roof.
    const hall = building(70, rect(0.1, 0.1, 0.5, 0.5), { height: 20 });
    const shop = building(71, rect(0.2, 0.2, 0.3, 0.3), { height: 4 });
    const unknown = building(72, rect(0.35, 0.35, 0.4, 0.4));
    const pieces = buildingPieces([hall, shop, unknown]);
    expect(pieces.map((piece) => piece.feature.id)).toEqual([70, 71, 72]);
    expect(pieces.every((piece) => piece.remainder === undefined)).toBe(true);
    expect(pieces.every((piece) => piece.groundPolygon === undefined)).toBe(true);
    expect(pieces[0]?.polygon).toBe(hall.polygons[0]);
  });

  it('gives a part of a footprint mapped twice to the copy that is kept', () => {
    const grouping = building(80, rect(0.1, 0.1, 0.5, 0.3));
    const kept = building(81, rect(0.1, 0.1, 0.5, 0.3), { height: 9 });
    const part: TerrainBuildingFeature = {
      id: 82,
      class: 'building_part',
      height: 15,
      polygons: [{ outer: rect(0.1, 0.1, 0.2, 0.3) }],
    };
    const pieces = buildingPieces([grouping, kept, part]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [81, 0],
      [82, undefined],
    ]);
    expect(area(pieces, 81)).toBeCloseTo(0.3 * 0.2, 9);
    expect(pieces[1]?.groundPolygon).toBe(grouping.polygons[0]);
  });

  it('leaves raised and invented buildings whole', () => {
    const terminal = building(90, rect(0.1, 0.1, 0.5, 0.3));
    const bridge = building(91, rect(0.1, 0.1, 0.5, 0.3), {
      minHeight: 6,
      height: 10,
    });
    expect(buildingPieces([terminal, bridge]).map((piece) => piece.remainder)).toEqual([
      undefined,
      undefined,
    ]);
    const invented = building(92, rect(0.1, 0.1, 0.5, 0.3), {
      tags: { 'molen:inferred': 'frontage' },
    });
    expect(buildingPieces([terminal, invented])).toHaveLength(2);
  });
});
