import { readFileSync } from 'node:fs';
import type { AircraftInputData, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  type AircraftCockpitSession,
  applyAircraftControl,
  createAircraftVisual,
} from '../src/aircraft';
import {
  actionKeys,
  aircraftDeck,
  type ConsoleItem,
  type ConsoleLayoutItem,
  type ConsoleOnFootSubject,
  type ConsoleSubject,
  consoleJumpLabel,
  consoleOnFootStickTip,
  consoleUseLabel,
  itemTip,
  keyName,
  layoutConsole,
  onFootDeck,
  subjectButtons,
} from '../src/console';
import { DOOR_VIEW, PEDAL_LEAN, PEDAL_VIEW } from '../src/console/camera';
import {
  DOOR_HANDLE_SIGNAL,
  DOOR_HANDLE_SWING,
  kitCarPedals,
  kitDoorHandle,
  kitRudderPedals,
  kitToeBrakes,
} from '../src/console/kit';
import { createControlPart } from '../src/console/parts';
import { leanPedals, pedalLean } from '../src/console/pedals';
import { placeTip } from '../src/console/tooltip';
import { navigationInputProfiles, TouchLever } from '../src/navigation';

afterEach(() => vi.unstubAllGlobals());

describe('touch lever', () => {
  it('moves by thumb travel from where the thumb landed, never jumping', () => {
    const lever = new TouchLever({ travel: 100 });
    lever.press(50, 300, 0.4);
    expect(lever.value).toBe(0.4);
    expect(lever.drag(70, 300)).toBe(0.4);
    expect(lever.drag(50, 250)).toBeCloseTo(0.9);
    expect(lever.drag(50, 100)).toBe(1);
    expect(lever.release()).toBe(1);
    expect(lever.active).toBe(false);
  });
  it('slides sideways, springs back and settles on notches', () => {
    const rudder = new TouchLever({ axis: 'x', travel: 50, min: -1, max: 1, spring: 0 });
    rudder.press(0, 0, 0);
    expect(rudder.drag(25, 40)).toBeCloseTo(1);
    expect(rudder.release()).toBe(0);
    const flaps = new TouchLever({ travel: 100, detents: [0, 0.5, 1] });
    flaps.press(0, 0, 0);
    flaps.drag(0, -38);
    expect(flaps.release()).toBe(0.5);
  });
});

const phoneItems: ConsoleLayoutItem[] = [
  { id: 'stick', side: 'left', size: [160, 168], priority: 0 },
  { id: 'pedals', side: 'left', size: [124, 96], priority: 4, under: 'stick' },
  { id: 'throttle', side: 'right', size: [86, 160], priority: 1 },
  { id: 'gear', side: 'right', size: [62, 120], priority: 2 },
  { id: 'flaps', side: 'right', size: [62, 120], priority: 3 },
  { id: 'speed', side: 'middle', size: [84, 84], priority: 5 },
  { id: 'altitude', side: 'middle', size: [84, 84], priority: 5 },
  { id: 'engine', side: 'right', size: [52, 76], priority: 6 },
  { id: 'brakes', side: 'right', size: [60, 56], priority: 7 },
  { id: 'parking-brake', side: 'right', size: [52, 76], priority: 8 },
  { id: 'mixture', side: 'right', size: [58, 120], priority: 10, drawer: true },
  { id: 'propeller', side: 'right', size: [58, 120], priority: 11, drawer: true },
];

const overlaps = (
  rects: Map<string, { left: number; top: number; width: number; height: number }>,
) => {
  const all = [...rects];
  const found: string[] = [];
  for (const [i, [a, ra]] of all.entries())
    for (const [b, rb] of all.slice(i + 1))
      if (
        ra.left < rb.left + rb.width &&
        rb.left < ra.left + ra.width &&
        ra.top < rb.top + rb.height &&
        rb.top < ra.top + ra.height
      )
        found.push(`${a}/${b}`);
  return found;
};

describe('console layout', () => {
  it('keeps a landscape phone to one row: stick left, throttle at the edge, dials between', () => {
    const layout = layoutConsole({ width: 852, height: 393, items: phoneItems });
    expect(layout.size).toBe('phone');
    // The touch stick's box stays where it always was: 144 px, 24 px in from the corner.
    expect(layout.stick).toEqual({ side: 24, bottom: 24, size: 144 });
    expect(layout.rects.get('throttle')).toEqual({ left: 756, top: 225, width: 86, height: 160 });
    for (const rect of layout.rects.values()) expect(rect.top + rect.height).toBe(385);
    expect(layout.hidden).toEqual(['parking-brake', 'mixture', 'propeller']);
    expect(layout.drawer).toBe(true);
    expect(overlaps(layout.rects)).toEqual([]);
    expect(layout.height).toBe(176);
    const speed = layout.rects.get('speed');
    const pedals = layout.rects.get('pedals');
    expect(speed && pedals && speed.left > pedals.left + pedals.width).toBe(true);
    // In one row the pedals stand beside the stick, 4 px off.
    expect(pedals?.left).toBe(16 + 160 + 4);
  });
  it('opens the drawer as a row of its own above', () => {
    const layout = layoutConsole({ width: 852, height: 393, items: phoneItems, drawerOpen: true });
    expect(layout.hidden).toEqual([]);
    expect(layout.rects.get('mixture')?.top).toBeLessThan(217);
    expect(overlaps(layout.rects)).toEqual([]);
  });
  it('stacks two rows on a portrait phone and keeps the dials together', () => {
    const layout = layoutConsole({ width: 393, height: 852, items: phoneItems });
    expect(overlaps(layout.rects)).toEqual([]);
    expect(layout.height).toBeLessThan(852 / 2);
    expect(layout.rects.has('speed')).toBe(layout.rects.has('altitude'));
    expect(layout.rects.get('throttle')?.left).toBe(393 - 10 - 86);
  });
  it('shows a tablet everything a quarter larger', () => {
    const layout = layoutConsole({ width: 1180, height: 820, items: phoneItems });
    expect(layout.size).toBe('tablet');
    expect(layout.rects.get('throttle')?.width).toBe(108);
    expect(layout.rects.has('mixture')).toBe(true);
    expect(overlaps(layout.rects)).toEqual([]);
  });
  it('mirrors for the left hand and keeps clear of safe areas', () => {
    const layout = layoutConsole({
      width: 852,
      height: 393,
      items: phoneItems,
      mirror: true,
      insets: { left: 44, right: 44, bottom: 20 },
    });
    expect(layout.rects.get('stick')?.left).toBe(852 - 44 - 16 - 160);
    expect(layout.rects.get('throttle')?.left).toBe(44 + 10);
    expect(layout.stick.bottom).toBe(44);
  });
  it('stands the stick above the pedals once it takes two rows, as in a cockpit', () => {
    const layout = layoutConsole({ width: 430, height: 932, items: phoneItems });
    const stick = layout.rects.get('stick');
    const pedals = layout.rects.get('pedals');
    if (!stick || !pedals) throw new Error('stick and pedals placed');
    // The pedals in the bottom-left corner, the stick 4 px above them, centered over them and
    // narrowed to the touch stick's box, which follows it up.
    expect(pedals.top + pedals.height).toBe(932 - 8);
    expect(stick.top + stick.height).toBe(pedals.top - 4);
    expect(stick.left + stick.width / 2).toBe(pedals.left + pedals.width / 2);
    expect(stick.width).toBe(144);
    expect(layout.stick).toEqual({ side: 16, bottom: 8 + 96 + 4 + 16, size: 144 });
    // Everything else stands right of the column, and nothing more is hidden than beside it.
    for (const [id, rect] of layout.rects)
      if (id !== 'stick' && id !== 'pedals') expect(rect.left).toBeGreaterThanOrEqual(16 + 144 + 4);
    const beside = layoutConsole({
      width: 430,
      height: 932,
      items: phoneItems.map(({ under: _, ...item }) => item),
    });
    expect(layout.hidden).toEqual(beside.hidden);
    expect(overlaps(layout.rects)).toEqual([]);
    expect(layout.left).toBe(16 + 144);
  });
  it('rests a row above on what stands under it, not on the tallest part anywhere', () => {
    const layout = layoutConsole({ width: 430, height: 932, items: phoneItems });
    const throttle = layout.rects.get('throttle');
    if (!throttle) throw new Error('throttle placed');
    // The dials and the engine switch stand 4 px over the throttle (160 tall), not over the
    // stick's column (268).
    for (const id of ['speed', 'altitude', 'engine']) {
      const rect = layout.rects.get(id);
      expect(rect && rect.top + rect.height).toBe(throttle.top - 4);
    }
    // On a tablet a handle over the 150 px gear handle rests lower than one over the throttle.
    const tablet = layoutConsole({ width: 820, height: 1180, items: phoneItems });
    const gear = tablet.rects.get('gear');
    const mixture = tablet.rects.get('mixture');
    const brakes = tablet.rects.get('brakes');
    const big = tablet.rects.get('throttle');
    if (!gear || !mixture || !brakes || !big) throw new Error('tablet parts placed');
    expect(mixture.top + mixture.height).toBe(gear.top - 5);
    expect(brakes.top + brakes.height).toBe(big.top - 5);
    expect(tablet.hidden).toEqual([]);
    expect(overlaps(tablet.rects)).toEqual([]);
  });
  it('keeps the pedals beside the stick when stacking would cost a control that goes first', () => {
    const items = (priority: number): ConsoleLayoutItem[] => [
      { id: 'stick', side: 'left', size: [160, 168], priority: 0 },
      { id: 'throttle', side: 'right', size: [86, 160], priority: 1 },
      { id: 'pedals', side: 'left', size: [124, 96], priority: 4, under: 'stick' },
      { id: 'lever', side: 'right', size: [230, 60], priority },
    ];
    // A wide lever going before the pedals fits beside them in the second row, not past the
    // stick's column: the pedals stay above the stick.
    const first = layoutConsole({ width: 400, height: 860, items: items(2) });
    expect(first.hidden).toEqual([]);
    const stick = first.rects.get('stick');
    const pedals = first.rects.get('pedals');
    expect(stick && pedals && pedals.top + pedals.height <= stick.top).toBe(true);
    // Going after them, it waits behind the drawer and the pedals go under the stick.
    const after = layoutConsole({ width: 400, height: 860, items: items(6) });
    expect(after.hidden).toEqual(['lever']);
    const under = after.rects.get('pedals');
    const above = after.rects.get('stick');
    expect(under && above && above.top + above.height <= under.top).toBe(true);
  });
});

/** A model laid out as the P-51's runtime GLB: the parts the console lifts, by the same names. */
function p51Model(): THREE.Object3D {
  const box = (name: string, size: [number, number, number], at: [number, number, number]) => {
    // Segmented: a dozen-triangle box is a placeholder the console replaces with its kit's.
    const geometry = new THREE.BoxGeometry(...size, 2, 2, 2);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
    mesh.name = name;
    mesh.position.set(...at);
    return mesh;
  };
  const group = (name: string, at: [number, number, number] = [0, 0, 0], control?: object) => {
    const node = new THREE.Group();
    node.name = name;
    node.position.set(...at);
    if (control) node.userData.aircraftControl = control;
    return node;
  };
  const root = group('P-51D-Mustang');
  const tilt = new THREE.Quaternion(-0.1132, 0, 0, 0.9936).normalize();
  const cockpit = group('cockpit', [0, 0.103, 0]);
  cockpit.quaternion.copy(tilt);
  const stick = group('control-stick', [0, 1.39, 0.25]);
  stick.add(box('stick-shaft', [0.02, 0.32, 0.02], [0, 0.16, 0]));
  const quadrant = group('throttle-quadrant', [0.37, 1.72, 0.21]);
  quadrant.add(box('quadrant-case', [0.085, 0.115, 0.29], [0, 0, 0]));
  const levers: [string, number][] = [
    ['power', 0],
    ['propeller', -0.65],
    ['mixture', -0.65],
  ];
  for (const [index, [action, offset]] of levers.entries()) {
    const lever = group(`engine-control-${index}`, [-0.008, 0.03, 0.09 - index * 0.083], {
      action,
      motion: { property: 'rotation', axis: 'x', scale: 0.65, offset },
    });
    lever.add(box(`engine-lever-${index}`, [0.01, 0.1, 0.01], [-0.017, 0.05, 0.02]));
    quadrant.add(lever);
  }
  for (const side of [-1, 1]) {
    const pedal = group(`rudder-control-${side}`, [0, 0, 0], {
      action: 'yaw',
      // Bound backwards on purpose (as the P-51 was until 2026-11-19): left pedal forward for
      // right rudder, so the console's own check has something to correct.
      motion: { property: 'position', axis: 'z', scale: side * 0.035 },
    });
    pedal.add(box(`pedal-link-${side}`, [0.018, 0.018, 0.14], [side * 0.145, 1.36, 0.39]));
    pedal.add(box(`rudder-pedal-${side}`, [0.16, 0.12, 0.025], [side * 0.145, 1.42, 0.465]));
    cockpit.add(pedal);
  }
  cockpit.add(stick, quadrant);
  const kit = group('flight-controls', [0, 0.103, 0]);
  kit.quaternion.copy(tilt);
  for (const [action, axis, scale] of [
    ['gear', 'y', -0.025],
    ['flaps', 'y', 0.025],
    ['engine', 'x', -0.5],
  ] as const) {
    const control = group(`flight-${action}-common`, [-0.2, 1.47, 0.46], {
      action,
      motion: { property: axis === 'x' ? 'rotation' : 'position', axis, scale },
    });
    control.add(box(`flight-${action}-common-moving`, [0.03, 0.02, 0.03], [0, 0, -0.03]));
    kit.add(control);
  }
  root.add(cockpit, kit);
  return root;
}

const p51 = (
  Object.values(
    JSON.parse(
      readFileSync(
        new URL(
          '../../../content/entities/source/aircraft/p-51/entity.types.json',
          import.meta.url,
        ),
        'utf8',
      ),
    ).types as Record<string, { components: { aircraft: { spec: AircraftSpec } } }>,
  )[0] as { components: { aircraft: { spec: AircraftSpec } } }
).components.aircraft.spec;

function flying(grounded: boolean, spec: AircraftSpec = p51) {
  const model = p51Model();
  const visual = createAircraftVisual(model, spec);
  const air: { input: AircraftInputData; state: AircraftStateData } = {
    input: {
      power: 0.4,
      pitch: 0,
      roll: 0,
      yaw: 0,
      engine: true,
      gear: true,
      flaps: 0,
      brake: false,
    },
    state: { grounded, engines: {}, velocity: [0, 0, 0] } as unknown as AircraftStateData,
  };
  const session = (): AircraftCockpitSession => ({
    id: 'p51',
    cockpit: visual.cockpit,
    spec,
    input: air.input,
    state: air.state,
    change: (change) => {
      air.input = applyAircraftControl(air.input, change, spec, air.state);
    },
    release: () => {},
  });
  const actions = new Map<string, number>();
  const items = aircraftDeck(
    { kind: 'aircraft', visual, spec, session },
    { setAction: (action, value) => actions.set(action, value), mirror: false },
  );
  return { model, visual, air, items, actions };
}

const item = (items: ConsoleItem[], id: string): ConsoleItem => {
  const found = items.find((entry) => entry.id === id);
  if (!found) throw new Error(`No ${id}`);
  return found;
};
/** How far from the camera the middles of a pad's top and bottom edges are (+Y its own up). */
const edgeDistances = (pad: THREE.Object3D, camera: THREE.Camera) => {
  pad.updateWorldMatrix(true, false);
  const at = (y: number): number =>
    camera
      .getWorldPosition(new THREE.Vector3())
      .distanceTo(pad.localToWorld(new THREE.Vector3(0, y, 0)));
  return { top: at(0.06), bottom: at(-0.06) };
};
const names = (scene: THREE.Object3D): Set<string> => {
  const found = new Set<string>();
  scene.traverse((node) => found.add(node.name));
  return found;
};

describe('aircraft deck', () => {
  it('gives the P-51 its own stick, pedals and throttle, and kit gear and flap handles', () => {
    const { items } = flying(false);
    expect(items.map((entry) => entry.id)).toEqual([
      'stick',
      'pedals',
      'throttle',
      'gear',
      'flaps',
      'engine',
      'parking-brake',
      'brakes',
      'mixture',
      'propeller',
    ]);
    const throttle = names(item(items, 'throttle').part?.().scene ?? new THREE.Object3D());
    expect(throttle.has('engine-control-0')).toBe(true);
    expect(throttle.has('engine-control-1')).toBe(false);
    const pedals = names(item(items, 'pedals').part?.().scene ?? new THREE.Object3D());
    expect(pedals.has('rudder-pedal-1')).toBe(true);
    // The linkage rods stood in front of the pads; the pads are what reads as pedals.
    expect(pedals.has('pedal-link-1')).toBe(false);
    // The bolted-on module's plungers are not the handles: the kit's are drawn instead.
    const gear = names(item(items, 'gear').part?.().scene ?? new THREE.Object3D());
    expect(gear.has('flight-gear-common')).toBe(false);
  });
  it("shows a glass cockpit's speed and altitude scales, redrawn as they repaint", () => {
    // A 2D context that accepts any call: what it paints is aircraft-displays.test.ts's to check.
    const context = new Proxy({} as Record<string, unknown>, {
      get: (target, name: string) =>
        name in target
          ? target[name]
          : name === 'measureText'
            ? () => ({ width: 6 })
            : () => ({ addColorStop: () => undefined }),
    });
    vi.stubGlobal(
      'OffscreenCanvas',
      class {
        getContext = () => context;
      },
    );
    const { visual, air, items } = flying(false, {
      ...p51,
      visual: {
        ...p51.visual,
        displays: [
          {
            page: 'pfd',
            style: 'garmin',
            center: [0, 1.5, 1],
            normal: [0, 0, -1],
            size: [0.2, 0.15],
          },
        ],
      },
    });
    const parts = ['speed', 'altitude'].map((id) => item(items, id).part?.());
    visual.update(air.state, air.input, 1000, { airspeed: 60 }, 0);
    for (const part of parts) {
      expect(part?.pose({})).toBe(true);
      // Nothing in the picture moves, so only the repaint says to draw it again.
      expect(part?.pose({})).toBe(true);
      part?.dispose();
    }
  });
  it('lifts a part from its rest pose, wherever the live part stands, and moves it as the cockpit does', () => {
    const { model, visual, items } = flying(false);
    visual.update(
      {
        grounded: false,
        engines: {},
        velocity: [0, 0, 0],
        rpm: 1,
        rotorAngle: 0,
      } as unknown as AircraftStateData,
      { power: 1, pitch: 1, roll: 0, yaw: 0, engine: true, gear: true, flaps: 0, brake: false },
      600,
    );
    // The P-51's cockpit tilts its stick aft for nose up.
    expect(model.getObjectByName('control-stick')?.rotation.x).toBeCloseTo(-0.22);
    const part = item(items, 'stick').part?.();
    if (!part) throw new Error('No stick');
    const copy = part.scene.getObjectByName('control-stick');
    expect(copy?.rotation.x).toBe(0);
    expect(part.pose({ pitchInput: 0, rollInput: 0 })).toBe(true);
    expect(part.pose({ pitchInput: 0, rollInput: 0 })).toBe(false);
    expect(part.pose({ pitchInput: 1, rollInput: 0 })).toBe(true);
    // Nose up tilts the copy aft too (the documented convention), so a thumb pushing forward
    // sees the stick go forward.
    // 13 degrees of travel, drawn at about 18 so a full push reads.
    expect(copy?.rotation.x).toBeCloseTo(-0.32);
    part.pose({ pitchInput: 0, rollInput: 1 });
    // Right bank tilts it toward -X: positive about +Z.
    expect(copy?.rotation.z).toBeCloseTo(0.32);
  });
  it('pushes the right pedal forward for right rudder, whichever way the model binds it', () => {
    const { items } = flying(false);
    const part = item(items, 'pedals').part?.();
    if (!part) throw new Error('No pedals');
    const right = part.scene.getObjectByName('rudder-control--1');
    const left = part.scene.getObjectByName('rudder-control-1');
    if (!right || !left) throw new Error('No pads');
    const rest = [right.position.z, left.position.z] as const;
    part.pose({ yawInput: 1 });
    expect(right.position.z).toBeGreaterThan(rest[0] + 0.01);
    expect(left.position.z).toBeLessThan(rest[1] - 0.01);
    expect(right.position.x).toBeCloseTo(0);
  });
  it('stands the pedals leaning away: the top of each pad is its far edge', () => {
    const { model, items } = flying(false);
    const part = item(items, 'pedals').part?.();
    const pad = part?.scene.getObjectByName('rudder-pedal-1');
    if (!part || !pad) throw new Error('No pad');
    part.pose({ yawInput: 0 });
    // The model's own pad is upright, so the view from above would show its top edge nearer.
    expect(edgeDistances(pad, part.camera).bottom).toBeLessThan(
      edgeDistances(pad, part.camera).top,
    );
    expect(pedalLean(pad)).toBeCloseTo(PEDAL_LEAN);
    // Leaned about its middle, in the copy only.
    const live = model.getObjectByName('rudder-pedal-1');
    if (!live) throw new Error('No live pad');
    const frame = model.getObjectByName('cockpit') as THREE.Object3D;
    const middle = (node: THREE.Object3D): THREE.Vector3 =>
      new THREE.Box3().setFromObject(node, true).getCenter(new THREE.Vector3());
    expect(middle(pad).distanceTo(frame.worldToLocal(middle(live)))).toBeLessThan(0.02);
    expect(pedalLean(live)).not.toBeCloseTo(PEDAL_LEAN, 1);
  });
  it('works the throttle, refuses the gear on the ground, and settles flaps on notches', () => {
    const ground = flying(true);
    const throttle = item(ground.items, 'throttle').zone;
    if (throttle?.kind !== 'lever') throw new Error('No throttle lever');
    throttle.change?.(0.9);
    expect(ground.air.input.power).toBeCloseTo(0.9);
    const gear = item(ground.items, 'gear').zone;
    if (gear?.kind !== 'lever') throw new Error('No gear handle');
    gear.release?.(0);
    expect(ground.air.input.gear).toBe(true);
    expect(item(ground.items, 'gear').overrides?.(performance.now())).toBeDefined();
    const air = flying(false);
    const handle = item(air.items, 'gear').zone;
    if (handle?.kind !== 'lever') throw new Error('No gear handle');
    handle.release?.(0);
    expect(air.air.input.gear).toBe(false);
    const flaps = item(air.items, 'flaps').zone;
    if (flaps?.kind !== 'lever') throw new Error('No flap lever');
    flaps.release?.(0.5);
    expect(air.air.input.flaps).toBe(0.5);
  });
  it('slides the rudder through the navigation actions and centers it', () => {
    const { items, actions } = flying(false);
    const pedals = item(items, 'pedals').zone;
    if (pedals?.kind !== 'lever') throw new Error('No pedals');
    pedals.change?.(0.6);
    expect(actions.get('nav-yaw-right')).toBeCloseTo(0.6);
    expect(actions.get('nav-yaw-left')).toBe(0);
    pedals.release?.(0);
    expect(actions.get('nav-yaw-right')).toBe(0);
  });
});

describe('pedals', () => {
  /** A copy of `pedal` as the lift makes it: under a proxy for its parent, beneath the root. */
  const lifted = (pedal: THREE.Object3D) => {
    const root = new THREE.Group();
    const proxy = new THREE.Group();
    proxy.position.set(0.2, 1.3, 3.6);
    proxy.rotation.set(0.23, 0, 0);
    proxy.add(pedal);
    root.add(proxy);
    root.updateMatrixWorld(true);
    return root;
  };
  const plate = (size: [number, number, number], tilt: number): THREE.Object3D => {
    const pedal = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size));
    // Upright in the cockpit plus `tilt`, under the proxy's own tilt.
    mesh.rotation.x = tilt - 0.23;
    pedal.add(mesh);
    return pedal;
  };
  it('measures a pad by its broad face, however it was built', () => {
    for (const [size, tilt, lean] of [
      [[0.12, 0.14, 0.025], 0, 0],
      [[0.12, 0.14, 0.025], -0.28, -0.28],
      [[0.16, 0.12, 0.025], 0.28, 0.28],
      // A board lying flat, its tread on top, and one leaning past flat.
      [[0.19, 0.08, 0.13], 0, Math.PI / 2],
      [[0.19, 0.08, 0.13], 0.2, 0.2 + Math.PI / 2],
    ] as [[number, number, number], number, number][]) {
      const pedal = plate(size, tilt);
      lifted(pedal);
      expect(pedalLean(pedal), `${size} at ${tilt}`).toBeCloseTo(lean);
    }
  });
  it('turns pads, boards and tubes to one lean about their middles', () => {
    const tube = new THREE.Group();
    // A helicopter's: a bar across, on an arm running down and forward to the floor.
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8).rotateZ(1.5708));
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.134, 8));
    arm.position.set(0, -0.045, 0.05);
    arm.rotation.x = -Math.atan2(0.1, 0.09);
    tube.add(bar, arm);
    for (const pedal of [
      plate([0.12, 0.14, 0.025], 0),
      plate([0.12, 0.14, 0.025], -0.28),
      plate([0.12, 0.2, 0.025], 0.45),
      plate([0.19, 0.08, 0.13], 0),
      tube,
    ]) {
      const root = lifted(pedal);
      const middle = () =>
        new THREE.Box3().setFromObject(pedal, true).getCenter(new THREE.Vector3());
      const before = middle();
      leanPedals(root);
      root.updateMatrixWorld(true);
      expect(pedalLean(pedal)).toBeCloseTo(PEDAL_LEAN);
      if (pedal !== tube) expect(middle().distanceTo(before)).toBeLessThan(1e-6);
      expect(pedal.scale.x).toBeCloseTo(1);
    }
  });
  it('leans by well over the angle the console looks down at, yet nearer upright than flat', () => {
    const { x, y, z } = PEDAL_VIEW.direction;
    expect(PEDAL_LEAN - Math.atan2(y, Math.hypot(x, z))).toBeGreaterThan(0.25);
    expect(PEDAL_LEAN).toBeLessThan(Math.PI / 4);
  });
  it('draws the kit pedals leaning away too, further when pressed', () => {
    const rudder = kitRudderPedals();
    rudder.pose({ yawInput: 0 });
    rudder.root.updateMatrixWorld(true);
    for (const pad of rudder.moving) expect(pedalLean(pad)).toBeCloseTo(PEDAL_LEAN);
    const car = kitCarPedals();
    car.pose({ throttle: 0 }, 1);
    car.root.updateMatrixWorld(true);
    const [accelerator, brake] = car.moving as [THREE.Object3D, THREE.Object3D];
    expect(pedalLean(accelerator)).toBeCloseTo(PEDAL_LEAN);
    expect(pedalLean(brake)).toBeGreaterThan(PEDAL_LEAN + 0.2);
  });
  it('gives an airplane toe brakes held like the car brake pedal, tipping forward when pressed', () => {
    const { items } = flying(false);
    const brakes = item(items, 'brakes');
    expect(brakes.button).toBeUndefined();
    expect(brakes.zone).toEqual({ kind: 'hold', action: 'nav-jump' });
    const toes = kitToeBrakes();
    const tops = (): number[] => {
      toes.root.updateMatrixWorld(true);
      // The forward reach (+Z) of each toe plate's top edge.
      return toes.moving.map((toe) => toe.localToWorld(new THREE.Vector3(0, 0.06, 0)).z);
    };
    toes.pose({ brake: 0 });
    const rest = tops();
    toes.pose({ brake: 0 }, 1);
    const pressed = tops();
    expect(rest).toHaveLength(2);
    for (const [index, z] of pressed.entries())
      expect(z).toBeGreaterThan((rest[index] as number) + 0.01);
    // The wheel brakes held from a key press them too.
    toes.pose({ brake: 1 });
    expect(tops()).toEqual(pressed);
  });
});

describe("a host's door handle", () => {
  const armOf = (handle: ReturnType<typeof kitDoorHandle>): THREE.Object3D => {
    const [arm] = handle.moving;
    if (!arm) throw new Error('no arm');
    return arm;
  };
  const boundsAt = (handle: ReturnType<typeof kitDoorHandle>, pulled: number): THREE.Box3 => {
    handle.pose({}, pulled);
    handle.root.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(armOf(handle));
  };
  it('runs its lever to the right and swings it down about the rose when pulled', () => {
    const handle = kitDoorHandle('Get out');
    const rest = boundsAt(handle, 0);
    // +X is the operator's left: the lever runs to their right, a little over a decimetre.
    expect(rest.min.x).toBeLessThan(-0.1);
    expect(rest.max.x).toBeLessThan(0.03);
    const pulled = boundsAt(handle, 1);
    expect(pulled.min.y).toBeLessThan(rest.min.y - 0.02);
    // Where no thumb previews it, its reading works it.
    handle.pose({ [DOOR_HANDLE_SIGNAL]: 1 });
    expect(armOf(handle).rotation.z).toBeCloseTo(DOOR_HANDLE_SWING);
    handle.pose({}, 4);
    expect(armOf(handle).rotation.z).toBeCloseTo(DOOR_HANDLE_SWING);
    handle.dispose();
  });
  it('is drawn wider than tall, its swing included, and plain where there is no canvas to letter', () => {
    const kit = kitDoorHandle('Get out');
    // No 2D canvas here: no lettering, and nothing thrown.
    let meshes = 0;
    kit.root.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) meshes++;
    });
    expect(meshes).toBe(4);
    const part = createControlPart({
      id: 'host:get-out',
      root: kit.root,
      pose: kit.pose,
      moving: kit.moving,
      view: DOOR_VIEW,
      samples: [{}, { [DOOR_HANDLE_SIGNAL]: 1 }],
      dispose: kit.dispose,
    });
    expect(part.aspect).toBeGreaterThan(1.5);
    expect(part.aspect).toBeLessThan(2.4);
    part.dispose();
  });
});

describe('on foot', () => {
  it('is the plain stick with jump and use, or up and down for a free camera', () => {
    expect(onFootDeck({ kind: 'walk' }).map((entry) => entry.id)).toEqual(['stick', 'jump', 'use']);
    expect(onFootDeck({ kind: 'free' }).map((entry) => entry.id)).toEqual(['stick', 'up', 'down']);
    expect(onFootDeck({ kind: 'walk' })[0]?.part).toBeUndefined();
  });
  it('runs a walker pushed to the top of the stick, as Shift does; a free camera has no run', () => {
    const tip = (kind: 'walk' | 'free') => itemTip(onFootDeck({ kind })[0] as ConsoleItem);
    expect(tip('walk')?.hint).toMatch(/run/);
    expect(tip('walk')?.actions).toContain('nav-sprint');
    expect(tip('free')?.actions).not.toContain('nav-sprint');
  });
  it('names the Use button after what it would do, and Use otherwise', () => {
    const use = (subject: ConsoleOnFootSubject) =>
      onFootDeck(subject).find((entry) => entry.id === 'use')?.button?.label;
    expect(use({ kind: 'walk' })).toBe('Use');
    expect(use({ kind: 'walk', use: 'Departures' })).toBe('Departures');
    expect(use({ kind: 'walk', use: '  ' })).toBe('Use');
    expect(consoleUseLabel({ kind: 'walk', use: 'Check in' })).toBe('Check in');
  });
  it('swims on the stick and climbs out on Jump while afloat; a wader still walks and jumps', () => {
    const deck = (water?: 'wading' | 'swimming') =>
      onFootDeck({ kind: 'walk', ...(water !== undefined ? { water } : {}) });
    const tip = (water?: 'wading' | 'swimming') => itemTip(deck(water)[0] as ConsoleItem);
    const jump = (water?: 'wading' | 'swimming') =>
      deck(water).find((entry) => entry.id === 'jump')?.button;
    expect(tip('swimming')?.hint).toMatch(/swim/);
    expect(tip('swimming')?.actions).toContain('nav-sprint');
    expect(tip('wading')?.hint).toMatch(/walk/);
    expect(jump('swimming')).toMatchObject({ label: 'Climb out', action: 'nav-jump' });
    expect(jump('swimming')?.hint).toBeTruthy();
    expect(jump('wading')?.label).toBe('Jump');
    expect(jump()?.label).toBe('Jump');
    expect(consoleJumpLabel({ kind: 'walk', water: 'swimming' }).label).toBe('Climb out');
    expect(consoleOnFootStickTip({ kind: 'free' }).actions).not.toContain('nav-sprint');
  });
  it('offers the view and leaving at the top when mounted, the view on foot, nothing when free', () => {
    const actions = (subject: ConsoleSubject) => subjectButtons(subject).map((b) => b.action);
    expect(actions({ kind: 'vehicle' } as ConsoleSubject)).toEqual(['nav-view', 'nav-interact']);
    expect(actions({ kind: 'aircraft' } as ConsoleSubject)).toEqual(['nav-view', 'nav-interact']);
    expect(actions({ kind: 'walk' })).toEqual(['nav-view']);
    expect(actions({ kind: 'free' })).toEqual([]);
  });
});

describe('tooltips', () => {
  const profiles = navigationInputProfiles();
  /** The keys a tooltip lists for an item, in a profile. */
  const keysOf = (entry: ConsoleItem, profile: keyof typeof profiles): string[] =>
    actionKeys(profiles[profile].bindings, itemTip(entry)?.actions ?? []);

  it('names every control of the P-51 and the keys that work it in the cockpit', () => {
    const { items } = flying(false);
    for (const entry of items) expect(itemTip(entry)?.label, entry.id).toBeTruthy();
    const tip = (id: string) => itemTip(item(items, id));
    expect(tip('stick')?.label).toBe('Stick');
    expect(tip('throttle')).toMatchObject({ label: 'Throttle', hint: 'Drag up for more power' });
    expect(tip('pedals')?.label).toBe('Rudder pedals');
    expect(keysOf(item(items, 'stick'), 'pilot')).toEqual(['W', 'A', 'S', 'D']);
    expect(keysOf(item(items, 'throttle'), 'pilot')).toEqual(['Z', 'C']);
    expect(keysOf(item(items, 'pedals'), 'pilot')).toEqual(['Q', 'E']);
    expect(keysOf(item(items, 'gear'), 'pilot')).toEqual(['G']);
    expect(keysOf(item(items, 'flaps'), 'pilot')).toEqual(['F']);
    expect(keysOf(item(items, 'engine'), 'pilot')).toEqual(['I']);
    expect(tip('brakes')).toMatchObject({ label: 'Brakes', actions: ['nav-jump'] });
    expect(keysOf(item(items, 'brakes'), 'pilot')).toEqual(['Space']);
    // No key works the parking brake or the mixture: their tooltips list none.
    expect(keysOf(item(items, 'parking-brake'), 'pilot')).toEqual([]);
    expect(keysOf(item(items, 'mixture'), 'pilot')).toEqual([]);
  });
  it('names the controls on foot and the buttons at the top', () => {
    for (const kind of ['walk', 'free'] as const)
      for (const entry of onFootDeck({ kind })) expect(itemTip(entry)?.label).toBeTruthy();
    const [view, leave] = subjectButtons({ kind: 'aircraft' } as ConsoleSubject);
    expect(view?.label).toBe('Change view');
    expect(actionKeys(profiles.drive.bindings, [view?.action ?? ''])).toEqual(['V']);
    expect(actionKeys(profiles.drive.bindings, [leave?.action ?? ''])).toEqual(['R']);
  });
  it('follows remapped keys and names codes as their keycaps read', () => {
    const bindings = { ...profiles.pilot.bindings, KeyC: 'unused', KeyX: 'nav-throttle-up' };
    expect(actionKeys(bindings, ['nav-throttle-down', 'nav-throttle-up'])).toEqual(['Z', 'X']);
    expect(actionKeys({ ShiftLeft: 'a', ShiftRight: 'b' }, ['a', 'b'])).toEqual(['Shift']);
    expect(
      [
        'ArrowUp',
        'Space',
        'Digit3',
        'Numpad4',
        'NumpadAdd',
        'ControlLeft',
        'Mouse0',
        'F5',
        'Foo',
      ].map(keyName),
    ).toEqual(['↑', 'Space', '3', 'Num 4', 'Num +', 'Ctrl', 'Mouse 1', 'F5', 'Foo']);
  });
  it('sits centered above its control, below it at the top, and inside the layer', () => {
    const bounds = { width: 800, height: 400 };
    const size = { width: 120, height: 40 };
    expect(placeTip({ left: 300, top: 250, width: 80, height: 120 }, size, bounds)).toEqual({
      left: 280,
      top: 202,
    });
    expect(placeTip({ left: 744, top: 12, width: 44, height: 44 }, size, bounds)).toEqual({
      left: 672,
      top: 64,
    });
    expect(placeTip({ left: 0, top: 250, width: 40, height: 120 }, size, bounds).left).toBe(8);
  });
});
