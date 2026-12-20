/**
 * The faults a review picture hides, on models small enough to see why: what must be found, and what
 * looks like a fault but is none.
 */
import { describe, expect, it } from 'vitest';
import { facesOf, levelComparison, surfaceFaults } from '../scripts/structure-model-faults.mjs';

const STONE = [180, 170, 150];
const SLATE = [70, 80, 95];
const SIDES = ['top', 'bottom', 'south', 'north', 'east', 'west'];

/** A box as outward quads, with any of its sides left out or turned over. */
function box([x0, y0, z0], [x1, y1, z1], color, { without = [], turned = [], material = 0 } = {}) {
  const quads = {
    top: [
      [x0, y1, z0],
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
    ],
    bottom: [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    south: [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    north: [
      [x1, y0, z0],
      [x0, y0, z0],
      [x0, y1, z0],
      [x1, y1, z0],
    ],
    east: [
      [x1, y0, z1],
      [x1, y0, z0],
      [x1, y1, z0],
      [x1, y1, z1],
    ],
    west: [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ],
  };
  return SIDES.filter((side) => !without.includes(side)).map((side) => ({
    quad: turned.includes(side) ? [...quads[side]].reverse() : quads[side],
    color,
    material,
  }));
}
function model(...parts) {
  const quads = parts.flat();
  const twice = (list) => list.flatMap((value) => [value, value]);
  return facesOf({
    positions: quads.flatMap(({ quad: [a, b, c, d] }) => [a, b, c, a, c, d].flat()),
    colors: quads.flatMap(({ color }) => [...color, ...color]),
    materials: twice(quads.map(({ material }) => material)),
    names: ['stone', 'slate'],
  });
}
const hall = (options) => box([-20, 0, -10], [20, 12, 10], STONE, options);

describe('flicker', () => {
  it('finds a roof laid on its wall block at the block’s own height, and names the place', () => {
    const { flicker } = surfaceFaults(
      model(hall(), box([-20, 11.7, -10], [20, 12, 10], SLATE, { material: 1 })),
    );
    expect(flicker.area).toBeGreaterThan(100);
    expect(flicker.place[1]).toBeCloseTo(12, 1);
  });

  it('finds a strip a hand wide on a building a kilometer long', () => {
    const wall = box([-500, 0, -10], [500, 30, 10], STONE);
    const band = box([-500, 20, 9], [500, 20.3, 10], SLATE, { material: 1 });
    expect(surfaceFaults(model(wall, band)).flicker.area).toBeGreaterThan(5);
  });

  it('is settled by 3 cm, and does not mind one look twice', () => {
    const proud = box([-20.03, 11.7, -10.03], [20.03, 12.03, 10.03], SLATE, { material: 1 });
    expect(surfaceFaults(model(hall(), proud)).flicker.area).toBe(0);
    expect(surfaceFaults(model(hall(), hall())).flicker.area).toBe(0);
  });

  it('tells two materials of one color apart, whose textures differ', () => {
    const near = STONE.map((v) => v + 4);
    const roof = (material) => box([-20, 11.7, -10], [20, 12, 10], near, { material });
    expect(surfaceFaults(model(hall(), roof(1))).flicker.area).toBeGreaterThan(100);
    expect(surfaceFaults(model(hall(), roof(0))).flicker.area).toBe(0);
  });
});

describe('holes', () => {
  it('finds a wall built the wrong way round and a roof left out', () => {
    expect(surfaceFaults(model(hall())).holes.share).toBe(0);
    expect(surfaceFaults(model(hall({ turned: ['south'] }))).holes.share).toBeGreaterThan(0.2);
    expect(surfaceFaults(model(hall({ without: ['top'] }))).holes.share).toBeGreaterThan(0.1);
  });

  it('leaves out what stands in the ground', () => {
    const cellar = box([-30, -8, -20], [30, 0, 20], STONE, { without: ['top'] });
    expect(surfaceFaults(model(hall(), cellar)).holes.share).toBe(0);
  });
});

describe('levels', () => {
  const tower = box([-5, 12, -5], [5, 40, 5], SLATE);
  const compare = levelComparison(model(hall(), tower));

  it('accepts the same building drawn with less', () => {
    const { shape, color } = compare(model(hall({ without: ['bottom'] }), tower));
    expect([shape.share, color.share]).toEqual([0, 0]);
  });

  it('leaves an open back to the holes rule', () => {
    const { shape } = compare(model(hall({ without: ['north'] }), tower));
    expect(shape.share).toBe(0);
  });

  it('finds a part that is gone and a color that ran', () => {
    expect(compare(model(hall())).shape.share).toBeGreaterThan(0.2);
    const pale = box([-5, 12, -5], [5, 40, 5], STONE);
    expect(compare(model(hall(), pale)).color.share).toBeGreaterThan(0.2);
  });
});
