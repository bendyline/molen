/** Octagonal blue-domed memorial mosque on the edge of Al Abdali. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.83 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.54 },
  tiles: {
    localRef: 'palette:#ffffff',
    name: 'blue and cream architectural mosaic',
    slot: 'roof',
    metallic: 0.1,
    roughness: 0.59,
  },
  openings: {
    localRef: 'palette:#ffffff',
    name: 'deep shaded entrances',
    slot: 'window',
    metallic: 0.05,
    roughness: 0.6,
  },
};
const stone = [0.76, 0.72, 0.62];
const cream = [0.85, 0.82, 0.72];
const stripe = [0.63, 0.61, 0.51];
const blue = [0.14, 0.44, 0.56];
const navy = [0.095, 0.26, 0.42];
const paleBlue = [0.52, 0.69, 0.7];
const shade = [0.2, 0.25, 0.29];
const tau = 2 * Math.PI;
const tint = (c, f) => c.map((v) => v * f);

function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  const normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normal, color);
}
function point(x, z, a, ry, radius) {
  return [x + radius * Math.cos(a), ry, z + radius * Math.sin(a)];
}
function blueDome(out, x, z, base, radius, rise, tier, main) {
  const count = (main ? [16, 48, 94] : [6, 12, 20])[tier];
  const rows = (main ? [5, 12, 24] : [3, 5, 8])[tier];
  const p = (a, f) =>
    point(x, z, a, base + rise * Math.sin((f * Math.PI) / 2), radius * Math.cos((f * Math.PI) / 2));
  for (let i = 0; i < count; i++) {
    const a = (i * tau) / count;
    const b = ((i + 1) * tau) / count;
    const n = [Math.cos((a + b) / 2), 0.4, Math.sin((a + b) / 2)];
    for (let j = 0; j < rows - 1; j++) {
      const f = j / rows;
      const g = (j + 1) / rows;
      const q = [p(a, f), p(b, f), p(b, g), p(a, g)];
      const t = (i + 0.5) / count;
      const seam = Math.abs(2 * ((t * 8) % 1) - 1);
      const baseMotif = 0.17 + 0.28 * seam;
      const midMotif = 0.47 + 0.19 * (1 - seam);
      const radiusMotif = (j + 0.5) / rows;
      let color = tint(blue, 0.91 + 0.024 * ((i * 19 + j * 23) % 8));
      if (
        main &&
        (Math.abs(radiusMotif - baseMotif) < 0.055 || Math.abs(radiusMotif - midMotif) < 0.05)
      )
        color = navy;
      if (
        main &&
        tier > 0 &&
        (Math.abs(radiusMotif - baseMotif + 0.051) < 0.028 ||
          Math.abs(radiusMotif - midMotif + 0.05) < 0.022)
      )
        color = paleBlue;
      surface(out, 'tiles', q, n, color);
    }
    surface(
      out,
      'tiles',
      [p(a, 1 - 1 / rows), p(b, 1 - 1 / rows), [x, base + rise, z]],
      [0, 1, 0],
      blue,
    );
  }
}
function prayerHall(out, tier) {
  const levels = [
    [0.58, 25, 25, 'base', stone],
    [7.1, 25, 25, 'masonry', cream],
    [7.55, 25.15, 25.15, 'masonry', cream],
    [11.1, 24.15, 24.15, 'masonry', cream],
    [14.9, 18.1, 18.1, 'masonry', stone],
    [18.2, 17.68, 17.68, 'masonry', cream],
    [18.46, 17.77, 17.77, 'masonry', cream],
  ];
  profile(out, levels, 8);
  const count = [16, 36, 56][tier];
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.21) * tau) / count;
    const b = ((i + 0.78) * tau) / count;
    const d = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    surface(
      out,
      'openings',
      [
        point(0, 0, a, 15.14, 18.095),
        point(0, 0, b, 15.14, 18.095),
        point(0, 0, b, 18.03, 17.93),
        point(0, 0, a, 18.03, 17.93),
      ],
      d,
      shade,
    );
  }
  blueDome(out, 0, 0, 18.42, 17.5, 12.7, tier, true);
  box(out, 'trim', [-0.12, 31.05, -0.12], [0.12, 32.3, 0.12], stripe);
}
function tower(out, x, z, tier) {
  const layers = [
    [0.52, 1.94, 1.94, 'base', stone],
    [4, 1.85, 1.85, 'masonry', stone],
    [20.2, 1.22, 1.22, 'masonry', cream],
    [21.8, 1.22, 1.22, 'masonry', stripe],
    [22.2, 1.9, 1.9, 'masonry', cream],
    [23.05, 1.9, 1.9, 'masonry', cream],
    [23.2, 1.04, 1.04, 'masonry', stripe],
    [33.15, 0.84, 0.84, 'masonry', cream],
    [33.28, 1.22, 1.22, 'masonry', stone],
    [34.09, 1.22, 1.22, 'masonry', cream],
    [34.22, 0.72, 0.72, 'masonry', stripe],
    [38.2, 0.65, 0.65, 'masonry', cream],
    [39.3, 0.48, 0.48, 'trim', navy],
    [40.2, 0.025, 0.025, 'trim', navy],
  ];
  const selected = tier === 0 ? [0, 1, 2, 4, 6, 7, 10, 11, 13].map((i) => layers[i]) : layers;
  profile(out, selected, [6, 10, 18][tier], [x, z]);
}
function auxiliary(out, tier) {
  box(out, 'base', [-36.2, 0, -27.5], [36.2, 0.62, 32], stone);
  box(out, 'base', [-19, 0, 31.6], [19, 0.23, 37], stripe);
  box(out, 'base', [-18.2, 0.2, 31.4], [18.2, 0.42, 35.55], stone);
  for (const x of [-21, 21]) {
    const layers = [
      [0.59, 5.65, 5.65, 'masonry', cream],
      [7.6, 5.65, 5.65, 'masonry', stone],
      [8.88, 3.56, 3.56, 'masonry', cream],
    ];
    profile(out, layers, 8, [x, 18.1]);
    blueDome(out, x, 18.1, 8.8, 3.53, 3.04, tier, false);
    box(out, 'openings', [x - 1.85, 1.35, 23.21], [x + 1.85, 5.89, 23.31], shade);
  }
  for (const x of [-29.6, 29.6]) {
    tower(out, x, 9.2, tier);
    box(out, 'masonry', [x - 3.9, 0.6, -19.5], [x + 3.9, 5.8, 2.0], cream);
  }
  const count = [0, 7, 11][tier];
  for (let i = 0; i < count; i++) {
    const x = -12.8 + (25.6 * (i + 0.5)) / count;
    const z = 25 - Math.abs(x) * (Math.sqrt(2) - 1);
    box(out, 'openings', [x - 0.48, 1.49, z + 0.04], [x + 0.48, 5.66, z + 0.12], shade);
  }
}
function build(out, tier) {
  prayerHall(out, tier);
  auxiliary(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
