import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  dress: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.93 },
  ground: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
};

const limestone = rgb('c3ad8d');
const pale = rgb('d3bda0');
const darker = rgb('a9967e');
const red = rgb('a8564b');
const clay = rgb('966859');
const dark = rgb('51443a');
const faces = (r) => outwardRing(r).map((p, i, ps) => wallFace(p, ps[(i + 1) % ps.length]));
const plan = ([x, , z]) => [x, z];
const band = (out, f, y, h = 0.23, lip = 0.22, tone = pale) =>
  fbox(out, 'dress', f, 0, f.length, y, y + h, -0.05, lip, tone);

function window(out, f, u, y, w, h, detail, style = 'pointed', d = 0.032, tint = dark) {
  opening(out, f, u, y, w, h, {
    head: style,
    d,
    glassSlot: 'wood',
    glass: tint,
    frameSlot: 'dress',
    frame: pale,
    frameWidth: detail > 1 ? Math.min(0.13, w * 0.097) : 0,
    frameDepth: 0.055,
    sill: detail > 1,
    mullions: detail > 2 && w > 1.19 ? 1 : 0,
  });
}

function dome(out, { center, rim, radius, rise, drum }, detail, tone = red) {
  if (drum) tower(out, 'ashlar', center, radius * 1.075, 8, rim - drum, rim + 0.02, limestone);
  const rings = [3, 4, 6, 9][detail];
  const sections = Array.from({ length: rings + 1 }, (_, i) => {
    const a = (i / rings) * Math.PI * 0.5;
    return [rim + rise * Math.sin(a), radius * Math.cos(a), radius * Math.cos(a)];
  });
  lathe(out, 'plaster', center, sections, [10, 16, 22, 32][detail], tone);
}

function openCourse(out, f, a, b, near, far, floor, crown, spans, detail, finish = limestone) {
  let u = a;
  const quad = (points, tint = finish) => quad4(out, 'ashlar', ...points, tint);
  const part = (x, tx, y, ty, d, reverse) => {
    const points = [f.P(x, y, d), f.P(tx, ty, d), f.P(tx, crown(tx), d), f.P(x, crown(x), d)];
    quad(reverse ? points.reverse() : points);
  };
  const pier = (a, b) => {
    if (b - a < 0.0001) return;
    part(a, b, floor, floor, far, false);
    part(a, b, floor, floor, near, true);
  };
  for (const { at, width, spring, rise, sill = floor, round = false } of spans) {
    const l = at - width * 0.5,
      r = at + width * 0.5;
    pier(u, l);
    for (const [d, reverse] of [
      [near, true],
      [far, false],
    ]) {
      if (sill > floor + 1e-4) {
        const box = [f.P(l, floor, d), f.P(r, floor, d), f.P(r, sill, d), f.P(l, sill, d)];
        quad(reverse ? box.reverse() : box);
      }
    }
    const profile = round
      ? roundArch(width * 0.5, detail > 1 ? 8 : 4)
      : pointedArch(width * 0.5, rise, detail > 1 ? 5 : 3);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [x, h] = profile[i],
        [tx, th] = profile[i + 1];
      const xa = at + x,
        xb = at + tx,
        ya = spring + h,
        yb = spring + th;
      part(xa, xb, ya, yb, far, false);
      part(xa, xb, ya, yb, near, true);
      quad([f.P(xa, ya, near), f.P(xb, yb, near), f.P(xb, yb, far), f.P(xa, ya, far)], darker);
      if (detail > 1) {
        const d = far + 0.017;
        quad4(
          out,
          'dress',
          f.P(xa, ya, d),
          f.P(xb, yb, d),
          f.P(xb, yb + 0.16, d),
          f.P(xa, ya + 0.16, d),
          pale,
        );
      }
    }
    quad(
      [f.P(l, sill, near), f.P(l, spring, near), f.P(l, spring, far), f.P(l, sill, far)],
      darker,
    );
    quad(
      [f.P(r, sill, far), f.P(r, spring, far), f.P(r, spring, near), f.P(r, sill, near)],
      darker,
    );
    if (sill > floor + 1e-4)
      quad([f.P(l, sill, far), f.P(r, sill, far), f.P(r, sill, near), f.P(l, sill, near)], darker);
    u = r;
  }
  pier(u, b);
  quad([f.P(a, floor, near), f.P(a, floor, far), f.P(a, crown(a), far), f.P(a, crown(a), near)]);
  quad([f.P(b, floor, far), f.P(b, floor, near), f.P(b, crown(b), near), f.P(b, crown(b), far)]);
  const breaks = [
    a,
    ...spans.flatMap(({ at, width }) => [at - width * 0.5, at, at + width * 0.5]),
    b,
  ];
  for (let i = 0; i + 1 < breaks.length; i++) {
    const x = breaks[i],
      u = breaks[i + 1];
    quad(
      [
        f.P(x, crown(x) + 0.004, far),
        f.P(u, crown(u) + 0.004, far),
        f.P(u, crown(u) + 0.004, near),
        f.P(x, crown(x) + 0.004, near),
      ],
      pale,
    );
  }
}

function palaces(out, s, detail) {
  const isZisa = s.kind === 'zisa';
  const trimDetail = isZisa || detail === 3 ? detail : Math.min(1, detail);
  extrude(out, 'ashlar', s.outline, s.foundation, s.eaves, limestone, {
    holes: s.courts,
    topSlot: isZisa ? 'dress' : 'roof',
    topColor: isZisa ? pale : clay,
  });
  for (const body of s.roofVolumes) {
    extrude(
      out,
      'ashlar',
      body.ring,
      body.base,
      body.top,
      body.tint === 'pale' ? pale : limestone,
      {
        topSlot: body.flat ? 'dress' : 'roof',
        topColor: body.flat ? pale : clay,
      },
    );
    for (const f of faces(body.ring)) {
      if (f.length < 2) continue;
      band(out, f, body.top - 0.33);
      if (detail)
        for (let i = 0, n = Math.max(1, Math.round(f.length / 4.1)); i < n; i++)
          window(
            out,
            f,
            (f.length * (i + 0.5)) / n,
            body.top - 3.91,
            Math.min(f.length * 0.46, 1.24),
            2.35,
            trimDetail,
            detail === 1 ? 'flat' : 'pointed',
          );
    }
  }
  for (const f of faces(s.outline)) {
    if (f.length < 2.1) continue;
    band(out, f, s.eaves - 0.49, 0.39, 0.27);
    if (detail) band(out, f, s.y + (isZisa ? 7.4 : 6.85), 0.22, 0.1, darker);
    if (!detail || f.length < 3.2) continue;
    const isFront = f.normal[0] > 0.65;
    const n = Math.max(1, Math.floor(f.length / (isZisa ? 5.2 : 3.95)));
    for (let i = 0; i < n; i++) {
      const u = (f.length * (i + 0.5)) / n;
      if (isZisa && f.length > 26 && isFront) {
        if (i === 0) {
          for (const [p, w, h] of [
            [0.18, 2.8, 5.1],
            [0.5, 5.7, 8.15],
            [0.82, 2.8, 5.1],
          ])
            window(out, f, p * f.length, s.y + 0.18, w, h, detail, 'pointed', 0.076);
          window(
            out,
            f,
            f.length * 0.5,
            s.y + 8.67,
            5.68,
            6.05,
            detail,
            'pointed',
            0.04,
            limestone,
          );
        }
        if (Math.abs(u - f.length * 0.5) > 4.4)
          window(out, f, u, s.y + 8.5, 1.18, 2.1, detail, 'flat');
      } else {
        window(
          out,
          f,
          u,
          s.y + 3.05,
          Math.min(1.22, f.length * 0.35),
          1.88,
          trimDetail,
          isFront && detail > 1 ? 'pointed' : 'flat',
        );
        window(out, f, u, s.y + 10.1, Math.min(1.51, f.length * 0.38), 2.59, trimDetail, 'flat');
      }
      if (!isZisa || detail > 1 || i % 2 === 0)
        window(
          out,
          f,
          u,
          s.eaves - 4.27,
          Math.min(1.24, f.length * 0.39),
          2.13,
          trimDetail,
          isZisa ? 'pointed' : 'flat',
        );
      if (isZisa || (detail > 1 && isFront && i % 3 === 1))
        fbox(
          out,
          'ashlar',
          f,
          u - 0.41,
          u + 0.41,
          s.eaves - 0.13,
          s.eaves + 0.37,
          -0.41,
          0.17,
          limestone,
        );
    }
  }
  if (!isZisa && detail) {
    for (const r of s.courts)
      for (const f of faces(r).map((f) => wallFace(plan(f.P(f.length, 0)), f.origin))) {
        if (f.length < 3) continue;
        for (let i = 0, n = Math.floor(f.length / 3); i < n; i++) {
          const u = (f.length * (i + 0.5)) / n;
          window(out, f, u, s.y + 0.24, 1.9, 3.43, trimDetail, detail === 1 ? 'flat' : 'round');
          if (detail > 1) window(out, f, u, s.y + 5.2, 1.44, 2.42, trimDetail, 'round');
        }
      }
  }
}

function cloister(out, s, detail) {
  for (const f of faces(s.cloister.outer)) {
    // Preserve the perimeter without putting a roof over the garden.
    fbox(out, 'ashlar', f, 0, f.length, s.y - 0.4, s.y + 2.55, -0.54, 0, limestone);
  }
  if (!detail) return;
  for (const f of faces(s.cloister.inner)) {
    const count = Math.max(2, Math.floor(f.length / 2.23)),
      stride = f.length / count;
    const spans = Array.from({ length: count }, (_, i) => ({
      at: stride * (i + 0.5),
      width: stride - 0.49,
      spring: s.y + 1.79,
      rise: 0.53,
      round: false,
    }));
    openCourse(out, f, 0, f.length, -0.17, 0.17, s.y - 0.13, () => s.y + 2.55, spans, detail);
    for (let i = 0; i <= count; i++) {
      for (const d of [-0.22, 0.22]) {
        const [x, , z] = f.P(stride * i, 0, d);
        tower(out, 'dress', [x, z], 0.103, detail > 1 ? 8 : 5, s.y - 0.1, s.y + 1.86, pale);
      }
    }
  }
}

function churches(out, s, detail) {
  extrude(out, 'ashlar', s.outline, s.foundation, s.eaves, limestone, {
    topSlot: 'dress',
    topColor: darker,
  });
  for (const part of s.roofVolumes) {
    extrude(out, 'ashlar', part.ring, part.base, part.top, limestone, {
      topSlot: 'dress',
      topColor: darker,
    });
    const height = part.top - part.base;
    if (detail && height > 1.28)
      for (const f of faces(part.ring))
        if (f.length > 2.6)
          window(
            out,
            f,
            f.length * 0.5,
            part.base + height * 0.22,
            Math.min(1.1, f.length * 0.26),
            Math.min(1.75, height * 0.61),
            detail,
          );
  }
  for (const x of s.domes) dome(out, x, detail, s.kind === 'martorana' ? darker : red);
  if (s.cloister) cloister(out, s, detail);
  for (const f of faces(s.outline)) {
    if (f.length < 2.1) continue;
    if (s.kind !== 'eremiti') band(out, f, s.eaves - 0.29, 0.3, 0.25);
    if (!detail || f.length < 4.6) continue;
    const count = Math.max(1, Math.round(f.length / 4.85));
    const front = f.normal[1] < -0.82 && f.length > 10;
    for (let i = 0; i < count; i++) {
      const middle = (f.length * (i + 0.5)) / count;
      window(out, f, middle, s.eaves - 3.76, Math.min(1.02, f.length * 0.22), 1.74, detail);
      if (s.kind === 'cataldo' && detail > 1) {
        for (const u of [middle - 0.88, middle + 0.88])
          fbox(
            out,
            'dress',
            f,
            u - 0.08,
            u + 0.08,
            s.y + 0.26,
            s.eaves - 1.53,
            0.019,
            0.11,
            darker,
          );
      }
      if (s.kind === 'martorana' && front) {
        for (const u of [middle - 0.92, middle + 0.92])
          fbox(out, 'dress', f, u - 0.15, u + 0.15, s.y + 0.29, s.eaves - 0.28, 0.023, 0.36, pale);
        if (i === Math.floor(count / 2))
          window(out, f, middle, s.y + 0.13, 1.81, 3.32, detail, 'round', 0.079);
      }
    }
  }
  if (s.campanile) {
    const { ring, levels } = s.campanile;
    for (let i = 0; i + 1 < levels.length; i++) {
      const base = levels[i],
        top = levels[i + 1],
        middle = (base + top) * 0.5;
      if (!detail || i === 0)
        extrude(out, 'ashlar', ring, base, top, limestone, { topSlot: 'dress' });
      for (const f of faces(ring)) {
        if (detail && i > 0)
          openCourse(
            out,
            f,
            0,
            f.length,
            -0.54,
            0,
            base,
            () => top,
            [
              {
                at: f.length * 0.5,
                width: f.length * 0.55,
                spring: middle,
                rise: Math.min(0.7, f.length * 0.3),
                sill: base + 0.56,
              },
            ],
            detail,
          );
        if (i > 0 || detail) band(out, f, top - 0.22, 0.31, 0.23);
      }
    }
  }
}

function bridge(out, s, detail) {
  const b = s.bridge,
    f = facade(b.origin, b.axis);
  const grass = rgb('898764');
  extrude(out, 'ground', b.parkFloor, b.floor - 0.16, b.floor - 0.006, grass);
  for (let i = 0; i < b.parkFloor.length; i++) {
    const j = (i + 1) % b.parkFloor.length;
    const [x, z] = b.parkFloor[i],
      [u, v] = b.parkFloor[j];
    const [a, y, c] = b.parkRim[i],
      [d, h, e] = b.parkRim[j];
    quad4(
      out,
      'ground',
      [x, b.floor - 0.006, z],
      [u, b.floor - 0.006, v],
      [d, h, e],
      [a, y, c],
      grass,
    );
  }
  const height = (u) => b.rim - b.slope * Math.abs(u);
  openCourse(out, f, b.start, b.end, -b.width, b.width, b.floor, height, b.spans, detail);
  for (const side of [-1, 1]) {
    for (const [u, v] of [
      [b.start, 0],
      [0, b.end],
    ]) {
      const [d, e] = [side * (b.width - 0.19), side * (b.width + 0.04)].sort((a, b) => a - b);
      const p = (a, y, w) => f.P(a, height(a) + y, w);
      quad4(out, 'dress', p(u, 0.003, d), p(v, 0.003, d), p(v, 0.69, d), p(u, 0.69, d), pale);
      quad4(out, 'ashlar', p(v, 0.003, e), p(u, 0.003, e), p(u, 0.69, e), p(v, 0.69, e), limestone);
      quad4(out, 'dress', p(u, 0.69, d), p(v, 0.69, d), p(v, 0.69, e), p(u, 0.69, e), pale);
    }
    if (detail)
      for (const u of b.piers) {
        const x = side * (b.width + 0.47),
          e = side * b.width;
        const rim = f.P(u, height(u) - 0.42, e),
          base = f.P(u, b.floor, x);
        const ends = [f.P(u - 0.62, b.floor, e), f.P(u + 0.62, b.floor, e)];
        tri(out, 'dress', ends[side > 0 ? 0 : 1], base, rim, darker);
        tri(out, 'dress', base, ends[side > 0 ? 1 : 0], rim, darker);
      }
  }
}

export function buildPalermo(target, site, detail) {
  const out = withFootprintCaps(target);
  if (site.kind === 'bridge') bridge(out, site, detail);
  else if (site.kind === 'palace' || site.kind === 'zisa') palaces(out, site, detail);
  else churches(out, site, detail);
}
