import { CollisionTree } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { gradedSupport, VEHICLE_PAVEMENT_EDGES } from '../src/client/pavement-edges';

/** A level rectangle facing up, x0..x1 by z0..z1 at height y (two triangles, as drawn). */
function slab(
  tree: CollisionTree,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y: number,
): THREE.Triangle[] {
  const a = new THREE.Vector3(x0, y, z0),
    b = new THREE.Vector3(x0, y, z1),
    c = new THREE.Vector3(x1, y, z1),
    d = new THREE.Vector3(x1, y, z0);
  const faces = [new THREE.Triangle(a, b, c), new THREE.Triangle(a, c, d)];
  for (const face of faces) tree.addTriangle(face);
  return faces;
}

/** An upright face along x = at, from z0 to z1 and y0 to y1, both ways round. */
function riser(
  tree: CollisionTree,
  at: number,
  z0: number,
  z1: number,
  y0: number,
  y1: number,
): void {
  const a = new THREE.Vector3(at, y0, z0),
    b = new THREE.Vector3(at, y1, z0),
    c = new THREE.Vector3(at, y1, z1),
    d = new THREE.Vector3(at, y0, z1);
  for (const [p, q, r] of [
    [a, b, c],
    [a, c, d],
  ] as const) {
    tree.addTriangle(new THREE.Triangle(p, q, r));
    tree.addTriangle(new THREE.Triangle(r, q, p));
  }
}

const level: [number, number] = [0, 0];

describe('pavement edges at grade', () => {
  it('raises the lawn beside a street toward its open edge, and leaves the street as drawn', () => {
    // Land cover 0.18 m and a street 0.32 m above the terrain, as Earth drapes them: the street
    // from x = 0 on, with nothing under its edge.
    const tree = new CollisionTree();
    slab(tree, -30, 0, -30, 30, 0.18);
    slab(tree, 0, 12, -30, 30, 0.32);
    tree.build();
    const at = (x: number, height: number): number =>
      gradedSupport(tree, x, 0, height, height + 0.65, level);
    // On the street, the street.
    expect(at(3, 0.32)).toBeCloseTo(0.32, 6);
    // Beside it, up to its 14 cm at a tenth of the way across the lawn: up 4 cm half a meter out.
    expect(at(-0.5, 0.18)).toBeCloseTo(0.27, 6);
    expect(at(-1, 0.18)).toBeCloseTo(0.22, 6);
    expect(at(-0.01, 0.18)).toBeCloseTo(0.319, 6);
    // Past 1.4 m the lawn is the lawn.
    expect(at(-1.5, 0.18)).toBeCloseTo(0.18, 6);
    expect(at(-5, 0.18)).toBeCloseTo(0.18, 6);
    // Steady all the way up.
    let last = -Infinity;
    for (let x = -2; x < 0; x += 0.05) {
      const height = at(x, 0.18);
      expect(height).toBeGreaterThanOrEqual(last - 1e-9);
      last = height;
    }
  });

  it('keeps a curb with a riser a curb, and paint and seams as they are', () => {
    // A street at 0.32 m with a sidewalk 15 cm up behind a curb face at x = 0, and lane paint
    // 3 cm proud of the street.
    const tree = new CollisionTree();
    slab(tree, -10, 0, -30, 30, 0.32);
    slab(tree, 0, 3, -30, 30, 0.47);
    riser(tree, 0, -30, 30, 0.32, 0.47);
    slab(tree, -4, -3.9, -30, 30, 0.35);
    tree.build();
    // A car parked at the curb sits on the street, not on a ramp up to the sidewalk.
    expect(gradedSupport(tree, -0.3, 0, 0.32, 0.97, level)).toBeCloseTo(0.32, 6);
    // Beside the paint it is not lifted.
    expect(gradedSupport(tree, -3.8, 0, 0.32, 0.97, level)).toBeCloseTo(0.32, 6);
  });

  it('grades airport pavement beside bare terrain, but not a ledge or a wall', () => {
    const tree = new CollisionTree();
    // Terrain with nothing draped on it, then 0.48 m airport pavement from x = 0.
    slab(tree, -30, 0, -30, 30, 0);
    slab(tree, 0, 20, -30, 30, 0.48);
    tree.build();
    // Met over 4.8 m.
    expect(gradedSupport(tree, -2, 0, 0, 0.65, level)).toBeCloseTo(0.28, 6);
    expect(gradedSupport(tree, -4.7, 0, 0, 0.65, level)).toBeCloseTo(0.01, 6);
    // Taller than any drape's lift: a ledge, which a wheel meets as one.
    const dock = new CollisionTree();
    slab(dock, -30, 0, -30, 30, 0);
    slab(dock, 0, 20, -30, 30, 1.1);
    dock.build();
    expect(gradedSupport(dock, -0.5, 0, 0, 0.65, level)).toBe(0);
    // A building's wall between the wheel and a raised floor stops the grade at the wall.
    const building = new CollisionTree();
    slab(building, -30, 0, -30, 30, 0.18);
    slab(building, 0, 10, -30, 30, 0.5);
    riser(building, 0, -30, 30, 0.18, 6);
    building.build();
    expect(gradedSupport(building, -0.5, 0, 0.18, 0.83, level)).toBeCloseTo(0.18, 6);
  });

  it('follows sloping ground: the same street uphill is not a step', () => {
    // A street and lawn both on a 20% grade rising along x, the street's edge at x = 0. Without
    // the slope, the lawn uphill (0.2 m higher 1 m on) would read as a step to grade toward.
    const tree = new CollisionTree();
    const rise = 0.2;
    const tilted = (x0: number, x1: number, y: number): void => {
      const a = new THREE.Vector3(x0, y + rise * x0, -30),
        b = new THREE.Vector3(x0, y + rise * x0, 30),
        c = new THREE.Vector3(x1, y + rise * x1, 30),
        d = new THREE.Vector3(x1, y + rise * x1, -30);
      tree.addTriangle(new THREE.Triangle(a, b, c));
      tree.addTriangle(new THREE.Triangle(a, c, d));
    };
    tilted(-30, 0, 0.18);
    tilted(0, 10, 0.32);
    tree.build();
    const slope: [number, number] = [rise, 0];
    // Up on the lawn far from the street: as it is.
    expect(gradedSupport(tree, -8, 0, 0.18 - 1.6, 0, slope)).toBeCloseTo(0.18 - 1.6, 6);
    // Half a meter from the edge, the street's 14 cm less 5 cm, over the lawn there.
    const lawn = 0.18 - 0.1;
    expect(gradedSupport(tree, -0.5, 0, lawn, lawn + 0.65, slope)).toBeCloseTo(lawn + 0.09, 6);
    // On the street, uphill or down, the street.
    expect(gradedSupport(tree, 2, 0, 0.32 + 0.4, 0.32 + 1.05, slope)).toBeCloseTo(0.72, 6);
  });

  it('grades toward ground only: a hydrant’s cap beside the street is not an edge', () => {
    // A street 0.32 m up, and on it a hydrant half a meter tall whose cap overhangs its body by
    // 5 cm, as the street fixtures' boxes do. The cap's top is a level face 0.5 m over the
    // street, within the drapes' lifts; the way to its edge, just above the street, runs under
    // the cap and never meets the body's sides.
    const hydrant = new CollisionTree();
    const ground = new Set(slab(hydrant, -10, 10, -10, 10, 0.32));
    const body = 0.1,
      cap = 0.15,
      top = 0.82;
    slab(hydrant, 3 - cap, 3 + cap, -cap, cap, top);
    riser(hydrant, 3 - body, -body, body, 0.32, top - 0.05);
    riser(hydrant, 3 + body, -body, body, 0.32, top - 0.05);
    hydrant.build();
    // Any level face as an edge: the street rose toward the cap for five meters, 0.32 m a meter
    // and a half from it, a mound nobody could see.
    expect(gradedSupport(hydrant, 1.35, 0, 0.32, 0.97, level)).toBeGreaterThan(0.6);
    // Ground only: the street is the street right up to the hydrant.
    for (const x of [-2, 0, 1, 1.35, 2.5, 2.8])
      expect(
        gradedSupport(hydrant, x, 0, 0.32, 0.97, level, VEHICLE_PAVEMENT_EDGES, (t) =>
          ground.has(t),
        ),
      ).toBeCloseTo(0.32, 6);
  });

  it('leaves a surface overhead out, and anything on steep ground', () => {
    const tree = new CollisionTree();
    slab(tree, -30, 0, -30, 30, 0.18);
    slab(tree, 0, 12, -30, 30, 0.32);
    tree.build();
    // A ceiling below the street (the support ray's start) leaves it out.
    expect(gradedSupport(tree, -0.5, 0, 0.18, 0.3, level)).toBeCloseTo(0.18, 6);
    expect(gradedSupport(tree, -0.5, 0, 0.18, 0.83, [0.8, 0])).toBeCloseTo(0.18, 6);
    expect(VEHICLE_PAVEMENT_EDGES.grade).toBeGreaterThan(0);
  });
});
