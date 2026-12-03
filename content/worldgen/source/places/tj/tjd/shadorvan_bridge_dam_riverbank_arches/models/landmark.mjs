import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../shadorvan-plan.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  blocks: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.93 },
  mortar: { slot: 'trim', graph: 'plaster_lime', roughness: 0.98 },
};

const blend = (a, b, t) => a + (b - a) * t;
const scale = plan.metersFromOnePixel;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const texture = (a, b) => ((233 * a * a + 357 * a + 613 * b * b + 103 * b + 1057) % 6113) / 6112;
const tone = (c, a) => c.map((v) => v * a);
const sandy = rgb('ae997b'),
  bed = rgb('a6957e'),
  skirt = rgb('c3b19a');
const archStone = rgb('b19d81'),
  upperFace = rgb('9f896d'),
  scar = rgb('b5a48b');
const fitStations = plan.axis;
function center(x) {
  const i = Math.max(
    1,
    fitStations.findIndex((o) => x <= o.pixel[0]),
  );
  const a = x > fitStations.at(-1).pixel[0] ? fitStations.at(-2) : fitStations[i - 1];
  const b = x > fitStations.at(-1).pixel[0] ? fitStations.at(-1) : fitStations[i];
  const f = (x - a.pixel[0]) / (b.pixel[0] - a.pixel[0]);
  return a.local.map((v, j) => blend(v, b.local[j], f));
}
function at(x, y, v) {
  const [east, south] = center(x);
  return [east + v, y, south];
}
function pix(x, y, z) {
  return [(230 - y) * scale, z, (x - 140) * scale];
}
function quad(out, slot, a, b, c, d, color, reverse = false) {
  if (reverse) {
    tri(out, slot, a, c, b, color);
    tri(out, slot, a, d, c, color);
  } else {
    tri(out, slot, a, b, c, color);
    tri(out, slot, a, c, d, color);
  }
}
const deckBase = plan.roughWaterSill - plan.datum;
const heights = [
  [79, 5.76],
  [93, 5.51],
  [102, 5.98],
  [116, 5.01],
  [125, 5.06],
  [137, 5.37],
  [148, 5.27],
  [158, 5.77],
  [168, 5.08],
  [172, 5.38],
  [184, 5.91],
  [199, 6.13],
  [208, 5.87],
];
function roof(x, rank) {
  const n = heights.findIndex(([q]) => q > x);
  if (n < 0) return heights.at(-1)[1];
  if (n === 0) return heights[0][1];
  const [a, v] = heights[n - 1],
    [b, w] = heights[n];
  return (
    blend(v, w, (x - a) / (b - a)) +
    (rank === 0 ? 0 : (texture(Math.round(x * 13), 29) - 0.5) * 0.23)
  );
}
function sideThickness(x) {
  return blend(3.63, 4.1, clamp((x - 78) / 130, 0, 1)) + 0.1 * Math.sin(x * 0.16);
}
const spring = [2.34, 2.04, 2.55, 2.09, 2.43];
const rises = [1.44, 1.92, 1.46, 2.07, 1.88];
const spanRanges = plan.archMouthPixels;
function curvedSoffit(index, t) {
  const a = Math.abs(2 * t - 1);
  return deckBase + spring[index] + rises[index] * (1 - a * (0.47 + 0.53 * a));
}
function crestSurface(out, l, r, ll, rr, tl, tr, rank) {
  const strips = rank >= 2 ? 4 : 1;
  const edge = (x, y, w, t) => {
    const off =
      t === 0 || t === 1 ? 0 : (texture(Math.round(x * 17), Math.round(t * 41)) - 0.56) * 0.24;
    return at(x, y + off, w * (2 * t - 1));
  };
  for (let i = 0; i < strips; i++) {
    const lo = i / strips,
      hi = (i + 1) / strips;
    const shade = 0.88 + 0.16 * texture(Math.round((l + r) * 4), i + 83);
    quad(
      out,
      'rubble',
      edge(l, ll, tl, lo),
      edge(r, rr, tr, lo),
      edge(r, rr, tr, hi),
      edge(l, ll, tl, hi),
      tone(scar, shade),
    );
  }
}
function aboveMouth(out, l, r, fromL, fromR, i, rank, opening) {
  const ll = roof(l, rank),
    rr = roof(r, rank),
    tl = sideThickness(l),
    tr = sideThickness(r);
  const variation = 0.94 + 0.12 * texture(Math.round(l * 7), i + 4);
  const wallTint = tone(sandy, variation);
  const damageL = clamp(
    ll - (rank >= 2 ? 0.42 + 0.23 * texture(Math.round(l * 2), 46) : 0.46),
    fromL + 0.085,
    ll - 0.07,
  );
  const damageR = clamp(
    rr - (rank >= 2 ? 0.42 + 0.23 * texture(Math.round(r * 2), 46) : 0.46),
    fromR + 0.085,
    rr - 0.07,
  );
  for (const direction of [-1, 1]) {
    const a = direction * tl,
      b = direction * tr;
    const face = (slot, letL, letR, highL, highR, color) => {
      if (Math.min(highL - letL, highR - letR) < 0.02) return;
      quad(
        out,
        slot,
        at(l, letL, a),
        at(r, letR, b),
        at(r, highR, b),
        at(l, highL, a),
        color,
        direction > 0,
      );
    };
    face('rubble', fromL, fromR, damageL, damageR, wallTint);
    face('rubble', damageL, damageR, ll, rr, tone(upperFace, variation));
  }
  crestSurface(out, l, r, ll, rr, tl, tr, rank);
  if (opening)
    quad(
      out,
      'blocks',
      at(l, fromL, -tl),
      at(l, fromL, tl),
      at(r, fromR, tr),
      at(r, fromR, -tr),
      tone(archStone, 0.85),
    );
}
function archBays(out, rank) {
  for (const [i, [l, r]] of spanRanges.entries()) {
    const count = [4, 8, 12, 18][rank];
    for (let j = 0; j < count; j++) {
      const t0 = j / count,
        t1 = (j + 1) / count,
        x = blend(l, r, t0),
        y = blend(l, r, t1);
      const a = curvedSoffit(i, t0),
        b = curvedSoffit(i, t1);
      aboveMouth(out, x, y, a, b, i, rank, true);
      if (rank === 0) continue;
      const outer = 0.34 + 0.08 * texture(i + 13, j);
      const gap = rank === 3 ? 0.022 : 0.013;
      const la = x + gap,
        lb = y - gap;
      const ya = curvedSoffit(i, (la - l) / (r - l)),
        yb = curvedSoffit(i, (lb - l) / (r - l));
      for (const side of [-1, 1]) {
        const s0 = side * (sideThickness(la) + 0.026),
          s1 = side * (sideThickness(lb) + 0.026);
        const upperA = Math.min(ya + outer, roof(la, rank) - 0.024);
        const upperB = Math.min(yb + outer, roof(lb, rank) - 0.024);
        quad(
          out,
          'blocks',
          at(la, ya, s0),
          at(lb, yb, s1),
          at(lb, upperB, s1),
          at(la, upperA, s0),
          tone(archStone, 0.91 + 0.17 * texture(i + 1, j + 17)),
          side > 0,
        );
      }
    }
    const sill0 = deckBase + spring[i],
      sill1 = deckBase - 0.1;
    quad(
      out,
      'blocks',
      at(l, sill1, -sideThickness(l)),
      at(l, sill1, sideThickness(l)),
      at(l, sill0, sideThickness(l)),
      at(l, sill0, -sideThickness(l)),
      tone(archStone, 0.89),
    );
    quad(
      out,
      'blocks',
      at(r, sill1, sideThickness(r)),
      at(r, sill1, -sideThickness(r)),
      at(r, sill0, -sideThickness(r)),
      at(r, sill0, sideThickness(r)),
      tone(archStone, 0.89),
    );
  }
}

// Wide battered feet and sandstone cutwaters survive beneath the later tall arch faces.
function support(out, x, half, index, rank) {
  const l = x - half,
    r = x + half;
  const pieces = Math.max(1, Math.ceil(((r - l) * scale) / [3.8, 1.45, 0.71, 0.42][rank]));
  for (let i = 0; i < pieces; i++)
    aboveMouth(
      out,
      blend(l, r, i / pieces),
      blend(l, r, (i + 1) / pieces),
      deckBase - 0.15,
      deckBase - 0.15,
      index,
      rank,
      false,
    );
  if (rank >= 2) {
    // Localized exposed sandstone courses sit within each pier and follow the battered faces.
    for (const direction of [-1, 1]) {
      for (let j = 0; j < (rank === 2 ? 6 : 12); j++) {
        const t = texture(index + 4, j + 24),
          u = (t - 0.5) * half * 1.34 + x;
        const halfStone = 0.52 + 0.67 * texture(index + 5, j + 19);
        const a = Math.max(l + 0.07, u - halfStone),
          b = Math.min(r - 0.07, u + halfStone);
        const bottom = deckBase + 1.02 + 0.236 * j + 0.025 * texture(index + 15, j);
        const rise = 0.12 + 0.087 * texture(index + 8, j + 1);
        const s0 = direction * (sideThickness(a) + 0.012),
          s1 = direction * (sideThickness(b) + 0.027);
        quad(
          out,
          'blocks',
          at(a, bottom, s0),
          at(b, bottom - 0.035, s1),
          at(b, bottom + rise, s1),
          at(a, bottom + rise + 0.019, s0),
          tone(archStone, 0.78 + 0.27 * texture(index + 11, j + 9)),
          direction > 0,
        );
      }
    }
  }
  if (index === 0 || index === plan.pierPixels.length - 1) {
    const u = index === 0 ? l : r,
      top = roof(u, rank),
      v = sideThickness(u);
    quad(
      out,
      'rubble',
      at(u, deckBase - 0.16, -v),
      at(u, deckBase - 0.16, v),
      at(u, top, v),
      at(u, top, -v),
      tone(sandy, 0.96),
      index === 0,
    );
  }
  const core = sideThickness(x) + (index === 0 ? 2.85 : 3.05);
  const base = (plan.groundAtPiers[index] ?? 0) - 0.47;
  const foot = deckBase + 0.43 + texture(index + 4, 28) * 0.37;
  const low = [
    [-half * 1.25, -core * 0.78],
    [-half * 0.41, -core],
    [half * 0.62, -core * 1.015],
    [half * 1.25, -core * 0.72],
    [half * 1.27, core * 0.66],
    [half * 0.64, core * 0.96],
    [-half * 0.56, core * 0.98],
    [-half * 1.18, core * 0.6],
  ];
  const lo = (j) => at(x + low[j][0], base + (j % 2 ? 0.035 : 0), low[j][1]);
  const hi = (j) =>
    at(x + low[j][0] * 0.9, foot + (texture(index + 1, j + 9) - 0.5) * 0.21, low[j][1] * 0.79);
  for (let j = 0; j < low.length; j++) {
    const k = (j + 1) % low.length;
    quad(out, 'rubble', lo(j), lo(k), hi(k), hi(j), tone(bed, 0.91 + 0.16 * texture(index + 4, j)));
    if (rank > 0) {
      const a = hi(j),
        b = hi(k),
        a2 = lo(j).map((v, i) => blend(v, a[i], 0.54 + 0.23 * texture(index + 5, j + 11))),
        b2 = lo(k).map((v, i) => blend(v, b[i], 0.54 + 0.23 * texture(index + 5, k + 11)));
      // Small lime-stained ledges stop at the dressed face rather than painting every foot.
      if ((j + index) % 3 !== 1)
        quad(
          out,
          'mortar',
          a2.map((v, i) => v + (i === 1 ? 0 : (lo(j)[i] - a[i]) * 0.015)),
          b2.map((v, i) => v + (i === 1 ? 0 : (lo(k)[i] - b[i]) * 0.015)),
          b.map((v, i) => v + (i === 1 ? 0 : (lo(k)[i] - b[i]) * 0.015)),
          a.map((v, i) => v + (i === 1 ? 0 : (lo(j)[i] - a[i]) * 0.015)),
          tone(skirt, 0.94 + 0.13 * texture(index + 7, j)),
        );
    }
    tri(out, 'rubble', hi(j), hi(k), at(x, foot - 0.01, 0), tone(scar, 0.96));
  }
}
function fragment(out, site, index, rank) {
  const [x, y, wx, wz] = site;
  const height = [2.79, 0.74, 1.57, 1.42, 1.03][index];
  const n = rank < 2 ? 6 : 9;
  const shape = Array.from({ length: n }, (_, j) => {
    const angle = (2 * Math.PI * j) / n;
    const rough = 0.92 + 0.16 * texture(index + 5, j + 16);
    return [
      Math.cos(angle) * wz * rough,
      Math.sin(angle) * wx * rough,
      0.85 + 0.28 * texture(index + 2, j + 55),
    ];
  });
  const bottom = -0.5,
    shoulder = 0.48 + (index % 2) * 0.08;
  const atPoint = (j, scale, rise) => pix(x + shape[j][0] * scale, y + shape[j][1] * scale, rise);
  for (let j = 0; j < n; j++) {
    const next = (j + 1) % n;
    const a = atPoint(j, 0.72, shoulder + height * shape[j][2]),
      b = atPoint(next, 0.72, shoulder + height * shape[next][2]);
    const la = atPoint(j, 1.08, bottom),
      lb = atPoint(next, 1.08, bottom);
    const ma = atPoint(j, 0.98, shoulder),
      mb = atPoint(next, 0.98, shoulder);
    quad(out, 'rubble', la, lb, mb, ma, tone(bed, 0.97), true);
    quad(out, 'rubble', ma, mb, b, a, tone(sandy, 0.87 + 0.16 * texture(index + 5, j)), true);
    tri(out, 'rubble', b, a, pix(x, y, shoulder + height * 0.99), tone(scar, 0.99));
  }
}

function build(out, rank) {
  for (const [index, [x, half]] of plan.pierPixels.entries()) support(out, x, half, index, rank);
  archBays(out, rank);
  for (const [index, site] of plan.fragmentPixels.entries()) fragment(out, site, index, rank);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
