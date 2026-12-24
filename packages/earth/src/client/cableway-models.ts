/**
 * What a cableway is built of: chairs, cabins, towers, station housings and their decks, drawn from
 * boxes, tubes and beams with a color at each vertex, so each kind of thing is one mesh and one
 * material. Generic shapes, no maker's design.
 *
 * Carriers are drawn in their own frame: the origin on the rope at the grip, +Y up, +Z the way they
 * travel. `CARRIERS` says where riders sit and board in that frame, and how far below the rope the
 * floor (or the ground under a chair's feet) is in a station, which is what sets the station's rope
 * height. Towers and stations are drawn where they stand, about the cableway's origin.
 *
 * Related: cableways.ts (uses these), cableway-line.ts (where everything is), rides.ts (what
 * boards the seats), test/cableways.test.ts.
 *
 * Gotchas:
 * - A rider faces +Z whatever the seat, so cabins have rows of seats, not benches face to face.
 */
import * as THREE from 'three';
import { TERMINAL } from './cableway-line';

export type EarthCablewayKind = 'chairlift' | 'gondola' | 'tram' | 'funicular';

type Point = readonly [number, number, number];

const STEEL = '#8f979d';
const DARK = '#3b4147';
const WHEEL = '#c9c3a4';
const CUSHION = '#2c3035';
const HOUSING = '#e9ebec';
const FLOOR = '#6d7276';

/** Boxes, tubes and beams gathered into one geometry with a color at each vertex. */
export class Shape {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly indices: number[] = [];

  get empty(): boolean {
    return this.positions.length === 0;
  }

  /** Four corners, in order round the face, seen from the side its normal points to. */
  quad(a: Point, b: Point, c: Point, d: Point, color: string): void {
    const tone = new THREE.Color(color);
    // Across its diagonals, so a triangle (two corners in one place) has a normal too.
    const u = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const v = new THREE.Vector3(d[0] - b[0], d[1] - b[1], d[2] - b[2]);
    const normal = u.cross(v).normalize();
    const base = this.positions.length / 3;
    for (const point of [a, b, c, d]) {
      this.positions.push(...point);
      this.normals.push(normal.x, normal.y, normal.z);
      this.colors.push(tone.r, tone.g, tone.b);
    }
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  /** A box of a size about a middle, turned so its own +Z points along (dx, dz). */
  box(at: Point, size: Point, color: string, dx = 0, dz = 1): void {
    const [w, h, l] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const corner = (x: number, y: number, z: number): Point => [
      at[0] + x * w * dz + z * l * dx,
      at[1] + y * h,
      at[2] - x * w * dx + z * l * dz,
    ];
    const face = (p: Point, q: Point, r: Point, s: Point): void => this.quad(p, q, r, s, color);
    face(corner(-1, -1, 1), corner(1, -1, 1), corner(1, 1, 1), corner(-1, 1, 1));
    face(corner(1, -1, -1), corner(-1, -1, -1), corner(-1, 1, -1), corner(1, 1, -1));
    face(corner(1, -1, 1), corner(1, -1, -1), corner(1, 1, -1), corner(1, 1, 1));
    face(corner(-1, -1, -1), corner(-1, -1, 1), corner(-1, 1, 1), corner(-1, 1, -1));
    face(corner(-1, 1, 1), corner(1, 1, 1), corner(1, 1, -1), corner(-1, 1, -1));
    face(corner(-1, -1, -1), corner(1, -1, -1), corner(1, -1, 1), corner(-1, -1, 1));
  }

  /** A round bar from one point to another, `r0` thick at the first and `r1` at the second. */
  tube(from: Point, to: Point, r0: number, r1: number, color: string, sides = 8): void {
    const axis = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const length = axis.length();
    if (length < 1e-6) return;
    axis.divideScalar(length);
    const side = new THREE.Vector3(0, 1, 0);
    if (Math.abs(axis.y) > 0.9) side.set(1, 0, 0);
    side.cross(axis).normalize();
    const up = new THREE.Vector3().crossVectors(axis, side);
    const tone = new THREE.Color(color);
    const base = this.positions.length / 3;
    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      const n = side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(up, Math.sin(angle));
      for (const [end, radius] of [
        [from, r0],
        [to, r1],
      ] as const) {
        this.positions.push(end[0] + n.x * radius, end[1] + n.y * radius, end[2] + n.z * radius);
        this.normals.push(n.x, n.y, n.z);
        this.colors.push(tone.r, tone.g, tone.b);
      }
    }
    for (let i = 0; i < sides; i++) {
      const [a, b, c, d] = [base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 3];
      this.indices.push(a, c, b, c, d, b);
    }
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

export interface CarrierSpec {
  /** Meters between the two ropes. */
  gauge: number;
  /** Rope to the deck in a station. */
  drop: number;
  /** Rope to the lowest part of the carrier. */
  hang: number;
  /** Where riders sit (the pelvis), in the carrier's frame. */
  seats: Point[];
  entries: Point[];
  exits: Point[];
  reach: number;
  /** Half its width, for the deck to leave room. */
  half: number;
}

const DEFAULT_SEATS: Readonly<Record<EarthCablewayKind, number>> = {
  chairlift: 4,
  gondola: 6,
  tram: 8,
  funicular: 8,
};
export const CARRIER_SEATS: Readonly<Record<EarthCablewayKind, readonly [number, number]>> = {
  chairlift: [2, 8],
  gondola: [2, 6],
  tram: [2, 12],
  funicular: [2, 12],
};

/** Meters: a chair's seat over the ground in a station, its width a rider, the rope to the seat. */
const SEAT_HEIGHT = 0.5;
const SEAT_WIDTH = 0.54;
const CHAIR_HANG = 2.75;
const GONDOLA = { width: 1.9, tall: 2.1, long: 2.1, hang: 3.3 } as const;
const TRAM = { width: 3, tall: 2.5, long: 5.2, hang: 6.4 } as const;
/** A carriage on rails: its floor over them, and it hangs from nothing. */
const FUNICULAR = { width: 2.5, tall: 2.5, long: 7, hang: -0.62 } as const;

/** Rows of seats across a cabin, facing forward, front row first. */
function rows(count: number, width: number, long: number, y: number, pitch: number): Point[] {
  const across = Math.max(1, Math.floor((width - 0.2) / SEAT_WIDTH));
  const deep = Math.ceil(count / across);
  return Array.from({ length: count }, (_, i): Point => {
    const row = Math.floor(i / across);
    const inRow = Math.min(across, count - row * across);
    const front = ((deep - 1) * pitch) / 2;
    return [
      ((i % across) - (inRow - 1) / 2) * SEAT_WIDTH,
      y,
      Math.min(long / 2 - 0.5, front - row * pitch),
    ];
  });
}

export function carrierSpec(kind: EarthCablewayKind, seats?: number): CarrierSpec {
  const count = seats ?? DEFAULT_SEATS[kind];
  if (kind === 'chairlift') {
    const width = count * SEAT_WIDTH;
    const drop = CHAIR_HANG + SEAT_HEIGHT;
    return {
      gauge: Math.max(4.6, width + 2.4),
      drop,
      hang: CHAIR_HANG + 0.1,
      seats: Array.from(
        { length: count },
        (_, i): Point => [(i - (count - 1) / 2) * SEAT_WIDTH, -CHAIR_HANG + 0.12, 0.02],
      ),
      entries: [[0, -drop, 1]],
      exits: [[0, -drop, 1.2]],
      reach: Math.max(2.6, width / 2 + 1.4),
      half: width / 2,
    };
  }
  if (kind === 'funicular') {
    const { width, long, hang } = FUNICULAR;
    const side = width / 2 + 0.7;
    const ways = [-2, 0, 2].flatMap((z): Point[] => [
      [side, -RAIL_TOP, z],
      [-side, -RAIL_TOP, z],
    ]);
    return {
      gauge: width + 1,
      drop: RAIL_TOP,
      hang: 0,
      seats: rows(count, width - 0.2, long, -hang + 0.5, 1.15),
      entries: ways,
      exits: ways,
      reach: 3.2,
      half: width / 2,
    };
  }
  const cabin = kind === 'gondola' ? GONDOLA : TRAM;
  const drop = cabin.hang + 0.12;
  const side = cabin.width / 2 + 0.6;
  return {
    gauge: kind === 'gondola' ? 5.6 : 8.5,
    drop,
    hang: cabin.hang,
    seats:
      kind === 'gondola'
        ? rows(count, cabin.width, cabin.long, -cabin.hang + 0.5, 0.9)
        : // Standing room: eyes at a standing height, the figure behind the panel.
          rows(count, cabin.width - 0.4, cabin.long, -cabin.hang + 0.92, 1.3),
    entries: [
      [side, -drop, 0],
      [-side, -drop, 0],
    ],
    exits: [
      [-side, -drop, 0],
      [side, -drop, 0],
    ],
    reach: kind === 'gondola' ? 2.6 : 3.4,
    half: cabin.width / 2,
  };
}

/** A chair or cabin, its solid parts and its glass, in the carrier's frame. */
export function carrierModel(
  kind: EarthCablewayKind,
  color: string,
  seats?: number,
): { body: THREE.BufferGeometry; glass?: THREE.BufferGeometry } {
  const body = new Shape();
  if (kind === 'chairlift') {
    const width = (seats ?? DEFAULT_SEATS.chairlift) * SEAT_WIDTH;
    const w = width / 2;
    const seat = -CHAIR_HANG;
    // The grip, and one arm behind the riders' heads.
    body.box([0, 0.02, 0], [0.16, 0.2, 0.5], DARK);
    body.tube([0, 0, 0], [0, -0.7, -0.3], 0.045, 0.045, STEEL);
    body.tube([0, -0.7, -0.3], [0, -1.62, -0.34], 0.045, 0.045, STEEL);
    body.tube([-w, -1.62, -0.34], [w, -1.62, -0.34], 0.035, 0.035, STEEL);
    for (const side of [-w, w]) {
      body.tube([side, -1.62, -0.34], [side, seat, -0.26], 0.03, 0.03, STEEL);
      body.tube([side, seat, -0.26], [side, seat - 0.03, 0.3], 0.03, 0.03, STEEL);
      body.tube([side, -2.2, -0.3], [side, -2.32, 0.34], 0.025, 0.025, STEEL);
    }
    body.box([0, seat, 0.03], [width, 0.09, 0.5], CUSHION);
    body.box([0, seat + 0.36, -0.27], [width, 0.5, 0.07], color);
    // The bar across the riders' laps.
    body.tube([-w, -2.32, 0.34], [w, -2.32, 0.34], 0.022, 0.022, STEEL);
    return { body: body.build() };
  }
  const { width, tall, long, hang } =
    kind === 'gondola' ? GONDOLA : kind === 'tram' ? TRAM : FUNICULAR;
  const [w, l, floor, top] = [width / 2, long / 2, -hang, -hang + tall];
  const panel = kind === 'tram' ? 1.02 : 0.85;
  if (kind === 'gondola') {
    body.box([0, 0.03, 0], [0.24, 0.26, 0.7], DARK);
    body.tube([0, 0, 0], [0, top + 0.1, 0], 0.06, 0.06, STEEL);
  } else if (kind === 'funicular') {
    // Two bogies on the rails under a dark frame, and the seats.
    body.box([0, floor - 0.16, 0], [width - 0.3, 0.2, long - 0.2], DARK);
    for (const z of [-l + 1.3, l - 1.3])
      for (const x of [-RAILS, RAILS])
        for (const f of [-0.45, 0.45])
          body.tube([x - 0.05, 0.24, z + f], [x + 0.05, 0.24, z + f], 0.24, 0.24, WHEEL, 12);
    for (const [, y, z] of rows(seats ?? DEFAULT_SEATS.funicular, width - 0.2, long, 0, 1.15)) {
      body.box([0, floor + 0.4 + y, z - 0.02], [width - 0.14, 0.08, 0.42], CUSHION);
      body.box([0, floor + 0.7 + y, z - 0.25], [width - 0.14, 0.5, 0.07], CUSHION);
    }
  } else {
    // A carriage of wheels on the rope, and a hanger down to the roof.
    body.box([0, 0.12, 0], [0.34, 0.34, 3.2], DARK);
    for (const z of [-0.5, 0.5]) body.tube([0, 0, z * 0.5], [0, top, z * 2.4], 0.09, 0.09, STEEL);
    body.tube([0, top + 1.4, -0.72], [0, top + 1.4, 0.72], 0.06, 0.06, STEEL);
  }
  body.box([0, floor, 0], [width, 0.12, long], FLOOR);
  body.box([0, top, 0], [width + 0.06, 0.14, long + 0.06], color);
  body.box([0, top + 0.1, 0], [width * 0.7, 0.1, long * 0.8], color);
  const wall = (x: number, z: number, along: boolean): void => {
    const size: Point = along ? [0.06, panel, long] : [width, panel, 0.06];
    body.box([x, floor + panel / 2, z], size, color);
    const rail: Point = along ? [0.07, 0.06, long] : [width, 0.06, 0.07];
    body.box([x, floor + panel + 0.03, z], rail, HOUSING);
  };
  wall(-w, 0, true);
  wall(w, 0, true);
  wall(0, -l, false);
  wall(0, l, false);
  for (const x of [-w, w])
    for (const z of [-l, l]) body.box([x, floor + tall / 2, z], [0.09, tall, 0.09], HOUSING);
  if (kind !== 'gondola')
    for (const x of [-w, w])
      for (const z of [-l / 3, l / 3])
        body.box([x, floor + tall / 2, z], [0.06, tall, 0.06], HOUSING);
  if (kind === 'gondola')
    for (const z of [-0.55, 0.35])
      body.box([0, floor + 0.4, z - 0.02], [width - 0.12, 0.08, 0.42], CUSHION);
  const glass = new Shape();
  const [low, high] = [floor + panel + 0.06, top - 0.07];
  const middle = (low + high) / 2;
  const height = high - low;
  for (const x of [-w, w]) glass.box([x, middle, 0], [0.02, height, long - 0.1], '#bcd3da');
  for (const z of [-l, l]) glass.box([0, middle, z], [width - 0.1, height, 0.02], '#bcd3da');
  return { body: body.build(), glass: glass.build() };
}

/** A funicular's rails: over the ground under them, and from the middle of the track. */
const RAIL_TOP = 0.02;
const RAILS = 0.62;
const RAIL = '#7f8285';

/** A stretch of a funicular's track: its ends (the top of the rails) and the ground there. */
export interface TrackPiece {
  from: Point;
  to: Point;
  /** The ground at each end; undefined where it has not streamed. */
  ground: readonly [number | undefined, number | undefined];
  /** A pier stands at its first end where the track is high. */
  pier: boolean;
}

/** Rails, sleepers and what carries them: a bed down to the ground, or a deck on piers. */
export function drawTrack(shape: Shape, piece: TrackPiece): void {
  const { from, to, ground } = piece;
  const [ex, ez] = [to[0] - from[0], to[2] - from[2]];
  const long = Math.hypot(ex, ez);
  if (long < 1e-3) return;
  const [dx, dz] = [ex / long, ez / long];
  /** A bar along the piece, `a` right of its middle, between two heights under the rails' tops. */
  const bar = (
    a: number,
    width: number,
    top: number,
    under: readonly [number, number],
    color: string,
  ): void => {
    const corner = (end: Point, side: number, y: number): Point => [
      end[0] - dz * (a + (side * width) / 2),
      end[1] - y,
      end[2] + dx * (a + (side * width) / 2),
    ];
    const [low, high] = under;
    shape.quad(
      corner(from, -1, top),
      corner(from, 1, top),
      corner(to, 1, top),
      corner(to, -1, top),
      color,
    );
    for (const side of [-1, 1]) {
      const [p, q, r, s] = [
        corner(from, side, low),
        corner(to, side, high),
        corner(to, side, top),
        corner(from, side, top),
      ];
      if (side > 0) shape.quad(q, p, s, r, color);
      else shape.quad(p, q, r, s, color);
    }
  };
  const depth = ([from[1], to[1]] as const).map((y, i) => y - (ground[i] ?? y - 0.5));
  const [a, b] = depth as [number, number];
  const high = Math.max(a, b) > 2.4;
  bar(0, 2.3, 0.2, high ? [0.75, 0.75] : [Math.max(0.4, a + 0.6), Math.max(0.4, b + 0.6)], FLOOR);
  for (const side of [-RAILS, RAILS]) bar(side, 0.09, 0, [0.2, 0.2], RAIL);
  const sleepers = Math.max(1, Math.round(long / 1.2));
  for (let i = 0; i < sleepers; i++) {
    const f = (i + 0.5) / sleepers;
    shape.box(
      [from[0] + ex * f, from[1] + (to[1] - from[1]) * f - 0.16, from[2] + ez * f],
      [1.9, 0.12, 0.24],
      DARK,
      dx,
      dz,
    );
  }
  if (high && piece.pier) {
    const foot = from[1] - a - 1.5;
    shape.box(
      [from[0], (from[1] - 0.7 + foot) / 2, from[2]],
      [1.5, from[1] - 0.7 - foot, 0.7],
      FLOOR,
      dx,
      dz,
    );
  }
}

/** Where a tower stands: about the cableway's origin, and the way of the line. */
export interface TowerPlace {
  x: number;
  z: number;
  dx: number;
  dz: number;
  ground: number;
  rope: number;
}

/** A tower with its crossarm and the wheels the two ropes run over. */
export function drawTower(
  shape: Shape,
  kind: EarthCablewayKind,
  gauge: number,
  place: TowerPlace,
): void {
  const { x, z, dx, dz, ground, rope } = place;
  const top = rope - 0.35;
  /** A point `a` right of the line and `f` along it from the tower. */
  const at = (a: number, y: number, f: number): Point => [
    x - dz * a + dx * f,
    y,
    z + dx * a + dz * f,
  ];
  if (kind === 'tram') {
    // Four legs leaning together, with a cross brace on each side of each story.
    const high = top - ground;
    const base = Math.max(1.6, high * 0.12);
    const half = (y: number): number => {
      const f = Math.min(1, Math.max(0, (y - ground) / high));
      return base + (1.1 - base) * f;
    };
    const corner = (a: number, f: number, y: number): Point => at(a * half(y), y, f * half(y));
    const sides = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const;
    for (const [a, f] of sides)
      shape.tube(corner(a, f, ground - 2), corner(a, f, top), 0.24, 0.16, STEEL, 6);
    const stories = Math.max(1, Math.round(high / 6));
    for (let s = 0; s < stories; s++) {
      const [low, up] = [ground + (high * s) / stories, ground + (high * (s + 1)) / stories];
      for (let i = 0; i < 4; i++) {
        const [a, f] = sides[i] as readonly [number, number];
        const [b, g] = sides[(i + 1) % 4] as readonly [number, number];
        shape.tube(corner(a, f, low), corner(b, g, up), 0.06, 0.06, STEEL, 4);
        shape.tube(corner(b, g, low), corner(a, f, up), 0.06, 0.06, STEEL, 4);
        shape.tube(corner(a, f, up), corner(b, g, up), 0.07, 0.07, STEEL, 4);
      }
    }
  } else {
    const stout = Math.min(0.55, 0.26 + (top - ground) * 0.012);
    shape.tube(at(0, ground - 2.5, 0), at(0, top, 0), stout, stout * 0.72, STEEL, 12);
    shape.box(at(0, ground + 0.1, 0), [stout * 3.4, 0.5, stout * 3.4], FLOOR, dx, dz);
  }
  shape.box(at(0, top, 0), [gauge + 0.7, 0.34, 0.42], STEEL, dx, dz);
  const long = kind === 'tram' ? 3.4 : 2.6;
  for (const side of [-1, 1]) {
    const a = (side * gauge) / 2;
    // The wheels under the rope, on a beam, with the walkway beside them.
    shape.box(at(a, rope - 0.24, 0), [0.14, 0.12, long], DARK, dx, dz);
    for (let i = 0; i < 5; i++) {
      const f = ((i - 2) * long) / 5.4;
      shape.tube(at(a - 0.06, rope - 0.17, f), at(a + 0.06, rope - 0.17, f), 0.14, 0.14, WHEEL, 8);
    }
    shape.box(at(a + side * 0.5, top + 0.1, 0), [0.4, 0.05, long], FLOOR, dx, dz);
  }
}

/** An end of the line: `dx`, `dz` point along the line away from it. */
export interface StationPlace {
  x: number;
  z: number;
  dx: number;
  dz: number;
  deck: number;
  rope: number;
}

/** A station's machinery and roof: round wheels under a housing, or a tram's open dock. */
export function drawStation(
  shape: Shape,
  kind: EarthCablewayKind,
  gauge: number,
  half: number,
  color: string,
  place: StationPlace,
): void {
  const { x, z, dx, dz, deck, rope } = place;
  const at = (a: number, y: number, f: number): Point => [
    x - dz * a + dx * f,
    y,
    z + dx * a + dz * f,
  ];
  if (kind === 'tram') {
    // A roof on six posts over both docks, its back closed.
    const wide = gauge / 2 + half + 1.1;
    const [back, front] = [-5.4, 4.6];
    const roof = rope + 1.5;
    for (const a of [-wide, wide])
      for (const f of [back, (back + front) / 2, front])
        shape.box(at(a, (deck + roof) / 2 - 0.5, f), [0.36, roof - deck + 1, 0.36], STEEL, dx, dz);
    shape.box(
      at(0, roof, (back + front) / 2),
      [wide * 2 + 1.6, 0.4, front - back + 2],
      color,
      dx,
      dz,
    );
    shape.box(at(0, (deck + roof) / 2, back - 0.3), [wide * 2, roof - deck, 0.24], HOUSING, dx, dz);
    // The ropes' anchor beam.
    shape.box(at(0, rope, back + 0.4), [gauge + 1.2, 0.5, 0.5], DARK, dx, dz);
    return;
  }
  if (kind === 'funicular') {
    // A platform roof each side of the carriage, a gantry between them and a stop at the end.
    const wide = half + 1.9;
    const roof = deck + 3.9;
    for (const a of [-wide, wide]) {
      for (const f of [-4.6, 0, 4.6])
        shape.box(at(a, (deck + roof) / 2 - 0.5, f), [0.22, roof - deck + 1, 0.22], STEEL, dx, dz);
    }
    shape.box(at(0, roof, 0), [wide * 2 + 1, 0.22, 11], color, dx, dz);
    shape.box(at(0, roof + 0.2, 0), [wide * 1.2, 0.2, 10], HOUSING, dx, dz);
    shape.box(at(0, deck + 0.6, -4.5), [2, 0.5, 0.5], DARK, dx, dz);
    shape.box(at(0, (deck + roof) / 2, -5.6), [wide * 2, roof - deck, 0.24], HOUSING, dx, dz);
    return;
  }
  const r = gauge / 2;
  // The wheel the rope goes round, on its shaft.
  const spokes = 8;
  for (let i = 0; i < 24; i++) {
    const [a, b] = [(i / 24) * Math.PI * 2, ((i + 1) / 24) * Math.PI * 2];
    shape.tube(
      at(Math.cos(a) * r, rope, Math.sin(a) * r),
      at(Math.cos(b) * r, rope, Math.sin(b) * r),
      0.09,
      0.09,
      WHEEL,
      5,
    );
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    shape.tube(at(0, rope, 0), at(Math.cos(a) * r, rope, Math.sin(a) * r), 0.06, 0.05, STEEL, 4);
  }
  // The housing over the wheel and the level rope, on two columns along the middle.
  const [from, to] = [-r - 0.7, TERMINAL + 0.4];
  const long = to - from;
  const mid = (from + to) / 2;
  const low = rope + 0.55;
  shape.box(at(0, low + 0.16, mid), [gauge + 1.5, 0.32, long], DARK, dx, dz);
  shape.box(at(0, low + 0.72, mid), [gauge + 1.2, 0.8, long - 0.4], color, dx, dz);
  shape.box(at(0, low + 1.2, mid), [gauge * 0.7, 0.2, long - 1.4], HOUSING, dx, dz);
  for (const f of [0, TERMINAL - 1.4])
    shape.box(at(0, (deck + low) / 2 - 0.4, f), [0.7, low - deck + 0.8, 0.9], STEEL, dx, dz);
  // The rails the grips run along while they are off the rope.
  for (const side of [-1, 1])
    shape.box(at(side * r, rope + 0.3, TERMINAL / 2), [0.2, 0.16, TERMINAL], DARK, dx, dz);
}

/** The deck of a station, in line coordinates: right of the line, and along it from its end. */
export function deckExtent(
  kind: EarthCablewayKind,
  gauge: number,
  half: number,
): { side: number; back: number; front: number } {
  if (kind === 'funicular') return { side: half + 2.6, back: -6.6, front: TERMINAL - 1 };
  return kind === 'tram'
    ? { side: gauge / 2 + half + 2.4, back: -6.4, front: 6 }
    : { side: gauge / 2 + half + 2.6, back: -gauge / 2 - half - 2.4, front: TERMINAL + 3 };
}
