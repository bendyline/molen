import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.74, metallic: 0.13 },
  cladding: { slot: 'wall', graph: 'metal_painted', roughness: 0.84, metallic: 0.08 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.58 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.41 },
  spill: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.66 },
};
const C = {
  granite: rgb('666963'),
  dark: rgb('4c5050'),
  panel: rgb('8a7b65'),
  bronze: rgb('776350'),
  steel: rgb('a3a8a5'),
  light: rgb('adb1ac'),
  glass: rgb('687c81'),
  water: rgb('546968'),
  spill: rgb('747a77'),
};
const at = ([x, z], y) => [x, y, z];
const shrink = (r, [x, z], k) => r.map(([u, v]) => [x + (u - x) * k, z + (v - z) * k]);
function pool(out, mesh, p, level) {
  const { grade, ring, center, shaft } = p,
    basin = grade - 9.144,
    deep = basin - 6.096;
  const lip = shrink(ring, center, 1.023),
    inner = shrink(ring, center, 0.981);
  const floor = shrink(ring, center, 0.957);
  extrude(mesh, 'granite', ring, basin - 0.22, grade - 0.36, C.dark, { top: false });
  extrude(mesh, 'granite', lip, grade - 0.37, grade + 0.03, C.granite, { holes: [ring] });
  extrude(mesh, 'granite', shrink(ring, center, 1.01), grade - 0.065, grade + 0.63, C.dark, {
    holes: [inner],
  });
  extrude(mesh, 'bronze', shrink(ring, center, 1.012), grade + 0.624, grade + 0.922, C.bronze, {
    holes: [inner],
  });
  extrude(mesh, 'water', floor, basin - 0.22, basin, C.water, { holes: [shaft] });
  extrude(mesh, 'granite', shrink(shaft, center, 1.024), basin - 0.25, basin + 0.061, C.dark, {
    holes: [shaft],
  });
  extrude(mesh, 'granite', shaft, deep - 0.7, deep, C.dark);
  const r = outwardRing(inner),
    s = outwardRing(floor),
    v = outwardRing(shaft);
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    quad4(
      out,
      'spill',
      at(s[j], basin),
      at(s[i], basin),
      at(r[i], grade + 0.044),
      at(r[j], grade + 0.044),
      C.spill,
    );
    quad4(
      out,
      'granite',
      at(v[j], deep),
      at(v[i], deep),
      at(v[i], basin + 0.045),
      at(v[j], basin + 0.045),
      C.dark,
    );
    if (level === 0) continue;
    const S = wallFace(r[j], r[i]),
      lower = wallFace(s[j], s[i]);
    const splits = level === 1 ? 11 : level === 2 ? 22 : 42;
    for (let k = 0; k < splits; k++) {
      const a = ((k + 0.14) * S.length) / splits,
        b = a + (S.length / splits) * (0.24 + ((i * 7 + k * 11) % 7) * 0.04);
      const di = 0.023 + ((k * 17) % 9) * 0.014;
      const x = S.P(a, grade + 0.038, di),
        y = S.P(b, grade + 0.037, di);
      const v0 = lower.P(((a - 0.074) * lower.length) / S.length, basin + 0.045, di);
      const v1 = lower.P(((b + 0.087) * lower.length) / S.length, basin + 0.045, di);
      quad4(out, 'spill', v0, v1, y, x, (k * 7 + i) % 4 === 0 ? C.light : rgb('828983'));
    }
    const pieces = level === 1 ? 8 : 19;
    for (let j = 1; j < pieces; j++) {
      const u = (j * S.length) / pieces;
      const d = 0.62,
        top = grade + 0.925;
      quad4(
        out,
        'bronze',
        S.P(u - 0.013, top, -0.12),
        S.P(u + 0.013, top, -0.12),
        S.P(u + 0.013, top, -d),
        S.P(u - 0.013, top, -d),
        C.panel,
      );
    }
  }
}
const mainRoof = ([x, z]) =>
  site.grade + Math.min(21.61, 13.11 + (x - 40) * 0.119 - (z + 18) * 0.079);
const roleRoof = (point, id) =>
  id === 1124726435
    ? mainRoof(point) + 0.51
    : id === 1124726436
      ? site.grade + 22.53
      : mainRoof(point);
function cap(out, ring, holes, height) {
  const temp = new MeshBufferBuilder();
  if (
    !temp.addCap('roof', 'palette:#ffffff', ring, holes, height, [0, 1, 0], () => [0, 0], C.steel)
  )
    return;
  const { positions, indices } = temp.finalize();
  for (let i = 0; i < indices.length; i += 3) {
    const v = [0, 1, 2].map((j) =>
      Array.from(positions.slice(3 * indices[i + j], 3 * indices[i + j] + 3)),
    );
    tri(out, 'cladding', ...v, C.steel);
  }
}
function pavilion(out, mesh, level) {
  const y = site.grade;
  extrude(mesh, 'granite', site.outline, site.foundation, y + 3.97, C.dark);
  for (const { id, polygons } of site.pavilionParts) {
    const height = (p) => roleRoof(p, id),
      base = id === 1124726436 ? y + 15.85 : y + 3.9;
    for (const [r, ...holes] of polygons) {
      cap(out, r, holes, height);
      const ring = outwardRing(r);
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          S = wallFace(a, b),
          h = height(a),
          j = height(b);
        const isGlazed =
          id === 1124726434 &&
          Math.min(a[0], b[0]) < 65 &&
          Math.max(a[1], b[1]) > -21 &&
          S.length > 7;
        const slot = isGlazed ? 'glass' : 'cladding',
          tint = isGlazed ? C.glass : C.steel;
        quad4(out, slot, at(a, base), at(b, base), at(b, j), at(a, h), tint);
        if (level === 0 || S.length < 2.6) continue;
        const n = isGlazed
          ? level === 1
            ? 4
            : 8
          : Math.max(2, Math.ceil(S.length / (level === 1 ? 4.8 : 2.2)));
        const heightAt = (u) => h + ((j - h) * u) / S.length;
        for (let k = 1; k < n; k++) {
          const u = (S.length * k) / n,
            d = 0.025,
            lower = base + 0.091,
            top = heightAt(u) - 0.045;
          quad4(
            out,
            'cladding',
            S.P(u - 0.026, lower, d),
            S.P(u + 0.026, lower, d),
            S.P(u + 0.026, top, d),
            S.P(u - 0.026, top, d),
            isGlazed ? C.dark : C.light,
          );
        }
        if (isGlazed) {
          const p = (u, h) => S.P(S.length * u, y + h, 0.037);
          quad4(
            out,
            'bronze',
            p(0.08, 4.29),
            p(0.105, 4.27),
            p(0.76, 12.62),
            p(0.735, 12.66),
            C.panel,
          );
          quad4(
            out,
            'bronze',
            p(0.24, 12.95),
            p(0.264, 12.95),
            p(0.92, 4.63),
            p(0.89, 4.67),
            C.panel,
          );
        } else if (level >= 2) {
          for (const t of [0.19, 0.4, 0.61, 0.82]) {
            const u0 = 0.022,
              u1 = S.length - 0.023,
              d = 0.037;
            const a = base + (h - base) * t,
              b = base + (j - base) * t;
            quad4(
              out,
              'cladding',
              S.P(u0, a, d),
              S.P(u1, b, d),
              S.P(u1, b + 0.041, d),
              S.P(u0, a + 0.041, d),
              C.light,
            );
          }
        }
      }
    }
  }
  const S = wallFace([51.67, -14.37], [40.16, -17.1]);
  fbox(out, 'glass', S, 0.91, 8.66, y + 0.21, y + 3.81, -0.16, 0.026, C.glass);
  if (level >= 1)
    for (const u of [1.1, 2.84, 4.6, 6.31, 8.5])
      fbox(out, 'cladding', S, u - 0.03, u + 0.03, y + 0.19, y + 3.94, -0.083, 0.054, C.light);
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  for (const p of site.pools) pool(out, mesh, p, level);
  pavilion(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
