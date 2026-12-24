// Cableways (cableways.ts) with the rides that carry a walker on them: a lift stands once the
// ground at its stations is known, a walker boards at the bottom deck and is let off on the top
// one, and skipping goes there at once.
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  checkEarthCableway,
  type EarthCableway,
  EarthCablewayDirector,
  type EarthCablewayFrame,
} from '../src/client/cableways';
import { EarthRides } from '../src/client/rides';

const LIFT: EarthCableway = {
  id: 'lift',
  title: 'Test Chair',
  kind: 'chairlift',
  line: [
    { latitude: 0, longitude: 0 },
    { latitude: 0, longitude: 4 },
  ],
};

/** A degree is a hundred meters here, longitude along X and latitude along Z; the ground rises 25 m in each 100 m of X. */
const slope = (x: number): number => 200 + 0.25 * Math.max(0, Math.min(400, x));

function stage(ground: (x: number, z: number) => number | undefined = (x) => slope(x)) {
  const root = new THREE.Group();
  const viewer = { x: 0, z: 0 };
  const frame: EarthCablewayFrame = {
    root,
    toWorld: (latitude, longitude) => [longitude * 100, latitude * 100],
    groundHeight: ground,
    viewer,
  };
  const shade = { style: {} } as unknown as HTMLElement;
  const left = vi.fn();
  const rides: EarthRides = new EarthRides({
    shade,
    onChange: (_, change, reason) => change === 'left' && left(reason),
  });
  const cableways: EarthCablewayDirector = new EarthCablewayDirector({
    riding: () => rides.status()?.seat,
    onArrive: () => {
      if (rides.status()?.leaving === false) rides.leave();
    },
    veil: (change) => rides.veil(change),
  });
  rides.bind({
    root,
    playing: () => cableways.scenes(),
    mounts: (scene) => cableways.mounts(scene),
    pose: (scene, entity) => cableways.pose(scene, entity),
    pin: (scene) => cableways.pin(scene),
    groundHeight: ground,
  });
  const step = (seconds = 1 / 30) => {
    cableways.update(frame, seconds);
    root.updateMatrixWorld(true);
    return rides.update(seconds);
  };
  /** Stand by the ropes until a carrier comes within reach, and board it. */
  const board = (feet: { x: number; y: number; z: number }): boolean => {
    Object.assign(viewer, { x: feet.x, z: feet.z });
    for (let i = 0; i < 1_800; i++) {
      step();
      if (rides.board(feet, [feet.x, feet.y + 1.7, feet.z])) return true;
    }
    return false;
  };
  return { root, frame, viewer, rides, cableways, step, board, left, shade };
}

/** The height of what is drawn (and solid) at a place, from above. */
function drawn(root: THREE.Object3D, x: number, z: number): number | undefined {
  const solid = root.children[0]?.children.filter(
    (child) => (child as THREE.Mesh).isMesh === true && child.userData.walkIgnore !== true,
  ) as THREE.Object3D[];
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 1_000, z), new THREE.Vector3(0, -1, 0));
  return ray.intersectObjects(solid, false).at(-1)?.point.y;
}

describe('checkEarthCableway', () => {
  it('takes a plain lift and says what is wrong with others', () => {
    expect(() => checkEarthCableway(LIFT)).not.toThrow();
    const wrong = (change: Partial<EarthCableway>) => () =>
      checkEarthCableway({ ...LIFT, ...change });
    expect(wrong({ id: 'a#b' })).toThrow('id without a #');
    expect(wrong({ kind: 'zipline' as never })).toThrow('no kind "zipline"');
    expect(wrong({ title: ' ' })).toThrow('needs a title');
    expect(wrong({ line: LIFT.line.slice(0, 1) })).toThrow('2 to 64 points');
    expect(wrong({ seats: 40 })).toThrow('seats must be a number');
    expect(wrong({ seats: 2.5 })).toThrow('whole number');
    expect(wrong({ color: 'red' })).toThrow('color must be #rrggbb');
    expect(wrong({ speed: Number.NaN })).toThrow('speed must be a number');
  });
});

describe('EarthCablewayDirector', () => {
  it('stands once the ground at both stations is known', () => {
    let known = 0;
    const { cableways, step, root } = stage((x) => (x < known ? slope(x) : undefined));
    cableways.set(LIFT);
    for (let i = 0; i < 20; i++) step();
    expect(cableways.status('lift')?.standing).toBe(false);
    expect(root.children[0]?.visible).toBe(false);
    known = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 20; i++) step();
    const status = cableways.status('lift');
    expect(status?.standing).toBe(true);
    expect(root.children[0]?.visible).toBe(true);
    expect(status?.length).toBeCloseTo(400);
    // About 400 m at 5 m/s, slower in and out of the stations.
    expect(status?.tripSeconds).toBeGreaterThan(80);
    expect(status?.tripSeconds).toBeLessThan(120);
    expect(cableways.get('lift')).toEqual(LIFT);
    expect(cableways.remove('lift')).toBe(true);
    expect(root.children).toHaveLength(0);
  });

  it('has a level deck at each end that a walker can step up to from the ground', () => {
    const { cableways, step, root } = stage();
    cableways.set(LIFT);
    for (let i = 0; i < 20; i++) step();
    for (const x of [0, 400]) {
      const deck = drawn(root, x, 0) as number;
      expect(deck).toBeGreaterThanOrEqual(slope(x));
      expect(deck - slope(x)).toBeLessThan(4);
      expect(drawn(root, x, 1)).toBeCloseTo(deck);
    }
    // No step of more than knee height anywhere on the way in from the side.
    let last = slope(0);
    for (let z = 40; z >= 0; z -= 0.25) {
      const here = Math.max(slope(0), drawn(root, 0, z) ?? Number.NEGATIVE_INFINITY);
      expect(here - last).toBeLessThan(0.3);
      last = here;
    }
  });

  it('lights every face it draws, the three-cornered banks at a deck’s corners too', () => {
    const { cableways, root, step } = stage();
    cableways.set(LIFT);
    step();
    let faces = 0;
    root.traverse((object) => {
      const normals = (object as THREE.Mesh).geometry?.getAttribute?.('normal');
      for (let i = 0; i < (normals?.count ?? 0); i++) {
        faces++;
        expect(Math.hypot(normals.getX(i), normals.getY(i), normals.getZ(i))).toBeCloseTo(1, 4);
      }
    });
    expect(faces).toBeGreaterThan(100);
  });

  it('keeps the rope clear of the ground, hills in the way too', () => {
    const hill = (x: number): number => 100 + 30 * Math.exp(-(((x - 200) / 40) ** 2));
    const { cableways, step, viewer } = stage((x) => hill(x));
    cableways.set(LIFT);
    for (let i = 0; i < 20; i++) step();
    let seen = 0;
    for (let x = 40; x <= 360; x += 20) {
      viewer.x = x;
      step();
      for (const { entity } of cableways.mounts('cableway:lift')) {
        const pose = cableways.pose('cableway:lift', entity);
        if (pose === undefined || pose.position[0] < 30 || pose.position[0] > 370) continue;
        seen++;
        expect(pose.position[1] - hill(pose.position[0])).toBeGreaterThan(6);
      }
    }
    expect(seen).toBeGreaterThan(10);
  });

  it('carries a walker from the bottom deck and lets them off on the top one', () => {
    const { cableways, step, board, rides, left, root } = stage();
    cableways.set(LIFT);
    for (let i = 0; i < 20; i++) step();
    const deck = drawn(root, 3, 0) as number;
    expect(board({ x: 3, y: deck, z: 0 })).toBe(true);
    expect(rides.status()?.seat.title).toBe('Test Chair');
    const trip = cableways.status('lift')?.tripSeconds as number;
    let highest = 0;
    let off: ReturnType<typeof step>;
    let seconds = 0;
    for (; seconds < trip + 60; seconds += 1 / 30) {
      const now = step();
      if (now?.kind === 'left') {
        off = now;
        break;
      }
      if (now?.kind === 'riding') highest = Math.max(highest, now.seat[1] - slope(now.seat[0]));
    }
    expect(left).toHaveBeenCalledWith('exit');
    expect(seconds).toBeLessThan(trip + 25);
    expect(highest).toBeGreaterThan(5);
    const feet = off?.kind === 'left' ? off.feet : undefined;
    expect(Math.abs((feet?.[0] ?? 0) - 400)).toBeLessThan(12);
    expect(feet?.[1]).toBeCloseTo(drawn(root, feet?.[0] ?? 0, feet?.[2] ?? 0) ?? 0, 1);
  });

  it('skips to just short of the far station behind the shade', () => {
    for (const kind of ['chairlift', 'gondola', 'tram', 'funicular'] as const) {
      const { cableways, step, board, rides, left, shade, root } = stage();
      cableways.set({ ...LIFT, kind });
      for (let i = 0; i < 20; i++) step();
      expect(cableways.skip()).toBe(false);
      const deck = drawn(root, 3, 0) as number;
      const spots = [0, 3, -3, 6].flatMap((x) => [0, 3, -3, 5, -5].map((z) => ({ x, y: deck, z })));
      expect(
        spots.some((spot) => board(spot)),
        kind,
      ).toBe(true);
      expect(cableways.skip(), kind).toBe(true);
      let darkest = 0;
      let seconds = 0;
      for (; seconds < 60 && rides.riding; seconds += 1 / 30) {
        step();
        darkest = Math.max(darkest, Number(shade.style.opacity ?? 0));
      }
      expect(darkest).toBe(1);
      expect(left, kind).toHaveBeenCalledWith('exit');
      expect(seconds, kind).toBeLessThan(40);
      for (let i = 0; i < 30; i++) step();
      expect(Number(shade.style.opacity)).toBe(0);
    }
  });

  it('tilts a funicular with its track, over the ground and clear of the other carriage', () => {
    const bumpy = (x: number): number => slope(x) + 1.5 * Math.sin(x / 9);
    const { cableways, step, viewer } = stage((x) => bumpy(x));
    cableways.set({ ...LIFT, kind: 'funicular' });
    for (let i = 0; i < 20; i++) step();
    expect(cableways.status('lift')?.carriers).toBe(2);
    let nearest = Number.POSITIVE_INFINITY;
    let steepest = 0;
    const last = new Map<number, number>();
    for (let i = 0; i < 8_000; i++) {
      viewer.x = 200;
      step(1 / 20);
      const [a, b] = [0, 1].map((n) => cableways.pose('cableway:lift', `carrier-${n}`));
      if (a === undefined || b === undefined) throw new Error('no carriages');
      nearest = Math.min(
        nearest,
        Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]),
      );
      for (const [n, { position, rotation }] of [a, b].entries()) {
        expect(position[1]).toBeGreaterThan(bumpy(position[0]));
        const nose = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(...rotation));
        steepest = Math.max(steepest, nose.y / nose.x);
        // Always facing up the line, and never a jump.
        expect(nose.x).toBeGreaterThan(0.8);
        expect(Math.abs(position[0] - (last.get(n) ?? position[0]))).toBeLessThan(0.25);
        last.set(n, position[0]);
      }
    }
    // Side by side as they pass: a carriage is 2.5 m wide.
    expect(nearest).toBeGreaterThan(3.2);
    expect(steepest).toBeGreaterThan(0.22);
    expect(steepest).toBeLessThan(0.5);
  });

  it('goes on where it was in a new frame of the view', () => {
    const { cableways, frame, step } = stage();
    cableways.set(LIFT);
    for (let i = 0; i < 40; i++) step();
    const before = cableways.mounts('cableway:lift')[0]?.entity as string;
    const at = cableways.pose('cableway:lift', before)?.position as [number, number, number];
    cableways.update(undefined, 0);
    expect(frame.root.children).toHaveLength(0);
    const root = new THREE.Group();
    const moved: EarthCablewayFrame = {
      ...frame,
      root,
      toWorld: (latitude, longitude) => [longitude * 100 + 5_000, latitude * 100],
      groundHeight: (x) => slope(x - 5_000),
      viewer: { x: 5_000, z: 0 },
    };
    for (let i = 0; i < 4; i++) cableways.update(moved, 0);
    const now = cableways.pose('cableway:lift', before)?.position;
    expect(now?.[0]).toBeCloseTo(at[0] + 5_000, 1);
    expect(now?.[1]).toBeCloseTo(at[1], 1);
    expect(root.children).toHaveLength(1);
  });
});
