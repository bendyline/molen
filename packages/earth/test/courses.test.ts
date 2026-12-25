import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  checkEarthCourse,
  EARTH_COURSE_LIMITS,
  type EarthCourse,
  EarthCourseDirector,
  type EarthCourseFrame,
  type EarthCourseGate,
} from '../src/client/courses';

/** A frame of a view whose world X/Z are a hundredth of a degree to the kilometer, far from 0. */
const FAR = 3_000_000;
const toWorld = (latitude: number, longitude: number): [number, number] => [
  FAR + longitude * 100_000,
  -latitude * 100_000,
];
const M = 1 / 100_000;
const frame = (
  surfaceHeight: EarthCourseFrame['surfaceHeight'] = () => 50,
  root: THREE.Object3D = new THREE.Group(),
): EarthCourseFrame => ({ root, toWorld, surfaceHeight });

const gate = (id: string, over: Partial<EarthCourseGate> = {}): EarthCourseGate => ({
  id,
  latitude: 0,
  longitude: 0,
  heading: 0,
  width: 8,
  ...over,
});
const course = (gates: EarthCourseGate[], over: Partial<EarthCourse> = {}): EarthCourse => ({
  id: 'run',
  gates,
  ...over,
});

const mesh = (root: THREE.Object3D, part: string): THREE.Mesh => {
  const found = root.getObjectByName(`course:${part}`);
  if (found === undefined) throw new Error(`no ${part}`);
  return found as THREE.Mesh;
};
const bounds = (root: THREE.Object3D, part: string): THREE.Box3 => {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(mesh(root, part));
};
/** Enough frames for every gate's ground to have been looked at. */
const settle = async (courses: EarthCourseDirector, at: EarthCourseFrame): Promise<void> => {
  for (let i = 0; i < 12; i++) courses.update(at);
  await Promise.resolve();
  await Promise.resolve();
  courses.update(at);
};

describe('EarthCourseDirector drawing', () => {
  it('stands each pole on its own ground, about an origin a float32 can hold', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    courses.set(course([gate('g')]));
    // The ground falls a meter in four toward the east.
    await settle(
      courses,
      frame((x) => 50 - (x - FAR) / 4, root),
    );
    const box = bounds(root, 'cloth');
    expect(box.min.x).toBeCloseTo(FAR - 4.75, 1);
    expect(box.max.x).toBeCloseTo(FAR + 4.75, 1);
    // The west pole's top, on ground a meter up; the east pole's foot, sunk, a meter down.
    expect(box.max.y).toBeCloseTo(51 + 2.1, 2);
    expect(box.min.y).toBeCloseTo(49 - 0.3, 2);
    const group = root.getObjectByName('course:run') as THREE.Group;
    expect(group.userData.walkIgnore).toBe(true);
    group.traverse((object) => expect(object.userData.walkIgnore).toBe(true));
    for (const value of mesh(root, 'cloth').geometry.getAttribute('position').array)
      expect(Math.abs(value)).toBeLessThan(1000);
  });

  it('is drawn only once prepared, and only where the ground has streamed', async () => {
    let release = (): void => {};
    const prepareObject = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const courses = new EarthCourseDirector({ prepareObject });
    const root = new THREE.Group();
    let streamed = false;
    const at = frame(() => (streamed ? 50 : undefined), root);
    courses.set(course([gate('g')]));
    courses.update(at);
    courses.update(at);
    const group = root.getObjectByName('course:run') as THREE.Group;
    expect(prepareObject).toHaveBeenCalledTimes(1);
    expect(group.visible).toBe(false);
    release();
    await settle(courses, at);
    expect(group.visible).toBe(true);
    // Prepared, with no ground: every vertex on one point.
    expect(bounds(root, 'cloth').getSize(new THREE.Vector3()).length()).toBe(0);
    streamed = true;
    await settle(courses, at);
    expect(bounds(root, 'cloth').max.y).toBeCloseTo(52.1, 2);
  });

  it('follows ground that streams in finer, and stands again after a re-anchor as it was', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    let ground = 50;
    const at = frame(() => ground, root);
    courses.set(course([gate('a'), gate('b', { latitude: 40 * M })]));
    await settle(courses, at);
    courses.setState('run', 'a', 'passed');
    ground = 53;
    await settle(courses, at);
    expect(bounds(root, 'cloth').max.y).toBeCloseTo(55.1, 2);
    const painted = [...mesh(root, 'cloth').geometry.getAttribute('color').array];
    // A new stream root, with its own frame.
    courses.update(undefined);
    expect(root.children).toHaveLength(0);
    const next = new THREE.Group();
    await settle(
      courses,
      frame(() => ground, next),
    );
    expect(bounds(next, 'cloth').max.y).toBeCloseTo(55.1, 2);
    expect([...mesh(next, 'cloth').geometry.getAttribute('color').array]).toEqual(painted);
  });

  it('colors a gate by its state, hides it, and marks the next one with a beacon', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    courses.set(course([gate('a', { color: '#0000ff' }), gate('b', { latitude: 40 * M })]));
    // Before the first frame, too.
    expect(courses.setState('run', 'a', 'next')).toBe(true);
    expect(courses.setState('run', 'nobody', 'next')).toBe(false);
    expect(courses.setState('walk', 'a', 'next')).toBe(false);
    await settle(courses, frame(undefined, root));
    const colors = (): number[] => [
      ...mesh(root, 'cloth').geometry.getAttribute('color').array.slice(0, 3),
    ];
    expect(colors()).toEqual([0, 0, 1]);
    const beacon = mesh(root, 'beacon');
    expect(beacon.visible).toBe(true);
    expect(beacon.position.y).toBe(50);
    courses.setState('run', 'a', 'passed');
    expect(colors()[1]).toBeGreaterThan(colors()[2] as number);
    expect(beacon.visible).toBe(false);
    courses.setState('run', 'b', 'next');
    expect(beacon.visible).toBe(true);
    expect(beacon.position.z).toBeCloseTo(-40, 3);
    const before = bounds(root, 'cloth').min.z;
    courses.setState('run', 'b', 'hidden');
    expect(before).toBeLessThan(-39);
    // Collapsed on its own middle, and no longer drawn in any color.
    const position = mesh(root, 'cloth').geometry.getAttribute('position');
    const last = position.count - 1;
    expect([position.getX(last), position.getZ(last)]).toEqual([0, expect.closeTo(-40, 3)]);
    expect(beacon.visible).toBe(false);
  });

  it('draws every style and sign, each lit face wound toward its normal', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    courses.set(
      course(
        [
          gate('arch', { style: 'arch', width: 12, heading: 0.7, checkered: true }),
          gate('aloft', { style: 'arch', width: 12, heading: 5, altitude: 90 }),
          gate('poles', { heading: 1.2 }),
          gate('flags', { style: 'flags', width: 6, heading: 3.3 }),
          gate('buoys', { style: 'buoys', width: 28, heading: 4.4 }),
          gate('hoop', { style: 'hoop', width: 20, altitude: 300 }),
          gate('pylons', { style: 'pylons', width: 40, heading: 2 }),
          gate('target', { style: 'target', width: 30 }),
          gate('line', { style: 'none' }),
        ],
        {
          signs: [
            { latitude: 0, longitude: 0, heading: 1, turn: 'left' },
            { latitude: 0, longitude: 0, heading: 4, turn: 'right' },
            { latitude: 0, longitude: 0, heading: 2, turn: 'ahead' },
          ],
        },
      ),
    );
    await settle(courses, frame(undefined, root));
    expect(bounds(root, 'tint').max.y).toBeCloseTo(300 + 10 + 0.5, 1);
    const flat = bounds(root, 'flat');
    expect(flat.min.y).toBeCloseTo(50.14, 2);
    expect(flat.getSize(new THREE.Vector3()).x).toBeCloseTo(30, 1);
    for (const part of ['neutral', 'cloth']) windsOutward(mesh(root, part).geometry);
    courses.dispose();
    expect(root.children).toHaveLength(0);
  });

  it('says which styles it draws, and draws each', async () => {
    const courses = new EarthCourseDirector();
    expect(courses.styles).toContain('flags');
    expect(courses.styles).toContain('buoys');
    for (const style of courses.styles) {
      const root = new THREE.Group();
      courses.set(course([gate('g', { style })]));
      await settle(courses, frame(undefined, root));
      const drawn = (root.getObjectByName('course:run') as THREE.Group).children.filter(
        (child) => child.name !== 'course:beacon',
      );
      expect(drawn.length > 0, style).toBe(style !== 'none');
    }
  });

  it('has smaller buoys at a narrow gate, and none in the way through', async () => {
    const tall = async (width: number): Promise<number> => {
      const courses = new EarthCourseDirector();
      const root = new THREE.Group();
      courses.set(course([gate('g', { style: 'buoys', width })]));
      await settle(courses, frame(undefined, root));
      const cloth = bounds(root, 'cloth');
      const origin = (root.getObjectByName('course:run') as THREE.Group).position.x;
      const position = mesh(root, 'cloth').geometry.getAttribute('position');
      for (let v = 0; v < position.count; v++)
        expect(Math.abs(position.getX(v) + origin - FAR)).toBeGreaterThan(width / 2 - 0.01);
      return cloth.max.y - 50;
    };
    expect(await tall(28)).toBeCloseTo(3.6, 1);
    expect(await tall(9)).toBeCloseTo(1.62, 1);
    expect(await tall(3)).toBeCloseTo(1.44, 1);
  });

  it('keeps an arch clear of the way through, level over ground that falls across it', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    courses.set(course([gate('g', { style: 'arch', width: 10, height: 5 })]));
    // A meter in ten, down to the east.
    await settle(
      courses,
      frame((x) => 50 - (x - FAR) / 10, root),
    );
    // The banner hangs over the higher tower's ground, 5.45 m to the west.
    const banner = bounds(root, 'cloth');
    expect(banner.min.y).toBeCloseTo(50.545 + 5, 2);
    expect(banner.max.y).toBeCloseTo(50.545 + 6, 2);
    // Nothing stands between the towers below it.
    const position = mesh(root, 'neutral').geometry.getAttribute('position');
    const origin = (root.getObjectByName('course:run') as THREE.Group).position.x;
    for (let v = 0; v < position.count; v++)
      if (position.getY(v) < 55)
        expect(Math.abs(position.getX(v) + origin - FAR)).toBeGreaterThan(4.99);
    // Both towers reach the banner, from their own ground.
    const metal = bounds(root, 'neutral');
    expect(metal.min.y).toBeCloseTo(49.455 - 0.6, 2);
    expect(metal.max.y).toBeCloseTo(50.545 + 6.12, 1);
  });

  it('draws barriers in blocks that follow the ground, solid to whatever runs into them', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    // Thirty meters east, then twenty north, on ground that falls a meter in ten to the east.
    const line = [
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 30 * M },
      { latitude: 20 * M, longitude: 30 * M },
    ];
    courses.set(course([], { barriers: [{ line }] }));
    await settle(
      courses,
      frame((x) => 50 - (x - FAR) / 10, root),
    );
    const box = bounds(root, 'wall');
    expect(box.min.x).toBeCloseTo(FAR, 1);
    expect(box.max.x).toBeCloseTo(FAR + 30.3, 1);
    expect(box.min.z).toBeCloseTo(-20, 1);
    // The top of the first block, and the last ones on ground three meters lower, sunk into it.
    expect(box.max.y).toBeCloseTo(50.9, 2);
    expect(box.min.y).toBeCloseTo(47 - 0.4, 2);
    const wall = mesh(root, 'wall');
    expect(wall.userData.walkIgnore).toBe(false);
    windsOutward(wall.geometry);
    // A ray at bumper height meets the wall wherever it stands on the slope.
    root.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    for (const east of [1, 14, 29]) {
      ray.set(new THREE.Vector3(FAR + east, 50 - east / 10 + 0.5, 5), new THREE.Vector3(0, 0, -1));
      expect(ray.intersectObject(wall)[0]?.distance).toBeCloseTo(4.81, 1);
    }
    courses.dispose();
  });
});

/** Every triangle of a lit mesh faces the way its normal says. */
function windsOutward(geometry: THREE.BufferGeometry): void {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const index = geometry.getIndex() as THREE.BufferAttribute;
  const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3()) as [
    THREE.Vector3,
    THREE.Vector3,
    THREE.Vector3,
    THREE.Vector3,
  ];
  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(position, index.getX(i));
    b.fromBufferAttribute(position, index.getX(i + 1));
    c.fromBufferAttribute(position, index.getX(i + 2));
    n.fromBufferAttribute(normal, index.getX(i));
    const facing = b.sub(a).cross(c.sub(a));
    // Where a body closes to a point, one triangle of each pair has no area and draws nothing.
    if (facing.length() < 1e-6) continue;
    expect(facing.dot(n)).toBeGreaterThan(0);
  }
}

describe('EarthCourseDirector judging', () => {
  it('reports a gate passed on the course clock, with who passed it and how', async () => {
    const courses = new EarthCourseDirector();
    courses.set(course([gate('g', { elevation: 0 })]));
    await settle(courses, frame());
    courses.advance(12);
    const car = { x: FAR + 1, y: 50, mode: 'drive', vehicle: 'mine' } as const;
    expect(courses.watch({ ...car, z: 1 })).toEqual([]);
    courses.advance(0.05);
    expect(courses.watch({ ...car, z: -1 })).toEqual([
      {
        course: 'run',
        gate: 'g',
        time: expect.closeTo(12.025, 9),
        inside: true,
        forward: true,
        offset: expect.closeTo(1, 6),
        height: 0,
        speed: expect.closeTo(40, 6),
        mode: 'drive',
        vehicle: 'mine',
      },
    ]);
  });

  it('does not count getting out, a cut or a re-anchor as travel', async () => {
    const courses = new EarthCourseDirector();
    const root = new THREE.Group();
    courses.set(course([gate('g')]));
    await settle(courses, frame(undefined, root));
    const at = { x: FAR, y: 50 };
    courses.watch({ ...at, z: 2, mode: 'drive', vehicle: 'mine' });
    expect(courses.watch({ ...at, z: -2, mode: 'walk' })).toEqual([]);
    courses.cut();
    expect(courses.watch({ ...at, z: 2, mode: 'walk' })).toEqual([]);
    expect(courses.watch(undefined)).toEqual([]);
    expect(courses.watch({ ...at, z: -2, mode: 'walk' })).toEqual([]);
    courses.update(undefined);
    await settle(courses, frame());
    expect(courses.watch({ ...at, z: 2, mode: 'walk' })).toEqual([]);
    expect(courses.watch({ ...at, z: -2, mode: 'walk' })).toHaveLength(1);
  });

  it('judges a hoop round its middle, and a hoop with no height given on the ground', async () => {
    const courses = new EarthCourseDirector();
    courses.set(
      course([
        gate('high', { style: 'hoop', width: 20, altitude: 300 }),
        gate('low', { style: 'hoop', width: 20, latitude: 100 * M }),
      ]),
    );
    await settle(courses, frame());
    const fly = (y: number, z: number) => courses.watch({ x: FAR, y, z, mode: 'fly' });
    fly(309, 1);
    expect(fly(309, -1)[0]).toMatchObject({ gate: 'high', inside: true });
    courses.cut();
    fly(311, 1);
    expect(fly(311, -1)[0]).toMatchObject({ gate: 'high', inside: false });
    courses.cut();
    fly(51, -99);
    expect(fly(51, -101)[0]).toMatchObject({ gate: 'low', inside: true });
  });

  it('refuses a course it cannot draw, and keeps the one it has', () => {
    const courses = new EarthCourseDirector();
    courses.set(course([gate('g')]));
    expect(() => courses.set(course([gate('g'), gate('g')]))).toThrow(/twice/);
    expect(() => courses.set(course([gate('g', { width: Number.NaN })]))).toThrow(/width/);
    expect(() => courses.set(course([gate('g', { color: 'red' })]))).toThrow(/#rrggbb/);
    expect(() =>
      checkEarthCourse(
        course(Array.from({ length: EARTH_COURSE_LIMITS.gates + 1 }, (_, i) => gate(`g${i}`))),
      ),
    ).toThrow(/more than/);
    const at = { latitude: 0, longitude: 0 };
    expect(() => courses.set(course([], { barriers: [{ line: [at] }] }))).toThrow(/two points/);
    expect(() =>
      courses.set(course([], { barriers: [{ line: [at, { latitude: 0, longitude: 1 }] }] })),
    ).toThrow(/blocks of barrier/);
    expect(courses.list()).toHaveLength(1);
    expect(courses.get('run')?.gates).toHaveLength(1);
    expect(courses.remove('run')).toBe(true);
    expect(courses.remove('run')).toBe(false);
  });
});
