import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { WalkCollision } from '../src/navigation/walk-collision';
import {
  SWIM_SPEED,
  WALK_EYE_HEIGHT,
  WalkController,
  type WalkInput,
} from '../src/navigation/walk-controller';

const STILL: WalkInput = { forward: 0, right: 0, yaw: 0, sprint: false, jump: false };
const ground = (x: number): number => -x / 2;

function beach() {
  const root = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2);
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) positions.setY(i, ground(positions.getX(i)));
  root.add(new THREE.Mesh(geometry));
  const collision = new WalkCollision();
  collision.update(root, 0, 0);
  const walker = new WalkController();
  walker.sampleWaterHeight = (x) => (x > 0 ? 0 : null);
  walker.reset(-2, 0);
  expect(walker.place(collision, ground)).toBe(true);
  return { walker, collision, root };
}

function advance(
  walker: WalkController,
  collision: WalkCollision,
  seconds: number,
  input: Partial<WalkInput> = {},
  hz = 60,
  sampleHeight: (x: number, z: number) => number | undefined = ground,
): void {
  for (let i = 0; i < seconds * hz; i++)
    walker.update(1 / hz, { ...STILL, ...input }, collision, sampleHeight);
}

describe('walking and swimming transitions', () => {
  it('wades into a sloping beach, swims with its head above water, and walks back out', () => {
    const { walker, collision } = beach();
    advance(walker, collision, 2, { forward: 1 });
    expect(walker.feet.x).toBeGreaterThan(0);
    expect(walker.grounded).toBe(true);
    expect(walker.swimming).toBe(false);
    advance(walker, collision, 4, { forward: 1 });
    expect(walker.swimming).toBe(true);
    expect(walker.grounded).toBe(false);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(0.45);
    expect(walker.velocity.x).toBeCloseTo(SWIM_SPEED);
    advance(walker, collision, 8, { forward: -1 });
    expect(walker.feet.x).toBeLessThan(0);
    expect(walker.grounded).toBe(true);
    expect(walker.swimming).toBe(false);
    expect(walker.feet.y).toBeGreaterThan(0);
    advance(walker, collision, 0.1, { jump: true });
    expect(walker.grounded).toBe(false);
    expect(walker.velocity.y).toBeGreaterThan(0);
  });

  it('floats where a host puts it in the water (off a boat), swimming at once', () => {
    const collision = new WalkCollision();
    collision.update(new THREE.Group(), 0, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = () => 12;
    walker.float(3, 4, 12);
    expect(walker.ready).toBe(true);
    expect(walker.swimming).toBe(true);
    expect(walker.grounded).toBe(false);
    expect(walker.waitingForTerrain).toBe(false);
    expect(walker.feet.x).toBe(3);
    expect(walker.feet.z).toBe(4);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(12.45);
    // The map's elevation under the water reads above the feet: it does not lift them out.
    advance(walker, collision, 2, {}, 60, () => 12.1);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(12.45);
    // From still, the swimmer glides up to speed.
    advance(walker, collision, 1, { forward: 1 }, 60, () => 12.1);
    expect(walker.feet.x - 3).toBeGreaterThan(0.6 * SWIM_SPEED);
    expect(walker.feet.x - 3).toBeLessThan(SWIM_SPEED);
    advance(walker, collision, 2, { forward: 1 }, 60, () => 12.1);
    expect(walker.velocity.x).toBeCloseTo(SWIM_SPEED, 2);
  });

  it('places and stays afloat without rendered ground, including lakes above sea level', () => {
    const collision = new WalkCollision();
    collision.update(new THREE.Group(), 0, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = () => 48;
    walker.reset(0, 0);
    expect(walker.place(collision, () => undefined)).toBe(true);
    expect(walker.swimming).toBe(true);
    advance(walker, collision, 5, { forward: 1, jump: true }, 60, () => undefined);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(48.45);
    expect(walker.velocity.x).toBeCloseTo(SWIM_SPEED, 3);
    expect(walker.feet.x).toBeGreaterThan(SWIM_SPEED * 4.5);
    expect(walker.feet.x).toBeLessThan(SWIM_SPEED * 5);
    expect(walker.velocity.y).toBe(0);
    expect(walker.waitingForTerrain).toBe(false);
    walker.reset(0, 0);
    expect(walker.swimming).toBe(false);
  });

  it('catches a fall into water and recovers a walker already below the surface', () => {
    const { walker, collision } = beach();
    walker.feet.set(10, 6, 0);
    walker.grounded = false;
    advance(walker, collision, 0.1);
    expect(walker.swimming).toBe(false);
    expect(walker.feet.y).toBeGreaterThan(5);
    advance(walker, collision, 3);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(0.45);
    walker.feet.y = -123;
    walker.velocity.y = -35;
    advance(walker, collision, 0.1);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.y + WALK_EYE_HEIGHT).toBeCloseTo(0.45);
    expect(walker.velocity.y).toBe(0);
  });

  it('retains wall collision while swimming and allows walking on a bridge above water', () => {
    const { walker, collision, root } = beach();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 10, 20));
    wall.position.set(7, 0, 0);
    root.add(wall);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 20));
    bridge.position.set(12, 1, 0);
    root.add(bridge);
    collision.update(root, 0, 0);
    advance(walker, collision, 6, { forward: 1, sprint: true });
    expect(walker.swimming).toBe(true);
    expect(walker.feet.x).toBeLessThan(6.651);
    expect(walker.feet.x).toBeGreaterThan(6.6);
    walker.feet.set(12, 1.12, 0);
    advance(walker, collision, 1);
    expect(walker.swimming).toBe(false);
    expect(walker.grounded).toBe(true);
    expect(walker.feet.y).toBeCloseTo(1.1);
  });

  it('climbs out over a bank taller than it can jump, pushing into it or on a jump press', () => {
    for (const input of [{ forward: 1 }, { jump: true }] as Partial<WalkInput>[]) {
      // A lake (x < 6) with its surface at 0 and no bed, then a bank face up to a shore 1.4 m above it.
      const root = new THREE.Group();
      const shore = new THREE.Mesh(new THREE.BoxGeometry(20, 4, 20));
      shore.position.set(16, -0.6, 0);
      root.add(shore);
      const collision = new WalkCollision();
      collision.update(root, 4, 0);
      const walker = new WalkController();
      walker.sampleWaterHeight = (x) => (x < 6 ? 0 : null);
      walker.reset(5, 0);
      expect(walker.place(collision, () => undefined)).toBe(true);
      expect(walker.swimming).toBe(true);
      // A metre off the bank, treading water: nothing happens by itself.
      advance(walker, collision, 0.5, {}, 60, () => undefined);
      expect(walker.swimming).toBe(true);
      // Swimming into the bank (gently, on a stick) or a jump press facing it: out and up.
      advance(walker, collision, 2, input.jump ? input : { forward: 0.4 }, 60, () => undefined);
      expect(walker.swimming).toBe(false);
      expect(walker.grounded).toBe(true);
      expect(walker.feet.y).toBeCloseTo(1.42, 1);
      expect(walker.feet.x).toBeGreaterThan(6);
    }
  });

  /**
   * A lake (x < 6, surface 0, no bed) against a bank whose top is `top`; `ground` is the terrain
   * height the walker samples beyond it (undefined: a structure, not the shore's ground). A
   * swimmer starts a metre off the bank and swims into it for four seconds.
   */
  function swimIntoBank(top: number, ground: number | undefined, extra: THREE.Mesh[] = []) {
    const root = new THREE.Group();
    const bank = new THREE.Mesh(new THREE.BoxGeometry(20, top + 4, 20));
    bank.position.set(16, top - (top + 4) / 2, 0);
    root.add(bank, ...extra);
    const collision = new WalkCollision();
    collision.update(root, 4, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = (x) => (x < 6 ? 0 : null);
    const sample = (x: number) => (x >= 6 ? ground : undefined);
    walker.reset(5, 0);
    expect(walker.place(collision, sample)).toBe(true);
    expect(walker.swimming).toBe(true);
    advance(walker, collision, 4, { forward: 1 }, 60, sample);
    return walker;
  }

  it('climbs the shore’s ground however high its bank stands', () => {
    // Elevation over a canopy can leave a pond's bank metres high.
    const walker = swimIntoBank(5, 5);
    expect(walker.swimming).toBe(false);
    expect(walker.grounded).toBe(true);
    expect(walker.feet.y).toBeCloseTo(5.02, 1);
  });

  it('keeps a swimmer in the water at a quay too high to haul out onto', () => {
    // Not the shore's ground: a structure 4 m above the surface, past CLIMB_OUT_RISE.
    const walker = swimIntoBank(4, undefined);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.x).toBeLessThan(6);
  });

  it('climbs onto the ground under a crown overhanging the bank, never into the crown', () => {
    // A crown from 2.5 m to 6 m over a low bank: the search ray starts inside it.
    const high = new THREE.Mesh(new THREE.BoxGeometry(4, 3.5, 6));
    high.position.set(7.2, 4.25, 0);
    const out = swimIntoBank(0.6, 0.6, [high]);
    expect(out.swimming).toBe(false);
    expect(out.grounded).toBe(true);
    expect(out.feet.y).toBeCloseTo(0.62, 1);
    // A crown from 1.9 m: no room under it to stand, and its inside is no floor.
    const low = new THREE.Mesh(new THREE.BoxGeometry(4, 4.1, 6));
    low.position.set(7.2, 3.95, 0);
    const kept = swimIntoBank(0.6, 0.6, [low]);
    expect(kept.swimming).toBe(true);
    expect(kept.feet.y).toBeLessThan(0);
  });

  it('is never lifted from the water onto something overhead by the ground under the lake', () => {
    // The elevation under a lake (not its bed) stands above a swimmer's feet; a branch hangs low.
    const root = new THREE.Group();
    const branch = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 4));
    branch.position.set(0, 1.5, 0);
    root.add(branch);
    const collision = new WalkCollision();
    collision.update(root, 0, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = () => 0;
    walker.reset(5, 0);
    expect(walker.place(collision, () => undefined)).toBe(true);
    // Drifted in under the branch.
    walker.feet.x = 0;
    advance(walker, collision, 1, {}, 60, () => 0.5);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.y).toBeCloseTo(-1.25, 2);
  });

  it('climbs onto a jetty from its edge, never up through it from below', () => {
    const root = new THREE.Group();
    // A deck 1.2 m above the water, from x = 8 to 16, open water all around and under it.
    const deck = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 6));
    deck.position.set(12, 1.1, 0);
    root.add(deck);
    const collision = new WalkCollision();
    collision.update(root, 10, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = () => 0;
    walker.reset(6, 0);
    expect(walker.place(collision, () => undefined)).toBe(true);
    expect(walker.swimming).toBe(true);
    // Swum in under the deck: a jump press does not lift the swimmer up through it.
    walker.feet.x = 11;
    advance(walker, collision, 0.1, {}, 60, () => undefined);
    advance(walker, collision, 0.2, { jump: true }, 60, () => undefined);
    expect(walker.swimming).toBe(true);
    expect(walker.feet.y).toBeLessThan(0);
    // Back out past its end, a jump press facing it climbs on.
    walker.feet.x = 7.2;
    advance(walker, collision, 0.1, {}, 60, () => undefined);
    expect(walker.swimming).toBe(true);
    advance(walker, collision, 0.2, { jump: true }, 60, () => undefined);
    expect(walker.swimming).toBe(false);
    expect(walker.grounded).toBe(true);
    expect(walker.feet.y).toBeCloseTo(1.22, 1);
    expect(walker.feet.x).toBeGreaterThan(8);
  });

  it('is not moved into water to make room when asked onto dry ground', () => {
    // Dry ground east of x = 0, water to the west over a shelf shallow enough to wade; a tall
    // thicket on the shore fills the requested spot and the nearest ring of dry spots, but not
    // the shallows beside it.
    const root = new THREE.Group();
    const land = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 40));
    land.position.set(20, -0.5, 0);
    root.add(land);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 40));
    shelf.position.set(-3, -1, 0);
    root.add(shelf);
    const thicket = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 6));
    thicket.position.set(1.5, 2, 0);
    root.add(thicket);
    const collision = new WalkCollision();
    collision.update(root, 0.5, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = (x) => (x < 0 ? 0.1 : null);
    walker.reset(0.5, 0);
    expect(walker.place(collision, () => 0)).toBe(true);
    expect(walker.swimming).toBe(false);
    expect(walker.grounded).toBe(true);
    expect(walker.feet.x).toBeGreaterThan(3);
    // Asked into the water (out past the shelf), it still swims there.
    walker.reset(-10, 0);
    expect(walker.place(collision, () => 0)).toBe(true);
    expect(walker.swimming).toBe(true);
  });

  it('pauses when swimming coverage unloads and resumes when it returns', () => {
    const { walker, collision } = beach();
    advance(walker, collision, 6, { forward: 1 });
    const before = walker.feet.clone();
    walker.sampleWaterHeight = () => undefined;
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.feet.equals(before)).toBe(true);
    expect(walker.waitingForTerrain).toBe(true);
    walker.sampleWaterHeight = () => 0;
    advance(walker, collision, 1, { forward: 1 });
    expect(walker.waitingForTerrain).toBe(false);
    // Paused, it stopped: it glides back up to speed.
    expect(walker.feet.x - before.x).toBeGreaterThan(0.6 * SWIM_SPEED);
    expect(walker.feet.x - before.x).toBeLessThan(SWIM_SPEED);
    expect(walker.swimming).toBe(true);
  });

  it('swims as deep as the host says the body hangs', () => {
    const collision = new WalkCollision();
    collision.update(new THREE.Group(), 0, 0);
    const walker = new WalkController();
    walker.swimDepth = 1;
    walker.sampleWaterHeight = () => 3;
    walker.reset(0, 0);
    expect(walker.place(collision, () => undefined)).toBe(true);
    advance(walker, collision, 1, {}, 60, () => undefined);
    expect(walker.water).toBe('swimming');
    expect(walker.feet.y).toBeCloseTo(2, 3);
    expect(walker.immersion).toBeCloseTo(1, 3);
    expect(walker.waterSurface).toBe(3);
  });

  it('agrees across frame rates while crossing the shoreline in both directions', () => {
    const a = beach();
    const b = beach();
    for (const forward of [1, -1]) {
      advance(a.walker, a.collision, 4, { forward, sprint: true }, 30);
      advance(b.walker, b.collision, 4, { forward, sprint: true }, 120);
      expect(a.walker.feet.distanceTo(b.walker.feet)).toBeLessThan(0.001);
      expect(a.walker.swimming).toBe(b.walker.swimming);
    }
  });
});

/** The bed under map water: 5 cm at the waterline (x = 0), 17 cm deeper a metre out. */
const shelf = (x: number): number => 0.05 + 0.17 * Math.max(0, x);
/** The map's elevation: the land's top, and under the water the water's own level (no bed). */
const surfaceGround = (): number => 0;

/**
 * Dry land west of x = 0 (its top at the water's level), and map water east of it with no ground
 * under it at all: only the made-up bed `sampleWaterDepth` gives.
 */
function shelvingShore(extra: THREE.Mesh[] = []) {
  const root = new THREE.Group();
  const land = new THREE.Mesh(new THREE.BoxGeometry(30, 2, 40));
  land.position.set(-15, -1, 0);
  root.add(land, ...extra);
  const collision = new WalkCollision();
  collision.update(root, 4, 0);
  const walker = new WalkController();
  walker.sampleWaterHeight = (x) => (x > 0 ? 0 : null);
  walker.sampleWaterDepth = (x) => shelf(x);
  walker.reset(-3, 0);
  expect(walker.place(collision, surfaceGround)).toBe(true);
  expect(walker.water).toBe('dry');
  return { walker, collision };
}

describe('map water with a made-up bed', () => {
  /** Walk `seconds` one way, recording each change of water state and the largest drop or rise. */
  function cross(
    walker: WalkController,
    collision: WalkCollision,
    seconds: number,
    forward: number,
    hz = 60,
  ): { states: string[]; step: number } {
    const states: string[] = [walker.water];
    let step = 0;
    let y = walker.feet.y;
    for (let i = 0; i < seconds * hz; i++) {
      walker.update(1 / hz, { ...STILL, forward }, collision, surfaceGround);
      if (walker.water !== states.at(-1)) states.push(walker.water);
      step = Math.max(step, Math.abs(walker.feet.y - y));
      y = walker.feet.y;
      // Settled in water, it always stands or swims (a host waits on one or the other).
      if (walker.immersion > 0.2) expect(walker.grounded || walker.swimming).toBe(true);
    }
    return { states, step };
  }

  it('wades out until it is deep enough to swim, and back, never jumping in height', () => {
    const { walker, collision } = shelvingShore();
    const out = cross(walker, collision, 22, 1);
    expect(out.states).toEqual(['dry', 'wading', 'swimming']);
    expect(out.step).toBeLessThan(0.05);
    // Swimming starts past where the bed is as deep as the body hangs, give or take hysteresis.
    expect(walker.feet.x).toBeGreaterThan((1.25 - 0.05) / 0.17);
    expect(walker.immersion).toBeCloseTo(1.25, 3);
    const back = cross(walker, collision, 30, -1);
    expect(back.states).toEqual(['swimming', 'wading', 'dry']);
    expect(back.step).toBeLessThan(0.05);
    expect(walker.feet.x).toBeLessThan(0);
    expect(walker.grounded).toBe(true);
  });

  it('does not flicker between wading and swimming along the depth where they meet', () => {
    const { walker, collision } = shelvingShore();
    // Out to where the bed is just as deep as the body hangs, then to and fro across it.
    cross(walker, collision, 22, 1);
    const changes: string[] = [];
    for (let i = 0; i < 6; i++) {
      walker.feet.x = (1.25 - 0.05) / 0.17 + (i % 2 === 0 ? 0.2 : -0.2);
      const before = walker.water;
      advance(walker, collision, 0.5, {}, 60, surfaceGround);
      if (walker.water !== before) changes.push(walker.water);
    }
    // 0.2 m either side of it is 3.4 cm of depth, inside the hysteresis: it stays afloat.
    expect(changes).toEqual([]);
    expect(walker.water).toBe('swimming');
  });

  it('slows a wader as the water deepens, and fades running to walking', () => {
    const speedAt = (depth: number, sprint: boolean): number => {
      const collision = new WalkCollision();
      collision.update(new THREE.Group(), 0, 0);
      const walker = new WalkController();
      walker.sampleWaterHeight = () => 0;
      walker.sampleWaterDepth = () => depth;
      walker.reset(0, 0);
      expect(walker.place(collision, () => 0)).toBe(true);
      expect(walker.water).toBe('wading');
      advance(walker, collision, 3, { forward: 1, sprint }, 60, () => 0);
      expect(walker.feet.y).toBeCloseTo(-depth, 3);
      return walker.velocity.x;
    };
    expect(speedAt(0.2, false)).toBeCloseTo(1.5, 2);
    expect(speedAt(0.2, true)).toBeCloseTo(4, 2);
    expect(speedAt(0.8, true)).toBeLessThan(1.5);
    // Chest deep, a little over half walking speed.
    expect(speedAt(1.1, false)).toBeLessThan(0.9);
    expect(speedAt(1.1, false)).toBeGreaterThan(0.7);
  });

  it('stands where a host puts it in shallow water off a boat, and swims where it is deep', () => {
    const collision = new WalkCollision();
    collision.update(new THREE.Group(), 0, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = () => 0;
    walker.sampleWaterDepth = (x) => shelf(x);
    walker.float(2, 0, 0, shelf(2));
    expect(walker.water).toBe('wading');
    expect(walker.grounded).toBe(true);
    advance(walker, collision, 1, {}, 60, () => 0);
    expect(walker.water).toBe('wading');
    expect(walker.feet.y).toBeCloseTo(-shelf(2), 3);
    walker.float(20, 0, 0, shelf(20));
    expect(walker.water).toBe('swimming');
    advance(walker, collision, 1, {}, 60, () => 0);
    expect(walker.water).toBe('swimming');
    expect(walker.feet.y).toBeCloseTo(-1.25, 3);
  });

  it('is never lifted onto a branch by the elevation under the water while wading', () => {
    // A branch over the water at chest height, above a wader's head: the map's elevation there
    // (the water's own level) stands above the wader's feet.
    const branch = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 2));
    branch.position.set(4, 1.4, 0);
    const { walker, collision } = shelvingShore([branch]);
    walker.float(4, 0, 0, shelf(4));
    advance(walker, collision, 1, {}, 60, () => 0.4);
    expect(walker.water).toBe('wading');
    expect(walker.feet.y).toBeCloseTo(-shelf(4), 2);
  });

  it('pauses when water coverage unloads while wading, and resumes', () => {
    const { walker, collision } = shelvingShore();
    cross(walker, collision, 4, 1);
    expect(walker.water).toBe('wading');
    const before = walker.feet.clone();
    walker.sampleWaterHeight = () => undefined;
    advance(walker, collision, 1, { forward: 1 }, 60, () => undefined);
    expect(walker.waitingForTerrain).toBe(true);
    expect(walker.feet.equals(before)).toBe(true);
    walker.sampleWaterHeight = (x) => (x > 0 ? 0 : null);
    advance(walker, collision, 1, { forward: 1 }, 60, surfaceGround);
    expect(walker.waitingForTerrain).toBe(false);
    expect(walker.water).toBe('wading');
    expect(walker.feet.x).toBeGreaterThan(before.x);
  });

  it('climbs a bank from its foot by pushing, but jumps rather than haul onto a car in a creek', () => {
    // A lake shore: the bank's ground 0.4 m above the water, east of x = 6; the made-up bed is
    // only a hand's depth at its foot.
    const root = new THREE.Group();
    const bank = new THREE.Mesh(new THREE.BoxGeometry(20, 4, 20));
    bank.position.set(16, 0.4 - 2, 0);
    root.add(bank);
    const collision = new WalkCollision();
    collision.update(root, 5, 0);
    const walker = new WalkController();
    walker.sampleWaterHeight = (x) => (x < 6 ? 0 : null);
    walker.sampleWaterDepth = (x) => shelf(6 - x);
    const sample = (x: number) => (x >= 6 ? 0.4 : 0);
    walker.reset(4.5, 0);
    expect(walker.place(collision, sample)).toBe(true);
    expect(walker.water).toBe('wading');
    advance(walker, collision, 3, { forward: 1 }, 60, sample);
    expect(walker.water).toBe('dry');
    expect(walker.feet.y).toBeCloseTo(0.42, 1);
    expect(walker.feet.x).toBeGreaterThan(6);

    // A creek, shin deep on real ground, beside a car's roof 1.5 m up: a jump press jumps.
    const creek = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 20));
    bed.position.set(0, -0.5, 0);
    const car = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 4));
    car.position.set(1.4, 0.75, 0);
    creek.add(bed, car);
    const near = new WalkCollision();
    near.update(creek, 0, 0);
    const wader = new WalkController();
    wader.sampleWaterHeight = () => 0.4;
    wader.reset(0, 0);
    expect(wader.place(near, () => 0)).toBe(true);
    expect(wader.water).toBe('wading');
    advance(wader, near, 0.1, { jump: true }, 60, () => 0);
    expect(wader.feet.y).toBeLessThan(1.4);
    expect(wader.velocity.y).toBeGreaterThan(0);
  });

  it('agrees across frame rates while wading out and swimming back', () => {
    const a = shelvingShore();
    const b = shelvingShore();
    for (const forward of [1, -1]) {
      cross(a.walker, a.collision, 14, forward, 30);
      cross(b.walker, b.collision, 14, forward, 120);
      expect(a.walker.feet.distanceTo(b.walker.feet)).toBeLessThan(0.001);
      expect(a.walker.water).toBe(b.walker.water);
    }
  });
});
