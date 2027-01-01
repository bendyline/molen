/**
 * Generic aircraft for the stands of an airport: a twin-aisle and a single-aisle airliner, a
 * regional jet and a high-winged light aircraft, each lofted from a handful of dimensions. Nobody
 * boards them: they fill the gates a boardable aircraft is not parked at (parked-aircraft.ts),
 * where their outline, their row of windows and the color of their tail are what shows.
 *
 * Each comes in two parts drawn with an instance color of their own: the `body`, white with its
 * glass, engines' insides and wheels in vertex colors, and the `livery`, the fin, the sweep of
 * paint before it and the engine cowlings. The `far` form leaves out windows, wheels and half the
 * facets, for the hundreds of meters at which those are under a pixel.
 *
 * Axes: +Z is the nose, Y up from the wheels' contact with the ground, the origin under the
 * middle of the airframe's length, as the content packs' aircraft are.
 *
 * Related files: parked-aircraft.ts (draws them), worldgen-earth's airport-tags.ts
 * (`STAND_AIRCRAFT`, the sizes both the stands' equipment and these are laid out to).
 */
import { STAND_AIRCRAFT, type StandAircraft } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';

export interface ParkedAircraftGeometry {
  body: THREE.BufferGeometry;
  livery: THREE.BufferGeometry;
}

type V = readonly [number, number, number];

const WHITE = 0xffffff;
const WING = 0xc9ced2;
const GLASS = 0x1c242b;
const DARK = 0x2a2d30;
const STEEL = 0x8d9296;
const BELLY = 0xd6dadc;

/** Triangles with vertex colors, gathered into one non-indexed geometry. */
class Facets {
  private readonly at: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly tint = new THREE.Color();

  private vertex(p: V, n: V): void {
    this.at.push(p[0], p[1], p[2]);
    this.normals.push(n[0], n[1], n[2]);
    this.colors.push(this.tint.r, this.tint.g, this.tint.b);
  }

  /** A quad seen counterclockwise, flat unless its corners bring normals. */
  quad(a: V, b: V, c: V, d: V, color: number, smooth?: readonly [V, V, V, V]): void {
    this.tint.set(color);
    const flat = normalOf(a, c, b, d);
    const [na, nb, nc, nd] = smooth ?? [flat, flat, flat, flat];
    if (apart(a, b)) this.triangle(a, b, c, na, nb, nc);
    if (apart(c, d) && apart(d, a)) this.triangle(a, c, d, na, nc, nd);
  }

  private triangle(a: V, b: V, c: V, na: V, nb: V, nc: V): void {
    this.vertex(a, na);
    this.vertex(b, nb);
    this.vertex(c, nc);
  }

  box(center: V, size: V, color: number): void {
    const [x, y, z] = center;
    const [w, h, l] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const p = (i: number, j: number, k: number): V => [x + i * w, y + j * h, z + k * l];
    this.quad(p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1), color);
    this.quad(p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1), color);
    this.quad(p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), color);
    this.quad(p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1), color);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), color);
    this.quad(p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1), color);
  }

  /** A wheel or a disc: a short cylinder across the airframe. */
  wheel(center: V, radius: number, width: number): void {
    const sides = 10;
    const p = (i: number, s: number): V => {
      const a = (i / sides) * Math.PI * 2;
      return [
        center[0] + (s * width) / 2,
        center[1] + Math.cos(a) * radius,
        center[2] + Math.sin(a) * radius,
      ];
    };
    for (let i = 0; i < sides; i++) {
      this.quad(p(i, -1), p(i, 1), p(i + 1, 1), p(i + 1, -1), DARK);
      for (const s of [-1, 1]) {
        const hub: V = [center[0] + (s * width) / 2, center[1], center[2]];
        const [a, b] = s > 0 ? [p(i + 1, s), p(i, s)] : [p(i, s), p(i + 1, s)];
        this.quad(hub, a, b, hub, 0x3b3f43);
      }
    }
  }

  geometry(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.at, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeBoundingSphere();
    return geometry;
  }
}

const apart = (a: V, b: V): boolean =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 1e-5;
function normalOf(a: V, c: V, b: V, d: V): V {
  const [ux, uy, uz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const [vx, vy, vz] = [d[0] - b[0], d[1] - b[1], d[2] - b[2]];
  return unit([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
}
function unit([x, y, z]: V): V {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

/** A body of revolution whose axis rises and falls: a fuselage or an engine cowling. */
interface Tube {
  /** Radius and center height at `s`, 0 at the front to 1 at the back. */
  radius(s: number): number;
  center(s: number): V;
}
function loft(
  out: Facets,
  tube: Tube,
  stations: readonly number[],
  sides: number,
  color: number | ((angle: number) => number),
  arc: readonly [from: number, to: number] = [0, Math.PI * 2],
  swell = 0,
): void {
  /** Angle from straight up, toward +X. */
  const at = (s: number, a: number): V => {
    const [x, y, z] = tube.center(s);
    const r = tube.radius(s) + swell;
    return [x + Math.sin(a) * r, y + Math.cos(a) * r, z];
  };
  const normal = (s: number, a: number): V => {
    const h = 0.004;
    const [s0, s1] = [Math.max(0, s - h), Math.min(1, s + h)];
    const [p, q] = [at(s0, a), at(s1, a)];
    const along = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]);
    const round: V = [Math.cos(a), -Math.sin(a), 0];
    // round × along points outward: along runs aft (−Z), round from the top toward +X.
    return unit([
      round[1] * along[2] - round[2] * along[1],
      round[2] * along[0] - round[0] * along[2],
      round[0] * along[1] - round[1] * along[0],
    ]);
  };
  for (let i = 1; i < stations.length; i++)
    for (let k = 0; k < sides; k++) {
      const [s0, s1] = [stations[i - 1] as number, stations[i] as number];
      const a0 = arc[0] + ((arc[1] - arc[0]) * k) / sides;
      const a1 = arc[0] + ((arc[1] - arc[0]) * (k + 1)) / sides;
      out.quad(
        at(s0, a0),
        at(s0, a1),
        at(s1, a1),
        at(s1, a0),
        typeof color === 'number' ? color : color((a0 + a1) / 2),
        [normal(s0, a0), normal(s0, a1), normal(s1, a1), normal(s1, a0)],
      );
    }
}

/** One rib of a flying surface: its leading edge, its chord aft of that, its thickness. */
interface Rib {
  at: V;
  chord: number;
  thick: number;
}
/** A wing, tailplane or fin through its ribs; `normal` is the way its upper side faces. */
function surface(out: Facets, ribs: readonly Rib[], up: V, color: number, flip: boolean): void {
  const section = ({ at, chord, thick }: Rib): V[] =>
    (
      [
        [0, 0],
        [0.12, 0.42],
        [0.45, 0.56],
        [1, 0],
        [0.45, -0.44],
        [0.12, -0.34],
      ] as const
    ).map(([c, t]) => [
      at[0] + up[0] * t * thick,
      at[1] + up[1] * t * thick,
      at[2] + up[2] * t * thick - c * chord,
    ]);
  for (let i = 1; i < ribs.length; i++) {
    const a = section(ribs[i - 1] as Rib);
    const b = section(ribs[i] as Rib);
    for (let k = 0; k < a.length; k++) {
      const n = (k + 1) % a.length;
      const [p, q, r, s] = [a[k], b[k], b[n], a[n]] as [V, V, V, V];
      if (flip) out.quad(p, s, r, q, color);
      else out.quad(p, q, r, s, color);
    }
  }
  const tip = section(ribs[ribs.length - 1] as Rib);
  const [t0, t1, t2, t3, t4, t5] = tip as [V, V, V, V, V, V];
  if (flip) {
    out.quad(t0, t5, t4, t1, color);
    out.quad(t1, t4, t3, t2, color);
  } else {
    out.quad(t0, t1, t4, t5, color);
    out.quad(t1, t2, t3, t4, color);
  }
}

interface Airliner {
  length: number;
  span: number;
  /** Fuselage radius and the height of its axis. */
  radius: number;
  axis: number;
  /** Lengths of the tapered nose and tail. */
  nose: number;
  tail: number;
  root: number;
  tip: number;
  engine: { radius: number; length: number; out: number };
  /** Height of the top of the fin. */
  top: number;
  fin: number;
  windows: number;
}

const AIRLINERS: Readonly<Record<'widebody' | 'narrowbody' | 'regional', Airliner>> = {
  widebody: {
    length: STAND_AIRCRAFT.widebody.length,
    span: STAND_AIRCRAFT.widebody.span,
    radius: 2.9,
    axis: 5.2,
    nose: 7.2,
    tail: 21,
    root: 11.8,
    tip: 2.4,
    engine: { radius: 1.72, length: 6.2, out: 0.33 },
    top: 17,
    fin: 8.2,
    windows: 46,
  },
  narrowbody: {
    length: STAND_AIRCRAFT.narrowbody.length,
    span: STAND_AIRCRAFT.narrowbody.span,
    radius: 1.98,
    axis: 3.75,
    nose: 4.8,
    tail: 11.5,
    root: 6.6,
    tip: 1.5,
    engine: { radius: 1.12, length: 4.1, out: 0.33 },
    top: 11.9,
    fin: 5.6,
    windows: 32,
  },
  regional: {
    length: STAND_AIRCRAFT.regional.length,
    span: STAND_AIRCRAFT.regional.span,
    radius: 1.52,
    axis: 2.95,
    nose: 4.2,
    tail: 9.4,
    root: 5,
    tip: 1.3,
    engine: { radius: 0.82, length: 3.2, out: 0.31 },
    top: 9.7,
    fin: 4.4,
    windows: 24,
  },
};

function airliner(plan: Airliner, far: boolean): ParkedAircraftGeometry {
  const body = new Facets();
  const livery = new Facets();
  const { length: L, radius: r, axis } = plan;
  const nose = plan.nose / L;
  const tail = plan.tail / L;
  const fuselage: Tube = {
    radius(s) {
      if (s < nose) return r * Math.sqrt(Math.max(0, 1 - (1 - s / nose) ** 2.1)) * 0.999 + 0.01;
      if (s > 1 - tail) {
        const v = (1 - s) / tail;
        return r * (0.09 + 0.91 * Math.sin((Math.min(1, v) * Math.PI) / 2) ** 0.92);
      }
      return r;
    },
    center(s) {
      let y = axis;
      if (s < nose) y -= r * 0.3 * (1 - s / nose) ** 2;
      if (s > 1 - tail) y += r * 0.72 * (1 - (1 - s) / tail) ** 1.5;
      return [0, y, L * (0.5 - s)];
    },
  };
  const stations = far
    ? [0, 0.12 * nose, 0.45 * nose, nose, 1 - tail, 1 - tail * 0.45, 1]
    : [
        ...[0, 0.03, 0.1, 0.22, 0.4, 0.65, 1].map((u) => u * nose),
        ...[0, 0.2, 0.4, 0.6, 0.8, 0.94, 1].map((u) => 1 - tail * (1 - u)),
      ];
  loft(body, fuselage, stations, far ? 8 : 18, (a) => (Math.cos(a) < -0.72 ? BELLY : WHITE));

  const half = plan.span / 2;
  const wingRoot = L * 0.5 - L * 0.335;
  const wingY = axis - r * 0.62;
  const dihedral = Math.tan(0.095);
  const sweep = Math.tan((28 * Math.PI) / 180);
  for (const side of [-1, 1]) {
    const rib = (x: number, chord: number, thick: number, aft = x * sweep): Rib => ({
      at: [side * x, wingY + (x - r) * dihedral, wingRoot - aft + r * sweep],
      chord,
      thick,
    });
    const kink = half * 0.36;
    const flip = side > 0;
    surface(
      body,
      [
        rib(r * 0.5, plan.root * 1.02, plan.root * 0.13),
        rib(kink, plan.root * 0.6, plan.root * 0.068),
        rib(half * 0.97, plan.tip, plan.tip * 0.1),
      ],
      [0, 1, 0],
      WING,
      flip,
    );
    // The upturned tip, in the livery.
    const tip = rib(half * 0.97, plan.tip, plan.tip * 0.1);
    const rise = plan.span * 0.062;
    surface(
      livery,
      [
        tip,
        {
          at: [side * half, tip.at[1] + rise, tip.at[2] - plan.tip * 0.75],
          chord: plan.tip * 0.42,
          thick: plan.tip * 0.06,
        },
      ],
      [-side * 0.8, 0.6, 0],
      WHITE,
      flip,
    );
    // Tailplane, from the taper of the fuselage.
    const tailZ = -L * 0.5 + plan.tail * 0.42;
    const tailY = fuselage.center(1 - tail * 0.3)[1];
    surface(
      body,
      [
        { at: [side * r * 0.2, tailY, tailZ], chord: plan.fin * 0.72, thick: plan.fin * 0.07 },
        {
          at: [side * plan.span * 0.18, tailY + plan.span * 0.014, tailZ - plan.span * 0.105],
          chord: plan.fin * 0.27,
          thick: plan.fin * 0.025,
        },
      ],
      [0, 1, 0],
      WING,
      flip,
    );
    // Engines ahead of and under the wing.
    const { radius: e, length: el } = plan.engine;
    const x = half * plan.engine.out;
    const under = rib(x, 0, 0).at;
    const front = under[2] + el * 0.62;
    const engineY = Math.max(e * 1.32, under[1] - e * 1.12);
    const cowling: Tube = {
      radius: (s) => e * (s < 0.12 ? 0.9 + s * 0.9 : 1.008 - 0.42 * ((s - 0.12) / 0.88) ** 1.7),
      center: (s) => [side * x, engineY, front - s * el],
    };
    loft(livery, cowling, far ? [0, 0.15, 1] : [0, 0.05, 0.14, 0.45, 0.75, 1], far ? 7 : 14, WHITE);
    const inlet: Tube = {
      radius: (s) => e * (0.88 - s * 0.88),
      center: (s) => [side * x, engineY, front - 0.06 * el + s * e * 0.12],
    };
    // Seen from ahead, the dark of the fan; from behind, the hot section's cone.
    loft(body, { radius: inlet.radius, center: inlet.center }, [1, 0], far ? 7 : 14, DARK);
    const core: Tube = {
      radius: (s) => e * 0.5 * (1 - s) + 0.02,
      center: (s) => [side * x, engineY, front - el * (0.92 + s * 0.3)],
    };
    loft(body, core, [0, 1], far ? 6 : 10, STEEL);
    body.box(
      [side * x, (engineY + e * 0.8 + under[1]) / 2, under[2] + el * 0.05],
      [e * 0.24, Math.max(0.3, under[1] - engineY - e * 0.7), el * 0.75],
      WING,
    );
    if (!far) {
      // Main gear: a leg and its wheels.
      const wheel = r * 0.3;
      const gearX = r * 1.75;
      const gearZ = -L * 0.035;
      body.box([side * gearX, (wingY + wheel) / 2, gearZ], [0.26, wingY - wheel, 0.32], STEEL);
      const bogies = plan.span > 50 ? [-0.85, 0.85] : [0];
      for (const b of bogies)
        for (const w of [-1, 1])
          body.wheel([side * gearX + w * wheel * 0.62, wheel, gearZ + b], wheel, wheel * 0.7);
    }
  }
  // The fin, and the paint that sweeps up to it.
  const finZ = -L * 0.5 + plan.tail * 0.62;
  const finY = fuselage.center(1 - tail * 0.5)[1] + r * 0.5;
  const finTop = plan.top;
  const lean = (finTop - finY) * 0.86;
  surface(
    livery,
    [
      { at: [0, finY, finZ + plan.fin * 0.3], chord: plan.fin * 1.45, thick: plan.fin * 0.09 },
      {
        at: [0, finY + (finTop - finY) * 0.16, finZ - lean * 0.12],
        chord: plan.fin * 1.02,
        thick: plan.fin * 0.09,
      },
      { at: [0, finTop, finZ - lean], chord: plan.fin * 0.4, thick: plan.fin * 0.045 },
    ],
    [1, 0, 0],
    WHITE,
    true,
  );
  loft(
    livery,
    fuselage,
    far
      ? [1 - tail * 0.62, 1 - tail * 0.05]
      : [0.62, 0.45, 0.28, 0.12, 0.03].map((v) => 1 - tail * v),
    far ? 6 : 12,
    WHITE,
    [-Math.PI * 0.62, Math.PI * 0.62],
    // Coarser facets than the fuselage's cut under it: held off by more than they differ.
    far ? r * 0.14 : 0.025,
  );
  if (!far) {
    // The flight deck's glass, wrapped round the nose.
    const deck = [nose * 0.29, nose * 0.4, nose * 0.52];
    loft(body, fuselage, deck.slice(0, 2), 8, GLASS, [-0.62, 0.62], 0.03);
    for (const side of [-1, 1])
      loft(body, fuselage, deck, 2, GLASS, side > 0 ? [0.66, 1.12] : [-1.12, -0.66], 0.03);
    // Cabin windows and doors, on the fuselage's shoulder.
    const cabin: readonly [number, number] = [nose * 1.12, 1 - tail * 0.66];
    const up = Math.acos(0.2);
    const tall = 0.17 / r;
    const pitch = (cabin[1] - cabin[0]) / plan.windows;
    for (const side of [-1, 1]) {
      const arc: readonly [number, number] =
        side > 0 ? [up - tall, up + tall] : [-up - tall, -up + tall];
      for (let i = 0; i < plan.windows; i++) {
        const s = cabin[0] + pitch * (i + 0.5);
        loft(body, fuselage, [s - 0.12 / L, s + 0.12 / L], 1, GLASS, arc, 0.02);
      }
      const door: readonly [number, number] =
        side > 0 ? [up - 0.62 / r, up + 0.95 / r] : [-up - 0.95 / r, -up + 0.62 / r];
      for (const s of [nose * 1.02, cabin[1] + pitch * 0.6]) {
        loft(body, fuselage, [s - 0.52 / L, s - 0.46 / L], 3, STEEL, door, 0.022);
        loft(body, fuselage, [s + 0.46 / L, s + 0.52 / L], 3, STEEL, door, 0.022);
      }
    }
    // Nose gear.
    const wheel = r * 0.2;
    const z = L * 0.5 - plan.nose * 1.05;
    body.box([0, (axis - r + wheel) / 2, z], [0.18, axis - r * 0.8 - wheel, 0.2], STEEL);
    for (const w of [-1, 1]) body.wheel([w * wheel * 0.7, wheel, z], wheel, wheel * 0.7);
  }
  return { body: body.geometry(), livery: livery.geometry() };
}

/** A high-winged single: what most of an airfield's ramp is. */
function light(far: boolean): ParkedAircraftGeometry {
  const body = new Facets();
  const livery = new Facets();
  const { length: L, span } = STAND_AIRCRAFT.light;
  const fuselage: Tube = {
    radius: (s) =>
      s < 0.1
        ? 0.34 + s * 2.4
        : s < 0.42
          ? 0.58 + Math.sin(((s - 0.1) / 0.32) * Math.PI) * 0.1
          : 0.58 - ((s - 0.42) / 0.58) * 0.46,
    center: (s) => [0, 1.42 + (s > 0.42 ? (s - 0.42) * 0.55 : 0), L * (0.46 - s * 0.94)],
  };
  const stations = far ? [0, 0.12, 0.42, 1] : [0, 0.05, 0.12, 0.22, 0.32, 0.42, 0.7, 1];
  loft(body, fuselage, stations, far ? 6 : 12, WHITE);
  // Cabin glass between the cowling and the wing.
  loft(body, fuselage, [0.2, 0.27, 0.42], far ? 4 : 8, GLASS, [-1.35, 1.35], 0.03);
  const wingY = 2.12;
  for (const side of [-1, 1]) {
    surface(
      body,
      [
        { at: [0, wingY, L * 0.18], chord: 1.55, thick: 0.22 },
        { at: [side * span * 0.26, wingY + 0.05, L * 0.18], chord: 1.55, thick: 0.2 },
        { at: [side * span * 0.5, wingY + 0.1, L * 0.16], chord: 1.1, thick: 0.13 },
      ],
      [0, 1, 0],
      WHITE,
      side > 0,
    );
    surface(
      body,
      [
        { at: [0, 1.75, -L * 0.38], chord: 1.1, thick: 0.1 },
        { at: [side * 1.65, 1.75, -L * 0.4], chord: 0.75, thick: 0.06 },
      ],
      [0, 1, 0],
      WHITE,
      side > 0,
    );
    if (!far) {
      surface(
        body,
        [
          { at: [side * 0.5, 1.1, L * 0.13], chord: 0.2, thick: 0.06 },
          { at: [side * span * 0.24, wingY, L * 0.12], chord: 0.2, thick: 0.06 },
        ],
        [0, 1, 0],
        STEEL,
        side > 0,
      );
      surface(
        body,
        [
          { at: [side * 0.4, 1.02, L * 0.03], chord: 0.22, thick: 0.07 },
          { at: [side * 1.14, 0.26, L * 0.03], chord: 0.16, thick: 0.06 },
        ],
        [0, 1, 0],
        STEEL,
        side > 0,
      );
      body.wheel([side * 1.16, 0.24, L * 0.02], 0.24, 0.16);
    }
  }
  if (!far) {
    body.wheel([0, 0.2, L * 0.36], 0.2, 0.14);
    body.box([0, 0.65, L * 0.36], [0.08, 0.85, 0.1], STEEL);
  }
  // Propeller, standing still.
  body.box([0, 1.42, L * 0.475], [0.14, 1.85, 0.05], DARK);
  surface(
    livery,
    [
      { at: [0, 1.7, -L * 0.33], chord: 1.55, thick: 0.1 },
      { at: [0, 2.72, -L * 0.42], chord: 0.75, thick: 0.06 },
    ],
    [1, 0, 0],
    WHITE,
    true,
  );
  // A stripe down each side.
  for (const arc of [
    [1.5, 1.8],
    [-1.8, -1.5],
  ] as const)
    loft(
      livery,
      fuselage,
      far ? [0.04, 0.42, 0.96] : [0.04, 0.12, 0.22, 0.32, 0.42, 0.7, 0.96],
      1,
      WHITE,
      arc,
      0.012,
    );
  return { body: body.geometry(), livery: livery.geometry() };
}

const made = new Map<string, ParkedAircraftGeometry>();
/** The shape of a stand's aircraft; built once, shared by every view of the page. */
export function parkedAircraftGeometry(
  aircraft: StandAircraft,
  far: boolean,
): ParkedAircraftGeometry {
  const key = `${aircraft}:${far}`;
  let geometry = made.get(key);
  if (geometry === undefined) {
    geometry = aircraft === 'light' ? light(far) : airliner(AIRLINERS[aircraft], far);
    made.set(key, geometry);
  }
  return geometry;
}
