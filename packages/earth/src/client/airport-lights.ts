// An airfield at night: each lit runway's edge, threshold, end, centreline and approach lights, as
// points of light (molen-client `createNightGlow`), so a runway from the air is the two white
// lines, green and red bars and long lead-in it is at a real airport. One glow batch an airport,
// built once from the airport catalog (`EarthAirport.runways`, those marked `lighted`) around the
// camera, in a frame anchored at the airport so float32 positions stay exact. Night only. The
// ground under an airport is first known from whatever terrain has loaded, often a coarse tile
// that is not yet graded (Ciampino's root tile has its runway 20 m higher at one end than the
// graded runway drawn later), so each look re-places the lights on the ground as it is then.
//
// Spacing and colors follow typical runway lighting: white edge lights every 60 m, amber on the
// last 600 m; green threshold and red end bars across the runway; white centreline lights every
// 30 m on runways 45 m wide or more; and an approach line of white lights every 30 m out to 900 m,
// with a crossbar 300 m out. Sizes are a lamp's glare, never under a pixel and a half.

import {
  createNightGlow,
  createNightGlowGeometry,
  NIGHT_GLOW_STRIDE,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import type { EarthAirport, EarthAirports } from './airports';

/** The colors runway lights are drawn in, linear, at their core's brightness. */
const WHITE: readonly [number, number, number] = [2.4, 2.25, 1.9];
const AMBER: readonly [number, number, number] = [2.4, 1.4, 0.35];
const GREEN: readonly [number, number, number] = [0.35, 2.4, 0.7];
const RED: readonly [number, number, number] = [2.4, 0.18, 0.12];

/** Spacing along a runway, meters. */
const EDGE_SPACING = 60;
const CENTRE_SPACING = 30;
const APPROACH_SPACING = 30;
/** The edge lights' amber stretch before the far end, the approach line's length, its bar. */
const CAUTION = 600;
const APPROACH = 900;
const CROSSBAR = 300;
/** Runways this wide or wider have centreline lights. */
const CENTRELINE_WIDTH = 45;
/** Lights stand this high over the ground; their glare is this wide, in meters and pixels. */
const LIGHT_HEIGHT = 0.4;
const RADIUS = 0.6;
const PIXELS = 1.5;
/** Airports are looked for within this many degrees of the camera, at most this often. */
const SEARCH_DEGREES = 0.12;
const SEARCH_MS = 3000;
const SEARCH_MOVE = 2000;
/** A light is moved when the ground under it has changed by more than this, meters. */
const REPLACE_HEIGHT = 0.05;

interface BuiltAirport {
  mesh: THREE.Mesh;
  /** Its lights as drawn, from the mesh's anchor (NIGHT_GLOW_STRIDE floats each). */
  lights: Float32Array;
}

export interface EarthAirportLightsOptions {
  airports: Pick<EarthAirports, 'inBounds'>;
  /** The glow material (`createNightGlowMaterialAsync`), the host's; its opacity is the night. */
  material: THREE.Material;
  /** WGS84 longitude and latitude to absolute world x and z, meters. */
  project: (longitude: number, latitude: number) => readonly [number, number];
  /** Absolute world x and z to WGS84 longitude and latitude. */
  unproject: (x: number, z: number) => readonly [number, number];
  sampleHeight: (x: number, z: number) => number | undefined;
}

/** A lit runway's lights, in meters from `anchor` (eight floats each: see NIGHT_GLOW_STRIDE). */
export function runwayLights(
  ends: readonly [readonly [number, number], readonly [number, number]],
  width: number,
  height: (x: number, z: number) => number,
  anchor: readonly [number, number, number],
  out: number[],
): void {
  const [a, b] = ends;
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  if (!(length > 100)) return;
  const ux = dx / length,
    uz = dz / length;
  const nx = -uz,
    nz = ux;
  const half = width / 2 + 1;
  const light = (along: number, across: number, color: readonly number[]): void => {
    const x = a[0] + ux * along + nx * across;
    const z = a[1] + uz * along + nz * across;
    out.push(
      x - anchor[0],
      height(x, z) + LIGHT_HEIGHT - anchor[1],
      z - anchor[2],
      RADIUS,
      color[0] as number,
      color[1] as number,
      color[2] as number,
      PIXELS,
    );
  };
  // Edge lights both sides, amber on the last stretch before each end (seen from either way,
  // the nearer end's stretch: half the runway each).
  const edges = Math.max(1, Math.round(length / EDGE_SPACING));
  for (let i = 0; i <= edges; i++) {
    const along = (i / edges) * length;
    const caution = Math.min(along, length - along) < CAUTION && length > 2 * CAUTION + 400;
    for (const side of [-half, half]) light(along, side, caution ? AMBER : WHITE);
  }
  if (width >= CENTRELINE_WIDTH)
    for (let along = CENTRE_SPACING; along < length; along += CENTRE_SPACING)
      light(along, 0, WHITE);
  // Each end: a green threshold bar facing the approach, a red end bar inside it, and an approach
  // line out from it with a crossbar.
  const bar = Math.max(4, Math.round(width / 4));
  for (const [at, outward] of [
    [0, -1],
    [length, 1],
  ] as const) {
    for (let i = 0; i <= bar; i++) {
      const across = -half + (i / bar) * 2 * half;
      light(at + outward, across, GREEN);
      light(at - outward, across, RED);
    }
    for (let step = APPROACH_SPACING; step <= APPROACH; step += APPROACH_SPACING)
      light(at + outward * step, 0, WHITE);
    for (let across = -12; across <= 12; across += 3) light(at + outward * CROSSBAR, across, WHITE);
  }
}

/** Lit runways' lights around the camera, one glow batch an airport. */
export class EarthAirportLights {
  /** In absolute world coordinates, like the terrain stream object. */
  readonly object: THREE.Group = new THREE.Group();
  private readonly built = new Map<string, BuiltAirport>();
  /** Built airports near the camera at the last look, whose lights are re-placed a frame each. */
  private readonly replace: string[] = [];
  private searchedAt = Number.NEGATIVE_INFINITY;
  private searchedFrom: readonly [number, number] = [Number.NaN, Number.NaN];
  private searching = false;
  private disposed = false;

  constructor(private readonly options: EarthAirportLightsOptions) {
    this.object.name = 'earth:airport-lights';
    this.object.visible = false;
  }

  /** Lights shown with the night (0 day, 1 night); airports looked for now and then. */
  update(camera: readonly [number, number, number], night: number): void {
    if (this.disposed) return;
    const material = this.options.material;
    material.opacity = Math.max(0, Math.min(1, night));
    material.visible = material.opacity > 0;
    this.object.visible = night > 0;
    if (night <= 0) return;
    const next = this.replace.pop();
    const replaced = next === undefined ? undefined : this.built.get(next);
    if (replaced !== undefined) this.replaceOnGround(replaced);
    const now = performance.now();
    const moved = Math.hypot(camera[0] - this.searchedFrom[0], camera[2] - this.searchedFrom[1]);
    if (this.searching || (now - this.searchedAt < SEARCH_MS && !(moved > SEARCH_MOVE))) return;
    this.searchedAt = now;
    this.searchedFrom = [camera[0], camera[2]];
    this.searching = true;
    const [longitude, latitude] = this.options.unproject(camera[0], camera[2]);
    void this.options.airports
      .inBounds([
        longitude - SEARCH_DEGREES,
        latitude - SEARCH_DEGREES,
        longitude + SEARCH_DEGREES,
        latitude + SEARCH_DEGREES,
      ])
      .then((airports) => {
        if (this.disposed) return;
        for (const airport of airports)
          if (!this.built.has(airport.id)) this.build(airport);
          else if (!this.replace.includes(airport.id)) this.replace.push(airport.id);
      })
      .catch(() => {})
      .finally(() => {
        this.searching = false;
      });
  }

  /** Lights built: airports and lights. */
  stats(): { airports: number; lights: number } {
    let lights = 0;
    for (const { mesh } of this.built.values())
      lights += (mesh.geometry as THREE.InstancedBufferGeometry).instanceCount;
    return { airports: this.built.size, lights };
  }

  /**
   * Moves an airport's lights onto the ground as it is now: finer or graded terrain, or pavement,
   * loaded since they were placed. A light whose ground is unknown stays where it is.
   */
  private replaceOnGround({ mesh, lights }: BuiltAirport): void {
    const { sampleHeight } = this.options;
    const { x, y, z } = mesh.position;
    let moved = false;
    for (let at = 0; at < lights.length; at += NIGHT_GLOW_STRIDE) {
      const ground = sampleHeight(x + (lights[at] as number), z + (lights[at + 2] as number));
      if (ground === undefined) continue;
      const height = ground + LIGHT_HEIGHT - y;
      if (!(Math.abs(height - (lights[at + 1] as number)) > REPLACE_HEIGHT)) continue;
      lights[at + 1] = height;
      moved = true;
    }
    if (!moved) return;
    // A new geometry rather than an upload: the batch's bounds follow its lights.
    mesh.geometry.dispose();
    mesh.geometry = createNightGlowGeometry(lights);
  }

  private build(airport: EarthAirport): void {
    if (this.built.has(airport.id)) return;
    const runways = airport.runways.filter((runway) => runway.lighted);
    const first = runways[0];
    if (first === undefined) return;
    const { project, sampleHeight } = this.options;
    const [ax, az] = project(first.ends[0][0], first.ends[0][1]);
    // Until the ground under the airport has loaded its height is unknown: built at the next look.
    const ground = sampleHeight(ax, az);
    if (ground === undefined) return;
    const height = (x: number, z: number): number => sampleHeight(x, z) ?? ground;
    const anchor: [number, number, number] = [ax, ground, az];
    const data: number[] = [];
    for (const runway of runways) {
      const a = project(runway.ends[0][0], runway.ends[0][1]);
      const b = project(runway.ends[1][0], runway.ends[1][1]);
      runwayLights([a, b], runway.width, height, anchor, data);
    }
    if (data.length === 0) return;
    const lights = new Float32Array(data);
    const mesh = createNightGlow(
      lights,
      this.options.material,
      data.length / NIGHT_GLOW_STRIDE,
      `earth:airport-lights:${airport.id}`,
    );
    mesh.position.set(...anchor);
    mesh.updateMatrix();
    this.built.set(airport.id, { mesh, lights });
    this.object.add(mesh);
  }

  dispose(): void {
    this.disposed = true;
    for (const { mesh } of this.built.values()) mesh.geometry.dispose();
    this.built.clear();
    this.replace.length = 0;
    this.object.clear();
  }
}
