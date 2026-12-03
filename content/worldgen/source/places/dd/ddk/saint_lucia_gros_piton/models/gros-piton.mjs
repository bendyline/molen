import { createRequire } from 'node:module';
import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const terrain = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
);
const worldgen = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const { intersection } = terrain('polygon-clipping');
const earcut = worldgen('earcut').default;

export const surfaces = {
  lava: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.96 },
  foliage: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Volcanic forest leaves',
    roughness: 0.98,
  },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
};
const slate = rgb('615f5a'),
  faded = rgb('8c8a79'),
  black = rgb('3e4039');
const moss = rgb('667458'),
  darkForest = rgb('2f5139'),
  leaf = rgb('527249'),
  olive = rgb('637d4b');
const wood = rgb('57523a');
const { gridOrigin, spacing, metersAboveDatum } = site.elevationControl;
const outline = outwardRing(site.outline);
const domain = [[...outline, outline[0]]];
const bounds = [0, 1].map((axis) => [
  Math.min(...outline.map((p) => p[axis])),
  Math.max(...outline.map((p) => p[axis])),
]);
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
const color = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function raw(x, z) {
  const u = (x - gridOrigin[0]) / spacing,
    v = (z - gridOrigin[1]) / spacing;
  const i = Math.floor(u),
    j = Math.floor(v);
  const a = u - i,
    b = v - j;
  const first = metersAboveDatum[j],
    second = metersAboveDatum[j + 1];
  return (
    (first[i] * (1 - a) + first[i + 1] * a) * (1 - b) +
    (second[i] * (1 - a) + second[i + 1] * a) * b
  );
}

function rimDistance(x, z) {
  let nearest = 1e12;
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = outline[i],
      [u, v] = outline[(i + 1) % outline.length];
    const dx = u - a,
      dz = v - b;
    const t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1));
    nearest = Math.min(nearest, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2);
  }
  return Math.sqrt(nearest);
}

function inside(x, z) {
  return outline.reduce((inShape, [a, b], i) => {
    const [c, d] = outline[(i + 1) % outline.length];
    return inShape !== (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b));
  }, false);
}

const summit = site.elevationControl.summitMetres - site.terrainDatum;
const observedSummit = summit - raw(0, 0);
function grade(x, z, stage) {
  if (Math.hypot(x, z) < 0.0001) return summit;
  const margin = rimDistance(x, z);
  const ridge = smooth(clamp(1 - Math.hypot(x * 0.92, z * 0.75) / 139));
  const blend = smooth(clamp(margin / 8));
  const lowerSpurs = smooth(clamp(margin / 30)) * smooth(clamp(Math.hypot(x, z) / 78));
  const ribbons =
    Math.sin(0.046 * x + 0.018 * z) * 0.65 +
    Math.cos(0.078 * x + 0.026 * z) * 0.23 +
    Math.sin(0.1 * x - 0.041 * z) * 0.12;
  return Math.min(
    summit - 0.012,
    raw(x, z) + ridge * blend * observedSummit + lowerSpurs * ribbons * [1.1, 2.1, 3.6, 4.6][stage],
  );
}

const slope = (x, z) =>
  Math.hypot(raw(x + 4, z) - raw(x - 4, z), raw(x, z + 4) - raw(x, z - 4)) / 8;
function groundColor(x, z, y) {
  const i = 0.39 + 0.31 * Math.cos(x * 0.028 + z * 0.024) + 0.3 * Math.sin(z * 0.043 - x * 0.031);
  const greens = color(darkForest, leaf, clamp(i));
  const keep = clamp((rimDistance(x, z) - 3) / 38);
  const steepness = slope(x, z);
  const grooves = Math.cos(x * 0.056 + z * 0.024) * 0.29 + Math.sin(x * 0.069 - z * 0.012) * 0.15;
  const gray = clamp((steepness - 0.92) * 0.62 + Math.max(0, grooves) * 0.65);
  const exposed = steepness + grooves > 1.46 && y > 125 && keep > 0.2;
  if (exposed) {
    const strata = 0.08 + 0.38 * Math.sin(x * 0.072 + z * 0.031 + y * 0.014) ** 2;
    const lava = color(color(black, slate, clamp(gray)), faded, strata);
    const broken = clamp((steepness + grooves - 1.42) / 0.54);
    return [
      'lava',
      color(
        greens,
        color(lava, moss, 0.25 + 0.13 * Math.cos(y * 0.036 + z * 0.031)),
        0.29 + 0.59 * broken,
      ),
    ];
  }
  return ['foliage', color(greens, moss, 0.04 + Math.max(0, y - 272) / 210)];
}

function cuts(min, max, step) {
  const result = [];
  for (const [a, b] of [
    [min, 0],
    [0, max],
  ]) {
    const count = Math.ceil((b - a) / step);
    for (let i = 0; i < count; i++) result.push(a + ((b - a) * i) / count);
  }
  return [...result, max];
}

function meshGround(out, stage) {
  const step = [84, 40, 17, 8][stage];
  const [columns, rows] = bounds.map(([min, max]) => cuts(min, max, step));
  for (let i = 1; i < columns.length; i++)
    for (let j = 1; j < rows.length; j++) {
      const a = columns[i - 1],
        b = rows[j - 1],
        c = columns[i],
        d = rows[j];
      const cell = [
        [
          [a, b],
          [c, b],
          [c, d],
          [a, d],
          [a, b],
        ],
      ];
      for (const [ring] of intersection(domain, cell)) {
        const plane = ring.slice(0, -1);
        const vertices = plane.map(([x, z]) => [x, grade(x, z, stage), z]);
        const indices = earcut(plane.flat());
        for (let k = 0; k < indices.length; k += 3) {
          const a = vertices[indices[k]],
            b = vertices[indices[k + 1]],
            c = vertices[indices[k + 2]];
          const wind = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
          if (Math.abs(wind) < 0.00001) continue;
          const center = a.map((v, j) => (v + b[j] + c[j]) / 3);
          const [slot, tint] = groundColor(center[0], center[2], center[1]);
          tri(out, slot, a, ...(wind > 0 ? [b, c] : [c, b]), tint);
        }
      }
    }
  const skirts = stage === 0 ? site.domeContour : site.outline;
  for (let i = 0; i < skirts.length; i++) {
    const [x, z] = skirts[i],
      [u, v] = skirts[(i + 1) % skirts.length];
    const a = [x, raw(x, z) + 0.02, z],
      b = [u, raw(u, v) + 0.02, v],
      c = [u, b[1] - 9, v],
      d = [x, a[1] - 9, z];
    tri(out, 'foliage', a, b, c, darkForest);
    tri(out, 'foliage', a, c, d, darkForest);
  }
}

function canopy(out, stage) {
  const count = [16, 65, 230, 540][stage],
    sides = [4, 5, 6, 7][stage];
  const [[a, b], [c, d]] = bounds;
  let made = 0;
  for (let i = 1; made < count && i < 4100; i++) {
    const x = a + (b - a) * ((i * 0.6180339887498948) % 1),
      z = c + (d - c) * ((i * 0.7548776662466927) % 1);
    if (!inside(x, z) || rimDistance(x, z) < 7 || slope(x, z) > 1.01 || Math.hypot(x, z) < 11)
      continue;
    const y = grade(x, z, stage);
    if (y > summit - 8) continue;
    const elevationFactor = 1 - clamp((y - 280) / 113) * 0.65;
    const woodland =
      elevationFactor *
      (0.63 + 0.11 * Math.sin(x * 0.17 - z * 0.11) + 0.2 * Math.cos(x * 0.027 + z * 0.049));
    const radius = (2.05 + 2.9 * (0.5 + 0.5 * Math.cos(i * 0.73))) * (0.7 + woodland * 0.58);
    const height = (2.1 + 5.8 * (0.5 + 0.5 * Math.sin(i * 0.44))) * (0.51 + woodland * 0.62);
    const hues = color(
      darkForest,
      olive,
      clamp(0.39 + 0.28 * Math.cos(i * 0.94) + 0.14 * Math.cos(x * 0.017)),
    );
    const clusters = stage === 3 ? 3 : stage === 2 ? 2 : 1;
    for (let j = 0; j < clusters; j++) {
      const xx = x + radius * 0.52 * j * Math.cos(i * 0.41 + j * 2.32),
        zz = z + radius * 0.53 * j * Math.sin(i * 0.41 + j * 2.32);
      const crest = [xx + radius * 0.19, y + height * (1 - j * 0.14), zz + radius * 0.09];
      const shell = Array.from({ length: sides }, (_, k) => {
        const angle = (-k * 2 * Math.PI) / sides + i * 0.48 + j * 0.65;
        const r = radius * (1 - j * 0.21) * (0.95 + 0.14 * Math.sin(i * 0.47 + k * 2.04 + j));
        return [
          xx + r * Math.cos(angle),
          y + height * (0.45 + 0.13 * Math.cos(k * 1.8 + i * 0.18)),
          zz + r * Math.sin(angle),
        ];
      });
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        const tint = color(
          hues,
          j === 0 ? leaf : darkForest,
          0.1 + 0.18 * Math.cos(i * 0.64 + k * 0.59),
        );
        tri(out, 'foliage', crest, shell[k], shell[next], tint);
        if (stage >= 2)
          tri(
            out,
            'foliage',
            [xx, y + height * 0.26, zz],
            shell[next],
            shell[k],
            color(tint, darkForest, 0.29),
          );
      }
    }
    if (stage >= 2) {
      const r = 0.21 + height * 0.036,
        stem = [x + 0.17, y + height * 0.52, z - 0.13];
      const root = [
        [-r, 0, -r],
        [r, 0, -r],
        [r, 0, r],
        [-r, 0, r],
      ].map(([a, b, c]) => [x + a, y + b - 0.6, z + c]);
      for (let k = 0; k < root.length; k++)
        tri(out, 'timber', stem, root[(k + 1) % 4], root[k], wood);
    }
    made++;
  }
}

function build(out, stage) {
  meshGround(out, stage);
  canopy(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
