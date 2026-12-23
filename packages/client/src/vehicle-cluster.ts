/**
 * A driven car's instrument cluster, live: a speedometer numbered in the reader's units on the
 * driver's left and a working tachometer on the right, their needles turned by the host.
 *
 * The road generators draw a cluster's dials as round faces (`panelTools().gauge`: a disc,
 * thirteen tick bars, a printed pointer and a readout window) without numerals, and give one of
 * them a live needle, `speed-needle`, which the interior's `speed` binding turns; the dial beside
 * it (a tachometer on most cars) never moves. A digital cluster prints a dial on its driver
 * display with the same needle over it, and many modern ones only abstract arcs on a display with
 * no needle at all. `findVehicleCluster` reads these from the loaded model, anchored on the needle
 * where there is one:
 * - `dials`: the round faces about the needle, found as fans of 20 or more triangles about one
 *   centre (a generator's disc), the frontmost at each centre being the face. The speedometer's
 *   lies under the needle. Dials of its size beside it make a row: the speedometer goes to the
 *   leftmost and the tachometer to the rightmost (the needle's dial was the right one on most
 *   cars). Otherwise the largest smaller dial, at least 0.6 of its size, takes the tachometer (a
 *   CTS's or an Element's, beside a large speedometer). Alone, it is the speedometer only.
 * - `screen`: no dial lies under the needle, so the display it sweeps (a digital cluster's) is
 *   taken instead and drawn as a pair of dials; without a needle, the largest display straight
 *   ahead of the driver (at least 12 by 5 cm; within 15 cm of the eye's line across) is. A car
 *   with neither (a centre screen only, as a Model 3) has no cluster.
 *
 * `createVehicleClusterGauges` lays the gauges on. Over each dial goes a slab as deep as the
 * printed marks stand, so it covers them, with a painted face (numerals, minor ticks, the units,
 * a red zone), a needle and a readout window in front: the speed in digits on the speedometer,
 * the gear on the tachometer. Over a digital cluster's display goes a live screen
 * (`createVehicleScreen`), painted at most 30 times a second. While they are on, the model's own
 * needle is hidden; `dispose()` takes them off and shows it again.
 *
 * Scales: `speedometerDial` numbers a speedometer as the console kit's (`speedometerScale`: a
 * little past the top speed, at most eight intervals); `tachometerDial` counts thousands of
 * rev/min to a thousand past the redline, red from the redline on, and gives an electric car a
 * power meter in kW instead. `paintDialFace` and `paintDialNeedle` draw any of them on a 2D canvas
 * (the Earth view's chart plotter draws its knots dial with them).
 *
 * Related: `vehicle-screen.ts` (faces and live screens), `speedometer.ts` (the console kit's dial),
 * the entities package's `vehicle-interiors.mjs` (the cluster's geometry), the Earth view's
 * `EarthVehicles` (which fits it to the mounted car).
 *
 * Gotchas: model-frame +X is the vehicle's left, so along a face the reader's right is model -X.
 * The gauges are unlit, like a backlit cluster, and cast no shadow. Finding reads the cabin's
 * triangles once (milliseconds): call it when a car is boarded, not per frame. Without a 2D canvas
 * (Node) no gauges are made.
 */
import type { VehiclePowertrainSpec } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { type SpeedometerUnit, speedometerAngle, speedometerScale } from './speedometer';
import { isShadowOnly } from './three/shadow-only';
import {
  CAR_DISPLAY,
  collectFaces,
  createVehicleScreen,
  type Face,
  frontOf,
  toDisplay,
  type VehicleDisplay,
  type VehicleScreen,
} from './vehicle-screen';

type Canvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** A round dial's face in the model's frame. */
export interface ClusterDial {
  /** Middle of the face, meters. */
  center: [number, number, number];
  /** Unit vector out of the face toward the driver, and up it. */
  normal: [number, number, number];
  up: [number, number, number];
  /** The face's radius, meters. */
  radius: number;
  /** How far the printed marks (ticks, pointer, window) stand in front of the face, meters. */
  relief: number;
  /** The node the face's mesh hangs from: the gauge goes beside it. */
  parent: THREE.Object3D;
}

/** A car's cluster: round dials, or a digital display; see the module comment. */
export type VehicleCluster =
  | {
      kind: 'dials';
      speedometer: ClusterDial;
      tachometer?: ClusterDial;
      /** The model's own live speed needle. */
      needle: THREE.Object3D;
    }
  | {
      kind: 'screen';
      display: VehicleDisplay;
      /** The model's own live speed needle, where the display has one over it. */
      needle?: THREE.Object3D;
    };

export interface VehicleClusterOptions {
  /** The driver's eye in the model's frame (a vehicle spec's `driverEye`). */
  eye?: readonly number[];
}

/** The node the generators give a cluster's live speed needle. */
const NEEDLE = 'speed-needle';
/** A steering wheel stands in front of the cluster, never on a dial. */
const STEERING = 'steering-wheel';
/** A dial's face lies within this of square to the needle's (cosine). */
const SQUARE = 0.98;
/** How far behind the needle (meters) a dial's face may lie; the generators' lie 11 mm back. */
const FACE_DEPTH = 0.04;
/** How far from the needle across and up the face (meters) the cluster's dials are sought. */
const REACH_ACROSS = 0.45;
const REACH_UP = 0.15;
/** Fewest triangles about one centre that make a disc, and its least radius (meters). */
const FAN_TRIANGLES = 20;
const FAN_RADIUS = 0.012;
/** Two discs whose centres are this close (meters) across the face belong to one dial. */
const SAME_CENTRE = 0.006;
/** Dials within this share of the speedometer's radius are its peers in a row. */
const PEER = 0.15;
/**
 * A smaller dial is a tachometer at least this share of the speedometer's radius: a CTS's is 0.75,
 * a BRZ's 0.67; a Ford GT's auxiliary dials (0.58) beside its speedometer are not.
 */
const COMPANION = 0.6;
/** Printed marks stand at most this far in front of a face (meters); the needle 11 mm. */
const MARKS = 0.01;
/** Clearance in front of the frontmost mark, and the least slab depth, meters. */
const CLEARANCE = 0.0008;
const MIN_DEPTH = 0.0015;
/**
 * A digital cluster without a needle: a screen within this of the driver's eye, at least this far
 * ahead of it and at most this far to either side of it, and this big (meters).
 */
const DRIVER_REACH = 1.2;
const DRIVER_AHEAD = 0.2;
const DRIVER_ACROSS = 0.15;
const DRIVER_MIN_WIDTH = 0.12;
const DRIVER_MIN_HEIGHT = 0.05;

const vectorOf = (value: readonly number[] | undefined): THREE.Vector3 | undefined =>
  value !== undefined && value.length >= 3 && value.every(Number.isFinite)
    ? new THREE.Vector3(value[0], value[1], value[2])
    : undefined;

/** Whether `object` is `ancestor` or lies under it. */
function under(object: THREE.Object3D, ancestor: THREE.Object3D): boolean {
  for (let node: THREE.Object3D | null = object; node !== null; node = node.parent)
    if (node === ancestor) return true;
  return false;
}

/** Whether `object` is, or lies under, a node named `name`. */
function underNamed(object: THREE.Object3D, name: string): boolean {
  for (let node: THREE.Object3D | null = object; node !== null; node = node.parent)
    if (node.name === name) return true;
  return false;
}

/** Each triangle of `mesh` in the model's frame; none of a shape that only casts a shadow. */
function eachTriangle(
  mesh: THREE.Mesh,
  toModel: THREE.Matrix4,
  visit: (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => void,
): void {
  const position = mesh.geometry.getAttribute('position');
  if (position === undefined || isShadowOnly(mesh)) return;
  const index = mesh.geometry.getIndex();
  const count = index ? index.count : position.count;
  const matrix = new THREE.Matrix4().multiplyMatrices(toModel, mesh.matrixWorld);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const vertex = (target: THREE.Vector3, i: number): THREE.Vector3 =>
    target.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(matrix);
  for (let i = 0; i + 2 < count; i += 3) visit(vertex(a, i), vertex(b, i + 1), vertex(c, i + 2));
}

/** A disc found about the needle: in the face's coordinates (`u` across to the right, `w` up). */
interface Disc {
  center: THREE.Vector3;
  u: number;
  w: number;
  radius: number;
  /** How far behind the needle's plane, meters. */
  depth: number;
  mesh: THREE.Mesh;
}

/** The plane and axes the needle turns in, in the model's frame. */
interface NeedleFrame {
  pivot: THREE.Vector3;
  normal: THREE.Vector3;
  across: THREE.Vector3;
  up: THREE.Vector3;
}

/** The discs about the needle (see the module comment), frontmost first, one per centre. */
function discsAbout(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
  needle: THREE.Object3D,
  frame: NeedleFrame,
): Disc[] {
  const { pivot, normal, across, up } = frame;
  const plane = pivot.dot(normal);
  const found: Disc[] = [];
  const edge1 = new THREE.Vector3();
  const edge2 = new THREE.Vector3();
  const facing = new THREE.Vector3();
  const offset = new THREE.Vector3();
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || object.userData.vehicleScreen === true || under(object, needle)) return;
    const fans = new Map<string, { center: THREE.Vector3; radii: number[]; depth: number }>();
    eachTriangle(mesh, toModel, (a, b, c) => {
      facing.crossVectors(edge1.subVectors(b, a), edge2.subVectors(c, a));
      const length = facing.length();
      if (length < 1e-12 || Math.abs(facing.dot(normal)) < SQUARE * length) return;
      const depth = plane - a.dot(normal);
      if (depth < -0.002 || depth > FACE_DEPTH) return;
      offset.subVectors(a, pivot);
      if (Math.abs(offset.dot(across)) > REACH_ACROSS || Math.abs(offset.dot(up)) > REACH_UP)
        return;
      const corners = [a, b, c];
      for (let k = 0; k < 3; k++) {
        const middle = corners[k] as THREE.Vector3;
        const r1 = (corners[(k + 1) % 3] as THREE.Vector3).distanceTo(middle);
        const r2 = (corners[(k + 2) % 3] as THREE.Vector3).distanceTo(middle);
        // A fan's triangle: two corners equally far from the third (quantized GLBs: 0.3 mm).
        if (r1 < FAN_RADIUS || Math.abs(r1 - r2) > 0.02 * r1 + 3e-4) continue;
        const key = `${Math.round(middle.x * 2000)},${Math.round(middle.y * 2000)},${Math.round(middle.z * 2000)}`;
        const fan = fans.get(key) ?? { center: middle.clone(), radii: [], depth };
        fan.radii.push(r1);
        fans.set(key, fan);
      }
    });
    for (const fan of fans.values()) {
      if (fan.radii.length < FAN_TRIANGLES) continue;
      const radius = fan.radii.reduce((sum, r) => sum + r, 0) / fan.radii.length;
      if (fan.radii.some((r) => Math.abs(r - radius) > 0.03 * radius + 4e-4)) continue;
      offset.subVectors(fan.center, pivot);
      found.push({
        center: fan.center,
        u: offset.dot(across),
        w: offset.dot(up),
        radius,
        depth: fan.depth,
        mesh,
      });
    }
  });
  // At each centre the frontmost disc is the face; those behind are its bezel and can.
  found.sort((a, b) => a.depth - b.depth);
  const dials: Disc[] = [];
  for (const disc of found)
    if (!dials.some((d) => Math.hypot(d.u - disc.u, d.w - disc.w) < SAME_CENTRE)) dials.push(disc);
  return dials;
}

/** How far printed marks stand in front of `disc` (meters), the needle and wheel aside. */
function marksOn(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
  needle: THREE.Object3D,
  disc: Disc,
  normal: THREE.Vector3,
): number {
  const plane = disc.center.dot(normal);
  const reach = disc.radius * 0.98;
  const offset = new THREE.Vector3();
  let most = 0;
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || object.userData.vehicleScreen === true) return;
    if (under(object, needle) || underNamed(object, STEERING)) return;
    eachTriangle(mesh, toModel, (a, b, c) => {
      let front = 0;
      for (const point of [a, b, c]) {
        const out = point.dot(normal) - plane;
        if (out <= 1e-4 || out > MARKS) return;
        offset.subVectors(point, disc.center).addScaledVector(normal, -point.dot(normal) + plane);
        if (offset.length() > reach) return;
        front = Math.max(front, out);
      }
      most = Math.max(most, front);
    });
  });
  return Math.max(MIN_DEPTH, most + CLEARANCE);
}

function toDial(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
  needle: THREE.Object3D,
  disc: Disc,
  frame: NeedleFrame,
): ClusterDial {
  return {
    center: disc.center.toArray() as [number, number, number],
    normal: frame.normal.toArray() as [number, number, number],
    up: frame.up.toArray() as [number, number, number],
    radius: disc.radius,
    relief: marksOn(model, toModel, needle, disc, frame.normal),
    parent: disc.mesh.parent ?? model,
  };
}

/**
 * `face` as a display whose relief is that of the marks printed on it alone: a digital cluster's
 * hidden needle stands 10 mm proud of its glass, and the steering wheel's rim within reach of
 * `toDisplay`'s 30 mm.
 */
function screenOf(model: THREE.Object3D, toModel: THREE.Matrix4, face: Face): VehicleDisplay {
  const display = toDisplay(model, toModel, face);
  // Clear of the edges, where a bezel's lip reaches over the glass.
  const inside = face.box.clone().expandByScalar(-0.004);
  const corner = new THREE.Vector2();
  let most = 0;
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || object.userData.vehicleScreen === true) return;
    if (underNamed(object, NEEDLE) || underNamed(object, STEERING)) return;
    eachTriangle(mesh, toModel, (a, b, c) => {
      let front = 0;
      for (const point of [a, b, c]) {
        const out = point.dot(face.normal) - face.offset;
        if (out <= 1e-4 || out > MARKS) return;
        if (!inside.containsPoint(corner.set(point.dot(face.across), point.dot(face.up)))) return;
        front = Math.max(front, out);
      }
      most = Math.max(most, front);
    });
  });
  return { ...display, relief: Math.max(MIN_DEPTH, most + CLEARANCE) };
}

/**
 * A digital cluster without a needle: the largest screen straight ahead of the driver, at least
 * 12 by 5 cm (a radio's or a warning strip's is not one). The centre screen lies off to the side.
 */
function driverDisplay(
  model: THREE.Object3D,
  toModel: THREE.Matrix4,
  eye: THREE.Vector3 | undefined,
): VehicleDisplay | undefined {
  if (eye === undefined) return undefined;
  const toEye = new THREE.Vector3();
  const faces = collectFaces(
    model,
    toModel,
    (material) => CAR_DISPLAY.test(material.name),
    eye,
    (normal, middle) => {
      const distance = toEye.subVectors(eye, middle).length();
      return (
        distance <= DRIVER_REACH &&
        middle.z - eye.z >= DRIVER_AHEAD &&
        Math.abs(middle.x - eye.x) <= DRIVER_ACROSS &&
        normal.dot(toEye) >= 0.4 * distance
      );
    },
  );
  const size = new THREE.Vector2();
  const candidates = faces.filter((face) => {
    face.box.getSize(size);
    return size.x >= DRIVER_MIN_WIDTH && size.y >= DRIVER_MIN_HEIGHT;
  });
  const screens = candidates.filter((face) => frontOf(face, candidates) === face);
  if (screens.length === 0) return undefined;
  const largest = screens.reduce((best, face) => (face.area > best.area ? face : best));
  return screenOf(model, toModel, largest);
}

/**
 * The cluster of a road vehicle in `model` (see the module comment), or undefined where none of
 * its dials or displays could be found.
 */
export function findVehicleCluster(
  model: THREE.Object3D,
  options: VehicleClusterOptions = {},
): VehicleCluster | undefined {
  model.updateMatrixWorld(true);
  const toModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const needle = model.getObjectByName(NEEDLE);
  if (needle === undefined) {
    const display = driverDisplay(model, toModel, vectorOf(options.eye));
    return display === undefined ? undefined : { kind: 'screen', display };
  }
  const placed = new THREE.Matrix4().multiplyMatrices(toModel, needle.matrixWorld);
  const pivot = new THREE.Vector3().setFromMatrixPosition(placed);
  // The needle turns in its node's XY plane, facing the driver along its -Z.
  const normal = new THREE.Vector3(0, 0, -1).transformDirection(placed);
  const eye = vectorOf(options.eye);
  if (eye !== undefined ? normal.dot(eye.clone().sub(pivot)) < 0 : normal.z > 0) normal.negate();
  const across = new THREE.Vector3(0, 1, 0).cross(normal).normalize();
  const up = new THREE.Vector3().crossVectors(normal, across);
  const frame: NeedleFrame = { pivot, normal, across, up };
  const dials = discsAbout(model, toModel, needle, frame);
  const speedometer = dials.find((d) => Math.hypot(d.u, d.w) < SAME_CENTRE);
  if (speedometer === undefined) {
    // A digital cluster: the display the needle sweeps.
    const plane = pivot.dot(normal);
    const faces = collectFaces(
      model,
      toModel,
      (material) => CAR_DISPLAY.test(material.name),
      eye ?? pivot.clone().addScaledVector(normal, 0.5),
      (faceNormal, middle) => {
        const depth = plane - middle.dot(normal);
        return faceNormal.dot(normal) >= SQUARE && depth >= 0 && depth <= FACE_DEPTH;
      },
    );
    const at = new THREE.Vector2();
    const holding = faces.filter((face) =>
      face.box.containsPoint(at.set(pivot.dot(face.across), pivot.dot(face.up))),
    );
    if (holding.length === 0) return undefined;
    const largest = holding.reduce((best, face) => (face.area > best.area ? face : best));
    return { kind: 'screen', display: screenOf(model, toModel, frontOf(largest, holding)), needle };
  }
  const others = dials.filter(
    (d) =>
      d !== speedometer &&
      d.radius >= COMPANION * speedometer.radius &&
      Math.abs(d.depth - speedometer.depth) < 0.02 &&
      Math.abs(d.u) < 0.4 &&
      Math.abs(d.w) < 0.12,
  );
  const peers = others.filter(
    (d) => Math.abs(d.radius - speedometer.radius) <= PEER * speedometer.radius,
  );
  let speed = speedometer;
  let tach: Disc | undefined;
  if (peers.length > 0) {
    // A row of one size: the speedometer on the left, the tachometer on the right.
    const row = [speedometer, ...peers].sort((a, b) => a.u - b.u);
    speed = row[0] as Disc;
    tach = row[row.length - 1] as Disc;
  } else if (others.length > 0) {
    tach = others.reduce((best, d) =>
      d.radius > best.radius + 1e-4 ||
      (Math.abs(d.radius - best.radius) <= 1e-4 &&
        Math.hypot(d.u, d.w) < Math.hypot(best.u, best.w))
        ? d
        : best,
    );
  }
  return {
    kind: 'dials',
    speedometer: toDial(model, toModel, needle, speed, frame),
    ...(tach !== undefined ? { tachometer: toDial(model, toModel, needle, tach, frame) } : {}),
    needle,
  };
}

/** A dial's numbering and marks. */
export interface DialScale {
  /** Full scale, and the step between numerals, in the reading's units. */
  full: number;
  step: number;
  /** The step between ticks. */
  minor: number;
  /** Numerals read the reading over this (a tachometer counts thousands). */
  divisor: number;
  /** The units, printed on the face: `km/h`, `×1000 r/min`, `kW`. */
  label: string;
  /** Readings from here to full scale are marked red (a tachometer's redline). */
  red?: number;
}

/** Ticks between numerals: halves of an even step, fifths of an odd one (a step of five in ones). */
function minorOf(step: number): number {
  return step % 2 === 0 ? step / 2 : step / 5;
}

/** A speedometer's face for a top speed of `maxSpeed` m/s read in `unit` (`speedometerScale`). */
export function speedometerDial(maxSpeed: number, unit: SpeedometerUnit): DialScale {
  const { full, step } = speedometerScale(maxSpeed, unit);
  return { full, step, minor: minorOf(step), divisor: 1, label: unit };
}

/** Numbered steps of a power meter, smallest first. */
const POWER_STEPS = [10, 20, 25, 50, 100, 200, 250, 500] as const;

/**
 * A tachometer's face for `powertrain`: thousands of rev/min to a thousand past the redline, red
 * from it on; for an electric motor, a power meter in kW to a round figure past its power.
 */
export function tachometerDial(powertrain: VehiclePowertrainSpec): DialScale {
  if (powertrain.curve === 'electric') {
    const kw = Math.max(1, powertrain.power / 1000);
    const step = POWER_STEPS.find((s) => Math.ceil(kw / s) <= 8) ?? 100 * Math.ceil(kw / 800);
    return {
      full: Math.ceil(kw / step) * step,
      step,
      minor: minorOf(step),
      divisor: 1,
      label: 'kW',
    };
  }
  const redline = powertrain.redline ?? powertrain.peakPowerRpm * 1.1;
  const full = (Math.ceil(redline / 1000) + 1) * 1000;
  return {
    full,
    step: 1000,
    minor: full <= 6000 ? 250 : 500,
    divisor: 1000,
    label: '×1000 r/min',
    red: redline,
  };
}

/** The look of a dial: the console kit's (speedometer.ts). */
const DIAL = {
  bezel: '#2a3035',
  face: '#121619',
  ink: '#e6eaee',
  subtle: '#9aa4ad',
  pointer: '#ff9d2e',
  red: '#e5483b',
  window: '#05090b',
} as const;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/**
 * Paint a dial's face, `radius` px about (`cx`, `cy`): a bezel ring, the ticks with the red zone
 * over them, numerals and the units; with `window`, a dark readout window low in the gap of the
 * sweep, where a readout is printed.
 */
export function paintDialFace(
  context: Canvas2D,
  cx: number,
  cy: number,
  radius: number,
  scale: DialScale,
  options: { window?: boolean } = {},
): void {
  const at = (angle: number, r: number): [number, number] => [
    cx + Math.sin(angle) * r,
    cy - Math.cos(angle) * r,
  ];
  context.fillStyle = DIAL.bezel;
  context.beginPath();
  context.arc(cx, cy, radius, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = DIAL.face;
  context.beginPath();
  context.arc(cx, cy, radius * 0.93, 0, Math.PI * 2);
  context.fill();
  // The red zone: a band under the ticks from the redline to full scale.
  if (scale.red !== undefined && scale.red < scale.full) {
    const from = speedometerAngle(scale.red, scale.full) - Math.PI / 2;
    const to = speedometerAngle(scale.full, scale.full) - Math.PI / 2;
    context.strokeStyle = DIAL.red;
    context.lineWidth = radius * 0.08;
    context.lineCap = 'butt';
    context.beginPath();
    context.arc(cx, cy, radius * 0.84, from, to);
    context.stroke();
  }
  const count = Math.round(scale.full / scale.minor);
  context.lineCap = 'butt';
  for (let index = 0; index <= count; index++) {
    const reading = index * scale.minor;
    const major = Math.abs(reading / scale.step - Math.round(reading / scale.step)) < 1e-6;
    const angle = speedometerAngle(reading, scale.full);
    const [x0, y0] = at(angle, radius * (major ? 0.72 : 0.79));
    const [x1, y1] = at(angle, radius * 0.88);
    const red = scale.red !== undefined && reading > scale.red + 1e-6;
    context.strokeStyle = red ? DIAL.red : major ? DIAL.ink : DIAL.subtle;
    context.lineWidth = Math.max(1, radius * (major ? 0.032 : 0.016));
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.stroke();
  }
  const longest = String(Math.round(scale.full / scale.divisor)).length;
  const numerals = Math.round(radius * (longest >= 3 ? 0.15 : 0.19));
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  // Numerals only where they can be read.
  if (numerals >= 7) {
    context.font = `600 ${numerals}px ${FONT}`;
    for (let reading = 0; reading <= scale.full + 1e-6; reading += scale.step) {
      const [x, y] = at(
        speedometerAngle(reading, scale.full),
        radius * (longest >= 3 ? 0.56 : 0.58),
      );
      context.fillStyle =
        scale.red !== undefined && reading > scale.red + 1e-6 ? DIAL.red : DIAL.ink;
      context.fillText(String(Math.round(reading / scale.divisor)), x, y);
    }
  }
  context.fillStyle = DIAL.subtle;
  const label = Math.max(7, Math.round(radius * (scale.label.length > 5 ? 0.1 : 0.14)));
  context.font = `500 ${label}px ${FONT}`;
  context.fillText(scale.label, cx, cy - radius * 0.3);
  if (options.window === true) {
    const [x, y, width, height] = dialWindow(cx, cy, radius);
    context.fillStyle = DIAL.window;
    context.fillRect(x, y, width, height);
  }
}

/** A dial's readout window [x, y, width, height] px, low in the gap of the sweep. */
function dialWindow(cx: number, cy: number, radius: number): [number, number, number, number] {
  const width = radius * 0.62;
  const height = radius * 0.24;
  return [cx - width / 2, cy + radius * 0.52 - height / 2, width, height];
}

/** Paint `text` into a dial's readout window (see {@link paintDialFace}). */
export function paintDialReadout(
  context: Canvas2D,
  cx: number,
  cy: number,
  radius: number,
  text: string,
): void {
  const [x, y, width, height] = dialWindow(cx, cy, radius);
  context.fillStyle = DIAL.window;
  context.fillRect(x, y, width, height);
  context.fillStyle = DIAL.ink;
  context.font = `700 ${Math.round(height * 0.78)}px ${FONT}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, cx, y + height / 2 + height * 0.04);
}

/** Paint a dial's needle at `reading` over its face, and its hub. */
export function paintDialNeedle(
  context: Canvas2D,
  cx: number,
  cy: number,
  radius: number,
  reading: number,
  scale: DialScale,
): void {
  context.save();
  context.translate(cx, cy);
  context.rotate(speedometerAngle(reading, scale.full));
  context.beginPath();
  context.moveTo(-radius * 0.032, radius * 0.16);
  context.lineTo(radius * 0.032, radius * 0.16);
  context.lineTo(radius * 0.01, -radius * 0.8);
  context.lineTo(-radius * 0.01, -radius * 0.8);
  context.closePath();
  context.fillStyle = DIAL.pointer;
  context.fill();
  context.restore();
  context.fillStyle = DIAL.bezel;
  context.beginPath();
  context.arc(cx, cy, radius * 0.085, 0, Math.PI * 2);
  context.fill();
}

/** What a cluster reads: the car's state. */
export interface VehicleClusterReading {
  /** Speed, m/s; reversing reads forward. */
  speed: number;
  /** Engine speed, rev/min (with a powertrain). */
  rpm?: number;
  /** The selected gear: -1 reverse, 0 neutral, 1 upward the forward gears. */
  gear?: number;
  /** 0–1 share of the engine's torque delivered: an electric car's power meter reads it. */
  load?: number;
}

export interface VehicleClusterGaugeOptions {
  /** The car's top speed, m/s: the speedometer numbers a little past it. */
  maxSpeed: number;
  unit: SpeedometerUnit;
  /** Its engine: the tachometer's scale (none without one). */
  powertrain?: VehiclePowertrainSpec;
}

/** The live gauges on a cluster; see {@link createVehicleClusterGauges}. */
export interface VehicleClusterGauges {
  readonly cluster: VehicleCluster;
  readonly speedometer: DialScale;
  /** Undefined where the car has no engine to read or the cluster no second dial. */
  readonly tachometer: DialScale | undefined;
  /**
   * Turn the needles to `reading`. A digital cluster's display is painted only when `paint` (from
   * the seat) and at most 30 times a second.
   */
  update(reading: VehicleClusterReading, paint?: boolean): void;
  /** Take the gauges off and show the model's own needle again. */
  dispose(): void;
}

/** What the tachometer shows for a reading: engine speed, or an electric car's power in kW. */
function tachReading(reading: VehicleClusterReading, powertrain: VehiclePowertrainSpec): number {
  if (powertrain.curve === 'electric') {
    const share = Math.min(1, Math.max(0, (reading.rpm ?? 0) / powertrain.peakPowerRpm));
    return (Math.max(0, reading.load ?? 0) * powertrain.power * share) / 1000;
  }
  return Math.max(0, reading.rpm ?? 0);
}

/** The gear as a cluster prints it: R, N, a number, or D for a single or continuous ratio. */
function gearText(gear: number | undefined, powertrain: VehiclePowertrainSpec): string {
  if (gear === undefined) return '';
  if (gear < 0) return 'R';
  if (gear === 0) return 'N';
  return powertrain.continuous === true || powertrain.gears.length <= 1 ? 'D' : String(gear);
}

/** Units' reading of one meter per second. */
const PER_METER_PER_SECOND: Record<SpeedometerUnit, number> = {
  'km/h': 3.6,
  mph: 2.2369362920544025,
  kt: 1.9438444924406046,
};

/** Face texture size, px. */
const FACE_PX = 512;
/** Readout texture size, px. */
const READOUT_PX: readonly [number, number] = [128, 48];
/** The slab's edges: the near-black of a gauge's can. */
const EDGE_COLOR = '#0c1214';
/** Fewest milliseconds between two paintings of a digital cluster: at most 30 a second. */
const SCREEN_FRAME_MS = 1000 / 30;

/** A 2D canvas where the platform has one: a page's, else a worker's offscreen one. */
function canvas2d(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement | OffscreenCanvas; context: Canvas2D } | undefined {
  try {
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      return context ? { canvas, context } : undefined;
    }
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext('2d');
      return context ? { canvas, context } : undefined;
    }
  } catch {
    // No 2D canvas here.
  }
  return undefined;
}

/** A tapered needle along +Y from just behind the hub, its tip near the ticks, `radius` long. */
function needleGeometry(radius: number): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.032 * radius, -0.16 * radius);
  shape.lineTo(0.032 * radius, -0.16 * radius);
  shape.lineTo(0.01 * radius, 0.8 * radius);
  shape.lineTo(-0.01 * radius, 0.8 * radius);
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

/** One analog gauge laid on a dial. */
interface DialGauge {
  object: THREE.Group;
  needle: THREE.Mesh;
  scale: DialScale;
  /** Repaint the readout window when its text changes. */
  readout: (text: string) => void;
  dispose: () => void;
}

/** Lay a gauge reading `scale` on `dial` of `model`; undefined without a 2D canvas. */
function layGauge(
  model: THREE.Object3D,
  dial: ClusterDial,
  scale: DialScale,
  name: string,
): DialGauge | undefined {
  const face = canvas2d(FACE_PX, FACE_PX);
  const readoutPaint = canvas2d(READOUT_PX[0], READOUT_PX[1]);
  if (face === undefined || readoutPaint === undefined) return undefined;
  const c = FACE_PX / 2;
  paintDialFace(face.context, c, c, c - 1, scale, { window: true });
  const r = dial.radius;
  const depth = dial.relief;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const object = new THREE.Group();
  object.name = name;
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.MeshBasicMaterial,
    z: number,
  ): THREE.Mesh => {
    geometries.push(geometry);
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = z;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    // Not something to stand on, nor part of the vehicle's own geometry scans.
    mesh.userData.walkIgnore = true;
    mesh.userData.vehicleGeometry = true;
    mesh.userData.vehicleScreen = true;
    object.add(mesh);
    return mesh;
  };
  const texture = (canvas: HTMLCanvasElement | OffscreenCanvas): THREE.Texture => {
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    textures.push(map);
    return map;
  };
  // The side of the slab, from the face to its front, and the painted front.
  add(
    new THREE.CylinderGeometry(r, r, depth, 48, 1, true)
      .rotateX(Math.PI / 2)
      .translate(0, 0, depth / 2),
    new THREE.MeshBasicMaterial({ color: EDGE_COLOR }),
    0,
  );
  add(
    new THREE.CircleGeometry(r, 64),
    new THREE.MeshBasicMaterial({ map: texture(face.canvas), toneMapped: false }),
    depth,
  );
  const readoutMap = texture(readoutPaint.canvas);
  const [, wy, ww, wh] = dialWindow(c, c, c - 1);
  const across = (ww / FACE_PX) * 2 * r;
  const tall = (wh / FACE_PX) * 2 * r;
  const readout = add(
    new THREE.PlaneGeometry(across, tall),
    new THREE.MeshBasicMaterial({ map: readoutMap, toneMapped: false, transparent: true }),
    depth + 0.0003,
  );
  readout.position.y = -((wy + wh / 2 - c) / FACE_PX) * 2 * r;
  const needle = add(
    needleGeometry(r),
    new THREE.MeshBasicMaterial({ color: DIAL.pointer, toneMapped: false }),
    depth + 0.0008,
  );
  needle.name = 'vehicle-cluster-needle';
  add(
    new THREE.CircleGeometry(r * 0.085, 24),
    new THREE.MeshBasicMaterial({ color: DIAL.bezel, toneMapped: false }),
    depth + 0.0011,
  );
  // In the model's frame: +Z out of the face, +Y up it, +X to the driver's right.
  const out = new THREE.Vector3(...dial.normal);
  const up = new THREE.Vector3(...dial.up);
  const right = new THREE.Vector3().crossVectors(up, out);
  const place = new THREE.Matrix4()
    .makeBasis(right, up, out)
    .setPosition(new THREE.Vector3(...dial.center));
  model.updateMatrixWorld(true);
  object.applyMatrix4(
    new THREE.Matrix4()
      .copy(dial.parent.matrixWorld)
      .invert()
      .multiply(model.matrixWorld)
      .multiply(place),
  );
  dial.parent.add(object);
  object.updateMatrixWorld(true);
  let shown: string | undefined;
  return {
    object,
    needle,
    scale,
    readout(text) {
      if (text === shown) return;
      shown = text;
      const [width, height] = READOUT_PX;
      const context = readoutPaint.context;
      context.clearRect(0, 0, width, height);
      context.fillStyle = DIAL.ink;
      context.font = `700 ${Math.round(height * 0.78)}px ${FONT}`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, width / 2, height / 2 + height * 0.04);
      readoutMap.needsUpdate = true;
    },
    dispose() {
      object.removeFromParent();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      for (const map of textures) map.dispose();
      face.canvas.width = 0;
      readoutPaint.canvas.width = 0;
    },
  };
}

/**
 * Lay live gauges on `cluster` (from {@link findVehicleCluster}) in `model`; undefined without a
 * 2D canvas. See the module comment.
 */
export function createVehicleClusterGauges(
  model: THREE.Object3D,
  cluster: VehicleCluster,
  options: VehicleClusterGaugeOptions,
): VehicleClusterGauges | undefined {
  const speedScale = speedometerDial(options.maxSpeed, options.unit);
  const perMeterPerSecond = PER_METER_PER_SECOND[options.unit];
  const powertrain = options.powertrain;
  const tachScale = powertrain === undefined ? undefined : tachometerDial(powertrain);
  const needle = cluster.needle;
  const needleWasVisible = needle?.visible ?? true;
  const speedOf = (reading: VehicleClusterReading): number =>
    Number.isFinite(reading.speed) ? Math.abs(reading.speed) * perMeterPerSecond : 0;
  const tachOf = (reading: VehicleClusterReading): number =>
    powertrain === undefined ? 0 : tachReading(reading, powertrain);
  const tachText = (reading: VehicleClusterReading): string =>
    powertrain === undefined ? '' : gearText(reading.gear, powertrain);

  if (cluster.kind === 'dials') {
    const speed = layGauge(model, cluster.speedometer, speedScale, 'vehicle-cluster-speedometer');
    if (speed === undefined) return undefined;
    const tach =
      cluster.tachometer !== undefined && tachScale !== undefined
        ? layGauge(model, cluster.tachometer, tachScale, 'vehicle-cluster-tachometer')
        : undefined;
    if (needle !== undefined) needle.visible = false;
    let disposed = false;
    return {
      cluster,
      speedometer: speedScale,
      tachometer: tach === undefined ? undefined : tachScale,
      update(reading) {
        if (disposed) return;
        const value = speedOf(reading);
        speed.needle.rotation.z = -speedometerAngle(value, speedScale.full);
        speed.readout(String(Math.round(value)));
        if (tach !== undefined) {
          tach.needle.rotation.z = -speedometerAngle(tachOf(reading), tach.scale.full);
          tach.readout(tachText(reading));
        }
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        speed.dispose();
        tach?.dispose();
        if (needle !== undefined) needle.visible = needleWasVisible;
      },
    };
  }

  // A digital cluster: both dials painted on its display, the faces once into a background.
  const screen: VehicleScreen | undefined = createVehicleScreen(model, cluster.display);
  if (screen === undefined) return undefined;
  const { width, height } = screen;
  const background = canvas2d(width, height);
  if (background === undefined) {
    screen.dispose();
    return undefined;
  }
  const radius = Math.min(height * 0.44, width * (tachScale !== undefined ? 0.22 : 0.44));
  const speedAt: [number, number] =
    tachScale !== undefined ? [width * 0.27, height / 2] : [width / 2, height / 2];
  const tachAt: [number, number] = [width * 0.73, height / 2];
  const back = background.context;
  back.fillStyle = '#0b1114';
  back.fillRect(0, 0, width, height);
  paintDialFace(back, speedAt[0], speedAt[1], radius, speedScale, { window: true });
  if (tachScale !== undefined)
    paintDialFace(back, tachAt[0], tachAt[1], radius, tachScale, { window: true });
  if (needle !== undefined) needle.visible = false;
  let painted = -Infinity;
  let disposed = false;
  return {
    cluster,
    speedometer: speedScale,
    tachometer: tachScale,
    update(reading, paint = true) {
      if (disposed || !paint) return;
      const now = performance.now();
      if (now - painted < SCREEN_FRAME_MS) return;
      painted = now;
      const context = screen.context;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(background.canvas, 0, 0);
      const value = speedOf(reading);
      paintDialReadout(context, speedAt[0], speedAt[1], radius, String(Math.round(value)));
      paintDialNeedle(context, speedAt[0], speedAt[1], radius, value, speedScale);
      if (tachScale !== undefined) {
        paintDialReadout(context, tachAt[0], tachAt[1], radius, tachText(reading));
        paintDialNeedle(context, tachAt[0], tachAt[1], radius, tachOf(reading), tachScale);
      }
      screen.refresh();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      screen.dispose();
      background.canvas.width = 0;
      if (needle !== undefined) needle.visible = needleWasVisible;
    },
  };
}
