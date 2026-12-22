/**
 * What a bore carries and is lit by: a railway tunnel's track, cable runs and wall lamps, a road
 * tunnel's lane lines, curbs and roof lamps, an underpass's strip lights, and the light each lamp
 * throws on the lining around it.
 *
 * The map draws the track or the road up to a portal and a tunnel from there; the painter leaves
 * tunnels alone, since it drapes what it draws on the ground and a bore's floor is not the
 * ground. So a bore was a bare concrete box with nothing in it, and a railway's rails stopped at
 * its mouth. They go on here, at the floor the bore was given (tunnels.ts): rails at the gauge and
 * height the surface layer lays them (rail-features.ts), lane lines where the surface layer and
 * the traffic put lanes (`inferLaneCount` across the way's width).
 *
 * No lamp is a light source. A lamp is an unlit bright face, and the light it throws is a soft
 * additive patch on the floor and the wall beside it, as the surface layer's street lamps throw
 * theirs (surface-lights.ts). A tunnel is lit by day as well, so they always show;
 * `setTerrainTunnelNight` makes the patches count for more as the daylight goes.
 *
 * None of it is solid: a walker crosses the rails, and what drives or rides through a bore reads
 * its floor (`sampleTerrainTunnel`). Where two bores share their space (tunnels.ts), each lays its
 * fittings only in the part of its cross-section that is its own, and stands nothing against the
 * side that is open to the other.
 */
import * as THREE from 'three';
import type { TerrainLinePath } from './line-path';
import { TerrainSurfaceMeshBuilder } from './linear-features';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import { TERRAIN_RAIL_HEIGHT, terrainRailOffset, terrainRailTrack } from './rail-features';
import type { TerrainTransportationFeature } from './semantic-types';
import { inferLaneCount } from './transport-features';
import type { TerrainTunnelFamily } from './tunnel-portals';

/** Colors of a bore's lining and floors. */
export const TERRAIN_TUNNEL_LINING: {
  readonly concrete: string;
  readonly soffit: string;
  readonly panel: string;
  readonly asphalt: string;
  readonly ballast: string;
  readonly paving: string;
  readonly platform: string;
  readonly tactile: string;
} = {
  concrete: '#8b8e88',
  // A roof under cover, a shade darker than the walls: soot, and no sky to light it.
  soffit: '#777a75',
  // The paneling of a road tunnel's walls, to above head height.
  panel: '#c3c5bb',
  asphalt: '#3d4448',
  ballast: '#66635e',
  paving: '#8d8c85',
  // A platform's deck and the strip along its edge, as the surface layer draws them.
  platform: '#b8b4a9',
  tactile: '#c9a227',
};

/** Mesh names; hosts and tests can find each part of a tile's tunnels by them. */
export const TERRAIN_TUNNEL_MESHES: {
  readonly lining: 'semantic:tunnels';
  readonly fittings: 'semantic:tunnel-fittings';
  readonly lamps: 'semantic:tunnel-lamps';
  readonly glow: 'semantic:tunnel-glow';
} = {
  lining: 'semantic:tunnels',
  fittings: 'semantic:tunnel-fittings',
  lamps: 'semantic:tunnel-lamps',
  glow: 'semantic:tunnel-glow',
};

/** How much of a lamp's thrown light shows by day, and at night. */
const GLOW_DAY = 0.5;
const GLOW_NIGHT = 0.95;

const LINING = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.95,
  side: THREE.DoubleSide,
});
const FITTINGS = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.82,
  side: THREE.DoubleSide,
});
const LAMPS = new THREE.MeshBasicMaterial({
  vertexColors: true,
  side: THREE.DoubleSide,
  toneMapped: false,
});
const GLOW = new THREE.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  side: THREE.DoubleSide,
  // Added light needs no back-to-front pass (three's would re-check the program twice a draw).
  forceSinglePass: true,
  opacity: GLOW_DAY,
});
// Added light: the renderer's haze dims it rather than adding its fog color (molen-client haze).
GLOW.defines = { MOLEN_FOG_DIMS: '' };

/** The material every bore's lining shares. */
export function terrainTunnelLiningMaterial(): THREE.Material {
  return LINING;
}

/**
 * How dark it is outside, 0 by day to 1 at night: the light tunnel lamps throw counts for more as
 * the daylight that reaches into a bore goes. Every bore shares the lamps' materials, so this
 * sets all of them at once.
 */
export function setTerrainTunnelNight(factor: number): void {
  if (!Number.isFinite(factor)) throw new Error('Night factor must be finite');
  const night = Math.max(0, Math.min(1, factor));
  GLOW.opacity = GLOW_DAY + (GLOW_NIGHT - GLOW_DAY) * night;
}

/** A cross-section of a bore at a station along it, and what of it is the bore's own. */
export interface TerrainTunnelSection {
  /** Meters along the bore. */
  d: number;
  /** The floor, and the top (the roof or lid, or the higher of an open stretch's wall tops). */
  y: number;
  /** How far the floor rises for each meter to the right: where a bore lands on its road. */
  tilt: number;
  top: number;
  /** The top of the wall on each side: an open stretch's differ, else `top`. */
  leftTop: number;
  rightTop: number;
  over: 'covered' | 'lid' | 'open';
  /**
   * The bore's own part of the section, as offsets across it (negative to its left): its half
   * width either way, less where another bore's space takes the edge.
   */
  lo: number;
  hi: number;
  /** All of the section lies in another bore: nothing of this one is built here. */
  gone: boolean;
  /** The centerline, tile-local, the step a meter of offset across is, and the way along. */
  x: number;
  z: number;
  nx: number;
  nz: number;
  tx: number;
  tz: number;
}

/** A section as the fittings read it: with whether a wall stands at each edge. */
export interface TerrainTunnelFittingSection extends TerrainTunnelSection {
  leftWall: boolean;
  rightWall: boolean;
}

/** A bore to fit out. */
export interface TerrainTunnelFittingBore {
  feature: TerrainTransportationFeature;
  family: TerrainTunnelFamily;
  path: TerrainLinePath;
  /** Half its width, and its clear height. */
  half: number;
  height: number;
  /** The stations its lining was built between: meters along it, each stretch's two ends. */
  spans: readonly (readonly [from: number, to: number])[];
  /** The cross-section at `d`, a station within stretch `span`. */
  section(span: number, d: number): TerrainTunnelFittingSection;
}

type Point = readonly [number, number, number];

/** A point of a section: `o` meters across it, `lift` over its floor. */
function at(s: TerrainTunnelSection, o: number, lift: number): [number, number, number] {
  return [s.x + s.nx * o, s.y + s.tilt * o + lift, s.z + s.nz * o];
}

/** The section a fraction `t` of the way between two of one stretch: everything in it is linear. */
function between(
  a: TerrainTunnelFittingSection,
  b: TerrainTunnelFittingSection,
  t: number,
): TerrainTunnelFittingSection {
  const mix = (p: number, q: number): number => p + (q - p) * t;
  return {
    d: mix(a.d, b.d),
    y: mix(a.y, b.y),
    tilt: mix(a.tilt, b.tilt),
    top: mix(a.top, b.top),
    leftTop: mix(a.leftTop, b.leftTop),
    rightTop: mix(a.rightTop, b.rightTop),
    over: a.over,
    lo: mix(a.lo, b.lo),
    hi: mix(a.hi, b.hi),
    gone: a.gone || b.gone,
    x: mix(a.x, b.x),
    z: mix(a.z, b.z),
    nx: mix(a.nx, b.nx),
    nz: mix(a.nz, b.nz),
    tx: a.tx,
    tz: a.tz,
    leftWall: a.leftWall && b.leftWall,
    rightWall: a.rightWall && b.rightWall,
  };
}

/** A face wound so its front looks along `toward`. */
function facing(
  builder: TerrainSurfaceMeshBuilder,
  points: Point[],
  toward: Point,
  color: THREE.Color,
): void {
  const [a, b, c] = points as [Point, Point, Point];
  const ux = b[0] - a[0],
    uy = b[1] - a[1],
    uz = b[2] - a[2],
    vx = c[0] - a[0],
    vy = c[1] - a[1],
    vz = c[2] - a[2];
  const dot =
    (uy * vz - uz * vy) * toward[0] +
    (uz * vx - ux * vz) * toward[1] +
    (ux * vy - uy * vx) * toward[2];
  builder.face(dot < 0 ? [...points].reverse() : points, color);
}

const UP: Point = [0, 1, 0];
const DOWN: Point = [0, -1, 0];

/** Soft patches of thrown light: fans bright at the middle and dark at the rim, drawn additively. */
class GlowPatches {
  private readonly positions: number[] = [];
  private readonly colors: number[] = [];
  /** An ellipse about `center` with half-axes `u` and `v`, its middle `strength` of `tint`. */
  patch(center: Point, u: Point, v: Point, tint: THREE.Color, strength: number): void {
    const ring: Point[] = [];
    for (let k = 0; k < 10; k++) {
      const angle = (k * Math.PI) / 5;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      ring.push([
        center[0] + u[0] * c + v[0] * s,
        center[1] + u[1] * c + v[1] * s,
        center[2] + u[2] * c + v[2] * s,
      ]);
    }
    for (let k = 0; k < ring.length; k++) {
      const p = ring[k] as Point,
        q = ring[(k + 1) % ring.length] as Point;
      this.positions.push(...center, ...p, ...q);
      this.colors.push(tint.r * strength, tint.g * strength, tint.b * strength, 0, 0, 0, 0, 0, 0);
    }
  }
  mesh(): THREE.Mesh | undefined {
    if (this.positions.length === 0) return undefined;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, GLOW);
    mesh.name = TERRAIN_TUNNEL_MESHES.glow;
    mesh.userData.terrainOwnedGeometry = true;
    return mesh;
  }
}

/** Meters over the floor a road tunnel's wall paneling reaches. */
const PANEL_HEIGHT = 2.6;
/** Meters between a track's sleepers, and their size. */
const SLEEPER_SPACING = 0.65;
const SLEEPER_HALF_WIDTH = 0.13;
const SLEEPER_LIFT = 0.035;
/** A rail's head half-width, its foot's, and the web's depth below the head (as surface-rail.ts). */
const RAIL_HEAD = 0.036;
const RAIL_FOOT = 0.065;
const RAIL_DEPTH = 0.17;

type SectionPair = [TerrainTunnelFittingSection, TerrainTunnelFittingSection];
type FittedBore = Pick<TerrainTunnelFittingBore, 'feature' | 'family' | 'half' | 'height'> & {
  sections: SectionPair[];
};

function visitFittingSpans(
  size: number,
  bore: TerrainTunnelFittingBore,
  fit: (...pair: SectionPair) => void,
): void {
  bore.spans.forEach(([from, to], span) => {
    const a = bore.section(span, from),
      b = bore.section(span, to);
    // Off the tile altogether: nothing of the stretch is this tile's.
    const corners = [
      at(a, -bore.half, 0),
      at(a, bore.half, 0),
      at(b, -bore.half, 0),
      at(b, bore.half, 0),
    ];
    if (
      Math.max(...corners.map((p) => p[0])) < 0 ||
      Math.min(...corners.map((p) => p[0])) > size ||
      Math.max(...corners.map((p) => p[2])) < 0 ||
      Math.min(...corners.map((p) => p[2])) > size
    )
      return;
    const whole = (s: TerrainTunnelSection): boolean =>
      !s.gone && s.lo <= -bore.half + 1e-6 && s.hi >= bore.half - 1e-6;
    if (whole(a) && whole(b)) {
      fit(a, b);
      return;
    }
    // Beside another bore the shared edge wanders: shorter stretches follow it.
    const parts = Math.max(1, Math.ceil((to - from) / 2));
    let previous = a;
    for (let k = 1; k <= parts; k++) {
      const next = k === parts ? b : bore.section(span, from + ((to - from) * k) / parts);
      fit(previous, next);
      previous = next;
    }
  });
}

/** Keep the clipped cross-sections, never the closure over the original grading and cutting work. */
export function prepareTunnelFittings(
  size: number,
  bores: readonly TerrainTunnelFittingBore[],
): Array<{ bounds: THREE.Box3; bores: FittedBore[]; meshes: THREE.Mesh[] | undefined }> {
  const cells = new Map<string, { bounds: THREE.Box3; bores: FittedBore[] }>();
  const point = new THREE.Vector3();
  for (const bore of bores) {
    const { height, half, feature, family } = bore;
    const portions = new Map<string, FittedBore>();
    visitFittingSpans(size, bore, (a, b) => {
      // Divide at existing lining stations. This preserves the spacing of lamps and track.
      const key = [a.x + b.x, a.y + b.y, a.z + b.z]
        .map((n, i) => Math.floor(n / (i === 1 ? 24 : 160)))
        .join('/');
      let cell = cells.get(key);
      if (!cell) {
        cell = { bounds: new THREE.Box3(), bores: [] };
        cells.set(key, cell);
      }
      let portion = portions.get(key);
      if (!portion) {
        portion = { height, half, feature, family, sections: [] };
        cell.bores.push(portion);
        portions.set(key, portion);
      }
      portion.sections.push([a, b]);
      for (const s of [a, b]) {
        cell.bounds.expandByPoint(point.set(s.x - half, s.y, s.z - half));
        cell.bounds.expandByPoint(point.set(s.x + half, Math.min(s.top, s.y + height), s.z + half));
      }
    });
  }
  return [...cells.values()].map((cell) => ({
    ...cell,
    meshes: undefined as THREE.Mesh[] | undefined,
  }));
}

/**
 * The fittings of a tile's bores: up to three meshes (what stands in them, their lamps, and the
 * light the lamps throw), none solid. Everything is clipped to the tile or stands wholly in it, so
 * neighboring tiles' fittings meet without doubling.
 */
export function appendTerrainTunnelFittings(
  context: TerrainPyramidTileLayerContext,
  bores: readonly (TerrainTunnelFittingBore | FittedBore)[],
): THREE.Mesh[] {
  const size = context.tileSize;
  const solid = new TerrainSurfaceMeshBuilder(context);
  const lamps = new TerrainSurfaceMeshBuilder(context);
  const glow = new GlowPatches();
  const inTile = (p: Point): boolean => p[0] >= 0 && p[0] < size && p[2] >= 0 && p[2] < size;
  const color = {
    sleeper: new THREE.Color('#99968e'),
    railHead: new THREE.Color('#b2b3ae'),
    railWeb: new THREE.Color('#5f4c3e'),
    ledge: new THREE.Color('#84877f'),
    panel: new THREE.Color(TERRAIN_TUNNEL_LINING.panel),
    cable: new THREE.Color('#33363a'),
    paint: new THREE.Color('#d6d6cf'),
    lamp: new THREE.Color('#fff3d6'),
    light: new THREE.Color('#ffd9a0'),
  };
  /** Whether offsets `from` to `to` across a section are the bore's own. */
  const owned = (s: TerrainTunnelSection, from: number, to: number): boolean =>
    !s.gone && from >= s.lo - 1e-6 && to <= s.hi + 1e-6;
  /** A flat band along a stretch between two offsets, `lift` over the floor. */
  const band = (
    a: TerrainTunnelSection,
    b: TerrainTunnelSection,
    from: number,
    to: number,
    lift: number,
    tint: THREE.Color,
  ): void => {
    if (!owned(a, from, to) || !owned(b, from, to)) return;
    facing(
      solid,
      [at(a, from, lift), at(a, to, lift), at(b, to, lift), at(b, from, lift)],
      UP,
      tint,
    );
  };
  /** A raised strip against each wall that stands along the stretch: a curb, a walkway. */
  const ledges = (
    a: TerrainTunnelFittingSection,
    b: TerrainTunnelFittingSection,
    width: number,
    height: number,
  ): void => {
    for (const sign of [-1, 1]) {
      if (!(sign < 0 ? a.leftWall && b.leftWall : a.rightWall && b.rightWall)) continue;
      const edge0 = sign < 0 ? a.lo : a.hi,
        edge1 = sign < 0 ? b.lo : b.hi;
      const inner0 = edge0 - sign * width,
        inner1 = edge1 - sign * width;
      facing(
        solid,
        [at(a, edge0, height), at(a, inner0, height), at(b, inner1, height), at(b, edge1, height)],
        UP,
        color.ledge,
      );
      facing(
        solid,
        [at(a, inner0, 0), at(b, inner1, 0), at(b, inner1, height), at(a, inner0, height)],
        [-a.nx * sign, 0, -a.nz * sign],
        color.ledge,
      );
    }
  };
  /** The lamps a stretch holds of a row that stands every `spacing` meters from `phase`. */
  const every = (
    a: TerrainTunnelFittingSection,
    b: TerrainTunnelFittingSection,
    spacing: number,
    phase: number,
    visit: (s: TerrainTunnelFittingSection) => void,
  ): void => {
    const length = b.d - a.d;
    if (!(length > 0)) return;
    for (let k = Math.ceil((a.d - phase) / spacing); phase + k * spacing < b.d; k++) {
      const d = phase + k * spacing;
      if (d < a.d) continue;
      visit(between(a, b, (d - a.d) / length));
    }
  };
  /** A lamp on the roof at offset `o`, and the light it throws on the floor and the nearer wall. */
  const roofLamp = (
    s: TerrainTunnelFittingSection,
    o: number,
    halfLength: number,
    halfWidth: number,
    reach: number,
    spread: number,
  ): void => {
    if (!owned(s, o - halfWidth, o + halfWidth)) return;
    const center = at(s, o, 0);
    if (!inTile(center)) return;
    const y = s.top - s.y - 0.05;
    const along: Point = [s.tx * halfLength, 0, s.tz * halfLength];
    const corner = (side: number, end: number): [number, number, number] => {
      const p = at(s, o + side * halfWidth, y);
      return [p[0] + along[0] * end, p[1], p[2] + along[2] * end];
    };
    facing(lamps, [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], DOWN, color.lamp);
    // On the floor beneath, no wider than the bore's own part of it.
    const across = Math.min(spread, o - s.lo, s.hi - o);
    if (across > 0.3)
      glow.patch(
        at(s, o, 0.06),
        [s.tx * reach, 0, s.tz * reach],
        [s.nx * across, 0, s.nz * across],
        color.light,
        0.24,
      );
    // And down the wall it hangs nearer to.
    const sign = o < 0 ? -1 : 1;
    if (o !== 0 && (sign < 0 ? s.leftWall : s.rightWall)) {
      const edge = (sign < 0 ? s.lo : s.hi) - sign * 0.04;
      const height = s.top - s.y;
      glow.patch(
        at(s, edge, height * 0.55),
        [s.tx * reach * 0.9, 0, s.tz * reach * 0.9],
        [0, height * 0.42, 0],
        color.light,
        0.2,
      );
    }
  };
  /** A lamp on the wall at one side, and the light it throws on that wall and the floor by it. */
  const wallLamp = (s: TerrainTunnelFittingSection, sign: number): void => {
    if (s.gone || !(sign < 0 ? s.leftWall : s.rightWall)) return;
    const height = s.top - s.y;
    if (height < 2.4) return;
    const edge = sign < 0 ? s.lo : s.hi;
    const o = edge - sign * 0.05;
    const y = Math.min(3.4, height - 0.7);
    const center = at(s, o, y);
    if (!inTile(center)) return;
    const corner = (end: number, rise: number): [number, number, number] => [
      center[0] + s.tx * 0.45 * end,
      center[1] + rise * 0.09,
      center[2] + s.tz * 0.45 * end,
    ];
    facing(
      lamps,
      [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
      [-s.nx * sign, 0, -s.nz * sign],
      color.lamp,
    );
    const wash = Math.min(1.7, y - 0.15, height - y - 0.1 + 0.6);
    glow.patch(
      at(s, edge - sign * 0.04, y - 0.5),
      [s.tx * 4.5, 0, s.tz * 4.5],
      [0, wash, 0],
      color.light,
      0.3,
    );
    const across = Math.min(1.5, (s.hi - s.lo) / 2 - 0.2);
    if (across > 0.3)
      glow.patch(
        at(s, edge - sign * (across + 0.1), 0.07),
        [s.tx * 4.8, 0, s.tz * 4.8],
        [s.nx * across, 0, s.nz * across],
        color.light,
        0.18,
      );
  };

  for (const bore of bores) {
    const width = bore.half * 2;
    const track = bore.family === 'rail' ? terrainRailTrack(bore.feature) : undefined;
    const rails = track !== undefined && track.mode !== 'monorail' ? track : undefined;
    const lanes = bore.family === 'road' && width >= 5.5 ? inferLaneCount(bore.feature, width) : 0;
    const curb = width >= 6 ? 0.45 : 0.3;
    /** Everything one stretch of the bore holds, between two of its sections. */
    const fit = (a: TerrainTunnelFittingSection, b: TerrainTunnelFittingSection): void => {
      const length = b.d - a.d;
      if (!(length > 0) || (a.gone && b.gone)) return;
      const lit = a.over === 'covered';
      if (bore.family === 'rail') {
        if (rails !== undefined) {
          const sleeper = (rails.gauge + 1.17) / 2;
          for (let k = Math.ceil(a.d / SLEEPER_SPACING); k * SLEEPER_SPACING < b.d; k++) {
            const s = between(a, b, (k * SLEEPER_SPACING - a.d) / length);
            if (!owned(s, -sleeper, sleeper)) continue;
            const end = (side: number, along: number): [number, number, number] => {
              const p = at(s, side * sleeper, SLEEPER_LIFT);
              return [
                p[0] + s.tx * SLEEPER_HALF_WIDTH * along,
                p[1],
                p[2] + s.tz * SLEEPER_HALF_WIDTH * along,
              ];
            };
            facing(solid, [end(-1, -1), end(1, -1), end(1, 1), end(-1, 1)], UP, color.sleeper);
          }
          const offset = terrainRailOffset(rails.gauge);
          const head = rails.disused ? color.railWeb : color.railHead;
          for (const side of [-1, 1]) {
            const o = side * offset;
            if (!owned(a, o - RAIL_FOOT, o + RAIL_FOOT) || !owned(b, o - RAIL_FOOT, o + RAIL_FOOT))
              continue;
            band(a, b, o - RAIL_HEAD, o + RAIL_HEAD, TERRAIN_RAIL_HEIGHT, head);
            for (const face of [-1, 1])
              facing(
                solid,
                [
                  at(a, o + face * RAIL_HEAD, TERRAIN_RAIL_HEIGHT),
                  at(b, o + face * RAIL_HEAD, TERRAIN_RAIL_HEIGHT),
                  at(b, o + face * RAIL_FOOT, TERRAIN_RAIL_HEIGHT - RAIL_DEPTH),
                  at(a, o + face * RAIL_FOOT, TERRAIN_RAIL_HEIGHT - RAIL_DEPTH),
                ],
                [a.nx * face, 0.3, a.nz * face],
                color.railWeb,
              );
          }
        }
        // A walkway against each wall, clear of the sleepers' ends, and cable runs over it.
        if (Math.min(a.hi - a.lo, b.hi - b.lo) >= 4.4) ledges(a, b, 0.6, 0.3);
        for (const sign of [-1, 1]) {
          if (!(sign < 0 ? a.leftWall && b.leftWall : a.rightWall && b.rightWall)) continue;
          // Where that wall is tall enough to carry them.
          if (
            Math.min(
              (sign < 0 ? a.leftTop : a.rightTop) - a.y,
              (sign < 0 ? b.leftTop : b.rightTop) - b.y,
            ) < 2.8
          )
            continue;
          for (const run of sign < 0 ? [1.9, 2.15] : [2.05]) {
            const from = at(a, (sign < 0 ? a.lo : a.hi) - sign * 0.03, 0),
              to = at(b, (sign < 0 ? b.lo : b.hi) - sign * 0.03, 0);
            facing(
              solid,
              [
                [from[0], from[1] + run, from[2]],
                [to[0], to[1] + run, to[2]],
                [to[0], to[1] + run + 0.07, to[2]],
                [from[0], from[1] + run + 0.07, from[2]],
              ],
              [-a.nx * sign, 0, -a.nz * sign],
              color.cable,
            );
          }
        }
        if (lit) {
          every(a, b, 12, 3, (s) => wallLamp(s, -1));
          every(a, b, 12, 9, (s) => wallLamp(s, 1));
        }
        return;
      }
      if (bore.family === 'road') {
        if (width >= 4) ledges(a, b, curb, 0.22);
        // Paneling to above head height on the walls of a road under cover, a finger's width
        // inside the lining: the wall's own face is what shows from outside the bore.
        if (lit && bore.height >= 4.5)
          for (const sign of [-1, 1]) {
            if (!(sign < 0 ? a.leftWall && b.leftWall : a.rightWall && b.rightWall)) continue;
            const from = (sign < 0 ? a.lo : a.hi) - sign * 0.02,
              to = (sign < 0 ? b.lo : b.hi) - sign * 0.02;
            facing(
              solid,
              [
                at(a, from, 0.22),
                at(b, to, 0.22),
                at(b, to, PANEL_HEIGHT),
                at(a, from, PANEL_HEIGHT),
              ],
              [-a.nx * sign, 0, -a.nz * sign],
              color.panel,
            );
          }
        if (lanes > 0) {
          const edge = bore.half - curb - 0.15;
          for (const sign of [-1, 1])
            band(a, b, sign * edge - 0.06, sign * edge + 0.06, 0.012, color.paint);
          const lane = width / lanes;
          for (let k = 1; k < lanes; k++) {
            const o = -bore.half + k * lane;
            if (bore.feature.oneway !== true && lanes % 2 === 0 && k === lanes / 2) {
              // Two ways in one bore: a solid line between them.
              band(a, b, o - 0.07, o + 0.07, 0.012, color.paint);
              continue;
            }
            // Three meters of line in every twelve.
            for (let m = Math.floor(a.d / 12); m * 12 < b.d; m++) {
              const from = Math.max(a.d, m * 12),
                to = Math.min(b.d, m * 12 + 3);
              if (to - from < 0.05) continue;
              band(
                between(a, b, (from - a.d) / length),
                between(a, b, (to - a.d) / length),
                o - 0.06,
                o + 0.06,
                0.012,
                color.paint,
              );
            }
          }
        }
        if (lit) {
          // Two rows of roof lamps over a road wide enough for them, one down the middle else.
          const rows = width >= 6.5 ? [-bore.half / 2, bore.half / 2] : [0];
          for (const o of rows)
            every(a, b, 8, 4, (s) => roofLamp(s, o, 0.6, 0.16, 6, bore.half / 2 + 0.5));
        }
        return;
      }
      if (lit) every(a, b, 6, 3, (s) => roofLamp(s, 0, 0.45, 0.1, 4.2, bore.half - 0.1));
    };
    if ('sections' in bore) {
      for (const [a, b] of bore.sections) fit(a, b);
    } else visitFittingSpans(size, bore, fit);
  }

  const meshes: THREE.Mesh[] = [];
  const fittings = solid.mesh(TERRAIN_TUNNEL_MESHES.fittings, FITTINGS, false);
  if (fittings) meshes.push(fittings);
  const lampMesh = lamps.mesh(TERRAIN_TUNNEL_MESHES.lamps, LAMPS, false);
  if (lampMesh) meshes.push(lampMesh);
  const glowMesh = glow.mesh();
  if (glowMesh) meshes.push(glowMesh);
  for (const mesh of meshes) {
    // Nothing here is solid or worth a shadow pass: a walker steps over a rail.
    mesh.userData.walkIgnore = true;
    mesh.userData.shadowCaster = false;
    mesh.castShadow = false;
  }
  if (lampMesh) lampMesh.receiveShadow = false;
  if (glowMesh) glowMesh.receiveShadow = false;
  return meshes;
}
