import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.87 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.7 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const lime = rgb('e0d2b5');
const galleryLime = rgb('dbccb0');
const mortar = rgb('ded2bb');
const limestone = rgb('c5b79a');
const frescoShade = rgb('b9a887');
const frescoPale = rgb('efe3c9');
const window = rgb('4f4840');
const roof = rgb('a85f43');
const copper = rgb('58796a');
const wood = rgb('756043');

const frame = facade(site.frame.origin, site.frame.u);
const modelPoint = (u, v) => {
  const [x, , z] = frame.P(u, 0, v);
  return [x, z];
};
const floor = site.floor;
const eave = floor + site.eave;
const outer = outwardRing(site.outline);
const courts = site.courtyards.map((ring) => outwardRing(ring).reverse());

function edges(ring) {
  return ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
}

function flatFace(out, slot, f, u, v, lo, hi, offset, color) {
  const p = f.P;
  quad4(out, slot, p(u, lo, offset), p(v, lo, offset), p(v, hi, offset), p(u, hi, offset), color);
}

function sash(out, f, u, base, width, height, level, attic = false) {
  const a = u - width / 2;
  const b = u + width / 2;
  const top = base + height;
  flatFace(out, 'glazing', f, a, b, base, top, 0.03, window);
  if (level < 2) return;
  const rim = attic ? 0.11 : 0.18;
  const depth = level === 3 ? 0.14 : 0.083;
  flatFace(out, 'stone', f, a - rim, a, base - 0.12, top + rim, depth, limestone);
  flatFace(out, 'stone', f, b, b + rim, base - 0.12, top + rim, depth, limestone);
  flatFace(out, 'stone', f, a, b, top, top + rim, depth, limestone);
  if (level === 3) {
    fbox(
      out,
      'stone',
      f,
      a - rim - 0.08,
      b + rim + 0.08,
      base - 0.16,
      base - 0.02,
      -0.02,
      0.26,
      limestone,
    );
    if (!attic) {
      flatFace(out, 'timber', f, u - 0.045, u + 0.045, base, top, 0.051, wood);
      flatFace(
        out,
        'timber',
        f,
        a,
        b,
        base + height * 0.52,
        base + height * 0.52 + 0.048,
        0.055,
        wood,
      );
    }
  }
}

function sgraffito(out, f, apertures, level, low = floor + 0.87, high = eave - 1.6) {
  if (level === 0 || f.length < 4) return;
  const dy = level === 1 ? 1.52 : 0.59;
  const dx = level === 1 ? 3.6 : 1.49;
  for (let row = 0, y = low; y + dy < high; y += dy, row++) {
    for (let x = (row % 2) * dx * 0.5 + 0.35; x + dx < f.length - 0.31; x += dx) {
      const clip = apertures.some(
        ([u, a, b, w]) =>
          x < u + w / 2 + 0.22 && x + dx > u - w / 2 - 0.22 && y < b + 0.17 && y + dy > a - 0.17,
      );
      if (clip) continue;
      const p = (u, v, z = 0.012) => f.P(x + u * dx, y + v * dy, z);
      tri(out, 'plaster', p(0.06, 0.14), p(0.92, 0.14), p(0.7, 0.74), frescoShade);
      if (level >= 2) {
        tri(out, 'plaster', p(0.06, 0.14), p(0.7, 0.74), p(0.09, 0.77), frescoPale);
        if (level === 3)
          tri(
            out,
            'plaster',
            p(0.23, 0.41, 0.021),
            p(0.61, 0.56, 0.021),
            p(0.27, 0.61, 0.021),
            mortar,
          );
      }
    }
  }
}

function perforatedCourse(out, f, arches, lo, top, depth, level, material = 'plaster') {
  const p = f.P;
  const limit = f.length;
  const face = (u, v, a, b) => {
    if (v - u <= 0.004) return;
    quad4(out, material, p(u, a, 0), p(v, b, 0), p(v, top, 0), p(u, top, 0), galleryLime);
    quad4(
      out,
      material,
      p(v, b, -depth),
      p(u, a, -depth),
      p(u, top, -depth),
      p(v, top, -depth),
      lime,
    );
  };
  let x = 0;
  for (const { u, width, spring } of arches) {
    const half = width / 2;
    const a = u - half,
      b = u + half;
    face(x, a, lo, lo);
    const arc = roundArch(half, [4, 4, 8, 12][level]);
    for (let i = 1; i < arc.length; i++) {
      const [ax, ay] = arc[i - 1],
        [bx, by] = arc[i];
      const a = u + ax,
        b = u + bx,
        h = spring + ay,
        k = spring + by;
      face(a, b, h, k);
      quad4(out, 'stone', p(b, k, 0), p(a, h, 0), p(a, h, -depth), p(b, k, -depth), limestone);
      if (level >= 2)
        quad4(
          out,
          'stone',
          p(a, h, 0.035),
          p(b, k, 0.035),
          p(b, k + 0.15, 0.035),
          p(a, h + 0.15, 0.035),
          limestone,
        );
    }
    quad4(
      out,
      'stone',
      p(a, lo, 0),
      p(a, lo, -depth),
      p(a, spring, -depth),
      p(a, spring, 0),
      limestone,
    );
    quad4(
      out,
      'stone',
      p(b, lo, -depth),
      p(b, lo, 0),
      p(b, spring, 0),
      p(b, spring, -depth),
      limestone,
    );
    x = b;
  }
  face(x, limit, lo, lo);
}

// The three covered walks are offset behind the mapped courtyard edge.
function gallery(out, f, count, level) {
  const spacing = f.length / count;
  const upper = [floor, floor + 4.42, floor + 8.84, floor + 13.83];
  const walk = site.galleryDepth;
  const columns = (lift, i) => ({
    u: (i + 0.5) * spacing,
    width: spacing - (lift === 0 ? 0.91 : 0.58),
    spring: upper[lift + 1] - (spacing - (lift === 0 ? 0.91 : 0.58)) * 0.5 - 0.24,
  });
  for (let tier = 0; tier < 3; tier++) {
    const lower = upper[tier] + (tier === 0 ? 0 : 0.58);
    const high = upper[tier + 1];
    if (level >= 1) {
      perforatedCourse(
        out,
        f,
        Array.from({ length: count }, (_, i) => columns(tier, i)),
        lower,
        high,
        tier === 0 ? 0.75 : 0.61,
        level,
        tier === 0 ? 'stone' : 'plaster',
      );
    } else {
      flatFace(out, 'plaster', f, 0, f.length, lower, high, 0, galleryLime);
    }
    if (tier > 0 && level > 0)
      fbox(out, 'stone', f, 0, f.length, upper[tier] - 0.19, lower, -walk, 0.1, limestone);
    if (level < 2 || tier === 0) continue;
    for (let i = 1; i < count; i++) {
      const u = i * spacing;
      const spring = columns(tier, 0).spring;
      const axis = f.P(u, 0, 0);
      const ring = Array.from({ length: level === 3 ? 8 : 4 }, (_, j) => {
        const t = (j * Math.PI * 2) / (level === 3 ? 8 : 4);
        return [axis[0] + Math.cos(t) * 0.23, axis[2] + Math.sin(t) * 0.23];
      });
      extrude(out, 'stone', ring, lower + 0.12, spring - 0.13, limestone, { top: false });
      fbox(out, 'stone', f, u - 0.32, u + 0.32, lower - 0.04, lower + 0.16, -0.27, 0.3, limestone);
      fbox(
        out,
        'stone',
        f,
        u - 0.33,
        u + 0.33,
        spring - 0.16,
        spring + 0.09,
        -0.29,
        0.29,
        limestone,
      );
    }
  }
  flatFace(out, 'plaster', f, 0, f.length, upper.at(-1), eave, 0, galleryLime);
  const [px, pz] = site.portal.center;
  const opening = (px - f.origin[0]) * f.along[0] + (pz - f.origin[1]) * f.along[1];
  const towardPortal = (px - f.origin[0]) * f.normal[0] + (pz - f.origin[1]) * f.normal[1];
  if (towardPortal < -3.5 && towardPortal > -8 && opening > 2 && opening < f.length - 2) {
    flatFace(out, 'plaster', f, 0, opening - 1.84, floor - 0.6, eave, -walk, lime);
    flatFace(out, 'plaster', f, opening + 1.84, f.length, floor - 0.6, eave, -walk, lime);
    flatFace(out, 'plaster', f, opening - 1.84, opening + 1.84, floor + 3.73, eave, -walk, lime);
  } else flatFace(out, 'plaster', f, 0, f.length, floor - 0.6, eave, -walk, lime);
  if (level >= 2)
    for (let tier = 0; tier < 3; tier++)
      for (let i = 0; i < count; i++) {
        const [x, , z] = f.P((i + 0.5) * spacing, 0, -walk);
        sash(out, facade([x, z], f.along), 0, upper[tier] + 1.12, 1.16, 1.95, 1);
      }
}

function gableCrown(out, f, u, w, size, level) {
  const y = eave + 0.72;
  if (level <= 1) {
    const p = f.P;
    const steps = [
      [0.5, 0],
      [0.35, 0.48],
      [0.19, 0.81],
      [0.09, 1],
    ];
    for (let i = 1; i < steps.length; i++) {
      const [a, h] = steps[i - 1],
        [b, k] = steps[i];
      const lo = y + h * size,
        hi = y + k * size;
      quad4(
        out,
        'plaster',
        p(u - a * w, lo, 0.02),
        p(u + a * w, lo, 0.02),
        p(u + b * w, hi, 0.02),
        p(u - b * w, hi, 0.02),
        lime,
      );
      if (level === 1)
        quad4(
          out,
          'plaster',
          p(u + a * w, lo, -0.86),
          p(u - a * w, lo, -0.86),
          p(u - b * w, hi, -0.86),
          p(u + b * w, hi, -0.86),
          lime,
        );
    }
    return;
  }
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const part = i / layers;
    const half = w * (0.5 - part * 0.37);
    const lo = y + part * size,
      hi = y + ((i + 1) / layers) * size;
    fbox(out, 'plaster', f, u - half, u + half, lo - 0.06, hi, -0.98, 0.01, lime);
    if (level > 1)
      fbox(
        out,
        'stone',
        f,
        u - half - 0.11,
        u + half + 0.11,
        hi - 0.19,
        hi + 0.08,
        -1.06,
        0.16,
        limestone,
      );
    if (level === 3 && i < layers - 1)
      for (const side of [-1, 1])
        fbox(
          out,
          'stone',
          f,
          u + side * (half - 0.36) - 0.16,
          u + side * (half - 0.36) + 0.16,
          hi - 0.17,
          hi + 0.37,
          -0.61,
          0.12,
          limestone,
        );
  }
  fbox(
    out,
    'stone',
    f,
    u - 0.19,
    u + 0.19,
    y + size - 0.1,
    y + size + 0.59,
    -0.71,
    -0.23,
    limestone,
  );
}

function outside(out, level) {
  for (const f of edges(outer)) {
    const n = f.length;
    const base = floor - 2.1;
    const portal = site.portal;
    const portalU =
      (portal.center[0] - f.origin[0]) * f.along[0] + (portal.center[1] - f.origin[1]) * f.along[1];
    const offset = Math.hypot(
      f.P(portalU, 0, 0)[0] - portal.center[0],
      f.P(portalU, 0, 0)[2] - portal.center[1],
    );
    const hasEntry = offset < 0.05 && portalU > 2.4 && portalU < n - 2.4;
    if (hasEntry) {
      perforatedCourse(
        out,
        f,
        [{ u: portalU, width: 3.72, spring: floor + 2.9 }],
        base,
        eave,
        1.08,
        level,
      );
    } else flatFace(out, 'plaster', f, 0, n, base, eave, 0, lime);
    if (n < 4.2) continue;
    if (hasEntry) {
      fbox(out, 'stone', f, 0, portalU - 1.89, floor - 0.19, floor + 0.66, -0.18, 0.18, limestone);
      fbox(out, 'stone', f, portalU + 1.89, n, floor - 0.19, floor + 0.66, -0.18, 0.18, limestone);
    } else fbox(out, 'stone', f, 0, n, floor - 0.19, floor + 0.66, -0.18, 0.18, limestone);
    let windows = [];
    if (level >= 1 && n > 8) {
      const count = Math.max(1, Math.floor(n / 4.35));
      for (let tier = 0; tier < 3; tier++)
        for (let i = 0; i < count; i++) {
          const u = ((i + 0.52) * n) / count,
            y = floor + 1.66 + tier * 4.18;
          if (hasEntry && tier === 0 && Math.abs(u - portalU) < 3.21) continue;
          const w = tier === 0 ? 1.42 : 1.67,
            h = tier === 0 ? 1.83 : 2.27;
          sash(out, f, u, y, w, h, level);
          windows.push([u, y, y + h, w]);
        }
    }
    if (hasEntry) windows = [...windows, [portalU, base, floor + 5.22, 4.62]];
    sgraffito(out, f, windows, level);
    fbox(out, 'stone', f, 0, n, eave - 0.42, eave + 0.17, -0.29, 0.32, limestone);
    if (n < 11) continue;
    fbox(out, 'plaster', f, 0, n, eave + 0.02, eave + 0.99, -0.83, 0.07, lime);
    const crowns = Math.max(1, Math.round(n / 12.2));
    for (let i = 0; i < crowns; i++) {
      const u = ((i + 0.5) * n) / crowns;
      gableCrown(
        out,
        f,
        u,
        Math.min((n / crowns) * 0.77, 9.8),
        3.07 + ((i + crowns) % 3) * 0.35,
        level,
      );
      if (level > 0) sash(out, f, u, eave + 0.31, 0.57, 0.93, level, true);
    }
  }
}

function turret(out, level) {
  const [u, v] = site.turret;
  const points = [8, 8, 10, 12][level];
  const circle = (radius) =>
    outwardRing(
      Array.from({ length: points }, (_, i) => {
        const a = (i * Math.PI * 2) / points;
        return modelPoint(u + Math.cos(a) * radius, v + Math.sin(a) * radius);
      }),
    );
  extrude(out, 'plaster', circle(2.45), eave - 0.35, eave + 2.9, lime);
  extrude(out, 'stone', circle(2.58), eave + 2.8, eave + 3.16, limestone);
  const levels = [
    [2.5, 3.14],
    [2.23, 3.64],
    [1.65, 4.3],
    [0.92, 4.91],
    [0.54, 5.6],
    [0.47, 6.29],
    [0.22, 6.86],
    [0.06, 7.24],
  ];
  for (let i = 1; i < levels.length; i++) {
    const [a, h] = levels[i - 1],
      [b, k] = levels[i];
    const outer = circle(a),
      inner = circle(b);
    outer.forEach((p, j) => {
      const p2 = outer[(j + 1) % points],
        q = inner[j],
        q2 = inner[(j + 1) % points];
      quad4(
        out,
        'copper',
        [p[0], eave + h, p[1]],
        [p2[0], eave + h, p2[1]],
        [q2[0], eave + k, q2[1]],
        [q[0], eave + k, q[1]],
        copper,
      );
    });
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  outside(mesh, level);
  // Two actual courtyard holes are retained at every detail level.
  if (
    !mesh.addCap(
      'tile',
      '',
      outer,
      courts,
      () => eave - 0.18,
      [0, 1, 0],
      (p) => p,
      roof,
    )
  )
    throw new Error('Château attic slab does not triangulate around both courts');
  for (const [i, court] of courts.entries()) {
    for (const f of edges(court)) {
      if (f.length < 3.4) {
        flatFace(mesh, 'plaster', f, 0, f.length, floor - 0.24, eave, 0, galleryLime);
        continue;
      }
      const hasGallery =
        i === 0 && site.arcadeNormals.some(([x, z]) => f.normal[0] * x + f.normal[1] * z > 0.94);
      if (hasGallery) gallery(mesh, f, Math.max(3, Math.round(f.length / 4.86)), level);
      else {
        flatFace(mesh, 'plaster', f, 0, f.length, floor - 0.24, eave, 0, galleryLime);
        for (let u = 2.2; level > 0 && u < f.length - 1.25; u += 4.75)
          for (let tier = 0; tier < 3; tier++)
            sash(mesh, f, u, floor + 1.62 + 4.23 * tier, 1.22, 2.09, level);
      }
    }
  }
  for (const [u, v, a, b, width, height] of site.roofs)
    gableRoof(
      mesh,
      'tile',
      modelPoint(u, v),
      modelPoint(a, b),
      width,
      eave - 0.55,
      eave + height,
      roof,
      { overhang: 0.21, endSlot: 'plaster', endColor: lime },
    );
  if (level >= 1)
    for (const [u, v, h] of site.chimneys) {
      const f = facade(modelPoint(u, v), site.frame.u);
      fbox(mesh, 'plaster', f, -0.63, 0.63, eave + 1.33, eave + h, -0.52, 0.52, lime);
      fbox(mesh, 'stone', f, -0.79, 0.79, eave + h - 0.15, eave + h + 0.16, -0.64, 0.64, limestone);
    }
  turret(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
