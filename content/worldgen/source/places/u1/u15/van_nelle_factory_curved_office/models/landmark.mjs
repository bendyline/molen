import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

const graph = (slot, name, roughness, metallic = 0) => ({
  slot,
  graph: name,
  roughness,
  metallic,
  tint: 'multiply',
});
export const surfaces = {
  white: graph('wall', 'concrete_plain', 0.84),
  glazing: graph('window', 'window_grid', 0.38, 0.04),
  steel: graph('trim', 'metal_painted', 0.54, 0.12),
  roofing: graph('roof', 'membrane', 0.92),
  plinth: graph('foundation', 'brick_glazed', 0.77),
};
const c = {
  white: rgb('eeece4'),
  fascia: rgb('f1eee7'),
  granite: rgb('33383b'),
  glazing: ['657d88', '526978', '6c828b', '59707e'].map(rgb),
  recess: rgb('404c55'),
  frame: rgb('b5bdbd'),
  rail: rgb('d0d2cb'),
  roof: rgb('818481'),
  back: rgb('e3e2db'),
};
const ring = outwardRing(site.outline);
const next = (i, n = ring.length) => ((i % n) + n) % n;
const facades = (contour) =>
  contour.map((p, i) => wallFace(p, contour[next(i + 1, contour.length)]));
function offset(contour, margin) {
  const sides = facades(contour);
  return contour.map((p, i) => {
    const a = sides[next(i - 1, contour.length)].normal,
      b = sides[i].normal;
    const sum = a.map((v, k) => v + b[k]),
      dot = 1 + a[0] * b[0] + a[1] * b[1];
    const scale = margin / Math.max(0.55, dot);
    return p.map((v, k) => v + sum[k] * scale);
  });
}
const groundRing = offset(ring, -0.3);
const ribbon = ring;
const upperRing = offset(ring, -0.09);
const floorLedge = offset(ring, 0.17);
const capLedge = offset(ring, 0.19);
const glazingTop = 7.48,
  glazingBase = 4.42,
  roof = 11.15;
const cover = (out, slot, f, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
const isPublic = (f) => f.origin[1] + f.along[1] * f.length * 0.5 > 10;
function lower(out, tier) {
  const side = facades(groundRing);
  for (let i = 0; i < side.length; i++) {
    const f = side[i],
      l = f.length;
    const a = site.foundation[site.outline.indexOf(ring[i])] + 0.28;
    const b = site.foundation[site.outline.indexOf(ring[next(i + 1)])] + 0.28;
    quad4(
      out,
      'plinth',
      f.P(0, site.baseElevation - 0.13, 0),
      f.P(l, site.baseElevation - 0.13, 0),
      f.P(l, b, 0),
      f.P(0, a, 0),
      c.granite,
    );
    quad4(out, 'white', f.P(0, a, 0), f.P(l, b, 0), f.P(l, 4.35, 0), f.P(0, 4.35, 0), c.white);
    if (l < 3) continue;
    if (isPublic(f)) {
      cover(out, 'glazing', f, 0.17, l - 0.17, 3.18, 3.79, 0.014, c.recess);
      if (tier > 1) {
        const count = Math.max(2, Math.round(l / 1.35));
        for (let j = 1; j < count; j++) {
          const u = (l * j) / count;
          cover(out, 'steel', f, u - 0.023, u + 0.023, 3.19, 3.79, 0.023, c.frame);
        }
      }
      if (tier > 0 && f.origin[0] < -22 && f.normal[0] < -0.2 && l > 5) {
        const low = a + (b - a) * 0.44 - 0.19;
        cover(out, 'steel', f, l * 0.44 - 0.55, l * 0.44 + 0.55, low, low + 2.06, 0.028, c.recess);
        cover(
          out,
          'white',
          f,
          l * 0.44 - 0.038,
          l * 0.44 + 0.038,
          low + 1.03,
          low + 1.13,
          0.038,
          c.rail,
        );
      }
    } else if (l > 6 && tier > 0) {
      const count = Math.max(1, Math.floor(l / 5.28));
      for (let j = 0; j < count; j++) {
        const u = (l * (j + 0.5)) / count;
        cover(out, 'glazing', f, u - 1.18, u + 1.18, 1.24, 3.01, 0.014, c.recess);
      }
    }
  }
}
function windows(out, tier) {
  for (const [i, f] of facades(ribbon).entries()) {
    const l = f.length,
      publicSide = isPublic(f);
    if (l < 0.6 || (!publicSide && l < 3)) {
      cover(out, 'glazing', f, 0, l, glazingBase, glazingTop, 0, c.recess);
      continue;
    }
    cover(
      out,
      publicSide ? 'glazing' : 'white',
      f,
      0,
      l,
      glazingBase,
      glazingTop,
      0,
      publicSide ? c.recess : c.back,
    );
    if (tier === 0) {
      cover(
        out,
        'glazing',
        f,
        publicSide ? 0 : 0.43,
        publicSide ? l : l - 0.43,
        publicSide ? glazingBase : 5.08,
        publicSide ? glazingTop : 6.93,
        0.008,
        c.glazing[i % 4],
      );
      continue;
    }
    const cells = Math.max(1, Math.round(l / (publicSide ? 1.48 : 2.25))),
      step = l / cells;
    for (let j = 0; j < cells; j++) {
      const u = j * step;
      const border = publicSide ? 0.039 : 0.27;
      const y0 = publicSide ? glazingBase : 5.05,
        y1 = publicSide ? glazingTop : 6.95;
      cover(
        out,
        'glazing',
        f,
        u + border,
        u + step - border,
        y0,
        y1,
        0.008,
        c.glazing[(i + j) % 4],
      );
      if (publicSide) {
        cover(out, 'steel', f, u, u + border + 0.018, y0, y1, 0.023, c.frame);
        if (tier > 1) cover(out, 'steel', f, u + 0.03, u + step - 0.029, 6.26, 6.3, 0.028, c.frame);
        if (tier === 3 && j % 3 !== 2)
          cover(out, 'steel', f, u + 0.034, u + step - 0.032, 5.03, 5.075, 0.022, c.frame);
      }
    }
    if (publicSide)
      cover(out, 'steel', f, Math.max(0, l - 0.05), l, glazingBase, glazingTop, 0.023, c.frame);
  }
}
function highLights(out, tier) {
  for (const [i, f] of facades(upperRing).entries()) {
    if (f.length < 2.8) continue;
    const publicSide = isPublic(f);
    const count = Math.max(1, Math.round(f.length / (publicSide ? 4.52 : 7.6)));
    if (tier === 0 && !publicSide) continue;
    for (let j = 0; j < count; j++) {
      const u = (f.length * (j + 0.5)) / count,
        w = publicSide ? 0.53 : 1.18;
      if (w * 2 > f.length - 0.12) continue;
      cover(out, 'glazing', f, u - w, u + w, 8.38, 9.73, 0.025, c.glazing[(i + j) % 4]);
      if (tier > 1) {
        const y = 8.34;
        fbox(out, 'steel', f, u - w - 0.06, u + w + 0.06, y, y + 0.061, 0, 0.095, c.frame);
        cover(out, 'steel', f, u - 0.02, u + 0.02, y + 0.061, 9.73, 0.043, c.rail);
        cover(out, 'steel', f, u - w - 0.06, u - w, 8.4, 9.76, 0.043, c.rail);
      }
    }
  }
}
function terrace(out, tier) {
  const contour = offset(ring, -0.51);
  const y = roof + 0.28;
  if (tier === 0) {
    extrude(out, 'steel', contour, y + 0.63, y + 0.724, c.rail, { top: false });
    return;
  }
  beamPath(
    out,
    'steel',
    contour.map(([x, z]) => [x, y + 0.73, z]),
    0.07,
    0.065,
    c.rail,
    true,
  );
  if (tier > 1)
    beamPath(
      out,
      'steel',
      contour.map(([x, z]) => [x, y + 0.39, z]),
      0.042,
      0.04,
      c.rail,
      true,
    );
  for (const f of facades(contour)) {
    const count = Math.max(1, Math.ceil(f.length / (tier === 1 ? 4 : tier === 2 ? 2.7 : 2.18)));
    for (let j = 0; j < count; j++) {
      const u = (f.length * j) / count;
      beam(out, 'steel', f.P(u, y, 0), f.P(u, y + 0.73, 0), 0.052, 0.052, c.rail);
    }
  }
}
function cap(out, slot, contour, y, color, up = true) {
  const indices = earcut(contour.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const v = indices.slice(i, i + 3).map((j) => [contour[j][0], y, contour[j][1]]);
    const [[a, , b], [c1, , d], [x, , z]] = v;
    if ((d - b) * (x - a) - (c1 - a) * (z - b) > 0 !== up) v.reverse();
    tri(out, slot, ...v, color);
  }
}
function slab(out, contour, bottom, top, topSlot = 'white', topColor = c.fascia) {
  extrude(out, 'white', contour, bottom, top, c.fascia, { top: false });
  cap(out, topSlot, contour, top, topColor);
  cap(out, 'white', contour, bottom, c.fascia, false);
}
function model(out, tier) {
  lower(out, tier);
  slab(out, floorLedge, 4.06, glazingBase);
  windows(out, tier);
  slab(out, capLedge, glazingTop, 7.73);
  extrude(out, 'white', upperRing, 7.72, roof, c.white, { top: false });
  highLights(out, tier);
  slab(out, capLedge, roof, roof + 0.28, 'roofing', c.roof);
  terrace(out, tier);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
