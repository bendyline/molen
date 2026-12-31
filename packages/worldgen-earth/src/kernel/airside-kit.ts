/**
 * What stands on an airport's apron besides aircraft: jet bridges reaching from the terminal to
 * each stand, the vehicles round an aircraft being turned round, floodlight masts, windsocks, the
 * control tower and the leaves of a hangar's doors. All are box models of the landmark library
 * (`builtin:airside.*`, authored by worldgen's generate-airside-models.mjs), placed from the
 * features the Earth binding adds to a tile (airport-tags.ts).
 *
 * A jet bridge is a line from the wall to the aircraft's door. Its last stretch telescopes from a
 * rotunda, so it is drawn as the model whose length is nearest, stretched the rest of the way,
 * with its lift columns where a real one drives and its cab turned square to the fuselage; what
 * lies between the rotunda and the wall is fixed walkway.
 *
 * A stand's equipment is laid out in the aircraft's own frame, right of the nose and back from
 * it, where each vehicle works: belt loaders at the holds, the refueller under the right wing,
 * catering at the galley door, stairs where no bridge reaches. Each stand leaves some out, by its
 * own identity. An empty stand keeps only what waits beside its head, and one where a scene plays
 * the loading leaves that scene's vehicles to it (`AIRPORT_STAND_WORKED_TAG`).
 *
 * Related files: airport-tags.ts, airport-buildings.ts, semantic-adapter.ts (the caller),
 * content/worldgen/landmarks/README.md; in the Earth package, airport-population.ts, which parks
 * the aircraft this equipment stands round.
 *
 * Gotchas:
 * - Aprons are drawn above the ground they are sampled from, so everything here is lifted by
 *   `APRON_LIFT` to stand on them.
 * - Everything belongs to the tile its base point is in, and is asked for by the finest two
 *   levels alone; equipment by the finest.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  pointInPolygon,
  type TerrainSemanticPoint,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from '@bendyline/molen-terrain/kernel';
import {
  hashString,
  type ModelPlacementRequest,
  unit01,
  type Vec2,
  type Vec3,
} from '@bendyline/molen-worldgen/kernel';
import {
  AIRPORT_BRIDGE_CAB_TAG,
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_MAST_CLASS,
  AIRPORT_STAND_AIRCRAFT_TAG,
  AIRPORT_STAND_BRIDGED_TAG,
  AIRPORT_STAND_SUBCLASS,
  AIRPORT_STAND_TAG,
  AIRPORT_STAND_WORKED_TAG,
  AIRPORT_TOWER_CLASS,
  AIRPORT_WINDSOCK_CLASS,
  airportBuildingKind,
  STAND_AIRCRAFT,
  type StandAircraft,
} from './airport-tags';
import type { TileGeometry } from './semantic-adapter';

/** Height of a drawn apron over its ground (terrain's airport-surfaces.ts), meters. */
const APRON_LIFT = 0.46;
/** The lengths a telescoping tunnel is modelled at, meters. */
const TUNNELS: readonly { model: string; length: number }[] = [
  { model: 'jetway_tunnel_short', length: 13 },
  { model: 'jetway_tunnel', length: 21 },
  { model: 'jetway_tunnel_long', length: 33 },
];
/** The longest a bridge telescopes from its rotunda; what is left is fixed walkway. */
const TUNNEL_REACH = 40;
const TUNNEL_LEAST = 8;
/** From the cab's middle to the face of its bellows. */
const CAB_FACE = 2.2;
/** The tower model's cab: its height over the shaft. */
const TOWER_CAB_HEIGHT = 7.8;

/** What an airport's handlers paint their vehicles; one per airport. */
const LIVERIES: readonly Vec3[] = [
  [0.95, 0.95, 0.94],
  [0.93, 0.77, 0.26],
  [0.86, 0.88, 0.9],
  [0.36, 0.55, 0.74],
  [0.9, 0.48, 0.24],
  [0.95, 0.95, 0.94],
];
const PLAIN: Vec3 = [0.92, 0.93, 0.93];
const ALUMINIUM: Vec3 = [0.78, 0.81, 0.83];

const add = (a: Vec2, b: Vec2, s = 1): Vec2 => [a[0] + b[0] * s, a[1] + b[1] * s];
const between = (a: Vec2, b: Vec2): number => dmath.hypot(b[0] - a[0], b[1] - a[1]);
const unit = (a: Vec2, b: Vec2): Vec2 => {
  const length = between(a, b);
  return length > 1e-6 ? [(b[0] - a[0]) / length, (b[1] - a[1]) / length] : [0, 1];
};
/** Radians about +Y that turn a model's +Z front to a direction. */
const facing = (d: Vec2): number => dmath.atan2(d[0], d[1]);

/** Everything a tile's airport features ask for. */
export function airsideKit(tile: TerrainSemanticTile, geom: TileGeometry): ModelPlacementRequest[] {
  if (geom.levelBelowMax > 3) return [];
  const size = geom.size;
  const props: ModelPlacementRequest[] = [];
  const meters = ([u, v]: TerrainSemanticPoint): Vec2 => [u * size, v * size];
  const owned = ([x, z]: Vec2): boolean => x >= 0 && z >= 0 && x < size && z < size;
  const put = (
    identity: string,
    model: string,
    at: Vec2,
    yaw: number,
    more: { scale?: Vec3; lift?: number; color?: Vec3 } = {},
  ): void => {
    props.push({
      identity,
      model: `builtin:airside.${model}`,
      at,
      yaw,
      ...(more.scale !== undefined ? { scale: more.scale } : {}),
      lift: more.lift ?? APRON_LIFT,
      ...(more.color !== undefined ? { color: more.color } : {}),
    });
  };

  for (const poi of tile.pois ?? []) {
    const at = meters(poi.point);
    if (!owned(at)) continue;
    if (poi.class === AIRPORT_TOWER_CLASS) {
      const height = dmath.max(9, poi.height ?? 24);
      // A field's tower is a smaller cab on a shorter shaft.
      const scale = dmath.min(1.15, dmath.max(0.62, 0.5 + height / 75));
      const shaft = dmath.max(3, height - TOWER_CAB_HEIGHT * scale);
      put(`${poi.id}:shaft`, 'tower_shaft', at, 0, {
        scale: [scale, shaft / 30, scale],
        lift: 0,
      });
      put(`${poi.id}:cab`, 'tower_cab', at, 0, { scale: [scale, scale, scale], lift: shaft });
    } else if (geom.levelBelowMax <= 1 && poi.class === AIRPORT_MAST_CLASS)
      put(String(poi.id), 'mast', at, 0);
    else if (geom.levelBelowMax <= 1 && poi.class === AIRPORT_WINDSOCK_CLASS)
      put(String(poi.id), 'windsock', at, unit01(hashString(String(poi.id)), 0) * 0.7 + 2.2, {
        lift: 0,
      });
  }
  if (geom.levelBelowMax > 1) return props;

  for (const feature of tile.transportation) {
    const line = feature.lines[0];
    if (line === undefined || line.length < 2) continue;
    if (feature.subclass === AIRPORT_BRIDGE_SUBCLASS)
      jetBridge(feature, line.map(meters), owned, put);
    else if (
      geom.levelBelowMax === 0 &&
      feature.subclass === AIRPORT_STAND_SUBCLASS &&
      feature.tags?.[AIRPORT_STAND_TAG] !== undefined
    )
      standEquipment(feature, line.map(meters), owned, put);
  }
  hangarDoors(tile, size, owned, put);
  return props;
}

type Put = (
  identity: string,
  model: string,
  at: Vec2,
  yaw: number,
  more?: { scale?: Vec3; lift?: number; color?: Vec3 },
) => void;
type Owned = (at: Vec2) => boolean;

function jetBridge(
  feature: TerrainTransportationFeature,
  path: Vec2[],
  owned: Owned,
  put: Put,
): void {
  const id = String(feature.id);
  const face = path[path.length - 1] as Vec2;
  const bearing = Number(feature.tags?.[AIRPORT_BRIDGE_CAB_TAG]);
  const approach = unit(path[path.length - 2] as Vec2, face);
  let cabWay = approach;
  if (Number.isFinite(bearing)) {
    const turn = (bearing * dmath.PI) / 180;
    const square: Vec2 = [dmath.sin(turn), -dmath.cos(turn)];
    // A line drawn round to the door from its far side keeps the way it was drawn.
    if (square[0] * approach[0] + square[1] * approach[1] > -0.25) cabWay = square;
  }
  const high = feature.tags?.[AIRPORT_STAND_AIRCRAFT_TAG] === 'widebody' ? '_high' : '';
  const cab = add(face, cabWay, -CAB_FACE);

  // The rotunda: the last bend far enough from the cab, and near enough to telescope from.
  let bend = path.length - 2;
  while (bend > 0 && between(path[bend] as Vec2, cab) < TUNNEL_LEAST) bend--;
  let rotunda = path[bend] as Vec2;
  const fixed = path.slice(0, bend + 1);
  const reach = between(rotunda, cab);
  if (reach > TUNNEL_REACH) {
    rotunda = add(cab, unit(cab, rotunda), TUNNEL_REACH - 6);
    fixed.push(rotunda);
  } else if (bend === 0) {
    // Straight off the wall: the rotunda stands just clear of it.
    const out = dmath.min(3.4, reach * 0.25);
    rotunda = add(rotunda, unit(rotunda, cab), out);
    fixed.push(rotunda);
  }
  if (!owned(rotunda)) return;

  for (let i = 1; i < fixed.length; i++) {
    const a = fixed[i - 1] as Vec2;
    const b = fixed[i] as Vec2;
    const length = between(a, b);
    if (length < 1) continue;
    const way = unit(a, b);
    const spans = dmath.max(1, dmath.round(length / 13));
    for (let k = 0; k < spans; k++)
      put(`${id}:link:${i}:${k}`, 'jetway_link', add(a, way, (length * k) / spans), facing(way), {
        scale: [1, 1, length / spans / 10],
      });
    if (i < fixed.length - 1) put(`${id}:bend:${i}`, 'jetway_rotunda', b, 0);
  }
  put(`${id}:rotunda`, 'jetway_rotunda', rotunda, 0);

  const way = unit(rotunda, cab);
  const length = dmath.max(4, between(rotunda, cab) - 1.4);
  const tunnel = TUNNELS.reduce((best, next) =>
    dmath.abs(next.length - length) < dmath.abs(best.length - length) ? next : best,
  );
  put(`${id}:tunnel`, `${tunnel.model}${high}`, rotunda, facing(way), {
    scale: [1, 1, length / tunnel.length],
  });
  put(
    `${id}:bogie`,
    'jetway_bogie',
    add(rotunda, way, dmath.max(length * 0.55, length - 5.5)),
    facing(way),
    high === '' ? {} : { scale: [1, 1.3, 1] },
  );
  put(`${id}:cab`, `jetway_cab${high}`, cab, facing(cabWay));
}

/** One vehicle at a stand: right of the nose and back from it, and the way it faces. */
interface Station {
  model: string;
  right: number;
  back: number;
  /** `left` faces the fuselage from the right side; `ahead` as the aircraft does; `astern` back. */
  faces: 'left' | 'right' | 'ahead' | 'astern';
  /** Share of stands that have it. */
  share: number;
  /** Only where no jet bridge reaches, or only where one does. */
  when?: 'bridged' | 'open';
  color?: 'livery' | 'plain' | 'metal';
  /** What a turnround scene brings itself, on a stand where one plays. */
  scene?: true;
}

/** A tractor and its carts, drawn up in a line. */
const train = (
  model: string,
  right: number,
  back: number,
  carts: number,
  pitch: number,
  share: number,
  scene?: true,
): Station[] => [
  { model: 'baggage_tractor', right, back, faces: 'ahead', share, ...(scene && { scene }) },
  ...Array.from(
    { length: carts },
    (_, i): Station => ({
      model,
      right: right + (i % 2 ? 0.12 : -0.08),
      back: back + 3.4 + pitch * i,
      faces: 'ahead',
      share: share - i * 0.08,
      color: model === 'uld_dolly' ? 'metal' : 'plain',
      ...(scene && { scene }),
    }),
  ),
];

const STATIONS: Readonly<Record<StandAircraft, readonly Station[]>> = {
  narrowbody: [
    { model: 'tug', right: 0, back: -1.7, faces: 'astern', share: 0.45 },
    { model: 'gpu', right: 3.6, back: -0.4, faces: 'ahead', share: 0.7 },
    { model: 'belt_loader', right: 6.5, back: 9.2, faces: 'left', share: 0.75, scene: true },
    { model: 'belt_loader', right: 6.5, back: 27.4, faces: 'left', share: 0.5 },
    ...train('baggage_cart', 12, -1.5, 3, 3.9, 0.85, true),
    { model: 'hydrant_truck', right: 10.6, back: 17.4, faces: 'ahead', share: 0.55, scene: true },
    {
      model: 'catering_truck',
      right: 6.5,
      back: 32.6,
      faces: 'left',
      share: 0.4,
      color: 'plain',
    },
    { model: 'stairs', right: -6.2, back: 5.2, faces: 'right', share: 1, when: 'open' },
    { model: 'apron_bus', right: -13.5, back: 2, faces: 'ahead', share: 0.45, when: 'open' },
    { model: 'cone', right: 18.6, back: 22, faces: 'ahead', share: 0.9 },
    { model: 'cone', right: -18.6, back: 22, faces: 'ahead', share: 0.9 },
    { model: 'cone', right: 0, back: 39.4, faces: 'ahead', share: 0.8 },
  ],
  widebody: [
    { model: 'tug', right: 0, back: -1.2, faces: 'astern', share: 0.5 },
    { model: 'gpu', right: 4.4, back: 0.4, faces: 'ahead', share: 0.8 },
    { model: 'cargo_loader', right: 7.9, back: 14, faces: 'left', share: 0.85, scene: true },
    { model: 'cargo_loader', right: 7.9, back: 45.5, faces: 'left', share: 0.6 },
    ...train('uld_dolly', 15.5, -4, 4, 4.5, 0.9, true),
    ...train('baggage_cart', 12, 48, 2, 3.9, 0.6),
    { model: 'hydrant_truck', right: 14.5, back: 27, faces: 'ahead', share: 0.6, scene: true },
    {
      model: 'catering_truck',
      right: 7.6,
      back: 7.4,
      faces: 'left',
      share: 0.5,
      color: 'plain',
      scene: true,
    },
    { model: 'catering_truck', right: 7.6, back: 53, faces: 'left', share: 0.35, color: 'plain' },
    { model: 'stairs', right: -7.2, back: 8, faces: 'right', share: 1, when: 'open' },
    { model: 'apron_bus', right: -15, back: 4, faces: 'ahead', share: 0.6, when: 'open' },
    { model: 'cone', right: 31, back: 38, faces: 'ahead', share: 0.9 },
    { model: 'cone', right: -31, back: 38, faces: 'ahead', share: 0.9 },
  ],
  regional: [
    { model: 'tug', right: 0, back: -2.2, faces: 'astern', share: 0.35 },
    { model: 'gpu', right: 3.2, back: -0.8, faces: 'ahead', share: 0.8 },
    ...train('baggage_cart', 8.6, 0, 2, 3.9, 0.8),
    { model: 'belt_loader', right: 6, back: 21.5, faces: 'left', share: 0.55 },
    { model: 'fuel_truck', right: 12.4, back: 8.5, faces: 'ahead', share: 0.4 },
    { model: 'stairs', right: -5.7, back: 4.6, faces: 'right', share: 0.85, when: 'open' },
    { model: 'cone', right: 14.8, back: 16, faces: 'ahead', share: 0.8 },
    { model: 'cone', right: -14.8, back: 16, faces: 'ahead', share: 0.8 },
  ],
  light: [],
};
/** What waits at the head of a gate with no aircraft on it, clear of the lead-in line. */
const WAITING: readonly Station[] = [
  { model: 'belt_loader', right: 11.5, back: 1, faces: 'astern', share: 0.5 },
  { model: 'gpu', right: 8.4, back: -1.5, faces: 'astern', share: 0.55 },
  { model: 'baggage_cart', right: 14.2, back: 0, faces: 'astern', share: 0.6, color: 'plain' },
  { model: 'baggage_cart', right: 14.2, back: 3.9, faces: 'astern', share: 0.5, color: 'plain' },
  { model: 'tug', right: 6, back: 0.5, faces: 'astern', share: 0.3 },
];

function standEquipment(
  feature: TerrainTransportationFeature,
  line: Vec2[],
  owned: Owned,
  put: Put,
): void {
  const nose = line[0] as Vec2;
  if (!owned(nose)) return;
  const id = String(feature.id);
  const ahead = unit(line[1] as Vec2, nose);
  const right: Vec2 = [-ahead[1], ahead[0]];
  const aircraft = feature.tags?.[AIRPORT_STAND_AIRCRAFT_TAG];
  const bridged = feature.tags?.[AIRPORT_STAND_BRIDGED_TAG] !== undefined;
  const gate = feature.tags?.[AIRPORT_STAND_TAG] === 'gate';
  const worked = feature.tags?.[AIRPORT_STAND_WORKED_TAG] !== undefined;
  const stations =
    aircraft !== undefined && Object.hasOwn(STAND_AIRCRAFT, aircraft)
      ? STATIONS[aircraft as StandAircraft]
      : gate
        ? WAITING
        : [];
  // One livery to an airport: the id is `airport:<airport>:stand:<n>`.
  const livery = LIVERIES[
    hashString(id.split(':').slice(0, 2).join(':')) % LIVERIES.length
  ] as Vec3;
  stations.forEach((station, index) => {
    if (station.when === 'bridged' && !bridged) return;
    if (station.when === 'open' && bridged) return;
    if (station.scene && worked) return;
    const roll = hashString(`${id}:${index}`);
    if (unit01(roll, 0) >= station.share) return;
    const cone = station.model === 'cone';
    const nudge = cone ? 0 : 0.35;
    const at = add(
      add(nose, right, station.right + (unit01(roll, 1) - 0.5) * nudge),
      ahead,
      -station.back + (unit01(roll, 2) - 0.5) * nudge,
    );
    const way: Vec2 =
      station.faces === 'ahead'
        ? ahead
        : station.faces === 'astern'
          ? [-ahead[0], -ahead[1]]
          : station.faces === 'right'
            ? right
            : [-right[0], -right[1]];
    put(`${id}:${index}`, station.model, at, facing(way) + (unit01(roll, 3) - 0.5) * 0.08, {
      ...(cone
        ? {}
        : {
            color:
              station.color === 'metal' ? ALUMINIUM : station.color === 'plain' ? PLAIN : livery,
          }),
    });
  });
}

/** A hangar opens on the apron: sliding leaves along the wall that faces it. */
function hangarDoors(tile: TerrainSemanticTile, size: number, owned: Owned, put: Put): void {
  const hangars = tile.buildings.filter((b) => airportBuildingKind(b) === 'hangar');
  if (hangars.length === 0) return;
  const aprons = tile.landcover.filter((f) => f.class === 'apron').flatMap((f) => f.polygons);
  const ways = tile.transportation
    .filter((f) => /^(taxiway|taxilane|parking_position)$/.test(f.subclass ?? f.class))
    .flatMap((f) => f.lines);
  /** How near the airfield's pavement a point is: on it, or by one of its ways. */
  const airside = (p: Vec2): number => {
    const local: TerrainSemanticPoint = [p[0] / size, p[1] / size];
    if (aprons.some((polygon) => pointInPolygon(local, polygon))) return 1;
    for (const line of ways)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1] as TerrainSemanticPoint;
        const b = line[i] as TerrainSemanticPoint;
        const du = b[0] - a[0];
        const dv = b[1] - a[1];
        const square = du * du + dv * dv;
        const t =
          square > 0
            ? dmath.max(0, dmath.min(1, ((local[0] - a[0]) * du + (local[1] - a[1]) * dv) / square))
            : 0;
        if (dmath.hypot(local[0] - a[0] - t * du, local[1] - a[1] - t * dv) * size < 30) return 0.7;
      }
    return 0;
  };
  for (const hangar of hangars)
    hangar.polygons.forEach((polygon, index) => {
      const ring = polygon.outer.map((p): Vec2 => [p[0] * size, p[1] * size]);
      if (ring.length < 4) return;
      let area = 0;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length] as Vec2;
        area += a[0] * b[1] - b[0] * a[1];
      });
      const outward = area > 0 ? 1 : -1;
      let best: { middle: Vec2; along: Vec2; out: Vec2; length: number } | undefined;
      let most = 0;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length] as Vec2;
        const length = between(a, b);
        if (length < 9) return;
        const along = unit(a, b);
        const out: Vec2 = [along[1] * outward, -along[0] * outward];
        const middle: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const score = airside(add(middle, out, 14)) * dmath.min(length, 90);
        if (score > most) {
          most = score;
          best = { middle, along, out, length };
        }
      });
      if (best === undefined || !owned(best.middle)) return;
      const wall = dmath.max(4.5, hangar.height ?? 9);
      const height = dmath.min(wall * 0.78, 20);
      const width = dmath.max(6, dmath.min(best.length * 0.84, best.length - 2.4));
      const leaves = dmath.max(2, dmath.min(12, dmath.round(width / dmath.max(5, height * 0.7))));
      const pitch = width / leaves;
      const tint = LIVERIES[hashString(String(hangar.id)) % 3] as Vec3;
      for (let leaf = 0; leaf < leaves; leaf++) {
        const s = (leaf + 0.5) * pitch - width / 2;
        // Leaves run on two rails, every other one in front.
        const at = add(add(best.middle, best.along, s), best.out, 0.04 + (leaf % 2) * 0.2);
        put(`airside:door:${hangar.id}:${index}:${leaf}`, 'hangar_door', at, facing(best.out), {
          scale: [pitch / 5.96, height / 8, 1],
          lift: 0.1,
          color: [tint[0] * 0.92, tint[1] * 0.93, tint[2] * 0.94],
        });
      }
    });
}
