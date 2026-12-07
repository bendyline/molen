import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  silica: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.94 },
  wet: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.6 },
  pool: {
    slot: 'trim',
    localRef: 'local:geothermal-water',
    name: 'Grand Prismatic water',
    roughness: 0.29,
  },
};

const water = [
  [0, rgb('287f9d')],
  [0.3, rgb('2b87a3')],
  [0.64, rgb('2f9eb0')],
  [0.81, rgb('42b3b2')],
  [0.91, rgb('6bc8ab')],
  [0.965, rgb('b4cf7b')],
  [1, rgb('e4c75f')],
];
const mineral = [
  [0, rgb('e4c660')],
  [0.11, rgb('df9a43')],
  [0.29, rgb('b9603c')],
  [0.52, rgb('b88972')],
  [0.78, rgb('c1b5a3')],
  [1, rgb('d1c3a4')],
];
const silhouette = [0.26, 0.46, 0.65, 0.79, 0.89, 0.96, 1, 1.1, 1.24, 1.46, 1.74];
const district = [
  0.16, 0.29, 0.41, 0.53, 0.63, 0.71, 0.77, 0.82, 0.865, 0.91, 0.95, 0.978, 1, 1.04, 1.085, 1.15,
  1.23, 1.33, 1.45, 1.58, 1.72, 1.87,
];
const street = [
  0.18, 0.4, 0.59, 0.69, 0.77, 0.83, 0.88, 0.92, 0.95, 0.975, 1, 1.03, 1.06, 1.11, 1.17, 1.23,
  1.285, 1.36, 1.45, 1.55, 1.66, 1.78, 1.9,
];
const close = [
  0.115, 0.23, 0.36, 0.48, 0.6, 0.7, 0.77, 0.82, 0.865, 0.905, 0.937, 0.962, 0.982, 1, 1.025, 1.053,
  1.08, 1.12, 1.16, 1.205, 1.25, 1.3, 1.36, 1.43, 1.5, 1.58, 1.66, 1.74, 1.83, 1.91,
];

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a, b, f) => a + (b - a) * f;
const mix = (a, b, f) => a.map((v, i) => lerp(v, b[i], f));
function ramp(stops, level) {
  const next = stops.findIndex(([stop]) => level < stop);
  if (next <= 0) return stops[next < 0 ? stops.length - 1 : 0][1];
  const [lo, a] = stops[next - 1],
    [hi, b] = stops[next];
  return mix(a, b, (level - lo) / (hi - lo));
}

/** Fingered mineral runout and salt streaks, strongest below the southwest rim. */
function drainage(angle, range) {
  const bearing = angle + 0.037 * Math.sin(angle * 13 + range * 7) + 0.026 * range;
  const southwest = 0.47 + 0.53 * Math.max(0, Math.cos(bearing - 2.31));
  const fan = Math.max(
    0,
    0.56 * Math.sin(bearing * 15 + 0.75) +
      0.24 * Math.sin(bearing * 26 - 0.1) +
      0.2 * Math.cos(bearing * 39 - 1.25),
  );
  return fan * southwest;
}

function colorAt(profile, angle, range, facet) {
  if (profile <= 1) {
    const turbulence =
      Math.sin(angle * 10 + profile * 23) * 0.008 + Math.cos(angle * 19 - profile * 16) * 0.004;
    const rim = clamp((profile - 0.72) * 3.6);
    const normalized = clamp(profile + (range > 0.86 ? rim * turbulence : turbulence * 0.35));
    return ramp(water, normalized);
  }
  const spread = profile - 1;
  const channel = drainage(angle, spread);
  const mottling =
    0.028 * Math.sin(angle * 29 + spread * 11) + 0.016 * Math.sin(angle * 45 - spread * 16);
  const band = clamp(spread - channel * 0.36 * Math.sin(Math.PI * clamp(spread)) + mottling);
  const base = ramp(mineral, band);
  const drySalt = Math.max(0, Math.sin(angle * 27 + spread * 26)) * spread * 0.11;
  const variation = 0.032 * Math.sin(facet * 2.399 + angle * 10);
  return mix(base, mineral.at(-1)[1], drySalt).map((v) =>
    clamp(v + variation * (1 - Math.abs(spread - 0.44)) * 0.35),
  );
}

function sample(sector, fraction) {
  const { angle } = sector;
  const depthIrregularity =
    (0.04 * Math.sin(angle * 3 + 0.5) + 0.017 * Math.cos(angle * 7)) *
    Math.sin(Math.PI * clamp(fraction));
  const r =
    fraction <= 1
      ? sector.inside * (fraction + depthIrregularity)
      : lerp(sector.inside, sector.outer, fraction - 1);
  const t = fraction - 1;
  const height =
    t <= 0
      ? 0
      : t < 0.5
        ? lerp(0, sector.apron - site.poolElevation, t * 2) + 0.05 * Math.sin(Math.PI * 2 * t)
        : lerp(sector.apron - site.poolElevation, sector.edge - site.poolElevation, t * 2 - 1);
  const ripples = t <= 0 ? 0 : 0.11 * Math.sin(sector.angle * 19 + t * 12) * Math.sin(Math.PI * t);
  return [
    Math.cos(sector.angle) * r,
    height + ripples + (t > 0.95 ? 0.045 : 0),
    Math.sin(sector.angle) * r,
  ];
}

function build(out, partition, rings, skirt) {
  const sectors = site.sectors;
  const intervals = sectors.length / partition;
  const selected = sectors.filter((_, index) => index % intervals === 0);
  function patch(role, a, b, c, profile, angle, index) {
    tri(out, role, a, b, c, colorAt(profile, angle, profile, index));
  }
  let ring = selected.map((sector) => sample(sector, rings[0]));
  for (let i = 0; i < partition; i++) {
    patch(
      'pool',
      [0, 0, 0],
      ring[(i + 1) % partition],
      ring[i],
      rings[0] * 0.67,
      selected[i].angle,
      i,
    );
  }
  for (let offset = 1; offset < rings.length; offset++) {
    const lower = rings[offset - 1],
      upper = rings[offset];
    const next = selected.map((sector) => sample(sector, upper));
    const profile = (lower + upper) / 2;
    const role = upper <= 1 ? 'pool' : profile < 1.35 ? 'wet' : 'silica';
    for (let i = 0; i < partition; i++) {
      const j = (i + 1) % partition;
      const angle = selected[i].angle + Math.PI / partition;
      patch(role, ring[i], ring[j], next[i], (2 * lower + upper) / 3, angle, i);
      patch(role, next[i], ring[j], next[j], (lower + 2 * upper) / 3, angle, i + 1);
    }
    ring = next;
  }
  // Every tier reaches the same 144 surveyed-by-map outline samples at the stock seam.
  const edge = sectors.map((sector) => sample(sector, 2));
  for (let i = 0; i < partition; i++) {
    const j = (i + 1) % partition;
    const start = i * intervals;
    const finish = (i + 1) * intervals;
    const profile = (rings.at(-1) + 2) / 2;
    for (let index = start; index < finish; index++) {
      patch(
        'silica',
        ring[i],
        edge[(index + 1) % edge.length],
        edge[index],
        profile,
        sectors[index].angle,
        index,
      );
    }
    patch('silica', ring[i], ring[j], edge[finish % edge.length], profile, selected[i].angle, i);
  }
  if (skirt) {
    const beneath = edge.map(([x, y, z]) => [x, y - 0.8, z]);
    for (let i = 0; i < edge.length; i++) {
      const next = (i + 1) % edge.length;
      patch('silica', edge[i], edge[next], beneath[i], 2, sectors[i].angle, i);
      patch('silica', beneath[i], edge[next], beneath[next], 2, sectors[i].angle, i);
    }
  }
}

export const buildSkyline = (out) => build(out, 24, silhouette, false);
export const buildDistrict = (out) => build(out, 72, district, false);
export const buildStreet = (out) => build(out, 72, street, true);
export const buildCloseup = (out) => build(out, 144, close, true);
export const buildMaster = buildCloseup;
