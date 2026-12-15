import {
  polygonArea,
  polygonBounds,
  type TerrainBuildingFeature,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { type BuildingPiece, buildingPieces } from '../src/kernel/building-parts';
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

describe('parts mapped over other parts', () => {
  const part = (
    id: number,
    outer: [number, number][],
    height: number | undefined,
    minHeight?: number,
  ): TerrainBuildingFeature => ({
    id,
    class: 'building_part',
    ...(height !== undefined ? { height } : {}),
    ...(minHeight !== undefined ? { minHeight } : {}),
    polygons: [{ outer }],
  });
  const areaOf = (pieces: ReturnType<typeof buildingPieces>, id: number) =>
    pieces
      .filter((piece) => piece.feature.id === id)
      .reduce((sum, piece) => sum + polygonArea(piece.polygon), 0);
  /** Area two pieces share, from their bounds: every footprint here is an axis-aligned box. */
  const shared = (pieces: ReturnType<typeof buildingPieces>) => {
    let total = 0;
    for (let i = 0; i < pieces.length; i++)
      for (let j = i + 1; j < pieces.length; j++) {
        const [a0, b0, a1, b1] = polygonBounds((pieces[i] as BuildingPiece).polygon);
        const [c0, d0, c1, d1] = polygonBounds((pieces[j] as BuildingPiece).polygon);
        if ((pieces[i] as BuildingPiece).polygon.holes?.length) continue;
        if ((pieces[j] as BuildingPiece).polygon.holes?.length) continue;
        total +=
          Math.max(0, Math.min(a1, c1) - Math.max(a0, c0)) *
          Math.max(0, Math.min(b1, d1) - Math.max(b0, d0));
      }
    return total;
  };

  it('builds a stepped tower mapped tier inside tier from the ground as rings round the top', () => {
    // Central Seattle maps terraced blocks this way: six parts from 0-23 m up to 0-38 m, each
    // drawn whole inside the last and flush with it on two sides, so every tier's wall stood in
    // the plane of the tiers above it and z-fought from the ground up.
    const tiers = [23, 26, 29, 32, 35, 38].map((height, index) =>
      part(100 + index, rect(0.1, 0.1, 0.5 - index * 0.05, 0.5 - index * 0.05), height),
    );
    const pieces = buildingPieces(tiers);
    // The top tier stays whole and as mapped; every other keeps only what lies outside the next.
    const top = pieces.find((piece) => piece.feature.id === 105);
    expect(top?.polygon).toBe(tiers[5]?.polygons[0]);
    expect(top?.remainder).toBeUndefined();
    for (let index = 0; index < 5; index++) {
      const size = 0.4 - index * 0.05;
      expect(areaOf(pieces, 100 + index)).toBeCloseTo(size * size - (size - 0.05) ** 2, 9);
      const own = pieces.filter((piece) => piece.feature.id === 100 + index);
      expect(own.every((piece) => piece.remainder !== undefined)).toBe(true);
      expect(own.every((piece) => piece.groundPolygon === tiers[index]?.polygons[0])).toBe(true);
    }
    // Whatever the order the map gives them in.
    const reversed = buildingPieces([...tiers].reverse());
    for (let index = 0; index < 6; index++)
      expect(areaOf(reversed, 100 + index)).toBeCloseTo(areaOf(pieces, 100 + index), 9);
  });

  it("keeps a raised part and the part it stands on, whose heights do not hold each other's", () => {
    const podium = part(110, rect(0.1, 0.1, 0.5, 0.5), 22);
    const tower = part(111, rect(0.1, 0.1, 0.3, 0.3), 120, 22);
    const pieces = buildingPieces([podium, tower]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [110, undefined],
      [111, undefined],
    ]);
  });

  it('cuts a part rising from inside a taller one, and drops one it holds whole', () => {
    const tower = part(120, rect(0.1, 0.1, 0.4, 0.4), 125);
    const lobe = part(121, rect(0.3, 0.1, 0.5, 0.4), 120);
    const hidden = part(122, rect(0.15, 0.15, 0.25, 0.25), 121.9, 22);
    const pieces = buildingPieces([tower, lobe, hidden]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [120, undefined],
      [121, 0],
    ]);
    expect(areaOf(pieces, 121)).toBeCloseTo(0.1 * 0.3, 9);
    expect(shared(pieces)).toBeCloseTo(0, 12);
  });

  it('gives ground two parts of the same heights share to exactly one of them', () => {
    const a = part(130, rect(0.1, 0.1, 0.4, 0.4), 60);
    const b = part(131, rect(0.3, 0.1, 0.6, 0.4), 60);
    for (const order of [
      [a, b],
      [b, a],
    ]) {
      const pieces = buildingPieces(order);
      expect(shared(pieces)).toBeCloseTo(0, 12);
      // The same one in every tile, whichever comes first.
      expect(areaOf(pieces, 130)).toBeCloseTo(0.09, 9);
      expect(areaOf(pieces, 131)).toBeCloseTo(0.06, 9);
    }
  });

  it('leaves parts of unknown height as mapped', () => {
    const tower = part(140, rect(0.1, 0.1, 0.4, 0.4), 86);
    const unknown = part(141, rect(0.2, 0.2, 0.3, 0.3), undefined);
    const pieces = buildingPieces([tower, unknown]);
    expect(pieces.map((piece) => piece.polygon)).toEqual([tower.polygons[0], unknown.polygons[0]]);
    // Two copies of unknown height: neither is a section of the other.
    const copy = part(142, rect(0.2, 0.2, 0.3, 0.3), undefined);
    const copies = buildingPieces([unknown, copy]);
    expect(copies.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [141, undefined],
      [142, undefined],
    ]);
  });

  it('draws a section of unknown height as the measured parts it holds', () => {
    // Amsterdam Centraal: "Cuypersgebouw" is a part with a name and no height round the measured
    // wings, one drawn a little past its edge. Whole, at a guessed height, it z-fought with them.
    const station: TerrainBuildingFeature = {
      id: 180,
      class: 'building',
      subclass: 'train_station',
      height: 5,
      polygons: [{ outer: rect(0.1, 0.1, 0.7, 0.4) }],
    };
    const section = part(181, rect(0.2, 0.2, 0.6, 0.3), undefined);
    const west = part(182, rect(0.2, 0.2, 0.4, 0.3), 22);
    const east = part(183, rect(0.4, 0.2, 0.61, 0.3), 29);
    for (const order of [
      [station, section, west, east],
      [east, west, section, station],
    ]) {
      const pieces = buildingPieces(order);
      expect(pieces.some((piece) => piece.feature.id === 181)).toBe(false);
      expect(pieces.find((piece) => piece.feature.id === 182)?.polygon).toBe(west.polygons[0]);
      expect(pieces.find((piece) => piece.feature.id === 183)?.polygon).toBe(east.polygons[0]);
      // The station keeps its ground round them, less the strip the east wing reaches into.
      expect(areaOf(pieces, 180)).toBeCloseTo(0.6 * 0.3 - 0.4 * 0.1 - 0.01 * 0.1, 9);
      // The wings stand on the station's ground and take its use.
      for (const id of [182, 183]) {
        const wing = pieces.find((piece) => piece.feature.id === id);
        expect(wing?.groundPolygon).toBe(station.polygons[0]);
        expect(wing?.labels).toEqual(['train_station']);
      }
    }
  });

  it("keeps what a section's parts leave of it, without slivers", () => {
    const section = part(190, rect(0.1, 0.1, 0.5, 0.3), undefined);
    const west = part(191, rect(0.1, 0.1, 0.3, 0.3), 20);
    // Drawn a hair short of the west wing: the strip between them is no ground of its own.
    const middle = part(192, rect(0.3 + 1e-4, 0.1, 0.4, 0.3), 20);
    const pieces = buildingPieces([section, west, middle]);
    const left = pieces.filter((piece) => piece.feature.id === 190);
    expect(left).toHaveLength(1);
    expect(left[0]?.remainder).toBe(0);
    const [u0, v0, u1, v1] = polygonBounds((left[0] as BuildingPiece).polygon);
    expect([u0, v0, u1, v1].map((value) => Number(value.toFixed(9)))).toEqual([0.4, 0.1, 0.5, 0.3]);
    expect(shared(pieces)).toBeCloseTo(0, 12);
  });

  it("cuts sections that overlap round each other's parts", () => {
    // "Koningspaviljoen" lies partly in "Cuypersgebouw", and so do its parts: neither section holds
    // the other, and each leaves the other's parts their ground.
    const large = part(200, rect(0.1, 0.1, 0.5, 0.3), undefined);
    const small = part(201, rect(0.4, 0.1, 0.6, 0.3), undefined);
    const west = part(202, rect(0.1, 0.1, 0.4, 0.3), 20);
    const pavilion = part(203, rect(0.41, 0.1, 0.6, 0.3), 25);
    const pieces = buildingPieces([large, small, west, pavilion]);
    // The pavilion leaves its section a twentieth: the section is all its part.
    expect(pieces.some((piece) => piece.feature.id === 201)).toBe(false);
    // The large one keeps the strip between its wing and the pavilion, which is ground of its own.
    expect(areaOf(pieces, 200)).toBeCloseTo(0.01 * 0.2, 9);
    expect(shared(pieces)).toBeCloseTo(0, 12);
  });

  it('cuts an outline of unknown height where a part rising from its ground reaches into it', () => {
    const outline: TerrainBuildingFeature = {
      id: 210,
      class: 'building',
      polygons: [{ outer: rect(0.1, 0.1, 0.4, 0.4) }],
    };
    const tower = part(211, rect(0.3, 0.1, 0.42, 0.4), 30);
    const pieces = buildingPieces([outline, tower]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [210, 0],
      [211, undefined],
    ]);
    expect(areaOf(pieces, 210)).toBeCloseTo(0.2 * 0.3, 9);
    // A raised part (a canopy, a bridge) leaves the ground under it to the outline.
    const raised = buildingPieces([outline, part(212, rect(0.3, 0.1, 0.42, 0.4), 30, 6)]);
    expect(raised.map((piece) => piece.remainder)).toEqual([undefined, undefined]);
  });

  it('drops the sliver a nearly flush covering part leaves', () => {
    // Edges a tile quantum apart leave a strip a hand's breadth wide, not ground of its own.
    const lower = part(150, rect(0.1, 0.1, 0.5, 0.4), 30);
    const upper = part(151, rect(0.2, 0.05, 0.5 - 1e-4, 0.45), 60);
    const pieces = buildingPieces([lower, upper]);
    const left = pieces.filter((piece) => piece.feature.id === 150);
    expect(left).toHaveLength(1);
    expect(polygonBounds((left[0] as BuildingPiece).polygon)[2]).toBeCloseTo(0.2, 9);
    expect(areaOf(pieces, 150)).toBeCloseTo(0.1 * 0.3, 9);
    // With nothing else left, the covered part goes.
    const whole = buildingPieces([lower, part(152, rect(0.1, 0.05, 0.5 - 1e-4, 0.45), 60)]);
    expect(whole.map((piece) => piece.feature.id)).toEqual([152]);
  });

  it('cuts a measured outline a taller part reaches past instead of lying in', () => {
    // A generalized part sticks out of its outline by more than adoption allows: both stood.
    const outline: TerrainBuildingFeature = {
      id: 160,
      class: 'building',
      height: 56,
      polygons: [{ outer: rect(0.1, 0.1, 0.4, 0.4) }],
    };
    const tower = part(161, rect(0.3, 0.1, 0.42, 0.4), 67);
    const pieces = buildingPieces([outline, tower]);
    expect(pieces.map((piece) => [piece.feature.id, piece.remainder])).toEqual([
      [160, 0],
      [161, undefined],
    ]);
    expect(areaOf(pieces, 160)).toBeCloseTo(0.2 * 0.3, 9);
    // A shorter part leaves the outline whole: a part is never cut by an outline.
    const low = buildingPieces([outline, part(162, rect(0.3, 0.1, 0.42, 0.4), 20)]);
    expect(low.map((piece) => piece.remainder)).toEqual([undefined, undefined]);
  });

  it("cuts an outline's remainder that a part of its height reaches into, one identity a piece", () => {
    // Two parts it holds leave the outline two remainders; a third part of the same height
    // reaches past its end, so the outline does not adopt it, and the two put one roof on another.
    const outline: TerrainBuildingFeature = {
      id: 170,
      class: 'building',
      height: 30,
      polygons: [{ outer: rect(0.1, 0.1, 0.5, 0.3) }],
    };
    const west = part(171, rect(0.1, 0.1, 0.2, 0.3), 30);
    const middle = part(172, rect(0.3, 0.1, 0.35, 0.3), 30);
    // Its id sorts before the outline's: a part spanning an outline's heights wins regardless.
    const east = part(169, rect(0.45, 0.1, 0.55, 0.3), 30);
    const pieces = buildingPieces([outline, west, middle, east]);
    const remainders = pieces.filter((piece) => piece.feature.id === 170);
    expect(remainders.map((piece) => piece.remainder)).toEqual([0, 1]);
    expect(areaOf(pieces, 170)).toBeCloseTo((0.1 + 0.1) * 0.2, 9);
    expect(shared(pieces)).toBeCloseTo(0, 12);
    expect(areaOf(pieces, 169)).toBeCloseTo(0.1 * 0.2, 9);
  });

  it('settles an outline that is mostly its parts: low and under their labels round them', () => {
    // The Westerkerk: an untyped outline at 35.2 m and its parts drawn on other nodes. The hall
    // (15 m) reaches a little past the outline, so the outline did not adopt it, and what the
    // outline kept round the nave alone stood as a 35 m block over the hall's aisles.
    const outline: TerrainBuildingFeature = {
      id: 180,
      class: 'building',
      height: 35.2,
      polygons: [{ outer: rect(0.1, 0.1, 0.5, 0.3) }],
    };
    const hall = { ...part(181, rect(0.1, 0.09, 0.45, 0.3), 15), subclass: 'church' };
    const nave = { ...part(182, rect(0.15, 0.15, 0.4, 0.25), 34), subclass: 'church' };
    const pieces = buildingPieces([outline, hall, nave]);
    const left = pieces.filter((piece) => piece.feature.id === 180);
    expect(areaOf(pieces, 180)).toBeCloseTo(0.05 * 0.2, 9);
    expect(left.map((piece) => [piece.ceiling, piece.labels])).toEqual([[15, ['church']]]);
    expect(shared(pieces)).toBeCloseTo(0, 12);
    // Parts that take less of it leave the outline its height, its labels and their ground.
    const wing = { ...part(183, rect(0.1, 0.09, 0.3, 0.3), 15), subclass: 'church' };
    const partly = buildingPieces([outline, wing]).filter((piece) => piece.feature.id === 180);
    expect(partly.map((piece) => [piece.ceiling, piece.labels])).toEqual([
      [undefined, ['building']],
    ]);
    expect(areaOf(buildingPieces([outline, wing]), 180)).toBeCloseTo(0.08, 9);
  });
});
