/** Local facade accents and instanced identity signs for arbitrary outlines. */
import { dmath } from '@bendyline/molen-kernel/determinism';
import { ringSignedArea } from './geometry2d';
import type { MeshBufferBuilder } from './mesh-buffers';
import { modelBox } from './model-primitives';
import type { PropPlacement } from './props';
import type { SignPlacement } from './sign-mesh';
import type { BuildingSignage, StorefrontRequest, Vec2, Vec3 } from './types';

/** Frontages this wide and wider are not street shopfronts: no projecting sign, meters. */
const BLADE_FRONTAGE = 14;
/** A stacked tenants' column: how far along the edge from its start, and each board's width. */
const STACK_INSET = 0.55;
const STACK_WIDTH = 0.72;
/** The narrowest bay worth a sign of its own where an edge is crowded, meters. */
const BAY_MIN = 3.6;
/** A tall board needs this much wall above the fascia, meters, and keeps this far below the top. */
const TALL_WALL = 2.2;
const TALL_HEADROOM = 0.4;
/** An OPEN sign's size in the window, meters, and its tubes' color. */
const OPEN_WIDTH = 0.62;
const OPEN_HEIGHT = 0.3;
const OPEN_INK = '#ff2a2a';

/** What a building tells its storefronts beyond their bays: how they sign, and its floors. */
export interface StorefrontLayout {
  signage?: BuildingSignage;
  /** The ground floor's height, the height of each floor above it, and how many floors. */
  groundFloorHeight: number;
  floorHeight: number;
  floors: number;
}

const byIdentity = (a: StorefrontRequest, b: StorefrontRequest): number =>
  a.identity < b.identity ? -1 : a.identity > b.identity ? 1 : 0;
const byRank = (a: StorefrontRequest, b: StorefrontRequest): number =>
  (a.rank ?? 0) - (b.rank ?? 0) || byIdentity(a, b);

/** A storefront's bay along an outline edge: its middle and width, meters from the edge's start. */
export interface StorefrontBay {
  request: StorefrontRequest;
  center: number;
  width: number;
}
interface EdgeBays {
  edge: number;
  length: number;
  bays: StorefrontBay[];
  /** Those past the edge's bays, best ranked first. */
  stacked: StorefrontRequest[];
}

/**
 * Which edge each storefront is on, and its bay there. With `baysPerEdge` the best-ranked keep the
 * bays of a crowded edge and the others stack (or show nothing).
 */
export function storefrontBays(
  requests: readonly StorefrontRequest[],
  outline: readonly Vec2[],
  seams: ReadonlySet<number> | undefined,
  baysPerEdge?: number,
): EdgeBays[] {
  const groups = new Map<number, Array<{ request: StorefrontRequest; t: number }>>();
  // A bounded number of identity markers per building, sorted independently of source order.
  const order = baysPerEdge !== undefined ? byRank : byIdentity;
  for (const request of [...requests].sort(order).slice(0, 12)) {
    let best: { edge: number; t: number; distance: number } | undefined;
    for (let edge = 0; edge < outline.length; edge++) {
      if (seams?.has(edge)) continue;
      const a = outline[edge] as Vec2,
        b = outline[(edge + 1) % outline.length] as Vec2;
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz);
      if (length < 2) continue;
      const t = Math.max(
        0,
        Math.min(
          1,
          ((request.at[0] - a[0]) * dx + (request.at[1] - a[1]) * dz) / (length * length),
        ),
      );
      const distance = Math.hypot(request.at[0] - a[0] - t * dx, request.at[1] - a[1] - t * dz);
      if (!best || distance < best.distance) best = { edge, t, distance };
    }
    if (!best) continue;
    const group = groups.get(best.edge) ?? [];
    group.push({ request, t: best.t });
    groups.set(best.edge, group);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([edge, all]) => {
      let group = all;
      let stacked: StorefrontRequest[] = [];
      const a = outline[edge] as Vec2,
        b = outline[(edge + 1) % outline.length] as Vec2;
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // Only a crowded edge, too short for every storefront to have a bay a sign fits, is capped.
      const room = Math.max(1, Math.floor(length / BAY_MIN));
      const fits = Math.min(room, baysPerEdge ?? room);
      if (baysPerEdge !== undefined && all.length > room) {
        const ranked = all.map((entry) => entry.request).sort(byRank);
        const keep = new Set(ranked.slice(0, fits));
        group = all.filter((entry) => keep.has(entry.request));
        stacked = ranked.filter((request) => !keep.has(request));
      }
      group.sort((a, b) => a.t - b.t || (a.request.identity < b.request.identity ? -1 : 1));
      const slot = length / group.length;
      const bays = group.map(({ request, t }, i): StorefrontBay => {
        // If adjacent points compete for a frontage, give them stable nonoverlapping bays.
        const margin = Math.min(request.width ?? 10, length - 0.5) / 2 + 0.2;
        const center =
          group.length > 1
            ? (i + 0.5) * slot
            : Math.max(margin, Math.min(length - margin, t * length));
        const width = Math.min(
          request.width ?? 10,
          slot - 0.5,
          2 * Math.min(center, length - center) - 0.4,
        );
        return { request, center, width };
      });
      return { edge, length, bays, stacked };
    });
}

/** The narrowest bay a shopfront is built in, meters. */
export const STOREFRONT_MIN_WIDTH = 1.8;

/**
 * Fascia, canopy, door and pilasters into `out`, and each storefront's sign: a model placement
 * (returned), or, for a storefront with a `sign` name when `named` collects them, a
 * {@link SignPlacement} for the batch's sign mesh. With a `layout` whose signage caps the bays,
 * the best-ranked storefronts of an edge take its bays and the rest may stack up its wall.
 * `under` keeps every fascia below that height over `base`: the first floor's line on a front whose
 * ornament starts there.
 */
export function buildStorefronts(
  requests: readonly StorefrontRequest[],
  outline: readonly Vec2[],
  base: number,
  topAt: (p: Vec2) => number,
  seams: ReadonlySet<number> | undefined,
  simplified: boolean,
  out: MeshBufferBuilder,
  openEntrance = false,
  named?: SignPlacement[],
  layout?: StorefrontLayout,
  under?: number,
): PropPlacement[] {
  const props: PropPlacement[] = [];
  const winding = ringSignedArea(outline) >= 0 ? 1 : -1;
  const edges = storefrontBays(requests, outline, seams, layout?.signage?.baysPerEdge);
  for (const { edge, length, bays, stacked } of edges) {
    const a = outline[edge] as Vec2,
      b = outline[(edge + 1) % outline.length] as Vec2;
    const dx = (b[0] - a[0]) / length,
      dz = (b[1] - a[1]) / length;
    const nx = dz * winding,
      nz = -dx * winding,
      yaw = dmath.atan2(nx, nz);
    // The highest fascia top on the edge: stacked boards start above it.
    let fasciaTop = base + (layout?.groundFloorHeight ?? 0);
    for (const { request, center, width } of bays) {
      if (width < STOREFRONT_MIN_WIDTH) continue;
      const x = a[0] + dx * center,
        z = a[1] + dz * center;
      // Broad retail frontages lift the fascia toward their taller parapet.
      const frontageHeight = Math.min(
        width >= 20 ? Math.min(8, width * 0.34) : 5.2,
        under ?? Number.POSITIVE_INFINITY,
      );
      const wallTop = topAt([x, z]);
      const top = Math.min(wallTop - 0.12, base + frontageHeight),
        height = top - base;
      if (height < 2.4) continue;
      fasciaTop = Math.max(fasciaTop, top);
      const band = Math.min(width >= 20 ? 2.4 : 1.5, height * 0.28),
        bottom = top - band;
      const place = (side: number, y: number, forward: number): Vec3 => [
        x + dmath.cos(yaw) * side + nx * forward,
        y,
        z - dmath.sin(yaw) * side + nz * forward,
      ];
      modelBox(out, place(0, bottom + band / 2, 0.1), [width, band, 0.28], request.accent, yaw);
      if (!simplified) {
        modelBox(out, place(0, bottom - 0.14, 0.65), [width + 0.1, 0.2, 1.4], request.accent, yaw);
        const doorHeight = Math.min(2.5, bottom - base - 0.2);
        if (!openEntrance)
          modelBox(
            out,
            place(0, base + doorHeight / 2, 0.16),
            [Math.min(2.0, width * 0.42), doorHeight, 0.12],
            '#243c4b',
            yaw,
          );
        for (const side of [-1, 1])
          modelBox(
            out,
            place(side * (width / 2 - 0.15), base + (bottom - base) / 2, 0.08),
            [0.26, bottom - base, 0.24],
            request.accent,
            yaw,
          );
      }
      const native = request.signSize ?? [4, 1.35];
      const scale = Math.min((width * 0.88) / native[0], (band * 0.84) / native[1]);
      if (scale <= 0) continue;
      const model: PropPlacement = {
        model: request.signModel,
        x: x + nx * 0.28,
        y: bottom + (band - native[1] * scale) / 2,
        z: z + nz * 0.28,
        yaw,
        scale,
        color: [1, 1, 1],
      };
      const mid = bottom + band / 2;
      // A tall board runs up the wall from just over the fascia, where the floors above leave
      // room for one.
      const tallTop = wallTop - TALL_HEADROOM - mid;
      const tall =
        layout !== undefined && width < BLADE_FRONTAGE && tallTop - band / 2 >= TALL_WALL
          ? { side: width / 2 - 0.12, bottom: band / 2 + 0.15, top: tallTop }
          : undefined;
      // An OPEN sign in the window beside the door, a small neon name of its own.
      if (named !== undefined && request.open !== undefined && !simplified) {
        const doorHalf = Math.min(2.0, width * 0.42) / 2;
        const side = doorHalf + OPEN_WIDTH / 2 + 0.2;
        if (side + OPEN_WIDTH / 2 < width / 2 - 0.3 && bottom - base > OPEN_HEIGHT + 1.8) {
          const at = place(side, base + 1.75, 0);
          named.push({
            identity: `${request.identity}:open`,
            sign: {
              text: request.open.text,
              plate: '#1a1a1a',
              ink: request.open.ink ?? OPEN_INK,
              font: 'bold',
              style: 'letters',
              light: 'neon',
              hours: request.open.hours,
            },
            x: at[0],
            y: at[1],
            z: at[2],
            yaw,
            maxWidth: OPEN_WIDTH,
            height: OPEN_HEIGHT,
            minor: true,
            open: true,
          });
        }
      }
      if (named !== undefined && request.sign !== undefined)
        named.push({
          identity: request.identity,
          sign: request.sign,
          x,
          y: mid,
          z,
          yaw,
          maxWidth: width * 0.88,
          height: band * 0.84,
          // A projecting sign hangs at the bay's end, within the band's height; a broad retail
          // frontage, read from a car park, takes none.
          ...(width < BLADE_FRONTAGE
            ? { blade: { side: width / 2 - 0.12, bottom: -band / 2, top: band / 2 } }
            : {}),
          ...(tall !== undefined ? { tall } : {}),
          fallback: model,
        });
      else props.push(model);
    }
    if (
      named === undefined ||
      layout === undefined ||
      layout.signage?.stack !== true ||
      stacked.length === 0 ||
      length < STACK_INSET * 2 + 1
    )
      continue;
    // The tenants above: a column of boards edge-on to the wall at the edge's start, one a floor.
    const x = a[0] + dx * STACK_INSET,
      z = a[1] + dz * STACK_INSET;
    const ceiling = topAt([x, z]) - 0.3;
    const floor = Math.max(0.5, layout.floorHeight);
    // The first board starts on the first floor line clear of the fascia.
    let level = base + layout.groundFloorHeight;
    while (level < fasciaTop + 0.1) level += floor;
    for (const request of stacked) {
      if (request.sign === undefined) continue;
      const height = Math.min(floor - 0.3, 3.2);
      if (height < 1 || level + 0.15 + height > ceiling) break;
      named.push({
        identity: `${request.identity}:stack`,
        sign: request.sign,
        x,
        y: level + 0.15 + height / 2,
        z,
        yaw,
        maxWidth: STACK_WIDTH,
        height,
        mount: 'projecting',
        minor: true,
      });
      level += floor;
    }
  }
  return props;
}
