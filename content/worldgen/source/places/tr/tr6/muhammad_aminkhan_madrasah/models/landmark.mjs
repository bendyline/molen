import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.89),
  lime: surface('wall', 'plaster_lime', 0.86),
  stone: surface('foundation', 'stone_limestone_weathered', 0.93),
  mosaic: surface('trim', 'tile_mosaic', 0.39),
  glaze: surface('roof', 'tile_glazed', 0.35),
  timber: surface('door', 'wood_plain', 0.79),
};
const colors = palette({
  buff: 'cdb18c',
  shade: 'ac9074',
  course: 'd7b995',
  ivory: 'eee7db',
  plaster: 'e5d9c3',
  ash: 'c5b59d',
  roof: 'cebca1',
  sand: 'd7bd93',
  sky: '7b9ca8',
  tileField: '95a1a8',
  teal: '398c91',
  turquoise: '337982',
  green: '347463',
  cobalt: '385486',
  white: 'e9e3cd',
  nut: '996633',
  wood: 'a58864',
  grain: '876b4a',
  dark: '65533e',
  deep: '86735a',
});
const tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const vary = (i) => 0.5 + 0.5 * Math.sin(i * 6.4741 + 0.88);
const floor = site.bridge.deckTopY;
const bottom = site.foundationY,
  roofY = 9.57,
  topY = 10.22;
const down = [0, -1, 0];
const tau = Math.PI * 2;
const inner = site.courtyard,
  outer = site.outline;

function wall(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz),
    x = dx / len,
    z = dz / len;
  return {
    length: len,
    p: (u, y, d = 0) => [a[0] + x * u - z * d, y, a[1] + z * u + x * d],
    out: [z, 0, -x],
    axis: [x, 0, z],
    u: (q) => (q[0] - a[0]) * x + (q[1] - a[1]) * z,
  };
}
function panel(out, slot, w, a, b, y0, y1, d, c) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  face(out, slot, [w.p(a, y0, d), w.p(b, y0, d), w.p(b, y1, d), w.p(a, y1, d)], w.out, c);
}
function piece(out, slot, w, a, b, y0, y1, d0, d1, c) {
  panel(out, slot, w, a, b, y0, y1, d0, c);
  panel(out, slot, w, a, b, y0, y1, d1, c);
  for (const [u, sgn] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      slot,
      [w.p(u, y0, d0), w.p(u, y0, d1), w.p(u, y1, d1), w.p(u, y1, d0)],
      w.axis.map((v) => v * sgn),
      c,
    );
  for (const [y, n] of [
    [y0, down],
    [y1, up],
  ])
    face(out, slot, [w.p(a, y, d0), w.p(b, y, d0), w.p(b, y, d1), w.p(a, y, d1)], n, c);
}
function archY(x, center, half, spring, rise) {
  return spring + rise * Math.pow(Math.max(0, 1 - Math.abs(x - center) / half), 0.63);
}

function edgedBand(out, w, center, half, spring, rise, sectors, width, d, col) {
  for (let i = 0; i < sectors; i += 1) {
    const f = i / sectors,
      g = (i + 1) / sectors;
    const a = mix(center - half, center + half, f),
      b = mix(center - half, center + half, g);
    const c = mix(center - half - width, center + half + width, f),
      e = mix(center - half - width, center + half + width, g);
    const y = (x) => archY(x, center, half, spring, rise);
    const h = (x) => archY(x, center, half + width, spring, rise + width);
    face(
      out,
      'mosaic',
      [w.p(a, y(a), d), w.p(b, y(b), d), w.p(e, h(e), d), w.p(c, h(c), d)],
      w.out,
      col,
    );
  }
}
function motif(out, w, u, y, half, height, d, slot, c) {
  face(
    out,
    slot,
    [w.p(u - half, y, d), w.p(u, y - height, d), w.p(u + half, y, d), w.p(u, y + height, d)],
    w.out,
    c,
  );
}
function bay(
  out,
  w,
  {
    a,
    b,
    center = (a + b) * 0.5,
    y0,
    y1,
    half,
    spring,
    rise,
    depth,
    back,
    trim = false,
    opening = false,
    tileField = false,
  },
  level,
) {
  const sideA = center - half,
    sideB = center + half,
    apertureTop = spring + rise;
  panel(out, 'brick', w, a, sideA, y0, y1, 0, colors.buff);
  panel(out, 'brick', w, sideB, b, y0, y1, 0, colors.buff);
  const n = [2, 2, 4, 10][level];
  const coords = Array.from({ length: n + 1 }, (_, i) => mix(sideA, sideB, i / n));
  for (let i = 1; i < coords.length; i += 1) {
    const u = coords[i - 1],
      v = coords[i],
      A = archY(u, center, half, spring, rise),
      B = archY(v, center, half, spring, rise);
    face(
      out,
      tileField ? 'mosaic' : 'brick',
      [w.p(u, A, 0), w.p(v, B, 0), w.p(v, y1, 0), w.p(u, y1, 0)],
      w.out,
      tileField ? tone(colors.tileField, colors.cobalt, 0.1) : colors.buff,
    );
    face(
      out,
      back === 'lime' ? 'lime' : 'brick',
      [w.p(u, A, 0), w.p(v, B, 0), w.p(v, B, depth), w.p(u, A, depth)],
      [0, -0.82, 0],
      back === 'lime' ? colors.ivory : colors.course,
    );
    if (!opening && level === 3)
      face(
        out,
        back,
        [w.p(u, y0, depth), w.p(v, y0, depth), w.p(v, B, depth), w.p(u, A, depth)],
        w.out,
        back === 'lime' ? colors.ivory : colors.course,
      );
  }
  if (!opening && level < 3)
    panel(
      out,
      back,
      w,
      sideA,
      sideB,
      y0,
      apertureTop,
      depth,
      back === 'lime' ? colors.ivory : colors.course,
    );
  if (y0 < spring)
    for (const [u, s] of [
      [sideA, 1],
      [sideB, -1],
    ])
      face(
        out,
        back === 'lime' ? 'lime' : 'brick',
        [w.p(u, y0, 0), w.p(u, y0, depth), w.p(u, spring, depth), w.p(u, spring, 0)],
        w.axis.map((v) => v * s),
        back === 'lime' ? colors.plaster : colors.course,
      );
  face(
    out,
    'stone',
    [w.p(sideA, y0, 0), w.p(sideB, y0, 0), w.p(sideB, y0, depth), w.p(sideA, y0, depth)],
    up,
    colors.sand,
  );
  if (!opening && level > 0 && y0 > bottom + 0.1) {
    const h = Math.min((spring - y0) * 0.76, 1.45),
      doorWide = Math.min(half * 0.45, 0.55);
    panel(
      out,
      'timber',
      w,
      center - doorWide,
      center + doorWide,
      y0 + 0.035,
      y0 + h,
      depth - 0.028,
      colors.nut,
    );
    if (level > 1) {
      for (const delta of [-0.045, 0.045])
        panel(
          out,
          'timber',
          w,
          center + delta - 0.012,
          center + delta + 0.012,
          y0 + 0.07,
          y0 + h - 0.025,
          depth - 0.035,
          colors.grain,
        );
      const h0 = y0 + h + 0.32;
      if (apertureTop > h0 + 0.26)
        for (let i = 0; i < 5; i += 1)
          motif(
            out,
            w,
            center + (i - 2) * 0.1,
            h0 + 0.11,
            0.035,
            0.105,
            depth - 0.045,
            'stone',
            colors.ash,
          );
    }
  }
  if (trim) {
    edgedBand(out, w, center, half, spring, rise, n, level === 0 ? 0.1 : 0.138, -0.023, colors.sky);
    if (level >= 2) {
      edgedBand(out, w, center, half + 0.14, spring, rise + 0.14, n, 0.069, -0.031, colors.teal);
      for (const u of [a + 0.13, b - 0.13])
        panel(out, 'mosaic', w, u - 0.041, u + 0.041, y0 + 0.09, y1 - 0.1, -0.028, colors.cobalt);
      if (tileField && level === 3)
        for (let i = 0; i < Math.floor((b - a) / 0.29); i += 1)
          motif(
            out,
            w,
            a + 0.2 + i * 0.29,
            y1 - 0.147,
            0.068,
            0.065,
            -0.034,
            'mosaic',
            i % 3 === 0 ? colors.white : colors.teal,
          );
    }
  }
}

function bays(out, w, a, b, y0, y1, n, kind, level, linkU) {
  const bayWidth = (b - a) / n;
  for (let i = 0; i < n; i += 1) {
    const l = a + i * bayWidth,
      r = l + bayWidth;
    const openLink = linkU !== undefined && linkU > l + 0.64 && linkU < r - 0.64;
    const center = openLink ? linkU : (l + r) * 0.5;
    const half = Math.min(
      bayWidth * 0.392,
      center - l - 0.13,
      r - center - 0.13,
      kind === 'lowerWindow' ? 0.43 : 1.65,
    );
    if (half < 0.45 && kind !== 'lowerWindow') {
      panel(out, 'brick', w, l, r, y0, y1, 0, colors.buff);
      continue;
    }
    const h = y1 - y0;
    const lo = kind === 'lowerWindow' ? y0 + 0.49 : y0;
    if (lo > y0) panel(out, 'brick', w, l, r, y0, lo, 0, colors.buff);
    bay(
      out,
      w,
      {
        a: l,
        b: r,
        center,
        half,
        y0: lo,
        y1,
        spring: kind === 'lowerWindow' ? lo + 0.66 : y0 + h * 0.6,
        rise: kind === 'lowerWindow' ? 0.34 : h * 0.29,
        depth: kind === 'lowerWindow' ? 0.2 : openLink ? 1.61 : 1.02,
        back: kind === 'gallery' ? 'lime' : 'brick',
        trim: kind !== 'lowerWindow',
        tileField: kind === 'front' || kind === 'gallery',
      },
      level,
    );
  }
}
function coping(out, w, level) {
  const [a, b] = [0, w.length];
  panel(out, 'brick', w, a, b, roofY, topY, 0, colors.course);
  panel(out, 'stone', w, a, b, topY - 0.16, topY - 0.055, -0.038, colors.ash);
  if (level === 3)
    for (let i = 1; i < Math.floor(b / 0.47); i += 1)
      motif(out, w, i * 0.47, topY - 0.26, 0.097, 0.047, -0.026, 'brick', colors.shade);
}
function apron(out, w, y) {
  panel(out, 'stone', w, 0, w.length, bottom, y, 0, colors.ash);
}

function decoratedPortal(out, w, center, half, bottomY, top, depth, pass, level) {
  const innerHalf = half * 0.69,
    spring = bottomY + (top - bottomY) * 0.44,
    rise = (top - bottomY) * 0.36;
  const low = center - half,
    high = center + half,
    edge = low + 0.29,
    end = high - 0.29;
  bay(
    out,
    w,
    {
      a: edge,
      b: end,
      center,
      half: innerHalf,
      y0: bottomY,
      y1: top - 0.33,
      spring,
      rise,
      depth,
      back: 'brick',
      opening: pass,
      trim: true,
      tileField: true,
    },
    level,
  );
  piece(out, 'brick', w, low, edge, bottomY, top, -0.18, 0.59, colors.course);
  piece(out, 'brick', w, end, high, bottomY, top, -0.18, 0.59, colors.course);
  piece(out, 'brick', w, low, high, top - 0.33, top, -0.18, 0.55, colors.course);
  for (const [p, q] of [
    [edge + 0.19, edge + 0.62],
    [end - 0.64, end - 0.19],
  ])
    panel(out, 'mosaic', w, p, q, bottomY + 0.22, top - 0.67, -0.054, colors.sky);
  panel(out, 'mosaic', w, edge + 0.74, end - 0.74, top - 0.94, top - 0.52, -0.057, colors.cobalt);
  panel(out, 'mosaic', w, edge + 0.56, end - 0.56, top - 1.17, top - 1.01, -0.065, colors.teal);
  if (level > 1) {
    for (let x = edge + 0.93; x < end - 0.9; x += 0.38) {
      motif(out, w, x, top - 0.71, 0.136, 0.124, -0.068, 'mosaic', colors.white);
      if (level === 3) motif(out, w, x, top - 1.11, 0.08, 0.044, -0.072, 'mosaic', colors.ivory);
    }
    for (let y = bottomY + 0.38; y < top - 1.19; y += 0.39) {
      motif(out, w, edge + 0.39, y, 0.12, 0.102, -0.071, 'mosaic', colors.ivory);
      motif(out, w, end - 0.39, y, 0.12, 0.102, -0.071, 'mosaic', colors.ivory);
    }
  }
  const rear = depth + 0.1;
  const bearing = roofY - 0.035;
  const frameBack = 0.55;
  face(
    out,
    'brick',
    [w.p(low, bearing, rear), w.p(high, bearing, rear), w.p(high, top, rear), w.p(low, top, rear)],
    w.out.map((v) => -v),
    colors.course,
  );
  face(
    out,
    'stone',
    [
      w.p(low, top, frameBack),
      w.p(high, top, frameBack),
      w.p(high, top, rear),
      w.p(low, top, rear),
    ],
    up,
    colors.roof,
  );
  for (const [x, sign] of [
    [low, -1],
    [high, 1],
  ]) {
    face(
      out,
      'brick',
      [
        w.p(x, bearing, frameBack),
        w.p(x, bearing, rear),
        w.p(x, top, rear),
        w.p(x, top, frameBack),
      ],
      w.axis.map((v) => v * sign),
      colors.course,
    );
  }
  if (pass) {
    // A narrow lower walkway continues through the vaulted entrance.
    const d = depth - 0.035,
      q = 1.39;
    panel(out, 'brick', w, center - innerHalf, center - q, bottomY, 7.35, d, colors.course);
    panel(out, 'brick', w, center + q, center + innerHalf, bottomY, 7.35, d, colors.course);
    panel(out, 'brick', w, center - q, center + q, 2.74, 7.35, d, colors.course);
    panel(
      out,
      'brick',
      w,
      center - innerHalf,
      center + innerHalf,
      7.35,
      top - 0.33,
      d,
      colors.course,
    );
    if (level > 0) {
      piece(
        out,
        'stone',
        w,
        center - innerHalf + 0.55,
        center + innerHalf - 0.55,
        5.59,
        5.75,
        d - 0.43,
        d - 0.1,
        colors.sand,
      );
      for (const delta of [-1.57, 1.57]) {
        const u = center + delta;
        panel(out, 'timber', w, u - 0.34, u + 0.34, 5.74, 7.18, d - 0.056, colors.nut);
      }
    }
  }
}

function exterior(out, level) {
  for (let i = 0; i < outer.length; i += 1) {
    const w = wall(outer[i], outer[(i + 1) % 4]);
    const l = 1.0,
      r = w.length - 1.0;
    if (i === 0) {
      const center = w.u([site.entrancePassage.frontX, site.plan.front]),
        radius = 6.5;
      const u = w.u([site.bridge.axisX, site.plan.front]);
      const ranges = [
        [l, center - radius],
        [center + radius, r],
      ];
      const tiers = level === 0 ? 3 : 5;
      for (const [a, b] of ranges) {
        if (level === 0) panel(out, 'brick', w, a, b, -0.6, floor, 0, colors.buff);
        else bays(out, w, a, b, -0.65, floor, tiers, 'front', level);
        bays(out, w, a, b, floor, roofY, tiers, 'front', level, u);
      }
      for (const [a, b] of [
        [0, l],
        [r, w.length],
      ])
        panel(out, 'brick', w, a, b, bottom, roofY, 0, colors.buff);
      for (const [a, b] of ranges) panel(out, 'stone', w, a, b, bottom, -0.64, 0, colors.ash);
      decoratedPortal(out, w, center, radius, bottom, 17.08, 4.05, true, level);
    } else {
      apron(out, w, -0.66);
      const n = level === 0 ? 5 : level === 1 ? 6 : i % 2 === 1 ? 15 : 11;
      if (level < 2) panel(out, 'brick', w, 0, w.length, -0.66, floor, 0, colors.buff);
      else bays(out, w, 0, w.length, -0.66, floor, n, 'lowerWindow', level);
      if (level === 0) panel(out, 'brick', w, 0, w.length, floor, roofY, 0, colors.buff);
      else bays(out, w, 0, w.length, floor, roofY, n, 'gallery', level);
    }
    coping(out, w, level);
  }
}

function courtyard(out, level) {
  for (let i = 0; i < inner.length; i += 1) {
    const w = wall(inner[i], inner[(i + 1) % 4]);
    const portalU =
      i === 2
        ? w.u([site.entrancePassage.courtX, site.entrancePassage.courtEdgeZ])
        : w.length * 0.5;
    const half = i === 2 ? 3.56 : 3.14;
    if (level === 0 && i !== 2) {
      panel(out, 'brick', w, 0, w.length, bottom, roofY, 0, colors.buff);
      panel(out, 'brick', w, portalU - half, portalU + half, roofY, 11.93, 0, colors.course);
      panel(
        out,
        'mosaic',
        w,
        portalU - half + 0.3,
        portalU + half - 0.3,
        10.8,
        11.1,
        -0.03,
        colors.teal,
      );
      coping(out, w, level);
      continue;
    }
    for (const [a, b] of [
      [0, portalU - half],
      [portalU + half, w.length],
    ]) {
      const n = level === 0 ? 2 : level === 1 ? 3 : 5;
      if (level === 0) panel(out, 'brick', w, a, b, -0.6, floor, 0, colors.buff);
      else bays(out, w, a, b, -0.64, floor, n, 'gallery', level);
      if (level === 0) panel(out, 'brick', w, a, b, floor, roofY, 0, colors.buff);
      else bays(out, w, a, b, floor, roofY, n, 'gallery', level);
      panel(out, 'stone', w, a, b, bottom, -0.64, 0, colors.ash);
    }
    decoratedPortal(out, w, portalU, half, bottom, 11.93, 1.54, i === 2, level);
    coping(out, w, level);
  }
  const {
    center,
    size: [w, d],
    height: y,
  } = site.courtyardPlatform;
  block(
    out,
    'stone',
    center[0] - w * 0.5,
    bottom,
    center[1] - d * 0.5,
    w,
    y - bottom,
    d,
    colors.sand,
  );
  if (level > 0)
    block(
      out,
      'stone',
      center[0] - w * 0.5 - 0.32,
      bottom,
      center[1] - d * 0.5 - 0.34,
      w + 0.64,
      y - 0.12 - bottom,
      d + 0.68,
      colors.ash,
    );
}

function flatRoof(out) {
  const points = [...outer, ...inner],
    data = earcut(points.flat(), [outer.length]);
  for (let i = 0; i < data.length; i += 3) {
    const tri = data.slice(i, i + 3).map((k) => [points[k][0], roofY, points[k][1]]);
    face(out, 'stone', tri, up, colors.roof);
    face(
      out,
      'stone',
      tri.map(([x, y, z]) => [x, y - 0.24, z]),
      down,
      colors.ash,
    );
  }
}

function radial(out, slot, [x, z], profile, n, baseColor) {
  const at = (a, y, r) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
  for (let j = 1; j < profile.length; j += 1) {
    const [y, r] = profile[j - 1],
      [h, s] = profile[j];
    for (let i = 0; i < n; i += 1) {
      const a = (tau * i) / n,
        b = (tau * (i + 1)) / n,
        m = (a + b) * 0.5,
        c = tone(baseColor, colors.shade, 0.09 * vary(i * 0.38 + j));
      const target = [Math.cos(m), 0.24, Math.sin(m)];
      if (s < 0.003) face(out, slot, [at(a, y, r), at(b, y, r), [x, h, z]], target, c);
      else face(out, slot, [at(a, y, r), at(b, y, r), at(b, h, s), at(a, h, s)], target, c);
    }
  }
}
function domesAndTurrets(out, level) {
  const n = [7, 9, 22, 34][level];
  for (const [x, z, r, rise] of [
    [17.2, -23.43, 4.71, 3.38],
    [-17.22, -23.56, 4.07, 2.55],
  ]) {
    radial(
      out,
      'brick',
      [x, z],
      [
        [roofY, r],
        [roofY + 0.16, r],
        [roofY + 1.25, r * 0.985],
      ],
      n,
      colors.course,
      level,
    );
    const base = roofY + 1.25,
      steps = level === 0 ? 3 : level === 1 ? 5 : level === 2 ? 7 : 11;
    const profile = Array.from({ length: steps + 1 }, (_, k) => {
      const t = k / steps;
      return [base + rise * t, r * (1 - Math.pow(t, 2.62))];
    });
    radial(out, 'stone', [x, z], profile, n, colors.sand, level);
  }
  for (const [i, p] of outer.entries()) {
    const [x, z] = [p[0] - Math.sign(p[0]) * 0.91, p[1] - Math.sign(p[1]) * 0.89];
    const r = 1.37,
      cap = 13.3 - (i % 2) * 0.11;
    if (level === 0) {
      radial(
        out,
        'brick',
        [x, z],
        [
          [bottom, r],
          [cap, r * 0.8],
        ],
        n,
        colors.course,
      );
      radial(
        out,
        'glaze',
        [x, z],
        [
          [cap, r * 0.8],
          [cap + 0.42, r * 0.73],
          [cap + 1.16, 0],
        ],
        n,
        colors.turquoise,
      );
      continue;
    }
    radial(
      out,
      'brick',
      [x, z],
      [
        [bottom, r],
        [6.15, r * 0.92],
        [9.35, r * 0.86],
        [cap - 0.52, r * 0.82],
        [cap, r * 0.8],
      ],
      n,
      colors.course,
      level,
    );
    radial(
      out,
      'glaze',
      [x, z],
      [
        [cap, r * 0.8],
        [cap + 0.29, r * 0.79],
        [cap + 0.7, r * 0.65],
        [cap + 1.04, r * 0.38],
        [cap + 1.16, 0],
      ],
      n,
      colors.turquoise,
      level,
    );
    if (level > 0) {
      const trimBands = [
        [8.64, 8.88, colors.sky],
        [9.12, 9.36, colors.teal],
        [12.21, 12.54, colors.teal],
        [12.82, 13.15, colors.teal],
      ];
      for (const [lo, hi, col] of level === 1 ? [trimBands[0], trimBands[3]] : trimBands)
        radial(
          out,
          'mosaic',
          [x, z],
          [
            [lo, r * 0.84],
            [hi, r * 0.84],
          ],
          n,
          col,
          level,
        );
      for (let j = 0; j < 4; j += 1) {
        const a = (j + 0.5) * Math.PI * 0.5,
          u = [Math.cos(a), 0, Math.sin(a)],
          t = [-u[2], 0, u[0]];
        const at = (d, y) => [x + r * 0.835 * u[0] + d * t[0], y, z + r * 0.835 * u[2] + d * t[2]];
        face(
          out,
          'brick',
          [at(-0.23, 10.65), at(0.23, 10.65), at(0.23, 11.6), at(0, 11.89), at(-0.23, 11.6)],
          u,
          colors.dark,
        );
        if (level > 1)
          for (const y of [12.31, 12.94])
            face(
              out,
              'mosaic',
              [at(-0.16, y), at(0, y - 0.12), at(0.16, y), at(0, y + 0.12)],
              u,
              colors.white,
            );
      }
    }
  }
}

function bridge(out, level) {
  const {
    axisX: x,
    width,
    deckTopY: y,
    edgeAtMadrasa: b,
    edgeAtMinaret: a,
    railHeight: h,
  } = site.bridge;
  const deck = width + 0.045,
    rail = 0.083;
  block(out, 'timber', x - deck * 0.5, y - 0.18, a, deck, 0.18, b - a, colors.wood);
  for (const offset of [-width * 0.39, width * 0.39])
    block(out, 'timber', x + offset - 0.095, y - 0.28, a, 0.19, 0.12, b - a, colors.grain);
  for (const side of [-1, 1]) {
    const u = x + side * (width * 0.5 - 0.015);
    for (const yy of [y + 0.17, y + h - 0.075])
      block(out, 'timber', u - rail * 0.5, yy, a + 0.11, rail, 0.075, b - a - 0.04, colors.wood);
    const count = level === 0 ? 2 : level === 1 ? 5 : 7;
    for (let i = 0; i < count; i += 1) {
      const v = mix(a + 0.16, b - 0.085, i / (count - 1));
      block(out, 'timber', u - 0.04, y, v - 0.034, 0.08, h, 0.068, colors.wood);
      if (level > 1 && i < count - 1)
        block(
          out,
          'timber',
          u - 0.031,
          y + 0.53,
          v,
          0.062,
          0.047,
          (b - a - 0.245) / (count - 1),
          colors.wood,
        );
    }
  }
  if (level > 1)
    for (let z = a + 0.07; z < b - 0.02; z += 0.11)
      block(
        out,
        'timber',
        x - deck * 0.47,
        y - 0.003,
        z,
        deck * 0.94,
        0.006,
        0.014,
        tone(colors.wood, colors.grain, 0.41 * vary(z)),
      );
}

function build(out, level) {
  exterior(out, level);
  courtyard(out, level);
  flatRoof(out);
  domesAndTurrets(out, level);
  bridge(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -3 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
