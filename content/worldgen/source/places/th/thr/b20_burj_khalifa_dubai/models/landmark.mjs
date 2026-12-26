/**
 * Burj Khalifa: a tapered core and 21 mapped building parts, seven in each wing. The parts share
 * their borders, so a wall stands only where a part rises above its neighbour: from the ground on
 * the outside, from the lower roof inside. Every tier therefore rests on the one below it.
 */
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { surfaces } from '../../../../../structure-catalog/asian-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const glass = rgb('698797'),
  glassBright = rgb('8ca5ab'),
  ivory = rgb('dddcd8'),
  gray = rgb('999b96');
/** Foot of the outer walls: 1 m and more below the lowest ground at the site. */
const FOOT = -4.5;
/** Storey bands by detail level; the skyline level has plain walls. */
const BAND = [Infinity, 21, 7.1, 4.5];
/** Height and radius of the core between the wings. */
const CORE = [
  [0, 21.5],
  [190, 21.07],
  [370, 18.92],
  [520, 15.48],
  [645, 11.825],
  [700, 7.095],
  [744, 3.655],
];

const key = ([x, z]) => `${Math.round(x * 50)},${Math.round(z * 50)}`;
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function inside([x, z], ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) hit = !hit;
  }
  return hit;
}

/** The four mapped parts above 700 m are left to the tapering core and the spire. */
const parts = site.steps
  .filter(([roof]) => roof <= 700)
  .map(([roof, ring]) => ({ roof, ring: outwardRing(ring) }));

/** Borders of a part, split where the neighbour changes: { points, foot } from corner to corner. */
function borders(part) {
  const { ring } = part;
  const foot = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // 0.2 m outside the middle of this side
    const probe = [
      (a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.2,
      (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.2,
    ];
    return parts.find((other) => other !== part && inside(probe, other.ring))?.roof ?? FOOT;
  });
  const n = ring.length;
  let start = foot.findIndex((v, i) => v !== foot[(i + n - 1) % n]);
  if (start < 0) start = 0;
  const chains = [];
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n,
      last = chains.at(-1);
    if (last && last.foot === foot[i]) last.points.push(ring[(i + 1) % n]);
    else chains.push({ foot: foot[i], points: [ring[i], ring[(i + 1) % n]] });
  }
  return chains;
}

/** Fewer points for the coarse levels, the same ones from either side of a border. */
function thin(points, stride) {
  if (stride === 1 || points.length < 3) return points;
  const flip = key(points[0]) > key(points.at(-1));
  const p = flip ? points.toReversed() : points;
  const count = Math.max(1, Math.round((p.length - 1) / stride));
  const kept = Array.from(
    { length: count + 1 },
    (_, i) => p[Math.round((i * (p.length - 1)) / count)],
  );
  return flip ? kept.reverse() : kept;
}

const coreRadius = (y) => {
  const k = CORE.findIndex(([h]) => h >= y);
  if (k < 0) return 0;
  if (k === 0) return CORE[0][1];
  const [a, r] = CORE[k - 1],
    [b, q] = CORE[k];
  return r + ((q - r) * (y - a)) / (b - a);
};
const fromTip = ([x, z]) => Math.hypot(x - site.tip[0], z - site.tip[1]);

/** Heights of the storey bands of a wall; a band under 1.5 m joins its neighbour. */
function bands(y0, y1, detail) {
  const cuts = [y0];
  for (let y = BAND[detail] * Math.ceil((y0 + 1.5) / BAND[detail]); y < y1 - 1.5; y += BAND[detail])
    cuts.push(y);
  return [...cuts, y1];
}

/** One storey band of a wall: glass with a light spandrel above it. */
function storey(out, low, high, a, b, detail, bright) {
  const t = detail ? 0.82 : 1,
    split = a + (b - a) * t,
    middle = [mix(low[0], high[0], t), mix(low[1], high[1], t)];
  const color = bright ? glassBright : glass;
  quad4(out, 'glass', at(low[0], a), at(low[1], a), at(middle[1], split), at(middle[0], split), color);
  if (detail)
    quad4(out, 'trim', at(middle[0], split), at(middle[1], split), at(high[1], b), at(high[0], b), ivory);
}

function plinth(out, a, b) {
  quad4(out, 'trim', at(a, FOOT), at(b, FOOT), at(b, 0), at(a, 0), gray);
}

function tower(sink, detail) {
  const out = withFootprintCaps(sink);
  const sides = [6, 8, 10, 12][detail];
  /** Share of its radius that the many-sided core surely covers. */
  const covered = Math.cos(Math.PI / sides) * 0.99;
  const stride = [5, 5, 3, 1][detail];
  const solids = [];
  for (const part of parts) {
    const outline = [];
    let column = 0;
    for (const { foot, points } of borders(part)) {
      const p = thin(points, stride);
      outline.push(...p.slice(0, -1));
      if (foot >= part.roof) continue;
      for (let i = 1; i < p.length; i++, column++) {
        const pair = [p[i - 1], p[i]],
          reach = Math.max(...pair.map(fromTip));
        const buried = (top) => reach < coreRadius(top) * covered;
        if (foot === FOOT && !buried(0)) plinth(out, ...pair);
        const cuts = bands(Math.max(foot, 0), part.roof, detail);
        for (let k = 1; k < cuts.length; k++)
          if (!buried(cuts[k]))
            storey(out, pair, pair, cuts[k - 1], cuts[k], detail, (k + column) % 7 === 0);
      }
    }
    solids.push({ roof: part.roof, ring: outline });
    const [cx, cz] = outline.reduce((c, q) => [c[0] + q[0], c[1] + q[1]], [0, 0]);
    const c = [cx / outline.length, cz / outline.length];
    extrude(
      out,
      'trim',
      outline.map((q) => mix(c, q, 1.002)),
      part.roof - 0.18,
      part.roof + 0.37,
      gray,
    );
  }

  const circle = (r) =>
    outwardRing(
      Array.from({ length: sides }, (_, i) => {
        const a = (i / sides) * 2 * Math.PI - 0.34;
        return [site.tip[0] + r * Math.cos(a), site.tip[1] + r * Math.sin(a)];
      }),
    );
  const heights = detail ? bands(0, CORE.at(-1)[0], detail) : CORE.map(([y]) => y);
  const rings = heights.map((y) => circle(coreRadius(y)));
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const pair = (ring) => [ring[k], ring[(k + 1) % sides]];
      const low = pair(rings[i - 1]),
        high = pair(rings[i]);
      const hidden = [low, high].every(([a, b]) =>
        [0, 0.25, 0.5, 0.75, 1].every((u) =>
          solids.some(({ roof, ring }) => roof >= heights[i] && inside(mix(a, b, u), ring)),
        ),
      );
      if (i === 1 && !hidden) plinth(out, ...low);
      if (!hidden)
        storey(out, low, high, heights[i - 1], heights[i], detail, (i + k) % 7 === 0);
    }
  lathe(
    out,
    'trim',
    site.tip,
    [
      [744, 3.37, 3.37],
      [760, 2.79, 2.79],
      [795, 1.17, 1.17],
      [828, 0.24, 0.24],
    ],
    detail >= 2 ? 12 : 8,
    ivory,
  );
}

export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
export const buildMaster = buildCloseup;
