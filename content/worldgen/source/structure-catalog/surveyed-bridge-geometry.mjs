/** Shared bridge section geometry. Every alignment, station and height is supplied by the site. */
import { beam, beamPath } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  gableRoof,
  lathe,
  quad4,
  rgb,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.34 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  stripe: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.11 },
};

const deckInk = rgb('746d69'),
  laneInk = rgb('dedacf'),
  stoneInk = rgb('ae9e8a'),
  lightStone = rgb('c8bcaa'),
  dark = rgb('4c5151'),
  gray = rgb('8f908c'),
  waterline = rgb('686d69'),
  brick = rgb('b29172'),
  roofInk = rgb('926c53'),
  glass = rgb('59635f');
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const point = ([x, z], y) => [x, y, z];
const interpolate = (p, t) => {
  const n = p.findIndex((row) => row[0] >= t);
  if (n < 1) return p[n < 0 ? p.length - 1 : 0][1];
  const [a, b] = p[n - 1],
    [c, d] = p[n];
  return b + ((d - b) * (t - a)) / (c - a);
};

function frame(path) {
  const stations = [0];
  for (let i = 1; i < path.length; i++)
    stations.push(
      stations.at(-1) + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    );
  const length = stations.at(-1);
  function at(t, d = 0) {
    const s = Math.max(0, Math.min(1, t)) * length;
    const index = Math.max(
      1,
      stations.findIndex((v) => v >= s - 1e-7),
    );
    const a = path[index - 1],
      b = path[index],
      n = stations[index] - stations[index - 1];
    const p = blend(a, b, Math.max(0, Math.min(1, (s - stations[index - 1]) / n)));
    return [p[0] - ((b[1] - a[1]) * d) / n, p[1] + ((b[0] - a[0]) * d) / n];
  }
  return { at, length, stations: stations.map((s) => s / length) };
}

function beamAt(out, F, slot, t0, t1, y0, y1, d, width, depth, tone) {
  beam(out, slot, point(F.at(t0, d), y0), point(F.at(t1, d), y1), width, depth, tone);
}

function footing(out, F, t, side, width, depth, bottom, top, slot, color) {
  const q = depth / F.length / 2;
  const ring = [
    F.at(t - q, side - width / 2),
    F.at(t + q, side - width / 2),
    F.at(t + q, side + width / 2),
    F.at(t - q, side + width / 2),
  ];
  extrude(out, slot, ring, bottom, top, color);
}

function deck(out, F, route, detail, y) {
  const { width: w, thickness = 1.4 } = route;
  const breaks =
    detail === 0
      ? F.stations.filter((_, i) => i % Math.max(1, Math.ceil(F.stations.length / 7)) === 0)
      : F.stations;
  const points = [...new Set([...breaks, ...route.grade.map(([t]) => t), 0, 1])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    if ((b - a) * F.length < 0.004) continue;
    const rings = [a, b].map((t) => {
      const h = y(t);
      return [
        point(F.at(t, -w / 2), h),
        point(F.at(t, w / 2), h),
        point(F.at(t, w / 2), h - thickness),
        point(F.at(t, -w / 2), h - thickness),
      ];
    });
    const [A, B] = rings;
    quad4(out, 'paving', A[0], A[1], B[1], B[0], deckInk);
    quad4(out, 'concrete', A[1], A[2], B[2], B[1], gray);
    quad4(out, 'concrete', A[2], A[3], B[3], B[2], dark);
    quad4(out, 'concrete', A[3], A[0], B[0], B[3], gray);
  }
  if (!detail) return;
  for (const offset of [-w * 0.492, w * 0.492]) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      if ((b - a) * F.length < 0.03) continue;
      beamAt(out, F, 'steel', a, b, y(a) + 1.1, y(b) + 1.1, offset, 0.21, 0.32, gray);
    }
    if (detail >= 2) {
      const n = Math.min(detail === 2 ? 74 : 150, Math.max(5, Math.round(F.length / 6.8)));
      for (let i = 1; i < n; i++) {
        const t = i / n,
          q = F.at(t, offset);
        beam(out, 'steel', point(q, y(t) + 0.03), point(q, y(t) + 1.13), 0.18, 0.18, gray);
      }
    }
  }
  if (detail >= 2 && route.lanes) {
    const dash = Math.min(90, Math.max(6, Math.round(F.length / 11)));
    for (let i = 0; i < dash; i++) {
      const a = i / dash,
        b = (i + 0.59) / dash;
      for (const j of route.lanes) {
        const d = w * j;
        quad4(
          out,
          'stripe',
          point(F.at(a, d - 0.061), y(a) + 0.032),
          point(F.at(b, d - 0.061), y(b) + 0.032),
          point(F.at(b, d + 0.061), y(b) + 0.032),
          point(F.at(a, d + 0.061), y(a) + 0.032),
          laneInk,
        );
      }
    }
  }
}

function approaches(out, F, route, y, detail, skip = []) {
  const { width: w, floor = -3 } = route;
  const n = Math.min(
    [7, 28, 46, 70][detail],
    Math.max(3, Math.round(F.length / (route.pierSpacing ?? 60))),
  );
  for (let j = 1; j < n; j++) {
    const t = j / n;
    if (skip.some(([a, b]) => t > a && t < b)) continue;
    const top = y(t) - route.thickness,
      lower = route.ground ? interpolate(route.ground, t) : floor;
    if (top < lower + 0.7) continue;
    if (w > 20 && detail >= 1) {
      for (const s of [-1, 1])
        footing(
          out,
          F,
          t,
          s * w * 0.27,
          Math.max(1.4, w * 0.17),
          Math.max(2.1, w * 0.15),
          lower,
          top,
          'concrete',
          stoneInk,
        );
    } else
      footing(
        out,
        F,
        t,
        0,
        Math.max(1.3, w * 0.34),
        Math.max(2.1, w * 0.17),
        lower,
        top,
        'concrete',
        gray,
      );
  }
}

function floatDeck(out, F, route, detail, y) {
  const floating = route.floating ?? [0.055, 0.95];
  const n = detail
    ? Math.min(64, Math.max(7, Math.round(F.length / 72)))
    : Math.max(5, Math.round(F.length / 205));
  for (let i = 0; i < n; i++) {
    const a = floating[0] + ((floating[1] - floating[0]) * i) / n,
      b = floating[0] + ((floating[1] - floating[0]) * (i + 1)) / n;
    const salt = route.draw && a < 0.52 && b > 0.48 ? 1 : 0;
    if (salt) {
      footing(
        out,
        F,
        (a + b) / 2,
        0,
        route.width * 1.16,
        Math.max(3, (b - a) * F.length * 0.82),
        -2.1,
        y((a + b) / 2) - 1.24,
        'concrete',
        waterline,
      );
    } else {
      const t = (a + b) / 2;
      footing(
        out,
        F,
        t,
        0,
        route.width * 1.05,
        (b - a) * F.length * 0.97,
        -1.85,
        y(t) - 1.21,
        'concrete',
        gray,
      );
      if (detail >= 2 && i % 3 === 1)
        footing(
          out,
          F,
          t,
          route.width * 0.51,
          1.51,
          5.7,
          y(t) - 1.21,
          y(t) + 0.23,
          'concrete',
          lightStone,
        );
    }
  }
  approaches(out, F, route, y, detail, [floating]);
  if (route.draw) {
    for (const t of [0.475, 0.525])
      footing(out, F, t, route.width * 0.27, 4.1, 10.8, y(t) - 0.7, y(t) + 4.18, 'concrete', gray);
  } else if (route.hatch) {
    for (const t of [0.12, 0.86])
      for (const d of [-route.width * 0.35, route.width * 0.35])
        footing(out, F, t, d, 2.5, 8.3, y(t) - 1.08, y(t) + 3.2, 'concrete', lightStone);
  }
}

function tower(out, F, t, y, route, detail, tone) {
  const w = route.width,
    deckY = y(t),
    h = deckY + route.tower,
    towerWidth = w * (route.stoneTowers ? 0.374 : 0.44),
    slot = route.stoneTowers ? 'stone' : 'steel';
  const d0 = route.stoneTowers ? w * 0.24 : w * 0.12;
  const sides = [-towerWidth, towerWidth],
    floor = route.ground ? interpolate(route.ground, t) : (route.floor ?? -3);
  for (const d of sides) {
    footing(out, F, t, d, d0 * 1.39, d0 * 1.86, floor, deckY - 1.05, 'concrete', stoneInk);
    footing(
      out,
      F,
      t,
      d,
      d0,
      d0 * 1.16,
      deckY - 1.07,
      h,
      slot,
      route.stoneTowers ? stoneInk : tone,
    );
    if (detail >= 1) {
      footing(
        out,
        F,
        t,
        d,
        d0 * 1.16,
        d0 * 1.29,
        h - 4.25,
        h - 3.05,
        slot,
        route.stoneTowers ? lightStone : tone,
      );
      footing(
        out,
        F,
        t,
        d,
        d0 * 1.14,
        d0 * 1.31,
        h,
        h + (route.stoneTowers ? 3.05 : 1.38),
        slot,
        route.stoneTowers ? stoneInk : tone,
      );
    }
  }
  for (const pos of route.stoneTowers ? [0.74, 0.92] : [0.2, 0.68, 0.96]) {
    const lo = deckY + (h - deckY) * pos;
    beam(
      out,
      slot,
      point(F.at(t, sides[0]), lo),
      point(F.at(t, sides[1]), lo),
      d0 * 1.07,
      d0 * 0.61,
      route.stoneTowers ? stoneInk : tone,
    );
  }
  if (!route.stoneTowers && detail >= 1 && route.latticeTowers) {
    for (const side of sides)
      for (const [lo, hi] of [
        [0.08, 0.39],
        [0.42, 0.66],
        [0.7, 0.94],
      ]) {
        const at = (delta) => t + (delta * d0 * 0.44) / F.length;
        const a = deckY + (h - deckY) * lo,
          b = deckY + (h - deckY) * hi;
        beam(
          out,
          'steel',
          point(F.at(at(-1), side), a),
          point(F.at(at(1), side), b),
          d0 * 0.25,
          d0 * 0.26,
          tone,
        );
        beam(
          out,
          'steel',
          point(F.at(at(1), side), a),
          point(F.at(at(-1), side), b),
          d0 * 0.25,
          d0 * 0.26,
          tone,
        );
      }
  }
  return h;
}

function suspended(out, F, route, detail, y, tone) {
  const positions = route.towers,
    w = route.width;
  for (const t of positions) tower(out, F, t, y, route, detail, tone);
  const points = [0, ...positions, 1];
  const support = (t) => (t === 0 || t === 1 ? y(t) + 1.5 : y(t) + route.tower);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    if (route.openCenter && a > 0 && b < 1) continue;
    const lo = support(a),
      hi = support(b);
    const n = [4, 10, 18, 25][detail];
    const sag = lo > y(a) + 7 && hi > y(b) + 7 ? route.tower * 0.74 : route.tower * 0.151;
    const h = (t) => lo + (hi - lo) * t - 4 * sag * t * (1 - t);
    for (const side of [-w * 0.37, w * 0.37]) {
      const path = Array.from({ length: n + 1 }, (_, j) =>
        point(F.at(a + ((b - a) * j) / n, side), h(j / n)),
      );
      beamPath(out, 'steel', path, route.cable ?? 0.71, route.cable ?? 0.71, tone);
      const m = [0, 8, 17, 24][detail];
      for (let j = 1; j <= m; j++) {
        const z = j / (m + 1),
          t = a + (b - a) * z,
          p = F.at(t, side);
        if (h(z) < y(t) + 1) continue;
        beam(out, 'steel', point(p, y(t) + 0.27), point(p, h(z)), 0.2, 0.19, tone);
      }
    }
  }
  approaches(out, F, route, y, detail, [
    [positions[0] * 0.7, positions.at(-1) + (1 - positions.at(-1)) * 0.47],
  ]);
}

function stays(out, F, route, detail, y, tone, solo) {
  const towers = route.towers,
    w = route.width;
  for (const [k, t] of towers.entries()) {
    const h = solo ? tower(out, F, t, y, route, detail, tone) : y(t) + route.tower;
    if (!solo) {
      for (const offset of [route.width * 0.26, -route.width * 0.26]) {
        const g = route.ground ? interpolate(route.ground, t) : (route.floor ?? -3);
        footing(out, F, t, offset, w * 0.2, w * 0.32, g, y(t) - 0.5, 'concrete', gray);
        beam(
          out,
          'concrete',
          point(F.at(t, offset), y(t) - 0.66),
          point(F.at(t, offset * 0.32), h),
          w * 0.134,
          w * 0.166,
          tone,
        );
      }
    }
    for (const side of [-1, 1]) {
      const max = side === 1 ? (towers[k + 1] ?? 1) - t : t - (towers[k - 1] ?? 0);
      const reach = Math.min(max * 0.6, route.reach ?? 0.18);
      const n = [1, 6, 11, 16][detail];
      for (let j = 0; j < n; j++) {
        const f = (j + 1) / n,
          b = t + side * reach * f;
        const anchor = h - route.tower * (1 - f) * 0.38;
        for (const d of [-w * 0.36, w * 0.36])
          beam(
            out,
            'steel',
            point(F.at(t, d * 0.3), anchor),
            point(F.at(b, d), y(b) + 0.23),
            route.cable ?? 0.23,
            route.cable ?? 0.23,
            tone,
          );
      }
    }
  }
  approaches(
    out,
    F,
    route,
    y,
    detail,
    towers.map((t) => [t - 0.085, t + 0.085]),
  );
}

function steelArch(out, F, route, detail, y, tone) {
  const [a, b] = route.arch ?? [0.285, 0.715],
    w = route.width;
  const m = [8, 14, 23, 32][detail];
  const curve = (t) => y(a + (b - a) * t) - 11 + route.rise * 4 * t * (1 - t);
  for (const d of [-w * 0.432, w * 0.432]) {
    const arc = Array.from({ length: m + 1 }, (_, i) =>
      point(F.at(a + ((b - a) * i) / m, d), curve(i / m)),
    );
    beamPath(out, 'steel', arc, 3.07, 2.86, tone);
    if (detail >= 1) {
      const top = arc.map(([x, y, z]) => [x, y + 7.23, z]);
      beamPath(out, 'steel', top, 2.37, 2.43, tone);
      for (let j = 1; j < arc.length; j++) {
        beam(out, 'steel', arc[j - 1], top[j], 0.64, 0.72, tone);
        if (detail >= 2) beam(out, 'steel', top[j - 1], arc[j], 0.56, 0.58, tone);
      }
    }
    for (let j = 1; j < m; j++) {
      const t = a + ((b - a) * j) / m,
        hi = curve(j / m),
        low = y(t);
      if (hi < low + 0.6) continue;
      beam(out, 'steel', point(F.at(t, d), low), point(F.at(t, d), hi), 0.72, 0.74, tone);
    }
  }
  // Pylons flank the deck at each arch end. `pylonTop` is a surveyed top height on the model's
  // datum; without one they stand a nominal 21.1 m above the deck.
  for (const t of [a, b]) {
    for (const d of [-w * 0.525, w * 0.525])
      footing(
        out,
        F,
        t,
        d,
        Math.min(w * 0.21, 12),
        17,
        route.floor ?? -3,
        route.pylonTop ?? y(t) + 21.1,
        'stone',
        lightStone,
      );
  }
  approaches(out, F, route, y, detail, [[a - 0.07, b + 0.07]]);
}

function latticeSpan(out, F, route, detail, y, tone) {
  const stations = route.towers,
    w = route.width;
  const n = [2, 4, 6, 9][detail];
  for (const [i, t] of stations.entries()) {
    const left = i === 0 ? stations[0] - 0.146 : (stations[i - 1] + t) * 0.5;
    const right = i + 1 === stations.length ? t + 0.146 : (t + stations[i + 1]) * 0.5;
    const p = [left, t, right],
      h = [y(left), y(t) + route.tower, y(right)];
    for (const side of [-w * 0.369, w * 0.369]) {
      for (const [a, b] of [
        [0, 1],
        [1, 2],
      ]) {
        beamAt(out, F, 'steel', p[a], p[b], h[a], h[b], side, 4.8, 4.8, tone);
        if (detail) {
          for (let j = 0; j < n; j++) {
            const u = j / n,
              v = (j + 1) / n,
              t0 = p[a] + (p[b] - p[a]) * u,
              t1 = p[a] + (p[b] - p[a]) * v;
            if (t0 <= 0 || t1 >= 1) continue;
            beamAt(
              out,
              F,
              'steel',
              t0,
              t1,
              y(t0) - 6,
              h[a] + (h[b] - h[a]) * v,
              side,
              1.18,
              1.18,
              tone,
            );
            if (detail >= 2)
              beamAt(
                out,
                F,
                'steel',
                t0,
                t1,
                h[a] + (h[b] - h[a]) * u,
                y(t1) - 6,
                side,
                1.1,
                1.0,
                tone,
              );
          }
        }
      }
      footing(out, F, t, side, 9.2, 12, route.floor ?? -4, y(t) + 8, 'stone', lightStone);
      beamAt(
        out,
        F,
        'steel',
        Math.max(0.001, left),
        t,
        y(left) - 3,
        y(t) - 20,
        side,
        3.38,
        3.38,
        tone,
      );
      beamAt(
        out,
        F,
        'steel',
        t,
        Math.min(0.999, right),
        y(t) - 20,
        y(right) - 3,
        side,
        3.38,
        3.38,
        tone,
      );
    }
  }
  approaches(out, F, route, y, detail, [
    [Math.max(0.001, stations[0] - 0.15), Math.min(0.999, stations.at(-1) + 0.15)],
  ]);
}

function shops(out, F, t, y, w, span, detail, i) {
  for (const side of [-w * 0.32, w * 0.32]) {
    const q = span / (2 * F.length);
    const rise = 4.5 + (i % 4) * 0.51,
      d = w * 0.319;
    const p = [
      F.at(t - q, side - d / 2),
      F.at(t + q, side - d / 2),
      F.at(t + q, side + d / 2),
      F.at(t - q, side + d / 2),
    ];
    extrude(out, 'stone', p, y(t) - 0.18, y(t) + rise, i % 3 ? brick : lightStone);
    gableRoof(
      out,
      'roof',
      F.at(t - q, side),
      F.at(t + q, side),
      d,
      y(t) + rise,
      y(t) + rise + 1.28,
      roofInk,
      { overhang: 0.18, endSlot: 'stone' },
    );
    if (detail >= 1) {
      const edge = side + Math.sign(side) * (d / 2 + 0.035);
      const a = point(F.at(t - q * 0.38, edge), y(t) + rise * 0.47),
        b = point(F.at(t + q * 0.38, edge), y(t) + rise * 0.47),
        c = point(F.at(t + q * 0.38, edge), y(t) + rise * 0.83),
        e = point(F.at(t - q * 0.38, edge), y(t) + rise * 0.83);
      const face = [a, b, c, e];
      if (side < 0) face.reverse();
      quad4(out, 'glass', ...face, glass);
    }
  }
}

function masonry(out, F, route, detail, y) {
  const w = route.width,
    spans = route.archSpans ?? [0, 1],
    floor = route.floor ?? -3;
  for (let j = 1; j < spans.length; j++) {
    const a = spans[j - 1],
      b = spans[j],
      rise = route.rise,
      m = [5, 9, 15, 24][detail];
    const f0 = route.rise < 5 ? 0.139 : 0.089;
    for (let i = 0; i < m; i++) {
      const lo = i / m,
        hi = (i + 1) / m,
        t0 = a + (b - a) * (lo * (1 - 2 * f0) + f0),
        t1 = a + (b - a) * (hi * (1 - 2 * f0) + f0);
      const arch = (t) => y((a + b) / 2) - rise - 1.12 + rise * Math.sin(Math.PI * t);
      const h0 = y(t0) - 0.04,
        h1 = y(t1) - 0.04,
        d0 = Math.min(h0 - 0.34, arch(lo)),
        d1 = Math.min(h1 - 0.34, arch(hi));
      const q = [
        point(F.at(t0, -w * 0.47), d0),
        point(F.at(t1, -w * 0.47), d1),
        point(F.at(t1, w * 0.47), d1),
        point(F.at(t0, w * 0.47), d0),
      ];
      quad4(out, 'stone', ...q, stoneInk);
      for (const side of [-w * 0.47, w * 0.47]) {
        const p = [
          point(F.at(t0, side), d0),
          point(F.at(t1, side), d1),
          point(F.at(t1, side), h1),
          point(F.at(t0, side), h0),
        ];
        if (side < 0) p.reverse();
        quad4(out, 'stone', ...p, lightStone);
        if (detail >= 2)
          beamAt(
            out,
            F,
            'stone',
            t0,
            t1,
            d0 + 0.34,
            d1 + 0.34,
            side + Math.sign(side) * 0.09,
            0.39,
            0.47,
            stoneInk,
          );
      }
    }
    if (a > 0)
      footing(
        out,
        F,
        a,
        0,
        w * 0.96,
        Math.max(1.85, (b - a) * F.length * f0 * 2.2),
        floor,
        y(a) - 0.15,
        'stone',
        stoneInk,
      );
  }
  for (const t of [0.012, 0.988])
    footing(out, F, t, 0, w * 0.96, F.length * 0.029, floor, y(t) - 0.1, 'stone', stoneInk);
  if (route.shops) {
    const m = route.shops;
    for (let i = 0; i < m; i++) {
      const t = 0.09 + (0.82 * (i + 0.5)) / m;
      if (Math.abs(t - 0.5) < 0.069) continue;
      shops(out, F, t, y, w, (F.length * 0.74) / m, detail, i);
    }
  }
  if (route.endTowers)
    for (const t of [0.039, 0.959]) {
      footing(out, F, t, 0, w * 1.03, 10.1, y(t) - 0.3, y(t) + 18.8, 'stone', stoneInk);
      const rm = F.at(t);
      lathe(
        out,
        'roof',
        rm,
        [
          [y(t) + 18.7, w * 0.58, w * 0.58],
          [y(t) + 24.4, w * 0.14, w * 0.14],
        ],
        4,
        roofInk,
      );
    }
}

function bascule(out, F, route, detail, y, tone) {
  suspended(out, F, { ...route, latticeTowers: false, openCenter: true }, detail, y, tone);
  const [a, b] = route.towers,
    t = (a + b) / 2;
  for (const d of [-route.width * 0.37, route.width * 0.37])
    beamAt(out, F, 'stone', a, b, y(t) + 33, y(t) + 33, d, 2.93, 2.68, lightStone);
  for (const u of [a, b])
    for (const side of [-1, 1]) {
      const c = F.at(u, side * route.width * 0.365),
        h = y(u) + route.tower;
      lathe(
        out,
        'roof',
        c,
        [
          [h + 1.5, 3.4, 3.4],
          [h + 6.9, 2.1, 2.1],
          [h + 11.8, 0.11, 0.11],
        ],
        detail ? 8 : 4,
        gray,
      );
    }
  footing(out, F, t, 0, route.width * 0.78, 1.55, y(t) - 0.6, y(t) + 0.062, 'steel', dark);
}

export function buildMappedBridge(sink, site, detail) {
  const out = withFootprintCaps(sink);
  const tone = rgb(site.paint);
  for (const route of site.decks) {
    const F = frame(route.path),
      y = (t) => interpolate(route.grade, t);
    deck(out, F, route, detail, y);
    switch (route.kind) {
      case 'floating':
        floatDeck(out, F, route, detail, y);
        break;
      case 'suspension':
        suspended(out, F, route, detail, y, route.color ? rgb(route.color) : tone);
        break;
      case 'bascule':
        bascule(out, F, route, detail, y, tone);
        break;
      case 'stayed':
        stays(out, F, route, detail, y, tone, false);
        break;
      case 'self-anchored':
        stays(out, F, route, detail, y, tone, true);
        break;
      case 'steel-arch':
        steelArch(out, F, route, detail, y, tone);
        break;
      case 'cantilever':
        latticeSpan(out, F, route, detail, y, tone);
        break;
      case 'masonry':
        masonry(out, F, route, detail, y);
        break;
      default:
        throw new Error(`Unknown surveyed bridge span ${route.kind}`);
    }
  }
}
