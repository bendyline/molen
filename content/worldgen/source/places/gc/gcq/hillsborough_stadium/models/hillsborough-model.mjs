/**
 * Hillsborough from the shared English football ground recipe, and what its mapped outlines add to
 * that: the shed behind the North Stand, and the roofs and decks that join each stand to its back
 * walls. Stand coordinates are [t, d]: t along the rows, d outward from the middle of the pitch.
 */
import {
  drawEnglishFootballGround,
  surfaces,
} from '../../../../../structure-catalog/english-football-grounds.mjs';
import { footballFrame } from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export { surfaces };

const REF = 'palette:#ffffff';
const blue = rgb(site.scheme.wall),
  ash = rgb('8e918b'),
  deckColor = rgb('a6a69c'),
  shade = rgb('787b75'),
  shedWall = rgb('c3c4bd'),
  shedRoof = rgb('5c6062');
const { xy } = footballFrame(site);

/**
 * The way at the North Stand is the stand (its back wall runs at 74.2 m) and, behind it, a long low
 * shed with white walls and a dark gabled roof, as air views of the ground show it.
 */
const north = site.stands.find(({ side }) => side === 'v-');
// The stand itself, its end walls set straight and just clear of its rows (the mapped ones lean in by up to 0.4 m).
const northRing = [
  [56.95, 35.7],
  [56.95, 74.15],
  [-53.75, 74.15],
  [-53.75, 35.7],
].map(([t, d]) => xy(t, -d));
const standSite = {
  ...site,
  stands: site.stands.map((s) => (s === north ? { ...s, ring: northRing } : s)),
};
const shedRing = north.ring.slice(2, 8);
const shed = { grade: 1.3, eave: 5.3, ridge: 8.5 };

function frameOf({ side }) {
  const sign = side[1] === '-' ? -1 : 1;
  const ground = (t, d) => (side[0] === 'v' ? xy(t, sign * d) : xy(sign * d, t));
  const at = (t, h, d) => {
    const [x, z] = ground(t, d);
    return [x, site.fieldY + h, z];
  };
  const { center, axis, cross } = site;
  const [along, out] = side[0] === 'v' ? [axis, cross] : [cross, axis];
  const local = (q) => {
    const [dx, dz] = [q[0] - center[0], q[1] - center[1]];
    return [dx * along[0] + dz * along[1], sign * (dx * out[0] + dz * out[1])];
  };
  return { ground, at, local };
}

/** The part of a stand's outline at least `depth` from the middle of the pitch. */
function behind(ring, depth) {
  const kept = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (a[1] >= depth) kept.push(a);
    if (a[1] >= depth !== b[1] >= depth) {
      const share = (depth - a[1]) / (b[1] - a[1]);
      kept.push([a[0] + (b[0] - a[0]) * share, depth]);
    }
  }
  return kept;
}

/** A level or sloping quad that faces up, whichever way the stand's frame runs. */
function upQuad(out, slot, [a, b, c, d], color) {
  const rises = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
  quad4(out, slot, ...(rises ? [a, b, c, d] : [d, c, b, a]), color);
}

function upright(out, slot, p, q, low, high, color, away) {
  const F = wallFace(p, q);
  const faces = F.normal[0] * away[0] + F.normal[1] * away[1] > 0;
  const [a, b] = faces ? [p, q] : [q, p];
  quad4(
    out,
    slot,
    [a[0], low, a[1]],
    [b[0], low, b[1]],
    [b[0], high, b[1]],
    [a[0], high, a[1]],
    color,
  );
}

function joinToWalls(out, mesh, s) {
  const { ground, at, local } = frameOf(s);
  const ring = s.ring.map(local);
  const [near, far] = s.depth;
  const [left, right] = s.span;
  const wallTop = site.fieldY + s.roof[1] - 0.14;
  const flat = (slot, outline, y, color) =>
    outline.length > 2 &&
    mesh.addCap(
      slot,
      REF,
      outwardRing(outline.map(([t, d]) => ground(t, d))),
      [],
      () => y,
      [0, 1, 0],
      (p) => p,
      color,
    );
  // The canopy ends short of the mapped back walls: a flat roof at their tops takes over there.
  const over = behind(ring, far - 0.3);
  if (Math.max(...ring.map(([, d]) => d)) > far + 0.1) flat('roof', over, wallTop, ash);
  // The canopy's own back edge.
  const away = [ground(0, 1)[0] - ground(0, 0)[0], ground(0, 1)[1] - ground(0, 0)[1]];
  upright(
    out,
    'wall',
    ground(left, far),
    ground(right, far),
    site.fieldY + s.roof[1] - 0.52,
    site.fieldY + s.roof[1],
    blue,
    away,
  );
  // Behind the last row a deck reaches the back wall.
  const last = s.tiers.at(-1);
  flat(
    'concrete',
    behind(ring, last.depth[1]).map(([t, d]) => [t, Math.min(d, far + 2)]),
    site.fieldY + last.height[1] - 0.02,
    deckColor,
  );
  // Beside the rows the tiers run on to the end walls, whose tops the rows overlook at the back.
  const middle = (near + far) / 2;
  for (const [edge, sign] of [
    [left + 0.4, -1],
    [right - 0.4, 1],
  ]) {
    const side = [0, 1].map((i) => ground(sign, middle)[i] - ground(0, middle)[i]);
    for (const { depth, height } of s.tiers) {
      const wall = (d) => endWall(ring, d, sign) - sign * 0.06;
      const rows = depth.map((d, i) => [wall(d), height[i], d]);
      upQuad(
        out,
        'concrete',
        [at(edge, height[0], depth[0]), ...rows.map((row) => at(...row)), at(edge, height[1], depth[1])],
        deckColor,
      );
      const skirt = [
        ...rows.map(([t, h, d]) => at(t, h - 1.2, d)),
        ...rows.map((row) => at(...row)).reverse(),
      ];
      const F = wallFace(...rows.map(([t, , d]) => ground(t, d)));
      const faces = F.normal[0] * side[0] + F.normal[1] * side[1] > 0;
      quad4(out, 'concrete', ...(faces ? skirt : skirt.reverse()), deckColor);
    }
  }
  // Between two tiers: the walkway behind the lower one and the wall at its back.
  if (s.tiers.length < 2) return;
  const [lower, upper] = s.tiers;
  const [d0, d1] = [lower.depth[1], upper.depth[0] - 0.04];
  const h = lower.height[1];
  const ends = (d) => [endWall(ring, d, -1) + 0.06, endWall(ring, d, 1) - 0.06];
  const [[a, b], [c, d]] = [ends(d0), ends(d1)];
  upQuad(out, 'concrete', [at(a, h, d0), at(b, h, d0), at(d, h, d1), at(c, h, d1)], deckColor);
  upright(
    out,
    'concrete',
    ground(c, d1),
    ground(d, d1),
    site.fieldY + h,
    site.fieldY + upper.height[0] - 0.65,
    shade,
    away.map((v) => -v),
  );
}

/** Where a stand's end wall stands at this depth, on the side of `sign`. */
function endWall(ring, depth, sign) {
  const depths = ring.map(([, d]) => d);
  const d = Math.max(Math.min(...depths) + 0.5, Math.min(Math.max(...depths) - 0.05, depth));
  const crossings = ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return a[1] > d !== b[1] > d ? [a[0] + ((b[0] - a[0]) * (d - a[1])) / (b[1] - a[1])] : [];
  });
  return sign * Math.max(...crossings.map((t) => t * sign));
}

/** The shared recipe's foundations share the walls' own planes: stand them just inside. */
function foundationsInside(out) {
  const tops = [site.fieldY + 0.23, site.fieldY - 0.21];
  return {
    ...out,
    addQuad(slot, ref, points, normal, ...rest) {
      const top = Math.max(...points.map(([, y]) => y));
      const foundation =
        slot === 'concrete' &&
        Math.abs(normal[1]) < 0.01 &&
        tops.some((y) => Math.abs(y - top) < 0.001);
      const at = foundation ? points.map((p) => p.map((v, i) => v - normal[i] * 0.05)) : points;
      return out.addQuad(slot, ref, at, normal, ...rest);
    },
  };
}

function northShed(out, mesh) {
  const { ground, local } = frameOf(north);
  const ring = shedRing.map(local);
  const back = Math.max(...ring.map(([, d]) => d)) - 0.25,
    front = ring[2][1];
  const [east, west] = [ring[3][0], ring[4][0]];
  const eave = site.fieldY + shed.eave,
    ridge = site.fieldY + shed.ridge;
  const hall = [
    [west, front],
    [east, front],
    [east, back],
    [west, back],
  ];
  const foot = site.fieldY + shed.grade - 2;
  extrude(
    mesh,
    'wall',
    hall.map(([t, d]) => ground(t, d)),
    foot,
    eave,
    shedWall,
    { top: false },
  );
  const middle = (front + back) / 2;
  gableRoof(
    out,
    'roof',
    ground(west, middle),
    ground(east, middle),
    back - front,
    eave,
    ridge,
    shedRoof,
    { overhang: 0.3, endSlot: 'wall', endColor: shedWall },
  );
  // The low link between the stand's back wall and the shed, up to the mapped corner.
  const link = [
    [west, ring[0][1] - 0.2],
    [ring[1][0], ring[0][1] - 0.2],
    [ring[1][0], front + 0.1],
    [west, front + 0.1],
  ];
  extrude(
    mesh,
    'wall',
    link.map(([t, d]) => ground(t, d)),
    foot,
    eave - 1.1,
    shedWall,
    { topSlot: 'roof', topColor: ash },
  );
}

function draw(out, level) {
  drawEnglishFootballGround(foundationsInside(out), standSite, level);
  const mesh = withFootprintCaps(out);
  for (const s of standSite.stands) joinToWalls(out, mesh, s);
  northShed(out, mesh);
}

export const buildSkyline = outward((out) => draw(out, 0));
export const buildDistrict = outward((out) => draw(out, 1));
export const buildStreet = outward((out) => draw(out, 2));
export const buildCloseup = outward((out) => draw(out, 3));
export const buildMaster = buildCloseup;
