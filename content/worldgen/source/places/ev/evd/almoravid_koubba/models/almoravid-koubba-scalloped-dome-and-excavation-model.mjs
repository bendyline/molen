import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.91 },
  court: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  dome: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  recess: { slot: 'door', graph: 'stone_limestone_raw', roughness: 0.97 },
};
const C = {
  stone: rgb('bd9874'),
  pale: rgb('d1af8b'),
  court: rgb('ae987e'),
  dome: rgb('ac9373'),
  recess: rgb('634b3b'),
  rim: rgb('b99e7e'),
};
const Y = site.floor;
const pt = ([x, z], y) => [x, y, z];

function excavation(out, detail) {
  const ring = outwardRing(site.excavation);
  extrude(out, 'court', ring, Y - 0.25, Y, C.court);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const y = site.rim[site.excavation.indexOf(a)] ?? site.grade + 0.16;
    const h = site.rim[site.excavation.indexOf(b)] ?? site.grade + 0.16;
    tri(out, 'court', pt(a, Y), pt(b, h), pt(b, Y), C.rim);
    tri(out, 'court', pt(a, Y), pt(a, y), pt(b, h), C.rim);
    if (detail) {
      const f = wallFace(b, a);
      const H = Math.min(y, h);
      fbox(out, 'court', f, 0, f.length, H - 0.16, H + 0.07, -0.27, 0.11, C.pale);
    }
  }
}

function shell(out, detail) {
  const ring = outwardRing(site.outline),
    top = Y + 8.79;
  extrude(out, 'court', ring, Y - 0.18, Y + 0.48, C.court);
  for (const [i, a] of ring.entries()) {
    const f = wallFace(a, ring[(i + 1) % ring.length]),
      l = f.length,
      m = l * 0.5;
    const half = Math.min(1.24, l * 0.21),
      jamb = m - half;
    fbox(out, 'stone', f, 0, jamb, Y + 0.43, top, -0.65, 0.015, C.stone);
    fbox(out, 'stone', f, m + half, l, Y + 0.43, top, -0.65, 0.015, C.stone);
    const samples = detail ? 14 : 6;
    const shape = Array.from({ length: samples + 1 }, (_, j) => {
      const t = (j * 2) / samples - 1;
      const arch = Math.sqrt(Math.max(0, 1 - t * t));
      const lobe = detail ? 0.087 * Math.cos(t * 5 * Math.PI) : 0;
      return [m + t * half, Y + 2.87 + arch * (1.07 + lobe)];
    });
    for (let j = 1; j < shape.length; j++) {
      const [u, y] = shape[j - 1],
        [v, h] = shape[j];
      quad4(out, 'stone', f.P(u, y, 0), f.P(v, h, 0), f.P(v, top, 0), f.P(u, top, 0), C.stone);
      quad4(
        out,
        'trim',
        f.P(u, y, -0.64),
        f.P(v, h, -0.64),
        f.P(v, h, 0.03),
        f.P(u, y, 0.03),
        C.pale,
      );
    }
    if (detail) {
      for (const u of [m - l * 0.246, m, m + l * 0.246]) {
        opening(out, f, u, Y + 5.41, Math.min(0.98, l * 0.2), 1.48, {
          head: 'tudor',
          glassSlot: 'recess',
          glass: C.recess,
          frameSlot: 'trim',
          frame: C.pale,
          frameWidth: 0.1,
          frameDepth: 0.15,
          sill: false,
        });
      }
      for (const h of [Y + 4.94, Y + 7.93, Y + 8.53])
        fbox(out, 'trim', f, 0.011, l - 0.011, h - 0.082, h + 0.08, -0.047, 0.18, C.pale);
    }
    const teeth = detail ? Math.max(3, Math.round(l / 1.12)) : 3;
    for (let j = 0; j < teeth; j++) {
      const u = (l * (j + 0.5)) / teeth,
        w = Math.min(0.23, (l / teeth) * 0.29);
      fbox(out, 'trim', f, u - w, u + w, top - 0.15, top + 0.36, -0.36, 0.037, C.pale);
    }
  }
  extrude(out, 'stone', ring, Y + 8.69, Y + 8.95, C.stone);
}

function cupola(out, detail) {
  const r = site.radius;
  const shape = [
    [8.82, 1.035],
    [9.16, 1.035],
    [9.57, 0.98],
    [10.27, 0.87],
    [10.98, 0.68],
    [11.66, 0.39],
    [12.22, 0.13],
    [12.44, 0.035],
  ];
  const segments = [10, 16, 24, 32][detail];
  lathe(
    out,
    'dome',
    site.center,
    shape.map(([y, f]) => [Y + y, f * r, f * r]),
    segments,
    C.dome,
  );
  if (detail) {
    const count = detail > 1 ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count;
      const P = ([y, f], a) =>
        pt(
          [
            site.center[0] + (r * f + 0.031) * Math.cos(a),
            site.center[1] + (r * f + 0.031) * Math.sin(a),
          ],
          Y + y,
        );
      for (let j = 1; j < shape.length - 1; j++) {
        const a = P(shape[j - 1], angle - 0.045),
          b = P(shape[j - 1], angle + 0.045);
        const c = P(shape[j], angle + 0.045),
          d = P(shape[j], angle - 0.045);
        tri(out, 'dome', a, d, c, C.pale);
        tri(out, 'dome', a, c, b, C.pale);
      }
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  excavation(out, detail);
  shell(out, detail);
  cupola(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
