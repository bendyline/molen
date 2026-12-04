/** Minsk circus hall, portico and separately massed rear wings. Geometry is in site metres. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  masonry: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  standing: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.59, metallic: 0.17 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73 },
};
const wall = rgb('c8b998');
const mould = rgb('d7caae');
const pilaster = rgb('cfc4a8');
const plinth = rgb('9f9690');
const tread = rgb('aea39b');
const silver = rgb('a2aaa8');
const silverCap = rgb('babdb4');
const glazing = rgb('4f6260');
const trim = rgb('867b6c');
const bands = [3.6, 9.8, 15.3];
const tau = 2 * Math.PI;
function extrude(
  out,
  slot,
  ring,
  low,
  high,
  color,
  { holes = [], top = true, bottom = false, topSlot = slot, topColor = color } = {},
) {
  const exterior = outwardRing(ring);
  const paths = [exterior, ...holes.map((hole) => outwardRing(hole).reverse())];
  const points = paths.flat();
  const breaks = [];
  let count = 0;
  for (const path of paths) {
    if (count) breaks.push(count);
    count += path.length;
    for (let i = 0; i < path.length; i++) {
      const a = path[i];
      const b = path[(i + 1) % path.length];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.001) continue;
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
  }
  if (!top && !bottom) return;
  const indices = earcut(points.flat(), breaks, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
    const normal = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(normal) < 0.00005) continue;
    const [first, second, third] = normal > 0 ? [a, b, c] : [a, c, b];
    const at = (p, y) => [p[0], y, p[1]];
    if (top) tri(out, topSlot, at(first, high), at(second, high), at(third, high), topColor);
    if (bottom) tri(out, slot, at(first, low), at(third, low), at(second, low), color);
  }
}

function ellipse(center, radius, y, count) {
  return Array.from({ length: count }, (_, i) => {
    const a = (tau * i) / count;
    return [center[0] + radius * Math.sin(a), y, center[1] + radius * Math.cos(a)];
  });
}

function belt(out, slot, a, b, color, variation = 0) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const tint = color.map((v) => v * (1 + variation * ((i % 7) - 3)));
    quad4(out, slot, a[i], a[j], b[j], b[i], tint);
  }
}

function dome(out, detail) {
  const n = [18, 28, 64, 80][detail];
  const rings =
    detail === 0
      ? [
          [21, 20],
          [19.1, 22.4],
          [13.6, 24.05],
          [3.55, 25.15],
        ]
      : detail === 1
        ? [
            [21, 19.98],
            [20.7, 20.8],
            [18.35, 22.58],
            [13.1, 23.99],
            [8.0, 24.91],
            [3.55, 25.17],
          ]
        : [
            [21, 19.98],
            [20.96, 20.38],
            [20.12, 21.57],
            [18.35, 22.58],
            [15.7, 23.48],
            [12.69, 24.2],
            [9.25, 24.75],
            [5.9, 25.07],
            [3.55, 25.17],
          ];
  let lower = ellipse(site.center, rings[0][0], rings[0][1], n);
  for (const [radius, y] of rings.slice(1)) {
    const upper = ellipse(site.center, radius, y, n);
    belt(out, 'standing', lower, upper, silver, detail ? 0.016 : 0.006);
    lower = upper;
  }
  const crest = detail
    ? [
        [3.55, 25.17],
        [3.44, 25.66],
        [2.42, 26.05],
        [1.14, 26.22],
      ]
    : [
        [3.55, 25.15],
        [3.22, 25.69],
      ];
  for (const [radius, y] of crest.slice(1)) {
    const upper = ellipse(site.center, radius, y, n);
    belt(out, 'standing', lower, upper, silverCap);
    lower = upper;
  }
  const apex = [site.center[0], 26.45, site.center[1]];
  for (let i = 0; i < n; i++) tri(out, 'standing', lower[i], lower[(i + 1) % n], apex, silverCap);
}

function facePanel(out, F, lo, hi, bottom, top, inset, slot, color) {
  quad4(
    out,
    slot,
    F.P(lo, bottom, inset),
    F.P(hi, bottom, inset),
    F.P(hi, top, inset),
    F.P(lo, top, inset),
    color,
  );
}

function archedWindow(out, F, mid, w, y, h, detail) {
  const half = w * 0.5;
  const inset = 0.045;
  const spring = y + h * 0.63;
  const rise = h * 0.37;
  facePanel(out, F, mid - half, mid + half, y, spring, inset, 'window', glazing);
  const n = detail === 3 ? 8 : detail === 2 ? 5 : 3;
  const arc = (a, d = 0) => [mid + (half + d) * Math.cos(a), spring + (rise + d) * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n;
    const b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'window',
      F.P(mid, spring, inset),
      F.P(...arc(a), inset),
      F.P(...arc(b), inset),
      glazing,
    );
    if (detail >= 2)
      quad4(
        out,
        'plaster',
        F.P(...arc(a, 0.12), 0.074),
        F.P(...arc(b, 0.12), 0.074),
        F.P(...arc(b), 0.074),
        F.P(...arc(a), 0.074),
        mould,
      );
  }
  if (detail >= 2) {
    facePanel(out, F, mid - half - 0.11, mid - half, y, spring, 0.079, 'plaster', mould);
    facePanel(out, F, mid + half, mid + half + 0.11, y, spring, 0.079, 'plaster', mould);
    facePanel(out, F, mid - 0.041, mid + 0.041, y, y + h * 0.88, 0.068, 'plaster', trim);
  }
}

function rectangularWindow(out, F, mid, width, bottom, height, detail, doors) {
  const l = mid - width * 0.5;
  const r = mid + width * 0.5;
  facePanel(
    out,
    F,
    l - 0.12,
    r + 0.12,
    bottom - 0.08,
    bottom + height + 0.09,
    0.03,
    'plaster',
    mould,
  );
  facePanel(out, F, l, r, bottom, bottom + height, 0.045, 'window', glazing);
  if (detail >= 2 || doors) {
    facePanel(out, F, mid - 0.055, mid + 0.055, bottom, bottom + height, 0.064, 'plaster', trim);
    const transom = bottom + height * (doors ? 0.75 : 0.63);
    facePanel(out, F, l, r, transom - 0.035, transom + 0.035, 0.066, 'plaster', trim);
  }
}

function facadeDetails(out, outline, height, detail, kind) {
  const r = outwardRing(outline);
  const isHall = kind === 'hall';
  const isFront = kind === 'vestibule';
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length < 2.6) continue;
    if (isFront && F.normal[1] < 0.48) continue;
    if (isHall && detail) {
      for (const base of bands)
        facePanel(out, F, 0.008, F.length - 0.008, base, base + 0.13, 0.075, 'plaster', mould);
    }
    if (!detail || height < 5) continue;
    const spacing = detail === 1 ? 6.7 : isHall ? 2.85 : 3.5;
    const count = Math.max(1, Math.round(F.length / spacing));
    for (let j = 0; j < count; j++) {
      const midpoint = ((j + 0.5) * F.length) / count;
      const available = F.length / count;
      if (isFront) {
        rectangularWindow(
          out,
          F,
          midpoint,
          Math.min(1.8, available * 0.68),
          0.98,
          3.33,
          detail,
          true,
        );
        if (detail >= 2)
          rectangularWindow(
            out,
            F,
            midpoint,
            Math.min(1.8, available * 0.68),
            5.28,
            2.2,
            detail,
            false,
          );
      } else if (isHall) {
        if (F.normal[1] < 0.79)
          rectangularWindow(
            out,
            F,
            midpoint,
            Math.min(1.6, available * 0.61),
            2.05,
            2.38,
            detail,
            false,
          );
        archedWindow(out, F, midpoint, Math.min(1.52, available * 0.62), 6.16, 3.05, detail);
        rectangularWindow(
          out,
          F,
          midpoint,
          Math.min(1.5, available * 0.6),
          12.08,
          2.42,
          detail,
          false,
        );
        if (F.normal[1] > 0.49 && detail >= 2)
          rectangularWindow(
            out,
            F,
            midpoint,
            Math.min(1.48, available * 0.57),
            16.35,
            1.52,
            detail,
            false,
          );
      } else {
        rectangularWindow(
          out,
          F,
          midpoint,
          Math.min(1.45, available * 0.61),
          1.65,
          2.25,
          detail,
          false,
        );
        if (height >= 9 && (detail >= 2 || j % 2 === 0))
          archedWindow(out, F, midpoint, Math.min(1.48, available * 0.58), 5.3, 2.24, detail);
        if (height >= 13 && detail >= 2)
          rectangularWindow(
            out,
            F,
            midpoint,
            Math.min(1.45, available * 0.61),
            9.58,
            2.1,
            detail,
            false,
          );
      }
    }
    if (detail >= 2 && (isHall || isFront))
      fbox(
        out,
        'plaster',
        F,
        0.04,
        F.length - 0.04,
        height - 0.64,
        height - 0.33,
        -0.019,
        0.25,
        mould,
      );
  }
}

function cornice(out, outline, top, depth, detail) {
  const r = outwardRing(outline);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length < 1.6 || F.normal[1] < -0.23) continue;
    fbox(out, 'plaster', F, 0.025, F.length - 0.025, top - 0.35, top, -0.04, depth, mould);
    if (detail < 2) continue;
    const count = Math.floor(F.length / 0.74);
    for (let j = 0; j < count; j++) {
      const x = (F.length * (j + 0.5)) / count;
      fbox(out, 'plaster', F, x - 0.15, x + 0.15, top - 0.65, top - 0.34, 0, depth * 0.83, mould);
    }
  }
}

function portico(out, detail) {
  const n = [5, 7, 12, 16][detail];
  const courses =
    detail === 0
      ? [
          [site.step.top - 0.025, 0.84],
          [10.04, 0.75],
        ]
      : detail >= 2
        ? [
            [site.step.top - 0.025, 1.02],
            [site.step.top + 0.16, 1.02],
            [site.step.top + 0.34, 0.86],
            [site.step.top + 0.52, 0.75],
            [8.63, 0.63],
            [8.92, 0.69],
            [9.2, 0.74],
            [9.67, 0.89],
            [10.04, 0.98],
          ]
        : [
            [site.step.top - 0.025, 0.9],
            [site.step.top + 0.56, 0.73],
            [10.04, 0.92],
          ];
  for (const c of site.columns) {
    let prev = ellipse(c, courses[0][1], courses[0][0], n);
    for (const [y, r] of courses.slice(1)) {
      const next = ellipse(c, r, y, n);
      belt(out, 'plaster', prev, next, y > 8.63 ? mould : pilaster, 0.011);
      prev = next;
    }
  }
  for (const [r] of site.canopies) {
    extrude(out, 'plaster', r, 10, 17, wall, {
      bottom: true,
      topSlot: 'standing',
      topColor: silver,
    });
    if (detail === 0) continue;
    cornice(out, r, 17, 0.37, detail);
    const ring = outwardRing(r);
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      if (F.length < 2 || F.normal[1] < 0.3) continue;
      const count = Math.max(1, Math.floor(F.length / 3.7));
      for (let j = 0; j < count; j++)
        rectangularWindow(out, F, (F.length * (j + 0.5)) / count, 1.38, 11.9, 2.75, detail, false);
    }
  }
}

function stairs(out, detail) {
  const { center, z, width, depth, count, top, toeProfile } = site.step;
  const axes = [center - width * 0.5, center, center + width * 0.5];
  const steps = detail ? count : 3;
  extrude(
    out,
    'masonry',
    [
      [axes[0], z - 0.36],
      [axes[2], z - 0.36],
      [axes[2], z + 0.02],
      [axes[0], z + 0.02],
    ],
    site.foot,
    top,
    plinth,
    { topColor: tread },
  );
  for (let i = 0; i < steps; i++) {
    const ratio = i / (steps - 1);
    const near = z + (depth * i) / steps;
    const far = z + (depth * (i + 1)) / steps;
    const heights = toeProfile.map((toe) => top + (toe - top) * ratio);
    for (let side = 0; side < 2; side++) {
      const [a, b] = axes.slice(side, side + 2);
      const [left, right] = heights.slice(side, side + 2);
      quad4(
        out,
        'masonry',
        [a, left, far],
        [b, right, far],
        [b, right, near],
        [a, left, near],
        tread,
      );
      quad4(
        out,
        'masonry',
        [a, site.foot, far],
        [b, site.foot, far],
        [b, right, far],
        [a, left, far],
        plinth,
      );
    }
    const [a, , b] = axes;
    quad4(
      out,
      'masonry',
      [a, site.foot, near],
      [a, site.foot, far],
      [a, heights[0], far],
      [a, heights[0], near],
      plinth,
    );
    quad4(
      out,
      'masonry',
      [b, site.foot, far],
      [b, site.foot, near],
      [b, heights[2], near],
      [b, heights[2], far],
      plinth,
    );
  }
}

function annexWalls(out, part, detail) {
  for (const [r, ...holes] of part.rings) {
    const h = part.height;
    if (h <= 1) {
      extrude(out, 'masonry', r, site.foot, h, plinth, { holes });
      continue;
    }
    if (detail) extrude(out, 'masonry', r, site.foot, 0, plinth, { holes, top: false });
    extrude(out, 'plaster', r, detail ? 0 : site.foot, h, wall, {
      holes,
      topSlot: 'standing',
      topColor: silver,
    });
    facadeDetails(out, r, h, detail, 'annex');
  }
}

function build(out, detail) {
  extrude(out, 'masonry', site.platform, site.foot, site.step.top, plinth, { topColor: tread });
  stairs(out, detail);
  if (detail) extrude(out, 'masonry', site.hall, site.foot, 0, plinth, { top: false });
  extrude(out, 'plaster', site.hall, detail ? 0 : site.foot, 20, wall, {
    topSlot: 'standing',
    topColor: silver,
  });
  facadeDetails(out, site.hall, 20, detail, 'hall');
  if (detail) cornice(out, site.hall, 20, 0.34, detail);
  for (const part of site.vestibules)
    for (const [r, ...holes] of part.rings) {
      extrude(out, 'plaster', r, site.step.top, 10, wall, { holes, topColor: mould });
      facadeDetails(out, r, 10, detail, 'vestibule');
    }
  portico(out, detail);
  for (const part of site.rear) annexWalls(out, part, detail);
  if (detail >= 2)
    for (const member of site.pilasters)
      for (const [r] of member.rings)
        extrude(out, 'plaster', r, 0, member.height, pilaster, { topColor: mould });
  dome(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
