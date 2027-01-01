import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { WalkCollision } from '../src/navigation/walk-collision';
import {
  RUN_SPEED,
  WALK_SPEED,
  WalkController,
  type WalkInput,
} from '../src/navigation/walk-controller';

const STILL: WalkInput = { forward: 0, right: 0, yaw: 0, sprint: false, jump: false };
const flat = (): number => 0;

function box(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth));
  mesh.position.set(x, y, z);
  return mesh;
}

it('keeps a physical LOD while the camera switches, fades and leaves the tile', () => {
  const root = new THREE.Group();
  const cell = new THREE.LOD();
  root.add(cell);
  const stairs = box(2, 2, 2, 0, 1, 0);
  const shell = box(2, 5, 2, 0, 2.5, 0);
  cell.addLevel(stairs, 0);
  cell.addLevel(shell, 15);
  cell.userData.walkCollisionLevel = 0;
  const collision = new WalkCollision();
  const ray = new THREE.Ray(new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, -1, 0));
  const distance = () => {
    collision.invalidate();
    collision.update(root, 0, 0);
    const hit = collision.octree.rayIntersect(ray);
    return hit ? hit.distance : undefined;
  };
  expect(distance()).toBe(8);
  stairs.visible = false;
  expect(distance()).toBe(8);
  delete cell.userData.walkCollisionLevel;
  expect(distance()).toBe(5);
  cell.userData.walkCollisionLevel = 0;
  cell.visible = false;
  expect(distance()).toBeFalsy();
  cell.visible = true;
  cell.position.y = 1;
  expect(distance()).toBe(7);
  cell.removeFromParent();
  expect(distance()).toBeFalsy();
});

function scene(): { root: THREE.Group; collision: WalkCollision; walker: WalkController } {
  const root = new THREE.Group();
  root.add(box(200, 1, 200, 0, -0.5, 0));
  const collision = new WalkCollision();
  collision.update(root, 0, 0);
  const walker = new WalkController();
  walker.reset(0, 0);
  expect(walker.place(collision, flat)).toBe(true);
  return { root, collision, walker };
}

function advance(
  walker: WalkController,
  collision: WalkCollision,
  seconds: number,
  input: Partial<WalkInput> = {},
  hz = 60,
): void {
  for (let i = 0; i < seconds * hz; i++)
    walker.update(1 / hz, { ...STILL, ...input }, collision, flat);
}

describe('walk physics', () => {
  it('suggests a clear arrival heading without displacing the walker or turning a clear view', () => {
    const { root, walker, collision } = scene();
    root.add(box(0.25, 4, 18, 1, 2, 0));
    collision.invalidate();
    collision.update(root, 0, 0);
    const feet = walker.feet.clone();
    expect(walker.openHeading(collision, 0)).toBeCloseTo(Math.PI / 2);
    expect(walker.openHeading(collision, Math.PI)).toBe(Math.PI);
    expect(walker.feet).toEqual(feet);
  });

  it.each([
    false,
    true,
  ])('boosts walking/running fourfold (sprint=%s) and switches back', (sprint) => {
    const { walker, collision } = scene();
    walker.boostMode = true;
    advance(walker, collision, 1, { forward: 1, sprint });
    const boostedDistance = walker.feet.x;
    expect(boostedDistance).toBeCloseTo((sprint ? RUN_SPEED : WALK_SPEED) * 4, 4);
    walker.boostMode = false;
    advance(walker, collision, 1, { forward: 1, sprint });
    expect(walker.feet.x - boostedDistance).toBeCloseTo(boostedDistance / 4, 4);
  });

  it('keeps a boosted runner outside a thin wall and stops at missing terrain', () => {
    const { walker, collision, root } = scene();
    root.add(box(0.05, 5, 20, 3, 2.5, 0));
    collision.invalidate();
    collision.update(root, 0, 0);
    walker.boostMode = true;
    advance(walker, collision, 1, { forward: 1, sprint: true });
    expect(walker.feet.x).toBeLessThan(3);
    walker.reset(0, 0);
    expect(walker.place(collision, flat)).toBe(true);
    for (let i = 0; i < 60; i++)
      walker.update(1 / 60, { ...STILL, right: 1, sprint: true }, collision, (_x, z) =>
        z < 2 ? 0 : undefined,
      );
    expect(walker.feet.z).toBeLessThan(2);
    expect(walker.waitingForTerrain).toBe(true);
  });
  it.each([
    true,
    false,
  ])('stands on visible land cover with bare terrain visible=%s', (bareVisible) => {
    const { root, collision, walker } = scene();
    (root.children[0] as THREE.Object3D).visible = bareVisible;
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2));
    cover.name = 'semantic:landcover';
    cover.position.y = 0.18;
    root.add(cover);
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat)).toBe(true);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.y).toBeCloseTo(0.18, 3);
    expect(walker.grounded).toBe(true);
  });

  it('walks at human speed with equal cardinal and diagonal distance', () => {
    const a = scene();
    const b = scene();
    advance(a.walker, a.collision, 2, { forward: 1 });
    advance(b.walker, b.collision, 2, { forward: 1, right: 1 });
    expect(a.walker.feet.x).toBeCloseTo(WALK_SPEED * 2, 2);
    expect(Math.hypot(b.walker.feet.x, b.walker.feet.z)).toBeCloseTo(WALK_SPEED * 2, 2);
    expect(a.walker.feet.y).toBeCloseTo(0, 3);
    expect(a.walker.grounded).toBe(true);
  });

  it('runs at a bounded speed and agrees across rendering frame rates', () => {
    const a = scene();
    const b = scene();
    advance(a.walker, a.collision, 2, { forward: 1, sprint: true }, 30);
    advance(b.walker, b.collision, 2, { forward: 1, sprint: true }, 120);
    expect(a.walker.feet.x).toBeCloseTo(RUN_SPEED * 2, 2);
    expect(a.walker.feet.distanceTo(b.walker.feet)).toBeLessThan(0.001);
  });

  it('jumps, falls under gravity, lands, and requires another press to jump again', () => {
    const { walker, collision } = scene();
    advance(walker, collision, 0.3, { jump: true });
    expect(walker.feet.y).toBeGreaterThan(0.8);
    expect(walker.grounded).toBe(false);
    advance(walker, collision, 2, { jump: true });
    expect(walker.feet.y).toBeCloseTo(0, 3);
    expect(walker.grounded).toBe(true);
    advance(walker, collision, 0.1);
    advance(walker, collision, 0.1, { jump: true });
    expect(walker.feet.y).toBeGreaterThan(0.3);
  });

  it('cannot run through a thin building wall and slides along it', () => {
    const { root, walker, collision } = scene();
    root.add(box(0.1, 10, 40, 2, 5, 0));
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1, right: 1, sprint: true }, 10);
    expect(walker.feet.x).toBeLessThanOrEqual(1.651);
    expect(walker.feet.x).toBeGreaterThan(1.6);
    expect(walker.feet.z).toBeGreaterThan(5);
    expect(walker.feet.y).toBeLessThan(0.01);
  });

  it('steps up a curb or the edge of a draped pavement, smoothly, and not onto a bench', () => {
    for (const [height, solid, up] of [
      [0.15, true, true],
      [0.25, false, true],
      [0.33, true, true],
      [0.45, true, false],
    ] as const) {
      const { root, walker, collision } = scene();
      // A sheet is open under its edge, as surfaces draped over terrain are.
      const thick = solid ? height : 0.001;
      root.add(box(6, thick, 20, 4, height - thick / 2, 0));
      collision.invalidate();
      collision.update(root, 0, 0);
      advance(walker, collision, 0.5);
      let rise = 0;
      let before = walker.feet.y;
      let airborne = 0;
      for (let i = 0; i < 180; i++) {
        walker.update(1 / 60, { ...STILL, forward: 1 }, collision, flat);
        rise = Math.max(rise, walker.feet.y - before);
        before = walker.feet.y;
        if (!walker.grounded) airborne++;
      }
      expect(walker.feet.y, `${height} m`).toBeCloseTo(up ? height : 0, 1);
      if (up) expect(walker.feet.x, `${height} m`).toBeGreaterThan(2.5);
      else expect(walker.feet.x).toBeLessThan(1);
      expect(rise).toBeLessThan(0.09);
      expect(airborne).toBeLessThan(3);
    }
  });

  it('takes no step where there is no room over it', () => {
    const { root, walker, collision } = scene();
    root.add(box(6, 0.2, 20, 4, 0.1, 0));
    root.add(box(6, 1, 20, 4, 2.2, 0));
    collision.invalidate();
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.y).toBeLessThan(0.05);
    expect(walker.feet.x).toBeLessThan(1);
  });

  it('does not climb an almost vertical slope by holding forward', () => {
    const { root, walker, collision } = scene();
    const ramp = new THREE.Mesh(new THREE.PlaneGeometry(30, 30));
    ramp.rotation.set(-Math.PI / 2, -Math.PI / 2.4, 0);
    ramp.position.x = 3;
    root.add(ramp);
    collision.update(root, 0, 0);
    advance(walker, collision, 3, { forward: 1, sprint: true });
    expect(walker.feet.y).toBeLessThan(0.1);
    expect(walker.feet.x).toBeLessThan(3);
  });

  it('waits for missing terrain and resumes when it arrives', () => {
    const { walker, collision } = scene();
    const before = walker.feet.clone();
    walker.update(0.1, { ...STILL, forward: 1 }, collision, () => undefined);
    expect(walker.waitingForTerrain).toBe(true);
    expect(walker.feet.equals(before)).toBe(true);
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.waitingForTerrain).toBe(false);
    expect(walker.feet.x).toBeGreaterThan(1);
  });

  it('places on visible ground and finds open space beside a building', () => {
    const { root, walker, collision } = scene();
    root.add(box(6, 9, 6, 0, 4.5, 0));
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat)).toBe(true);
    expect(Math.max(Math.abs(walker.feet.x), Math.abs(walker.feet.z))).toBeGreaterThan(3.29);
    expect(walker.feet.y).toBeLessThan(0.1);
  });

  it('places beside vehicle roofs while allowing raised road surfaces', () => {
    const { root, walker, collision } = scene();
    (root.children[0] as THREE.Object3D).position.y += 2;
    const car = box(2, 1.5, 4, 0, 2.75, 0);
    car.userData.vehicleGeometry = true;
    root.add(car);
    collision.update(root, 0, 0);
    const groundCollision = new WalkCollision({ ignoreVehicles: true });
    groundCollision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat, groundCollision)).toBe(true);
    expect(Math.abs(walker.feet.x)).toBeGreaterThan(1.3);
    expect(walker.feet.y).toBeCloseTo(2.02, 3);
  });

  it('recovers when refined terrain arrives above the old surface', () => {
    const { root, walker, collision } = scene();
    (root.children[0] as THREE.Object3D).position.y += 5;
    collision.update(root, 0, 0);
    for (let i = 0; i < 60; i++) walker.update(1 / 60, STILL, collision, () => 5);
    expect(walker.feet.y).toBeCloseTo(5, 3);
    expect(walker.grounded).toBe(true);
  });

  it('falls and lands when a surface below the player drops away', () => {
    const { root, walker, collision } = scene();
    (root.children[0] as THREE.Object3D).position.y -= 3;
    collision.update(root, 0, 0);
    for (let i = 0; i < 12; i++) walker.update(1 / 60, STILL, collision, () => -3);
    expect(walker.feet.y).toBeLessThan(-0.1);
    expect(walker.feet.y).toBeGreaterThan(-1);
    expect(walker.grounded).toBe(false);
    for (let i = 0; i < 120; i++) walker.update(1 / 60, STILL, collision, () => -3);
    expect(walker.feet.y).toBeCloseTo(-3, 3);
  });

  it('stands on top of what is there only when asked to', () => {
    const { root, walker, collision } = scene();
    root.add(box(100, 9, 100, 0, 4.5, 0));
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat, collision, { roofs: true })).toBe(true);
    expect(walker.feet.y).toBeCloseTo(9.02, 3);
    expect(walker.grounded).toBe(true);
  });

  it('searches no farther than the rings it is given', () => {
    const { root, walker, collision } = scene();
    root.add(box(20, 9, 20, 0, 4.5, 0));
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat, collision, { rings: 4 })).toBe(false);
    expect(walker.place(collision, flat)).toBe(true);
    expect(Math.max(Math.abs(walker.feet.x), Math.abs(walker.feet.z))).toBeGreaterThan(10.2);
  });

  it('finds a spot with room around it when asked to', () => {
    const { root, walker, collision } = scene();
    // An alley 3 m wide between two long walls.
    root.add(box(30, 9, 4, 0, 4.5, 3.5), box(30, 9, 4, 0, 4.5, -3.5));
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat)).toBe(true);
    expect(Math.abs(walker.feet.z)).toBeLessThan(1.3);
    walker.reset(0, 0);
    expect(walker.place(collision, flat, collision, { room: 5 })).toBe(true);
    expect(Math.abs(walker.feet.z)).toBeGreaterThan(8);
  });

  it('refuses a spot in water when told to', () => {
    const { root, walker, collision } = scene();
    collision.update(root, 0, 0);
    walker.sampleWaterHeight = () => 0.5;
    walker.reset(0, 0);
    expect(walker.place(collision, flat, collision, { water: false })).toBe(false);
    expect(walker.place(collision, flat)).toBe(true);
  });

  it('does not drift its spawn search when no open ground exists', () => {
    const { root, walker, collision } = scene();
    root.add(box(100, 9, 100, 0, 4.5, 0));
    collision.update(root, 0, 0);
    walker.reset(0, 0);
    expect(walker.place(collision, flat)).toBe(false);
    expect(walker.feet.toArray()).toEqual([0, 0, 0]);
    expect(walker.ready).toBe(false);
  });
});

describe('streamed walk collision', () => {
  it('keeps collision-only proxies solid without render layers until hidden', () => {
    const { root, walker, collision } = scene();
    const wall = box(0.1, 10, 40, 2, 5, 0);
    wall.layers.disableAll();
    wall.userData.walkCollisionOnly = true;
    root.add(wall);
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.x).toBeLessThan(1.651);
    wall.visible = false;
    collision.update(root, walker.feet.x, walker.feet.z);
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.feet.x).toBeGreaterThan(3);
  });

  it('releases meshes with every render layer disabled and restores them when shown', () => {
    const { root, walker, collision } = scene();
    const wall = box(0.1, 10, 40, 2, 5, 0);
    root.add(wall);
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.x).toBeLessThan(1.651);
    wall.layers.disableAll();
    collision.update(root, walker.feet.x, walker.feet.z);
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.feet.x).toBeGreaterThan(3);
    wall.layers.enable(0);
    collision.update(root, walker.feet.x, walker.feet.z);
    advance(walker, collision, 2, { forward: -1 });
    expect(walker.feet.x).toBeGreaterThan(2.349);
  });

  it('still visits visible children of a mesh with every render layer disabled', () => {
    const { root, walker, collision } = scene();
    const hidden = box(1, 1, 1, 0, 0, 0);
    hidden.layers.disableAll();
    hidden.add(box(0.1, 10, 40, 2, 5, 0));
    root.add(hidden);
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.x).toBeLessThan(1.651);
  });

  it('collides with instances and releases hidden or evicted tiles', () => {
    const { root, walker, collision } = scene();
    const tile = new THREE.Group();
    const wall = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.1, 10, 40),
      new THREE.MeshBasicMaterial(),
      1,
    );
    wall.setMatrixAt(0, new THREE.Matrix4().makeTranslation(2, 5, 0));
    tile.add(wall);
    root.add(tile);
    collision.update(root, 0, 0);
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.x).toBeLessThan(1.651);
    tile.visible = false;
    collision.update(root, walker.feet.x, walker.feet.z);
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.feet.x).toBeGreaterThan(3);
    tile.visible = true;
    root.remove(tile);
    collision.update(root, walker.feet.x, walker.feet.z);
    advance(walker, collision, 1, { forward: -1 });
    expect(walker.feet.x).toBeLessThan(2);
  });

  it('collides with each instance as its box when asked to', () => {
    const root = new THREE.Group();
    // A crown-like sphere: many triangles, and a ray along its axis meets it 2 m out.
    const plants = new THREE.InstancedMesh(
      new THREE.SphereGeometry(2, 24, 16),
      new THREE.MeshBasicMaterial(),
      3,
    );
    plants.setMatrixAt(0, new THREE.Matrix4().makeTranslation(10, 5, 0));
    // Mirrored: its faces must still face out.
    plants.setMatrixAt(1, new THREE.Matrix4().makeScale(-1, 1, 1).setPosition(-10, 5, 0));
    // Hidden by collapsing it to a point.
    plants.setMatrixAt(2, new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, 5, 10));
    root.add(plants);
    const collision = new WalkCollision({ radius: 30, instanceBounds: true });
    collision.update(root, 0, 0);
    const count = (node: { triangles: unknown[]; subTrees: (typeof node)[] }): number =>
      node.triangles.length + node.subTrees.reduce((sum, child) => sum + count(child), 0);
    expect(count(collision.octree)).toBe(24);
    for (const [direction, distance] of [
      [1, 8],
      [-1, 8],
    ] as const) {
      const hit = collision.octree.rayIntersect(
        new THREE.Ray(new THREE.Vector3(0, 5.5, 0), new THREE.Vector3(direction, 0, 0)),
      );
      expect(hit ? hit.distance : undefined).toBeCloseTo(distance);
    }
    // The diagonal misses the sphere but meets its box's corner region.
    const corner = collision.octree.rayIntersect(
      new THREE.Ray(new THREE.Vector3(0, 6.9, 0), new THREE.Vector3(1, 0, 0)),
    );
    expect(corner ? corner.distance : undefined).toBeCloseTo(8);
    expect(
      collision.octree.rayIntersect(
        new THREE.Ray(new THREE.Vector3(0, 5, 0), new THREE.Vector3(0, 0, 1)),
      ),
    ).toBe(false);
  });

  it('leaves soft meshes out only for collision that ignores them', () => {
    const root = new THREE.Group();
    const bush = box(2, 2, 2, 5, 1, 0);
    bush.userData.walkSoft = true;
    root.add(bush);
    const wall = box(1, 4, 4, 10, 2, 0);
    root.add(wall);
    root.updateMatrixWorld(true);
    const along = new THREE.Ray(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0));
    // A walker stops at the bush.
    const walker = new WalkCollision();
    walker.update(root, 0, 0);
    const blocked = walker.octree.rayIntersect(along.clone());
    expect(blocked ? blocked.distance : undefined).toBeCloseTo(4);
    // A vehicle passes through it and meets the wall behind.
    const vehicle = new WalkCollision({ ignoreSoft: true });
    vehicle.update(root, 0, 0);
    const through = vehicle.octree.rayIntersect(along.clone());
    expect(through ? through.distance : undefined).toBeCloseTo(9.5);
  });

  it('meets only a tree trunk for collision that ignores branches', () => {
    // Two trees whose crowns sweep down to the ground, four meters across, each round a trunk
    // 0.3 m in radius and three meters tall.
    const crown = new THREE.BoxGeometry(4, 4, 4).translate(0, 2, 0);
    const trunk = new THREE.CylinderGeometry(0.3, 0.3, 3, 16, 1, true).translate(0, 1.5, 0);
    const trees = new THREE.InstancedMesh(crown, new THREE.MeshBasicMaterial(), 2);
    trees.setMatrixAt(0, new THREE.Matrix4().makeTranslation(5, 0, 0));
    trees.setMatrixAt(1, new THREE.Matrix4().makeTranslation(5, 0, 10));
    trees.computeBoundingBox();
    trees.computeBoundingSphere();
    trees.userData.walkTrunk = trunk;
    const root = new THREE.Group();
    root.add(trees);
    root.updateMatrixWorld(true);
    // Beside each trunk's axis, so the ray meets a face rather than an edge.
    const toward = (z: number): THREE.Ray =>
      new THREE.Ray(new THREE.Vector3(0, 1, z + 0.05), new THREE.Vector3(1, 0, 0));
    // A walker (and anything else) stops at the crown.
    const walker = new WalkCollision();
    walker.update(root, 0, 0);
    const crowns = walker.octree.rayIntersect(toward(0));
    expect(crowns ? crowns.distance : undefined).toBeCloseTo(3);
    // A car goes under the branches to each tree's trunk.
    const car = new WalkCollision({ ignoreBranches: true });
    car.update(root, 0, 0);
    for (const z of [0, 10]) {
      const hit = car.octree.rayIntersect(toward(z));
      expect(hit ? hit.distance : undefined, `tree at z ${z}`).toBeCloseTo(4.7, 1);
    }
    // Above the trunk there is nothing to strike.
    expect(
      car.octree.rayIntersect(
        new THREE.Ray(new THREE.Vector3(0, 3.5, 0.05), new THREE.Vector3(1, 0, 0)),
      ),
    ).toBe(false);
  });

  it('stands under a tree whose crown is overhead when the ground ignores branches', () => {
    // A tall tree, its crown from four meters up and eight across, and flat ground.
    const crown = new THREE.BoxGeometry(8, 4, 8).translate(0, 6, 0);
    const trunk = new THREE.CylinderGeometry(0.4, 0.4, 8, 16, 1, true).translate(0, 4, 0);
    const tree = new THREE.InstancedMesh(crown, new THREE.MeshBasicMaterial(), 1);
    tree.setMatrixAt(0, new THREE.Matrix4());
    tree.computeBoundingBox();
    tree.computeBoundingSphere();
    tree.userData.walkTrunk = trunk;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial(),
    );
    const root = new THREE.Group();
    root.add(tree, ground);
    root.updateMatrixWorld(true);
    const collision = new WalkCollision();
    collision.update(root, 0, 0);
    const stand = (x: number, ignoreBranches: boolean): THREE.Vector3 => {
      const walker = new WalkController();
      walker.reset(x, 0.3);
      const from = new WalkCollision({ ignoreBranches });
      from.update(root, 0, 0);
      expect(walker.place(collision, () => 0, from)).toBe(true);
      return walker.feet;
    };
    // The crown taken for a roof sends the body out from under it; the trunk alone does not.
    expect(Math.hypot(stand(2, false).x, stand(2, false).z)).toBeGreaterThan(4);
    expect(stand(2, true).x).toBeCloseTo(2, 5);
  });

  it('stands on a platform under its open roof when the ground ignores shelters', () => {
    // A roof four meters up over a low platform, on one post, all marked as a shelter.
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.2, 10).translate(0, 4, 0),
      new THREE.MeshBasicMaterial(),
    );
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 4, 0.4).translate(3, 2, 0),
      new THREE.MeshBasicMaterial(),
    );
    for (const mesh of [roof, post]) mesh.userData.walkShelter = true;
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.3, 10).translate(0, 0.15, 0),
      new THREE.MeshBasicMaterial(),
    );
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial(),
    );
    const root = new THREE.Group();
    root.add(roof, post, platform, ground);
    root.updateMatrixWorld(true);
    const collision = new WalkCollision();
    collision.update(root, 0, 0);
    const stand = (x: number, ignoreShelters: boolean): THREE.Vector3 => {
      const walker = new WalkController();
      walker.reset(x, 0);
      const from = new WalkCollision({ ignoreShelters });
      from.update(root, 0, 0);
      expect(walker.place(collision, () => 0, from)).toBe(true);
      return walker.feet;
    };
    expect(Math.hypot(stand(0, false).x, stand(0, false).z)).toBeGreaterThan(5);
    const under = stand(0, true);
    expect([under.x, under.z]).toEqual([0, 0]);
    expect(under.y).toBeCloseTo(0.32, 2);
    // The post is still solid to the body itself: asked into its side, they stand clear of it.
    const beside = stand(3.25, true);
    expect(Math.hypot(beside.x - 3, beside.z)).toBeGreaterThan(0.4);
  });

  it('keeps meter-scale precision through floating-origin rebases', () => {
    const { root, walker, collision } = scene();
    const worldRoot = new THREE.Group();
    worldRoot.add(root);
    for (const child of root.children) child.position.x += 9_000_000;
    collision.update(root, 9_000_000, 0);
    walker.reset(9_000_000, 0);
    expect(walker.place(collision, flat)).toBe(true);
    worldRoot.position.set(-9_000_000, 0, 4_000_000);
    collision.update(root, 9_000_000, 0);
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.feet.x - 9_000_000).toBeCloseTo(WALK_SPEED, 2);
    expect(walker.feet.y).toBeCloseTo(0, 3);
  });
});

it('keeps walking collision stable as distant regions stream, but refreshes nearby obstacles', () => {
  const { root, collision } = scene();
  const build = vi.spyOn(collision.octree, 'build');
  const distant = box(10, 20, 10, 4000, 10, 4000);
  root.add(distant);
  collision.update(root, 0, 0);
  expect(build).not.toHaveBeenCalled();
  distant.visible = false;
  collision.update(root, 0, 0);
  expect(build).not.toHaveBeenCalled();
  const wall = box(1, 5, 10, 4, 2.5, 0);
  root.add(wall);
  collision.update(root, 0, 0);
  expect(build).toHaveBeenCalledTimes(1);
  wall.visible = false;
  collision.update(root, 0, 0);
  expect(build).toHaveBeenCalledTimes(2);
  // A distant-to-near teleport must build the destination neighborhood immediately.
  distant.visible = true;
  collision.update(root, 4000, 4000);
  expect(build).toHaveBeenCalledTimes(3);
  expect(collision.origin.x).toBe(4000);
});

describe('collision neighborhood options', () => {
  it('rescans on the interval, on movement, or when invalidated', () => {
    let clock = 0;
    const root = new THREE.Group();
    root.add(box(200, 1, 200, 0, -0.5, 0));
    const collision = new WalkCollision({ rescanIntervalMs: 200, now: () => clock });
    collision.update(root, 0, 0);
    const build = vi.spyOn(collision.octree, 'build');
    const wall = box(1, 5, 10, 4, 2.5, 0);
    root.add(wall);
    collision.update(root, 0, 0);
    expect(build).not.toHaveBeenCalled();
    clock = 199;
    collision.update(root, 0, 0);
    expect(build).not.toHaveBeenCalled();
    clock = 200;
    collision.update(root, 0, 0);
    expect(build).toHaveBeenCalledTimes(1);
    wall.visible = false;
    collision.update(root, 0, 0);
    expect(build).toHaveBeenCalledTimes(1);
    collision.invalidate();
    collision.update(root, 0, 0);
    expect(build).toHaveBeenCalledTimes(2);
    wall.visible = true;
    collision.update(root, 6, 0);
    expect(build).toHaveBeenCalledTimes(3);
    expect(collision.origin.x).toBe(6);
  });

  it('bounds the neighborhood vertically for airborne subjects', () => {
    const root = new THREE.Group();
    root.add(box(200, 1, 200, 0, -0.5, 0));
    const collision = new WalkCollision({ verticalRadius: 20 });
    const down = new THREE.Vector3(0, -1, 0);
    collision.update(root, 0, 0, 100);
    expect(
      collision.octree.rayIntersect(new THREE.Ray(new THREE.Vector3(0, 105, 0), down)),
    ).toBeFalsy();
    // Descending by more than the rebuild distance recenters the band onto the ground.
    collision.update(root, 0, 0, 10);
    const hit = collision.octree.rayIntersect(new THREE.Ray(new THREE.Vector3(0, 15, 0), down));
    expect(hit ? hit.distance : undefined).toBe(15);
    // Without a y the same tree spans the whole column, as a walker's placement ray needs.
    const column = new WalkCollision({ verticalRadius: 20 });
    column.update(root, 0, 0);
    const far = column.octree.rayIntersect(new THREE.Ray(new THREE.Vector3(0, 10_000, 0), down));
    expect(far ? far.distance : undefined).toBe(10_000);
  });

  it('rejects meshes by their rendered bounding sphere before computing a box', () => {
    const root = new THREE.Group();
    const near = box(4, 4, 4, 0, 2, 0);
    const far = box(4, 4, 4, 500, 2, 0);
    // As after a rendered frame: three's frustum culling computed the spheres, no boxes.
    for (const mesh of [near, far]) {
      mesh.geometry.computeBoundingSphere();
      root.add(mesh);
    }
    new WalkCollision().update(root, 0, 0);
    expect(near.geometry.boundingBox).toEqual(
      new THREE.Box3(new THREE.Vector3(-2, -2, -2), new THREE.Vector3(2, 2, 2)),
    );
    expect(far.geometry.boundingBox).toBeNull();
    // Far below an airborne subject's band, too.
    near.geometry.boundingBox = null;
    new WalkCollision({ verticalRadius: 20 }).update(root, 0, 0, 200);
    expect(near.geometry.boundingBox).toBeNull();
  });

  it('honors a wider radius and rebuild distance', () => {
    const root = new THREE.Group();
    // Finely tessellated ground: triangles are kept whole, so coarse ones would reach past the radius.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 100, 100));
    ground.rotation.x = -Math.PI / 2;
    root.add(ground);
    const collision = new WalkCollision({ radius: 48, rebuildDistance: 24 });
    collision.update(root, 0, 0);
    const build = vi.spyOn(collision.octree, 'build');
    const down = new THREE.Vector3(0, -1, 0);
    const at = (x: number): number | undefined => {
      const hit = collision.octree.rayIntersect(new THREE.Ray(new THREE.Vector3(x, 5, 0), down));
      return hit ? hit.distance : undefined;
    };
    expect(at(40)).toBe(5);
    expect(at(60)).toBeUndefined();
    collision.update(root, 20, 0);
    expect(build).not.toHaveBeenCalled();
    collision.update(root, 24, 0);
    expect(build).toHaveBeenCalledTimes(1);
    expect(() => new WalkCollision({ radius: 10, rebuildDistance: 10 })).toThrow(RangeError);
  });

  it('walks large geometries through their spatial index with the same result', () => {
    const root = new THREE.Group();
    // 80,000 triangles: well above the indexing threshold, like a terrain tile.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800, 200, 200));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 3;
    root.add(ground);
    const collision = new WalkCollision();
    collision.update(root, 100, -50);
    const down = new THREE.Vector3(0, -1, 0);
    const heightAt = (x: number, z: number): number | undefined => {
      const hit = collision.octree.rayIntersect(
        new THREE.Ray(new THREE.Vector3(x - collision.origin.x, 20, z - collision.origin.z), down),
      );
      return hit ? hit.position.y : undefined;
    };
    expect(heightAt(100, -50)).toBeCloseTo(3, 6);
    expect(heightAt(120, -30)).toBeCloseTo(3, 6);
    expect(heightAt(77, -73)).toBeCloseTo(3, 6);
    expect(heightAt(130, -50)).toBeUndefined();
    const walker = new WalkController();
    walker.reset(100, -50);
    expect(walker.place(collision, () => 3)).toBe(true);
    for (let i = 0; i < 60; i++)
      walker.update(1 / 60, { ...STILL, forward: 1 }, collision, () => 3);
    expect(walker.feet.y).toBeCloseTo(3, 3);
    expect(walker.grounded).toBe(true);
  });
});
