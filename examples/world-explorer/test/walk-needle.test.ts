// The Space Needle's elevator on the real model: the placement's portal data, the imported runtime
// levels and the real walker, as the Earth view and this explorer drive them (portals.ts).
import { readFile } from 'node:fs/promises';
import { WalkCollision, WalkController } from '@bendyline/molen-client/navigation';
import { type EarthPortalScene, EarthPortals } from '@bendyline/molen-earth/client';
import type { WorldgenStructureFrame } from '@bendyline/molen-worldgen-earth/client';
import type { StructurePlacement } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';

const root = new URL('../../../', import.meta.url);
const OBS = 158.5;
const STEP = 1 / 30;

async function level(name: 'skyline' | 'district' | 'street'): Promise<THREE.Object3D> {
  const bytes = await readFile(
    new URL(`content/worldgen/assets/places/c2/c22/space-needle/model.${name}.glb`, root),
  );
  const loader = new GLTFLoader();
  // Geometry is under test; headless Node has no image element.
  loader.register(() => ({
    name: 'test-no-textures',
    loadTexture: async () => new THREE.Texture(),
  }));
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  return scene;
}

let placement: StructurePlacement;
let street: THREE.Object3D;
let skyline: THREE.Object3D;

beforeAll(async () => {
  placement = JSON.parse(
    await readFile(
      new URL('content/earth/source/placements/c2/c22/seattle.space-needle.json', root),
      'utf8',
    ),
  );
  [street, skyline] = await Promise.all([level('street'), level('skyline')]);
});

/** The Needle placed at the origin on flat ground at 0, as placeStructures draws it. */
function needle() {
  const world = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.BoxGeometry(400, 2, 400));
  ground.position.y = -1;
  world.add(ground);
  const model = new THREE.Group();
  model.name = 'structure:seattle.space-needle';
  model.add(street.clone());
  world.add(model);
  world.updateMatrixWorld(true);
  const lod = { name: 'street' };
  const frame = (): WorldgenStructureFrame => ({
    entry: placement,
    position: [0, 0, 0],
    heading: placement.heading ?? 0,
    scale: [1, 1, 1],
    lod: lod.name,
    drawn: true,
    distance: 0,
  });
  const scene: EarthPortalScene = {
    root: world,
    frames: (x, z, radius) => (Math.hypot(x, z) <= radius ? [frame()] : []),
    groundHeight: () => 0,
    pin: () => () => {},
  };
  const portals = new EarthPortals();
  portals.bind(scene);
  const walker = new WalkController();
  const collision = new WalkCollision();
  /** Step the portals and the walker; `steer` gives each step's input from the feet. */
  const run = (
    seconds: number,
    steer: (feet: THREE.Vector3) => {
      yaw: number;
      forward?: number;
      sprint?: boolean;
      jump?: boolean;
    } = () => ({
      yaw: 0,
      forward: 0,
    }),
  ): void => {
    for (let t = 0; t < seconds; t += STEP) {
      const trip = portals.update(STEP, walker);
      if (trip?.kind === 'arrived') collision.invalidate();
      if (trip?.kind === 'hold') continue;
      collision.update(world, walker.feet.x, walker.feet.z);
      const input = steer(walker.feet);
      walker.update(
        STEP,
        {
          forward: input.forward ?? 1,
          right: 0,
          yaw: input.yaw,
          sprint: input.sprint ?? false,
          jump: input.jump ?? false,
        },
        collision,
        () => 0,
      );
    }
  };
  const radius = (): number => Math.hypot(walker.feet.x, walker.feet.z);
  const swap = (next: THREE.Object3D, name: string): void => {
    model.clear();
    model.add(next.clone());
    world.updateMatrixWorld(true);
    lod.name = name;
    collision.invalidate();
  };
  return { world, portals, walker, collision, run, radius, swap };
}

/** Seconds a lift trip takes: the cab ridden in view (the portal's `car`), then shade and arrival. */
function trip(): number {
  return (placement.portals?.[0]?.car?.seconds ?? 0) + 2;
}

/** Up from the entrance: the walker in front of the north lift door on the observation level. */
function upTop() {
  const view = needle();
  const [x, , z] = placement.portals?.[0]?.stops[0]?.position as [number, number, number];
  view.walker.stand(x, 0, z);
  expect(view.portals.reach(view.walker.feet)?.to.title).toBe('Observation level');
  expect(view.portals.use(view.walker.feet)).toBe(true);
  view.run(trip(), () => ({ yaw: 0, forward: 0 }));
  return view;
}

describe('Space Needle elevator', () => {
  it('takes the walker from the north entrance up to the observation room, facing out', () => {
    const { walker, portals } = upTop();
    expect(portals.transit).toBeUndefined();
    expect(portals.standingOn).toBe('seattle.space-needle/observation');
    expect(walker.grounded).toBe(true);
    expect(walker.feet.y).toBeCloseTo(OBS, 1);
    expect(walker.feet.x).toBeCloseTo(0, 3);
    expect(walker.feet.z).toBeCloseTo(-3, 3);
    // Back down is the same lift.
    expect(portals.reach(walker.feet)?.to.title).toBe('Ground level');
  });

  it('walks out through a doorway and round the open deck behind the barrier', () => {
    const { walker, run, radius } = upTop();
    // North, out of the room through the doorway straight ahead of the lift, to mid-deck.
    run(6, (feet) => ({
      yaw: -Math.PI / 2,
      forward: Math.hypot(feet.x, feet.z) < 15.6 ? 1 : 0,
      sprint: true,
    }));
    expect(radius()).toBeGreaterThan(15);
    expect(walker.feet.y).toBeCloseTo(OBS, 1);
    // Once round the ring, holding the middle of the deck.
    const start = Math.atan2(walker.feet.z, walker.feet.x);
    let turned = 0;
    let last = start;
    let lowest = Infinity;
    let range = [Infinity, -Infinity];
    run(40, (feet) => {
      const theta = Math.atan2(feet.z, feet.x);
      turned += Math.atan2(Math.sin(theta - last), Math.cos(theta - last));
      last = theta;
      const r = Math.hypot(feet.x, feet.z);
      lowest = Math.min(lowest, feet.y);
      range = [Math.min(range[0] as number, r), Math.max(range[1] as number, r)];
      const correction = Math.max(-0.6, Math.min(0.6, 0.6 * (r - 15.6)));
      return { yaw: theta + Math.PI / 2 + correction, sprint: true };
    });
    expect(turned).toBeGreaterThan(Math.PI * 2);
    expect(lowest).toBeGreaterThan(OBS - 0.1);
    expect(range[0]).toBeGreaterThan(13.7);
    expect(range[1]).toBeLessThan(17.3);
  });

  it('keeps the walker inside the barrier and the room glass, jumping or not', () => {
    const { walker, run, radius } = upTop();
    run(6, (feet) => ({
      yaw: -Math.PI / 2,
      forward: Math.hypot(feet.x, feet.z) < 15.6 ? 1 : 0,
      sprint: true,
    }));
    // Sprinting and jumping straight out at the barrier, all round.
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      run(3, (feet) => ({ yaw: a, sprint: true, jump: Math.round(feet.y * 10) % 2 === 0 }));
      expect(radius()).toBeLessThan(17.6);
      expect(walker.feet.y).toBeGreaterThan(OBS - 0.1);
    }
    // Inside, the glass between the doorways is solid: from the lift, 60° east of north, the way
    // meets it at an azimuth of about 294°, clear of the doorway at 270° and the bench at 330°.
    const inside = upTop();
    inside.run(6, () => ({ yaw: -Math.PI / 3, sprint: true }));
    expect(inside.radius()).toBeLessThan(13.7);
    expect(inside.radius()).toBeGreaterThan(13);
    expect(inside.walker.feet.y).toBeCloseTo(OBS, 1);
  });

  it('holds the walker up when the model falls back to its skyline level', () => {
    const { walker, run, swap, portals } = upTop();
    swap(skyline, 'skyline');
    run(3, () => ({ yaw: -Math.PI / 2, sprint: true, jump: true }));
    expect(walker.feet.y).toBeGreaterThan(OBS - 0.1);
    expect(portals.standingOn).toBe('seattle.space-needle/observation');
  });

  it('takes the walker back down to the entrance', () => {
    const { walker, portals, run } = upTop();
    expect(portals.use(walker.feet)).toBe(true);
    run(trip(), () => ({ yaw: 0, forward: 0 }));
    expect(portals.transit).toBeUndefined();
    expect(portals.standingOn).toBeUndefined();
    expect(walker.feet.y).toBeCloseTo(0, 1);
    expect(Math.hypot(walker.feet.x, walker.feet.z + 22.5)).toBeLessThan(0.01);
  });
});
