import { WalkCollision, WalkController } from '@bendyline/molen-client/navigation';
import type { WorldgenStructureFrame } from '@bendyline/molen-worldgen-earth/client';
import type { StructurePlacement } from '@bendyline/molen-worldgen-earth/kernel';
import { structurePortalIssues } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createPortalCab,
  createPortalFloor,
  type EarthPortalScene,
  EarthPortals,
  type EarthPortalTransit,
  portalModelToWorld,
  portalPrompt,
  portalWorldToModel,
} from '../src/client/portals';

const DECK = 50;
const ANCHOR: [number, number, number] = [100, 0, 200];
const HEADING = 0.3;

const placement = (portals: StructurePlacement['portals']): StructurePlacement => ({
  id: 'test.tower',
  title: 'Test tower',
  asset: 'test.structure.tower',
  anchor: [0, 0],
  status: 'preview',
  source: 'https://example.com/tower',
  ...(portals ? { portals } : {}),
});

const elevator: StructurePlacement['portals'] = [
  {
    id: 'elevator',
    kind: 'elevator',
    stops: [
      { id: 'base', title: 'Ground', position: [14, 0, 0], snap: 'ground', facing: [1, 0] },
      {
        id: 'deck',
        title: 'Observation deck',
        position: [8, DECK, 0],
        facing: [0, 1],
        area: { circle: { radius: 10 }, rail: 1.5 },
      },
    ],
  },
];

/**
 * Flat ground at y 0 and a tower whose deck is a disc 50 m up, placed at ANCHOR with HEADING, as
 * placeStructures draws a landmark; `frame` is what structureFrames reports for it.
 */
function tower(portals: StructurePlacement['portals'] = elevator, deckFloor = true) {
  const root = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.BoxGeometry(800, 2, 800));
  ground.position.set(ANCHOR[0], -1, ANCHOR[2]);
  root.add(ground);
  const model = new THREE.Group();
  model.position.set(...ANCHOR);
  model.rotation.y = HEADING;
  const deck = new THREE.Mesh(new THREE.CircleGeometry(10, 48));
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = DECK;
  if (deckFloor) model.add(deck);
  root.add(model);
  root.updateMatrixWorld(true);
  const frame: WorldgenStructureFrame = {
    entry: placement(portals),
    position: [...ANCHOR],
    heading: HEADING,
    scale: [1, 1, 1],
    lod: 'street',
    drawn: true,
    distance: 0,
  };
  const pins: string[] = [];
  let released = 0;
  const scene: EarthPortalScene = {
    root,
    frames: (x, z, radius) => {
      const distance = Math.hypot(x - ANCHOR[0], z - ANCHOR[2]);
      return distance <= radius ? [{ ...frame, distance }] : [];
    },
    groundHeight: () => 0,
    pin: (ref) => {
      pins.push(ref);
      return () => {
        released++;
      };
    },
  };
  return { root, model, deck, frame, scene, pins, released: () => released };
}

/** A walker standing at world X/Z on the ground. */
function standing(x: number, z: number, y = 0): WalkController {
  const walker = new WalkController();
  walker.stand(x, y, z);
  return walker;
}

/** Step the portals (and, when walking, the walker) for `seconds` at 30 Hz. */
function run(
  portals: EarthPortals,
  walker: WalkController,
  seconds: number,
  walk?: { root: THREE.Object3D; collision: WalkCollision; input?: Partial<WalkInputLike> },
): void {
  for (let t = 0; t < seconds; t += 1 / 30) {
    const frame = portals.update(1 / 30, walker);
    if (frame?.kind === 'arrived') walk?.collision.invalidate();
    if (!walk || frame?.kind === 'hold') continue;
    walk.collision.update(walk.root, walker.feet.x, walker.feet.z);
    walker.update(
      1 / 30,
      { forward: 0, right: 0, yaw: 0, sprint: false, jump: false, ...walk.input },
      walk.collision,
      () => 0,
    );
  }
}
interface WalkInputLike {
  forward: number;
  right: number;
  yaw: number;
  sprint: boolean;
  jump: boolean;
}

describe('portal frames', () => {
  it('maps native model metres to the world as the placed model is drawn', () => {
    const frame = {
      position: [100, 12, 200] as [number, number, number],
      heading: 1.1,
      scale: [2, 1.5, 0.5] as [number, number, number],
    };
    const object = new THREE.Object3D();
    object.position.set(...frame.position);
    object.rotation.y = frame.heading;
    object.scale.set(...frame.scale);
    object.updateMatrixWorld(true);
    for (const point of [
      [10, 0, 0],
      [0, 5, 10],
      [-3, 158.5, 7],
    ] as [number, number, number][]) {
      const expected = object.localToWorld(new THREE.Vector3(...point));
      const world = portalModelToWorld(frame, point);
      expect(world[0]).toBeCloseTo(expected.x, 9);
      expect(world[1]).toBeCloseTo(expected.y, 9);
      expect(world[2]).toBeCloseTo(expected.z, 9);
      const back = portalWorldToModel(frame, world[0], world[2]);
      expect(back[0]).toBeCloseTo(point[0], 9);
      expect(back[1]).toBeCloseTo(point[2], 9);
    }
  });

  it('builds a collision-only floor facing up with rails facing in', () => {
    const floor = createPortalFloor({ circle: { radius: 10 }, rail: 1.5 }, 5);
    expect(floor.userData.walkCollisionOnly).toBe(true);
    expect(floor.layers.mask).toBe(0);
    const position = floor.geometry.getAttribute('position');
    let up = 0;
    let inward = 0;
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < position.count; i += 3) {
      a.fromBufferAttribute(position, i);
      b.fromBufferAttribute(position, i + 1);
      c.fromBufferAttribute(position, i + 2);
      const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      const center = a.clone().add(b).add(c).divideScalar(3);
      if (Math.abs(normal.y) > 0.9) {
        expect(normal.y).toBeGreaterThan(0);
        up++;
      } else {
        // Toward the disc's centre.
        expect(normal.x * center.x + normal.z * center.z).toBeLessThan(0);
        inward++;
      }
    }
    expect(up).toBeGreaterThan(20);
    expect(inward).toBe(96);
  });
});

describe('earth portals', () => {
  it('offers the stop the walker stands at and says where it goes', () => {
    const { scene, frame } = tower();
    const portals = new EarthPortals();
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const reach = portals.reach({ x: bx + 1, y: 0, z: bz });
    expect(reach).toMatchObject({
      id: 'test.tower/elevator',
      placement: 'test.tower',
      landmark: 'Test tower',
      kind: 'elevator',
      title: 'Elevator',
      from: { id: 'base', title: 'Ground' },
      to: { id: 'deck', title: 'Observation deck' },
    });
    expect(reach?.distance).toBeCloseTo(1, 6);
    expect(portalPrompt(reach as NonNullable<typeof reach>)).toBe('Elevator to Observation deck');
    // Out of reach, or on another floor of the same column.
    expect(portals.reach({ x: bx + 2.5, y: 0, z: bz })).toBeUndefined();
    expect(portals.reach({ x: bx + 1, y: 8, z: bz })).toBeUndefined();
    expect(portals.list()).toEqual([
      {
        id: 'test.tower/elevator',
        placement: 'test.tower',
        landmark: 'Test tower',
        kind: 'elevator',
        title: 'Elevator',
        stops: [
          { id: 'base', title: 'Ground' },
          { id: 'deck', title: 'Observation deck' },
        ],
      },
    ]);
  });

  it('waits under the shade for the deck, then stands the walker on it facing out', () => {
    const { scene, frame, pins } = tower();
    const events: (EarthPortalTransit | undefined)[] = [];
    const outcomes: (string | undefined)[] = [];
    const shade = { style: { opacity: '', visibility: '' } } as unknown as HTMLElement;
    const portals = new EarthPortals({
      shade,
      onTransit: (transit, outcome) => {
        events.push(transit);
        outcomes.push(outcome);
      },
    });
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    const lod = { level: 'district' };
    scene.frames = (x, z, radius) =>
      Math.hypot(x - ANCHOR[0], z - ANCHOR[2]) <= radius ? [{ ...frame, lod: lod.level }] : [];
    expect(portals.use(walker.feet)).toBe(true);
    expect(portals.use(walker.feet)).toBe(false);
    expect(portals.transit?.phase).toBe('out');
    // The shade falls; the walker is held where they stand.
    const held = portals.update(0.15, walker);
    expect(held).toEqual({
      kind: 'hold',
      eye: [walker.feet.x, walker.feet.y + 1.7, walker.feet.z],
    });
    expect(Number(shade.style.opacity)).toBeCloseTo(0.5, 2);
    run(portals, walker, 1);
    expect(portals.transit?.phase).toBe('wait');
    // A district level has no floor a walker may be set on; the landmark is pinned meanwhile.
    expect(pins).toEqual(['test.structure.tower']);
    expect(walker.feet.y).toBeCloseTo(0.02, 6);
    // Waiting, the eyes are at the deck already, so the landmark streams for the deck's view.
    const waiting = portals.update(1 / 30, walker);
    expect(waiting?.kind).toBe('hold');
    if (waiting?.kind === 'hold') expect(waiting.eye[1]).toBeCloseTo(DECK + 1.7, 6);
    lod.level = 'street';
    let arrived: ReturnType<EarthPortals['update']>;
    for (let i = 0; i < 30 && arrived?.kind !== 'arrived'; i++)
      arrived = portals.update(1 / 30, walker);
    expect(arrived?.kind).toBe('arrived');
    const [dx, dy, dz] = portalModelToWorld(frame, [8, DECK, 0]);
    expect(walker.feet.x).toBeCloseTo(dx, 6);
    expect(walker.feet.y).toBeCloseTo(dy + 0.02, 3);
    expect(walker.feet.z).toBeCloseTo(dz, 6);
    expect(walker.ready && walker.grounded).toBe(true);
    // Facing model +Z, turned by the heading.
    const yaw = arrived?.kind === 'arrived' ? (arrived.yaw as number) : NaN;
    expect(Math.cos(yaw)).toBeCloseTo(Math.sin(HEADING), 6);
    expect(Math.sin(yaw)).toBeCloseTo(Math.cos(HEADING), 6);
    expect(portals.standingOn).toBe('test.tower/deck');
    run(portals, walker, 1);
    expect(portals.transit).toBeUndefined();
    expect(shade.style.opacity).toBe('0.000');
    expect(events.map((transit) => transit?.phase)).toEqual(['out', 'wait', 'in', undefined]);
    expect(outcomes.at(-1)).toBe('arrived');
    // At the deck stop, the key goes back down.
    expect(portals.reach(walker.feet)?.to).toEqual({ id: 'base', title: 'Ground' });
  });

  it('calls a trip off when the destination never loads, leaving the walker where they were', () => {
    const { scene, frame } = tower(elevator, false);
    const messages: string[] = [];
    const outcomes: (string | undefined)[] = [];
    const portals = new EarthPortals({
      timeout: 2,
      onMessage: (text) => messages.push(text),
      onTransit: (_transit, outcome) => outcomes.push(outcome),
    });
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    expect(portals.use(walker.feet)).toBe(true);
    run(portals, walker, 4);
    expect(portals.transit).toBeUndefined();
    expect(outcomes.at(-1)).toBe('cancelled');
    expect(messages).toEqual(['Observation deck is not ready yet; try again in a moment']);
    expect(walker.feet.x).toBeCloseTo(bx, 9);
    expect(walker.feet.y).toBeCloseTo(0.02, 9);
    expect(portals.standingOn).toBeUndefined();
  });

  it('holds the walker on the deck when the model loses its floor, and the rail keeps them on', () => {
    const { root, scene, frame, model, deck, released } = tower();
    const portals = new EarthPortals();
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    const collision = new WalkCollision();
    portals.use(walker.feet);
    run(portals, walker, 2, { root, collision });
    expect(portals.standingOn).toBe('test.tower/deck');
    // The landmark drops to a level without the deck (or is hidden for a moment).
    model.remove(deck);
    collision.invalidate();
    run(portals, walker, 2, { root, collision });
    expect(walker.feet.y).toBeGreaterThan(DECK - 0.1);
    expect(walker.grounded).toBe(true);
    // Sprinting and jumping at the edge, in every direction, never leaves the deck.
    for (let i = 0; i < 8; i++) {
      run(portals, walker, 4, {
        root,
        collision,
        input: { forward: 1, sprint: true, jump: i % 2 === 0, yaw: (i / 8) * Math.PI * 2 },
      });
      const [lx, lz] = portalWorldToModel(frame, walker.feet.x, walker.feet.z);
      expect(Math.hypot(lx, lz)).toBeLessThan(10);
      expect(walker.feet.y).toBeGreaterThan(DECK - 0.1);
    }
    expect(portals.standingOn).toBe('test.tower/deck');
    expect(released()).toBe(0);
  });

  it('lets a walker off an area without a rail (the control for the rail above)', () => {
    const open: StructurePlacement['portals'] = [
      {
        ...(elevator?.[0] as NonNullable<StructurePlacement['portals']>[number]),
        stops: [
          elevator?.[0]?.stops[0] as NonNullable<
            StructurePlacement['portals']
          >[number]['stops'][number],
          {
            id: 'deck',
            title: 'Observation deck',
            position: [8, DECK, 0],
            area: { circle: { radius: 10 } },
          },
        ],
      },
    ];
    const { root, scene, frame, model, deck, released } = tower(open);
    const portals = new EarthPortals();
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    const collision = new WalkCollision();
    portals.use(walker.feet);
    run(portals, walker, 2, { root, collision });
    model.remove(deck);
    collision.invalidate();
    run(portals, walker, 6, { root, collision, input: { forward: 1, sprint: true, yaw: 0 } });
    expect(walker.feet.y).toBeLessThan(DECK - 5);
    expect(portals.standingOn).toBeUndefined();
    expect(released()).toBe(1);
  });

  it('goes back down to the ground and lets go of the deck and the pin', () => {
    const { root, scene, frame, released } = tower();
    const portals = new EarthPortals();
    portals.bind(scene);
    const [bx, , bz] = portalModelToWorld(frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    const collision = new WalkCollision();
    portals.use(walker.feet);
    run(portals, walker, 2, { root, collision });
    expect(root.getObjectByName('portal-floor:test.tower/deck')).toBeDefined();
    expect(portals.use(walker.feet)).toBe(true);
    run(portals, walker, 2, { root, collision });
    expect(walker.feet.x).toBeCloseTo(bx, 6);
    expect(walker.feet.y).toBeCloseTo(0, 1);
    expect(walker.feet.z).toBeCloseTo(bz, 6);
    expect(portals.standingOn).toBeUndefined();
    expect(root.getObjectByName('portal-floor:test.tower/deck')).toBeUndefined();
    expect(released()).toBe(1);
  });

  it('steps through levels up and down, wrapping, with more than two stops', () => {
    const levels: StructurePlacement['portals'] = [
      {
        id: 'lift',
        kind: 'elevator',
        title: 'Lift',
        stops: [
          { id: 'ground', title: 'Ground', position: [0, 0, 0], snap: 'ground' },
          { id: 'middle', title: 'Middle', position: [0, 20, 0], area: { circle: { radius: 5 } } },
          { id: 'top', title: 'Top', position: [0, DECK, 0], area: { circle: { radius: 5 } } },
        ],
      },
    ];
    const { scene } = tower(levels);
    const portals = new EarthPortals();
    portals.bind(scene);
    const at = (y: number) => ({ x: ANCHOR[0], y, z: ANCHOR[2] });
    expect(portals.reach(at(0))?.to.id).toBe('middle');
    expect(portals.reach(at(0), -1)?.to.id).toBe('top');
    expect(portals.reach(at(20))?.to.id).toBe('top');
    expect(portals.reach(at(DECK))?.to.id).toBe('ground');
    expect(portals.reach(at(DECK), -1)?.to.id).toBe('middle');
  });

  it('travels to a named stop instantly and drops everything when the scene goes', () => {
    const { root, scene } = tower();
    const portals = new EarthPortals();
    portals.bind(scene);
    // A walk start that has not landed yet, at the tower.
    const walker = new WalkController();
    walker.reset(ANCHOR[0], ANCHOR[2]);
    expect(portals.travel('test.tower/elevator', 'nowhere')).toBe(false);
    expect(portals.travel('test.tower', 'deck')).toBe(false);
    portals.update(0, walker);
    expect(portals.travel('test.tower/elevator', 'deck', { instant: true })).toBe(true);
    run(portals, walker, 0.5);
    expect(portals.transit).toBeUndefined();
    expect(walker.ready).toBe(true);
    expect(walker.feet.y).toBeCloseTo(DECK + 0.02, 3);
    expect(root.getObjectByName('portal-floor:test.tower/deck')).toBeDefined();
    portals.bind(undefined);
    expect(root.getObjectByName('portal-floor:test.tower/deck')).toBeUndefined();
    expect(portals.reach(walker.feet)).toBeUndefined();
  });
});

describe('cab rides', () => {
  const withCar = (seconds = 4): StructurePlacement['portals'] => [
    {
      ...(elevator?.[0] as NonNullable<StructurePlacement['portals']>[number]),
      car: {
        path: [
          [14, 0, 0],
          [8, DECK, 0],
        ],
        facing: [1, 0],
        seconds,
      },
    },
  ];

  /** Step a trip at 30 Hz until it leaves the ride phase, keeping each ride frame. */
  function ride(portals: EarthPortals, walker: WalkController, limit = 10) {
    const frames: Extract<ReturnType<EarthPortals['update']>, { kind: 'ride' }>[] = [];
    for (let t = 0; t < limit && portals.transit?.phase === 'ride'; t += 1 / 30) {
      const frame = portals.update(1 / 30, walker);
      if (frame?.kind === 'ride') frames.push(frame);
    }
    return frames;
  }

  it('rides the cab up in view, from outside and then inside, and arrives on the deck', () => {
    const t = tower(withCar());
    const changes: string[] = [];
    const portals = new EarthPortals({
      onTransit: (transit, outcome) =>
        changes.push(
          transit ? `${transit.phase}${transit.shot ? `:${transit.shot}` : ''}` : `end:${outcome}`,
        ),
    });
    portals.bind(t.scene);
    const [bx, , bz] = portalModelToWorld(t.frame, [14, 0, 0]);
    const walker = standing(bx, bz);
    expect(portals.use(walker.feet)).toBe(true);
    expect(portals.transit).toMatchObject({ phase: 'ride', shot: 'outside' });
    // The landmark is held at street detail for the ride, and the cab stands at the base.
    expect(t.pins).toEqual(['test.structure.tower']);
    const cab = t.root.getObjectByName('portal-cab');
    expect(cab?.position.y).toBeCloseTo(0, 5);
    const frames = ride(portals, walker);
    const shots = frames.map((frame) => frame.shot).filter((shot, i, all) => shot !== all[i - 1]);
    expect(shots).toEqual(['outside', 'inside']);
    // Each shot starts with a cut; outside, the camera looks at the cab as it climbs.
    expect(frames.filter((frame) => frame.cut)).toHaveLength(2);
    const outside = frames.filter((frame) => frame.shot === 'outside');
    expect(outside.at(-1)?.lookAt[1] ?? 0).toBeGreaterThan(outside[0]?.lookAt[1] ?? 0);
    // Inside, the eyes ride the cab, facing its front (model +X, turned by the heading).
    const inside = frames.filter((frame) => frame.shot === 'inside');
    expect(inside.at(-1)?.position[1] ?? 0).toBeGreaterThan(DECK - 1);
    expect(Math.cos((inside[0]?.yaw ?? 0) - -HEADING)).toBeCloseTo(1, 5);
    // The walker never moved during the ride.
    expect(walker.feet.y).toBeCloseTo(0, 1);
    run(portals, walker, 3);
    expect(walker.feet.y).toBeCloseTo(DECK, 1);
    expect(t.root.getObjectByName('portal-cab')).toBeUndefined();
    expect(changes).toEqual(['ride:outside', 'ride:inside', 'out', 'wait', 'in', 'end:arrived']);
  });

  it('rides the cab from a named stop, wherever the walker stands', () => {
    const t = tower(withCar());
    const portals = new EarthPortals();
    portals.bind(t.scene);
    const [x, , z] = portalModelToWorld(t.frame, [70, 0, 0]);
    const walker = standing(x, z);
    expect(portals.reach(walker.feet)).toBeUndefined();
    expect(portals.travel('test.tower/elevator', 'deck', { from: 'nowhere' })).toBe(false);
    expect(portals.travel('test.tower/elevator', 'deck', { from: 'deck' })).toBe(false);
    expect(portals.travel('test.tower/elevator', 'deck', { from: 'base' })).toBe(true);
    expect(portals.transit).toMatchObject({ phase: 'ride', from: { id: 'base' } });
    expect(ride(portals, walker).length).toBeGreaterThan(30);
    run(portals, walker, 3);
    expect(walker.feet.y).toBeCloseTo(DECK, 1);
  });

  it('rides down from inside first, and skips the rest of a ride', () => {
    const t = tower(withCar(30));
    const portals = new EarthPortals();
    portals.bind(t.scene);
    const [dx, , dz] = portalModelToWorld(t.frame, [8, DECK, 0]);
    const walker = standing(dx, dz, DECK);
    run(portals, walker, 0.2);
    expect(portals.use(walker.feet)).toBe(true);
    const first = portals.update(1 / 30, walker);
    expect(first).toMatchObject({ kind: 'ride', shot: 'inside', cut: true });
    expect(portals.skip()).toBe(true);
    expect(portals.transit?.phase).toBe('out');
    expect(portals.skip()).toBe(false);
    run(portals, walker, 3);
    expect(walker.feet.y).toBeCloseTo(0, 1);
    expect(t.root.getObjectByName('portal-cab')).toBeUndefined();
  });

  it('builds a cab that is not walk collision, glazed but for its back', () => {
    const cab = createPortalCab({ size: [2, 3, 2] });
    let meshes = 0;
    cab.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        meshes++;
        expect(object.userData.walkIgnore).toBe(true);
      }
    });
    expect(meshes).toBeGreaterThan(6);
    const box = new THREE.Box3().setFromObject(cab);
    expect(box.min.y).toBeCloseTo(0, 5);
    expect(box.max.y).toBeCloseTo(3, 5);
  });

  it('refuses a cab on anything but an elevator, or with a path that does not match its stops', () => {
    const door = [
      {
        ...(withCar()?.[0] as NonNullable<StructurePlacement['portals']>[number]),
        kind: 'door' as const,
      },
    ];
    expect(structurePortalIssues(door)).toContain('portals.0.car: only an elevator has a cab');
    const short = [
      {
        ...(withCar()?.[0] as NonNullable<StructurePlacement['portals']>[number]),
        car: { path: [[0, 0, 0]] as [number, number, number][] },
      },
    ];
    expect(structurePortalIssues(short)).toContain(
      'portals.0.car.path: path needs one [x, y, z] per stop, in stop order',
    );
    expect(structurePortalIssues(withCar())).toEqual([]);
  });
});
