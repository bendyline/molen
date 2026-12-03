import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  larch: { slot: 'wall', graph: 'wood_vertical', roughness: 0.94 },
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.42 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9 },
};
const larch = ['ac8c70', 'a6856b', 'af9177', 'a88a76', 'a1836a'].map(rgb);
const glass = ['779e9c', '608587', '5b7777', '86a4a1'].map(rgb);
const concrete = rgb('8e8c80');
const reveal = rgb('806b59');
const frame = rgb('596260');
const coping = rgb('72736c');
const roof = rgb('696866');
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const y = (h) => site.grade + h;
const ref = 'palette:#ffffff';

// Each row describes measured-from-photo window proportions along a particular elevation.
// Entries hold start and end fractions, floor-relative sill and head in metres, and colour.
const promenade = [
  [0.01, 0.133, 6.19, 9.08, 2],
  [0.69, 0.955, 6.19, 9.08, 1],
  [0.425, 0.599, 11.67, 14.77, 0],
  [0.016, 0.532, 16.21, 18.38, 1],
  [0.78, 0.997, 18.6, 21.26, 0],
  [0.117, 0.308, 21.28, 24.5, 3],
  [0.803, 0.851, 23.29, 26.87, 2],
  [0.43, 0.558, 27.56, 30.32, 0],
];
const river = [
  [0.002, 0.406, 0.41, 4.81, 1],
  [0.414, 0.908, 0.41, 4.81, 3],
  [0.002, 0.26, 18.6, 21.26, 0],
  [0.65, 0.78, 21.93, 24.87, 2],
  [0.331, 0.435, 11.68, 14.75, 1],
  [0.39, 0.61, 28.8, 32.01, 3],
];
const uphill = [
  [0.12, 0.43, 4.16, 8.11, 1],
  [0.55, 0.77, 4.16, 7.65, 1],
  [0.21, 0.38, 12.06, 14.85, 2],
  [0.52, 0.78, 19.68, 22.61, 0],
  [0.16, 0.36, 27.86, 31.95, 0],
];
const campus = [
  [0.074, 0.445, 4.61, 8.47, 2],
  [0.62, 0.85, 8.49, 10.97, 1],
  [0.183, 0.52, 16.19, 18.84, 0],
  [0.644, 0.95, 23.03, 26.07, 1],
  [0.369, 0.471, 29.03, 32.08, 3],
];

function rectangle(out, slot, W, u0, u1, h0, h1, d, color) {
  if (u1 - u0 < 0.001 || h1 - h0 < 0.001) return;
  quad4(
    out,
    slot,
    W.P(u0, y(h0), d),
    W.P(u1, y(h0), d),
    W.P(u1, y(h1), d),
    W.P(u0, y(h1), d),
    color,
  );
}

function window(out, W, [a, b, h0, h1, tint], d) {
  const u0 = a * W.length,
    u1 = b * W.length,
    depth = d > 1 ? -0.28 : -0.06;
  const q = (u, h, o) => W.P(u, y(h), o);
  rectangle(out, 'glass', W, u0, u1, h0, h1, depth, glass[tint]);
  if (!d) return;
  for (const x of [u0, u1]) {
    const p = [q(x, h0, 0), q(x, h1, 0), q(x, h1, depth), q(x, h0, depth)];
    if (x === u1) p.reverse();
    quad4(out, 'larch', ...p, reveal);
  }
  for (const h of [h0, h1]) {
    const p = [q(u0, h, depth), q(u0, h, 0), q(u1, h, 0), q(u1, h, depth)];
    if (h === h1) p.reverse();
    quad4(out, 'frame', ...p, frame);
  }
  if (d < 2) return;
  const bar = (a, b, h, k) =>
    fbox(out, 'frame', W, a, b, y(h), y(k), depth - 0.01, depth + 0.041, frame);
  bar(u0, u1, h0, h0 + 0.073);
  bar(u0, u1, h1 - 0.073, h1);
  const n = Math.ceil((u1 - u0) / (h0 < 5 ? 1.14 : 1.68));
  for (let i = 0; i <= n; i++) {
    const x = u0 + ((u1 - u0) * i) / n;
    bar(Math.max(u0, x - 0.041), Math.min(u1, x + 0.041), h0, h1);
  }
  if (h0 < 5) bar(u0, u1, h0 + 2.31, h0 + 2.39);
  if (d === 3 && h0 > 5 && u1 - u0 > 2.2 && h1 - h0 > 2.7) bar(u0, u1, h0 + 0.51, h0 + 0.568);
}

function clad(out, W, windows, d, side) {
  const rows = [
    ...new Set([
      0,
      5.15,
      9.1,
      13.3,
      16.2,
      21.25,
      24.5,
      30.32,
      site.height,
      ...windows.flatMap((w) => w.slice(2, 4)),
    ]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < rows.length; i++) {
    const lo = rows[i - 1],
      hi = rows[i];
    const active = windows
      .filter(([, , sill, head]) => lo >= sill && hi <= head)
      .sort((a, b) => a[0] - b[0]);
    let start = 0;
    for (const [x, end] of [...active, [1, 1]]) {
      if (x > start) {
        const slot = lo < 5.15 && side === 1 ? 'concrete' : 'larch';
        const brown = larch[(Math.round(lo * 0.167) + side + (start > 0.5 ? 1 : 0)) % larch.length];
        rectangle(
          out,
          slot,
          W,
          start * W.length,
          x * W.length,
          lo,
          hi,
          0,
          slot === 'larch' ? brown : concrete,
        );
      }
      start = end;
    }
  }
  for (const cut of windows) window(out, W, cut, d);
  if (d > 1) {
    for (const h of [5.15, 9.1, 16.2, 21.25, 24.5, 30.32]) {
      let start = 0;
      for (const [x, end] of [
        ...windows.filter((w) => w[2] <= h && w[3] >= h).sort((a, b) => a[0] - b[0]),
        [1, 1],
      ]) {
        rectangle(
          out,
          'larch',
          W,
          (start + 0.001) * W.length,
          (x - 0.001) * W.length,
          h - 0.043,
          h - 0.019,
          0.007,
          reveal,
        );
        start = Math.max(start, end);
      }
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  const [a, b, c, , e] = site.outline;
  const exterior = [wallFace(a, e), wallFace(e, c), wallFace(c, b), wallFace(b, a)];
  extrude(mesh, 'concrete', site.outline, site.foundation, y(0.04), concrete);
  for (const [i, W] of exterior.entries()) {
    const windows = [promenade, river, uphill, campus][i];
    clad(out, W, d === 0 ? windows.filter((w) => w[1] - w[0] > 0.16) : windows, d, i);
    fbox(out, 'frame', W, 0, W.length, y(site.height - 0.31), y(site.height), -0.14, 0.06, coping);
    if (d > 1 && i === 1)
      fbox(out, 'concrete', W, 0, W.length, y(-0.08), y(0.32), -0.15, 0.16, concrete);
  }
  if (
    !mesh.addCap(
      'roof',
      ref,
      site.outline,
      [],
      () => y(site.height - 0.36),
      [0, 1, 0],
      (p) => p,
      roof,
    )
  )
    throw Error('Bildmuseet roof could not be triangulated');
  if (d > 1) {
    const u = site.length,
      v = site.depth,
      cap = [
        [-u * 0.38, -v * 0.72],
        [u * 0.34, -v * 0.72],
        [u * 0.34, -v * 0.52],
        [-u * 0.38, -v * 0.52],
      ].map((p) => P(...p));
    extrude(mesh, 'roof', cap, y(site.height - 0.4), y(site.height + 0.36), coping);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
