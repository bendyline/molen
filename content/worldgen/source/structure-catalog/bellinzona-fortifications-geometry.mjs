import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  glass: { slot: 'window', graph: 'wood_plain', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
};
const rubble = rgb('a49b86'),
  warm = rgb('b3a489'),
  pale = rgb('bcb3a3'),
  ash = rgb('817c70');
const clay = rgb('867463'),
  slate = rgb('6c6960'),
  shadow = rgb('49433a');
const point = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];
const offset = ([x, z], [a, b], u) => [x + a * u, z + b * u];
const dot = (p, o, A) => (p[0] - o[0]) * A[0] + (p[1] - o[1]) * A[1];
function crest(out, a, b, c, d) {
  tri(out, 'trim', a, b, c, warm);
  tri(out, 'trim', a, c, d, warm);
}

function wall(out, run, detail) {
  const pts =
    detail === 0 && run.profile.length > 4
      ? run.profile.filter(
          (_, i) => i % (run.profile.length > 10 ? 4 : 2) === 0 || i === run.profile.length - 1,
        )
      : run.profile;
  const normals = pts.slice(1).map(([x, z], i) => {
    const [X, Z] = pts[i],
      d = Math.hypot(x - X, z - Z);
    return [-(z - Z) / d, (x - X) / d];
  });
  const sides = pts.map(([x, z, base, top], i) => {
    const a = normals[Math.max(0, i - 1)],
      b = normals[Math.min(normals.length - 1, i)];
    const n = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
    const w = (run.width * 0.5) / Math.max(0.55, n[0] * a[0] + n[1] * a[1]);
    return [offset([x, z], n, -w), offset([x, z], n, w), base, top];
  });
  for (let i = 0; i < sides.length - 1; i++) {
    const [a, b, lo, hi] = sides[i],
      [c, d, L, H] = sides[i + 1];
    quad4(out, 'wall', point(b, lo), point(d, L), point(d, H), point(b, hi), rubble);
    quad4(out, 'wall', point(c, L), point(a, lo), point(a, hi), point(c, H), rubble);
    crest(out, point(b, hi), point(d, H), point(c, H), point(a, hi));
    const F = wallFace(b, d);
    if (!detail || F.length < 2.8 || run.height < 3.25) continue;
    const n = Math.floor(F.length / (detail > 1 ? 2.23 : 8.1));
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 0.5)) / n,
        y = hi + ((H - hi) * u) / F.length;
      const width = Math.min(0.83, (F.length / n) * 0.46);
      fbox(
        out,
        'trim',
        F,
        u - width * 0.5,
        u + width * 0.5,
        y - 0.12,
        y + Math.min(0.91, run.height * 0.19),
        -run.width * 0.44,
        0.064,
        warm,
      );
    }
  }
  for (const [i, side] of [sides[0], sides.at(-1)].entries()) {
    const [p, q, y, Y] = side,
      [a, b] = i ? [q, p] : [p, q];
    quad4(out, 'wall', point(a, y), point(b, y), point(b, Y), point(a, Y), rubble);
  }
}

function hip(out, v, tone, color) {
  const {
    roofBounds: [a, b, l, h],
    roofAxis,
    roofCross,
    roofOrigin,
    eave,
    rise,
  } = v;
  const M = (h + l) * 0.5;
  const fy = (p) => {
    const u = dot(p, roofOrigin, roofAxis),
      z = dot(p, roofOrigin, roofCross);
    return (
      eave +
      rise *
        Math.max(
          0,
          Math.min(
            1,
            1 - Math.abs(z - M) / ((h - l) * 0.5),
            Math.min(u - a, b - u) / ((b - a) * 0.15),
          ),
        )
    );
  };
  for (const [ring, ...holes] of v.roofParts) {
    if (!out.addCap('roof', 'metric:uv', ring, holes, fy, [0, 1, 0], (p) => p, color))
      throw Error('Roof clipping produced an empty surface');
  }
  const r = outwardRing(v.ring);
  for (const [i, p] of r.entries()) {
    const q = r[(i + 1) % r.length];
    const a = point(p, eave),
      b = point(q, eave),
      c = point(q, fy(q)),
      d = point(p, fy(p));
    if (c[1] > b[1] + 0.0001) tri(out, 'wall', a, b, c, tone);
    if (d[1] > a[1] + 0.0001) tri(out, 'wall', a, c, d, tone);
  }
}

function gate(out, v, detail) {
  const {
    roofOrigin,
    roofAxis,
    roofBounds: [a, b, l, h],
    base,
    grade,
    eave,
  } = v;
  const F = facade(roofOrigin, roofAxis);
  const u = (a + b) * 0.5,
    w = Math.min((b - a) * 0.25, 1.76),
    spring = grade + Math.min(2.9, (eave - grade) * 0.48);
  const sides = roundArch(w, detail > 1 ? 9 : 5).map(([x, y]) => [u + x, spring + y]);
  fbox(out, 'wall', F, a, u - w, base, eave, l, h, rubble);
  fbox(out, 'wall', F, u + w, b, base, eave, l, h, rubble);
  for (let i = 0; i < sides.length - 1; i++) {
    const [x, y] = sides[i],
      [X, Y] = sides[i + 1];
    quad4(out, 'wall', F.P(x, y, h), F.P(X, Y, h), F.P(X, eave, h), F.P(x, eave, h), rubble);
    quad4(out, 'wall', F.P(X, Y, l), F.P(x, y, l), F.P(x, eave, l), F.P(X, eave, l), rubble);
    quad4(out, 'trim', F.P(X, Y, h), F.P(x, y, h), F.P(x, y, l), F.P(X, Y, l), pale);
  }
  fbox(out, 'trim', F, a - 0.13, b + 0.13, eave - 0.15, eave + 0.12, l - 0.16, h + 0.16, pale);
}

function keep(out, v, detail, key) {
  const { ring, base, grade, eave, rise, kind } = v;
  const tone = kind === 'keep' ? pale : key === 'sasso_corbaro_castle' ? ash : rubble;
  if (kind === 'gate' && detail > 0) {
    gate(out, v, detail);
  } else {
    extrude(out, kind === 'trace' ? 'base' : 'wall', ring, base, eave, tone);
    if (rise) hip(out, v, tone, kind === 'keep' ? slate : clay);
  }
  if (!detail || kind === 'trace') return;
  const ordered = outwardRing(ring);
  for (const [i, p] of ordered.entries()) {
    const f = wallFace(p, ordered[(i + 1) % ordered.length]);
    if (f.length < 3.85) continue;
    const height = eave - grade;
    if (kind === 'keep' || kind === 'bastion' || kind === 'gate') {
      fbox(out, 'trim', f, 0.04, f.length - 0.04, eave - 0.59, eave - 0.19, -0.15, 0.17, pale);
      if (detail > 1 && kind !== 'gate') {
        for (const y of [grade + height * 0.41, grade + height * 0.74]) {
          opening(out, f, f.length * 0.49, y, 0.67, 1.39, {
            head: 'round',
            frame: pale,
            glass: shadow,
            frameWidth: 0.12,
            frameDepth: 0.16,
            sill: false,
          });
        }
      }
      if (!rise) {
        const count = Math.ceil(f.length / 2.6);
        for (let j = 0; j < count; j++) {
          const u = (f.length * (j + 0.5)) / count;
          fbox(out, 'trim', f, u - 0.34, u + 0.34, eave - 0.02, eave + 0.74, -0.28, 0.17, pale);
        }
      }
    } else {
      const n = Math.max(1, Math.round(f.length / (detail > 1 ? 4.51 : 8.2)));
      for (let j = 0; j < n; j++) {
        const u = (f.length * (j + 0.5)) / n;
        opening(out, f, u, grade + height * 0.44, 0.81, 1.35, {
          head: 'flat',
          frame: pale,
          glass: shadow,
          frameWidth: detail > 1 ? 0.09 : 0,
          sill: detail > 1,
        });
      }
    }
  }
}

export function buildCastle(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  for (const p of s.runs) if (detail || p.height > 3.15) wall(out, p, detail);
  for (const v of s.volumes) keep(out, v, detail, s.id);
}
