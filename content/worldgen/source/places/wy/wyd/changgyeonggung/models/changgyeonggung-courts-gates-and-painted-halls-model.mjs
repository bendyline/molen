/** Changgyeonggung's gates, corridors and halls in the mapped site's east/south frame, in metres. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  roof: { slot: 'roof', graph: 'tile_ceramic' },
  wood: { slot: 'door', graph: 'wood_plain' },
  plank: { slot: 'door', graph: 'wood_vertical' },
  paint: { slot: 'trim', graph: 'metal_painted' },
  granite: { slot: 'foundation', graph: 'stone_granite' },
  plaster: { slot: 'wall', graph: 'plaster_lime' },
};

const red = [0.5, 0.19, 0.13];
const plank = [0.45, 0.16, 0.11];
const green = [0.29, 0.51, 0.4];
const mint = [0.42, 0.53, 0.42];
const ochre = [0.72, 0.55, 0.31];
const shade = [0.17, 0.3, 0.24];
const paper = [0.68, 0.66, 0.55];
const lattice = [0.5, 0.37, 0.25];
const cream = [0.79, 0.74, 0.63];
const gray = [0.69, 0.68, 0.64];
const tile = [0.15, 0.18, 0.22];
const rib = [0.2, 0.23, 0.27];
const lime = [0.74, 0.73, 0.69];

const sum = (a, b) => a.reduce((total, v, i) => total + v * b[i], 0);

/** One flat face, turned so that it looks along `outward`. */
function face(out, slot, points, color, outward) {
  const normal = normalFor(points[0], points[1], points[2]);
  const p = sum(normal, outward) < 0 ? [...points].reverse() : points;
  const n = normalFor(p[0], p[1], p[2]);
  if (p.length === 3) out.addTriangle(slot, '', p, n, [], color);
  else out.addQuad(slot, '', p, n, [], color);
}

/** The two triangles of a bent quad, for roof fields whose corners rise. */
function bent(out, slot, [a, b, c, d], color, outward) {
  face(out, slot, [a, b, c], color, outward);
  face(out, slot, [a, c, d], color, outward);
}

/** A block of which only the seen faces are drawn: its sides, and the lid or the underside on request. */
function block(out, slot, [x0, x1], [y0, y1], [z0, z1], color, { lid = true, floor = false } = {}) {
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const middle = [(x0 + x1) / 2, (z0 + z1) / 2];
  ring.forEach(([px, pz], i) => {
    const [qx, qz] = ring[(i + 1) % 4];
    face(
      out,
      slot,
      [
        [px, y0, pz],
        [qx, y0, qz],
        [qx, y1, qz],
        [px, y1, pz],
      ],
      color,
      [(px + qx) / 2 - middle[0], 0, (pz + qz) / 2 - middle[1]],
    );
  });
  const level = (y) => ring.map(([x, z]) => [x, y, z]);
  if (lid) face(out, slot, level(y1), color, [0, 1, 0]);
  if (floor) face(out, slot, level(y0), color, [0, -1, 0]);
}

/** A local frame: +x along the front from left to right, +z towards the front. */
function frame(out, [cx, cz], angle, floor) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const point = ([x, y, z]) => [cx + x * c - z * s, y + floor, cz + x * s + z * c];
  const normal = ([x, y, z]) => [x * c - z * s, y, x * s + z * c];
  return {
    addQuad: (slot, r, p, n, uv, color) => out.addQuad(slot, r, p.map(point), normal(n), uv, color),
    addTriangle: (slot, r, p, n, uv, color) =>
      out.addTriangle(slot, r, p.map(point), normal(n), uv, color),
    addConvexPolygon: (slot, r, p, n, uv, color) =>
      out.addConvexPolygon(slot, r, p.map(point), normal(n), uv, color),
  };
}
/** The four sides of a w by d plan as frames whose +z looks outward: front, right, back, left. */
const sides = (out, w, d) =>
  [
    [0, d / 2, 0],
    [w / 2, 0, -Math.PI / 2],
    [0, -d / 2, Math.PI],
    [-w / 2, 0, Math.PI / 2],
  ].map(([x, z, angle]) => frame(out, [x, z], angle, 0));

const THICK = 0.18;
/** The share of the rise that a roof has reached at t, from the eave (0) to the ridge (1). */
const sag = (t) => t * (0.55 + 0.45 * t);

/** A row of round tiles, drawn as a low tent that follows the bent roof from the eave upwards. */
function roll(out, line, outward) {
  const [half, high] = [0.08, 0.1];
  for (let k = 1; k < line.length; k++) {
    const [p, q] = [line[k - 1], line[k]];
    const side = (n, x, y) => [n[0] + x, n[1] + y, n[2]];
    for (const x of [-half, half])
      face(out, 'roof', [side(p, x, 0), side(q, x, 0), side(q, 0, high), side(p, 0, high)], rib, [
        x,
        0.05,
        0,
      ]);
  }
  const [x, y, z] = line[0];
  face(
    out,
    'roof',
    [
      [x - half, y, z],
      [x + half, y, z],
      [x, y + high, z],
    ],
    rib,
    [0, 0, outward],
  );
}

/**
 * A tiled roof over a w by d outline whose eave lies level at the wall head; only the corners rise.
 * form: hipgable (a small gable over a hipped skirt), hipped, gable, or skirt (the lower roof of a
 * storey, open where the upper storey stands). The wall plan `inner` carries the soffit.
 */
function roof(
  out,
  w,
  d,
  eave,
  rise,
  level,
  form,
  { inner, lift = 0, ridge = true, hole, pale = false } = {},
) {
  if (form === 'gable') return gableRoof(out, w, d, eave, rise, level, inner);
  const [X, Z] = [w / 2, d / 2];
  const crest = form === 'hipped' ? Math.max(0.1, X - Z * 0.88) : Math.max(w * 0.16, X - d * 0.33);
  const gable = Math.min(d * 0.2, w * 0.13);
  const bend = form === 'hipgable' ? 0.62 : 1;
  const upper = (t) => {
    if (form === 'skirt') return [X + (hole[0] / 2 - X) * t, Z + (hole[1] / 2 - Z) * t];
    if (form === 'hipped') return [X + (crest - X) * t, Z * (1 - t)];
    return t <= bend
      ? [X + ((crest - X) * t) / bend, Z + ((gable - Z) * t) / bend]
      : [crest, (gable * (1 - t)) / (1 - bend)];
  };
  const steps =
    form === 'skirt'
      ? [
          [0, 1],
          [0, 1],
          [0, 0.5, 1],
          [0, 0.33, 0.67, 1],
        ][Math.min(level, 3)]
      : form === 'hipped'
        ? [
            [0, 1],
            [0, 1],
            [0, 0.35, 0.7, 1],
            [0, 0.2, 0.4, 0.6, 0.8, 1],
          ][Math.min(level, 3)]
        : [
            [0, 1],
            [0, bend, 1],
            [0, 0.3, bend, 1],
            [0, 0.2, 0.42, bend, 0.8, 1],
          ][Math.min(level, 3)];
  const across = [
    [0, 1],
    [0, 1],
    [0, 0.17, 0.83, 1],
    [0, 0.08, 0.2, 0.5, 0.8, 0.92, 1],
  ][Math.min(level, 3)];
  const turned = level >= 2 ? lift : 0;
  // The gates and throne halls carry ridges plastered with lime.
  const [ridgeSlot, ridgeColor] = pale ? ['plaster', lime] : ['roof', rib];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const rises = (nx, nz) => turned * Math.abs(nx * nz) ** 5;
  const [ix, iz] = inner.map((v) => v / 2 - 0.02);
  for (let side = 0; side < 4; side++) {
    const [a, b] = [corners[side], corners[(side + 1) % 4]];
    const end = side % 2 === 1;
    const along = (u) => a.map((v, i) => v + (b[i] - v) * u);
    const outward = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2];
    const at = (u, t) => {
      const [nx, nz] = along(u),
        [x, z] = upper(t);
      return [
        nx * x,
        eave + rise * sag(t) + rises(nx, nz) * Math.max(0, 1 - t / bend) ** 2,
        nz * z,
      ];
    };
    const last = end && form === 'hipgable' && level > 0 ? bend : 1;
    const rows = steps.filter((t) => t < last).concat(last);
    if (level === 0 && form === 'hipgable') {
      // The far level draws the small gable as a full hip.
      const p = [at(0, 0), at(1, 0), ...(end ? [] : [at(1, 1)]), at(end ? 1 : 0, 1)];
      face(out, 'roof', p, tile, [outward[0], 1, outward[2]]);
      continue;
    }
    for (let j = 1; j < across.length; j++) {
      const [u, v] = [across[j - 1], across[j]];
      for (let k = 1; k < rows.length; k++) {
        const [s, t] = [rows[k - 1], rows[k]];
        const quad = [at(u, s), at(v, s), at(v, t), at(u, t)];
        const up = [outward[0], 1, outward[2]];
        if (end && form === 'hipped' && t === 1)
          face(out, 'roof', [quad[0], quad[1], quad[2]], tile, up);
        else if (turned && k === 1 && (j === 1 || j === across.length - 1))
          bent(out, 'roof', j === 1 ? quad : [quad[1], quad[2], quad[3], quad[0]], tile, up);
        else face(out, 'roof', quad, tile, up);
      }
      if (level === 0) continue;
      const [p, q] = [at(u, 0), at(v, 0)];
      const [lowP, lowQ] = [p, q].map(([x, y, z]) => [x, y - THICK, z]);
      face(out, 'roof', [p, q, lowQ, lowP], rib, outward);
      // The soffit runs from the rim to the wall head.
      const inside = (n) => [n[0] * ix, eave - THICK, n[1] * iz];
      const soffit = [lowP, lowQ, inside(along(v)), inside(along(u))];
      if (turned && (j === 1 || j === across.length - 1))
        bent(
          out,
          'paint',
          j === 1 ? soffit : [soffit[1], soffit[2], soffit[3], soffit[0]],
          mint,
          [0, -1, 0],
        );
      else face(out, 'paint', soffit, mint, [0, -1, 0]);
    }
    if (last < 1) {
      // The gable follows the bent roof line up to the ridge and down again.
      const verge = steps.filter((t) => t >= bend);
      const line = [
        ...verge.map((t) => at(0, t)),
        ...verge
          .slice(0, -1)
          .reverse()
          .map((t) => at(1, t)),
      ];
      for (let k = 1; k < line.length; k++)
        face(out, 'plank', [at(0.5, bend), line[k - 1], line[k]], plank, outward);
    }
    if (level >= 2 && form !== 'skirt') {
      const curve = steps.filter((t) => t <= bend);
      for (let k = 1; k < curve.length; k++)
        beam(out, ridgeSlot, at(0, curve[k - 1]), at(0, curve[k]), 0.3, 0.34, ridgeColor);
      if (form === 'hipgable' && !end)
        for (const u of [0, 1]) beam(out, ridgeSlot, at(u, bend), at(u, 1), 0.28, 0.32, ridgeColor);
    }
    if (level >= 2 && form === 'skirt')
      for (let k = 1; k < steps.length; k++)
        beam(out, ridgeSlot, at(0, steps[k - 1]), at(0, steps[k]), 0.3, 0.34, ridgeColor);
    if (level >= 3 && !end) {
      const rolls = Math.min(90, Math.floor(w / (level === 4 ? 0.5 : 1)));
      for (let i = 1; i < rolls; i++)
        roll(
          out,
          rows.map((t) => at(i / rolls, t)),
          outward[2],
        );
    }
  }
  if (level > 0 && form !== 'skirt')
    face(
      out,
      'paint',
      [
        [-ix, eave - THICK, -iz],
        [ix, eave - THICK, -iz],
        [ix, eave - THICK, iz],
        [-ix, eave - THICK, iz],
      ],
      mint,
      [0, -1, 0],
    );
  if (level === 0)
    face(
      out,
      'roof',
      corners.map(([x, z]) => [x * X, eave, z * Z]),
      tile,
      [0, -1, 0],
    );
  if (level >= 2 && ridge && form !== 'skirt') ridgeBeam(out, crest, eave + rise, level, pale);
}

function ridgeBeam(out, half, y, level, pale = false) {
  const [slot, color] = pale ? ['plaster', lime] : ['roof', rib];
  block(out, slot, [-half - 0.12, half + 0.12], [y - 0.12, y + 0.34], [-0.17, 0.17], color);
  if (level >= 3)
    for (const sign of [-1, 1])
      block(
        out,
        'roof',
        [sign * (half - 0.2) - 0.22, sign * (half - 0.2) + 0.22],
        [y + 0.3, y + 0.72],
        [-0.14, 0.14],
        rib,
      );
}

/** A gabled roof along x. The gable walls stand back from the verges and close the roof space. */
function gableRoof(out, w, d, eave, rise, level, inner) {
  const [X, Z] = [w / 2, d / 2];
  const steps = [
    [0, 1],
    [0, 1],
    [0, 0.5, 1],
    [0, 0.33, 0.67, 1],
  ][Math.min(level, 3)];
  const at = (x, t, z) => [x, eave + rise * sag(t), z * Z * (1 - t)];
  const wall = level >= 2 ? Math.min(X - 0.05, inner[0] / 2 + 0.05) : X;
  for (const z of [-1, 1]) {
    for (let k = 1; k < steps.length; k++) {
      const [s, t] = [steps[k - 1], steps[k]];
      face(out, 'roof', [at(-X, s, z), at(X, s, z), at(X, t, z), at(-X, t, z)], tile, [0, 1, z]);
      if (level >= 2)
        for (const x of [-1, 1]) {
          const low = (p) => [p[0], p[1] - THICK, p[2]];
          const [p, q] = [at(x * X, s, z), at(x * X, t, z)];
          const [r, v] = [at(x * wall, s, z), at(x * wall, t, z)];
          face(out, 'roof', [p, q, low(q), low(p)], rib, [x, 0, 0]);
          face(out, 'paint', [low(p), low(q), low(v), low(r)], mint, [0, -1, 0]);
        }
    }
    if (level > 0)
      face(
        out,
        'roof',
        [
          [-X, eave - THICK, z * Z],
          [X, eave - THICK, z * Z],
          [X, eave, z * Z],
          [-X, eave, z * Z],
        ],
        rib,
        [0, 0, z],
      );
    if (level >= 3) {
      const rolls = Math.min(140, Math.floor(w / (level === 4 ? 0.5 : 1.2)));
      for (let i = 1; i < rolls; i++) {
        const x = w * (i / rolls - 0.5);
        roll(
          out,
          steps.map((t) => at(x, t, z)),
          z,
        );
      }
    }
  }
  const base = eave - (level > 0 ? THICK : 0);
  for (const x of [-1, 1]) {
    // The gable wall follows the roof line from eave to ridge and down again.
    const line = steps.map((t) => at(x * wall, t, 1));
    const foot = [x * wall, base, 0];
    const profile = [
      [x * wall, base, Z],
      ...line,
      ...line
        .slice(0, -1)
        .reverse()
        .map(([a, y, z]) => [a, y, -z]),
      [x * wall, base, -Z],
    ];
    for (let i = 1; i < profile.length; i++)
      if (level > 0 || (i > 1 && i < profile.length - 1))
        face(out, 'plank', [foot, profile[i - 1], profile[i]], plank, [x, 0, 0]);
  }
  face(
    out,
    level > 0 ? 'paint' : 'roof',
    [
      [-wall, base, -Z],
      [wall, base, -Z],
      [wall, base, Z],
      [-wall, base, Z],
    ],
    level > 0 ? mint : tile,
    [0, -1, 0],
  );
  if (level >= 2) ridgeBeam(out, X - 0.1, eave + rise, Math.min(level, 2));
}

function post(out, x, y0, z, r, y1, level, stone = true) {
  if (level < 2) {
    block(out, 'wood', [x - r, x + r], [y0, y1], [z - r, z + r], red, { lid: false });
    return;
  }
  const n = level >= 3 ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => (2 * Math.PI * k) / n);
    const [p, q] = [a, b].map((v) => [x + r * Math.cos(v), z + r * Math.sin(v)]);
    face(
      out,
      'wood',
      [
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
      ],
      red,
      [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)],
    );
  }
  if (stone && level >= 3)
    block(
      out,
      'granite',
      [x - r * 1.5, x + r * 1.5],
      [y0, y0 + 0.16],
      [z - r * 1.5, z + r * 1.5],
      gray,
    );
}

const plate = (out, slot, [x0, x1], [y0, y1], z, color, away = 1) =>
  face(
    out,
    slot,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    color,
    [0, 0, away],
  );

/** One closed bay seen from outside, on the plane z = 0 of its side. */
function panel(out, x, half, y, h, type, level) {
  const [a, b] = [x - half, x + half];
  if (type === 'plank') {
    // Red boarding between frames, as on the backs of the corridors.
    plate(out, 'plank', [a, b], [y + 0.12, y + h * 0.88], 0.03, plank);
    if (level >= 3) {
      plate(out, 'wood', [a, b], [y + h * 0.44, y + h * 0.49], 0.05, red);
      plate(out, 'wood', [x - 0.06, x + 0.06], [y + 0.12, y + h * 0.88], 0.045, red);
    }
    return;
  }
  if (type === 'wall') {
    plate(out, 'plaster', [a, b], [y + 0.5, y + h * 0.88], 0.03, cream);
    plate(out, 'granite', [a, b], [y, y + 0.5], 0.05, gray);
    return;
  }
  // Doors or windows with paper behind the lattice.
  const sill = type === 'window' ? 0.36 : 0.2;
  plate(out, 'wood', [a, b], [y + 0.12, y + h * 0.88], 0.03, lattice);
  plate(out, 'plaster', [a + 0.1, b - 0.1], [y + h * sill, y + h * 0.84], 0.045, paper);
  if (level < 3) {
    if (level === 2)
      plate(out, 'wood', [x - 0.05, x + 0.05], [y + h * sill, y + h * 0.84], 0.06, lattice);
    return;
  }
  const leaves = Math.max(2, Math.round((half * 2) / 0.95));
  for (let i = 0; i <= leaves; i++) {
    const u = a + ((b - a) * i) / leaves;
    plate(out, 'wood', [u - 0.05, u + 0.05], [y + 0.12, y + h * 0.88], 0.065, lattice);
  }
  for (let i = 0; i < leaves * 3; i++) {
    if (i % 3 === 0) continue;
    const u = a + ((b - a) * i) / (leaves * 3);
    plate(out, 'wood', [u - 0.014, u + 0.014], [y + h * sill, y + h * 0.84], 0.055, lattice);
  }
  for (let j = 1; j < 5; j++) {
    const v = y + h * (sill + ((0.84 - sill) * j) / 5);
    plate(out, 'wood', [a, b], [v - 0.014, v + 0.014], 0.055, lattice);
  }
}

/** Posts, beams and bays of one side; `length` runs along x and `out` looks outward along +z. */
function colonnade(
  out,
  length,
  y,
  h,
  types,
  r,
  level,
  { brackets = 0, flat = false, stone = true } = {},
) {
  const n = types.length,
    step = length / n;
  for (let i = 0; i < n; i++) {
    const x = step * (i + 0.5 - n / 2);
    if (types[i] === 'open' || types[i] === 'none') continue;
    if (level >= 2) panel(out, x, step / 2 - r, y, h - brackets, types[i], level);
  }
  if (types.every((type) => type === 'none')) return;
  // Great halls and gates carry a band of brackets between the beam and the eave.
  const head = y + h - brackets;
  const deep = 0.16;
  block(
    out,
    'paint',
    [-length / 2 - 0.2, length / 2 + 0.2],
    [head - 0.42, level < 2 ? y + h : head],
    [-deep, deep],
    green,
    { lid: level >= 2, floor: true },
  );
  if (level >= 3)
    block(
      out,
      'paint',
      [-length / 2 - 0.15, length / 2 + 0.15],
      [head - 0.56, head - 0.42],
      [-0.11, 0.11],
      ochre,
      {
        lid: false,
        floor: true,
      },
    );
  for (let i = 0; i <= n; i++) {
    const x = step * (i - n / 2);
    if (level < 2 && !types.includes('open')) continue;
    if (flat && level === 2) {
      // The street level shows the posts of a boarded back as strips.
      const [a, b] = [x - r, x + r].map((v) => Math.min(length / 2, Math.max(-length / 2, v)));
      plate(out, 'wood', [a, b], [y, head - 0.2], 0.12, red);
      continue;
    }
    post(out, x, y, 0, r, head - 0.2, level, stone);
    if (level >= 3)
      block(
        out,
        'paint',
        [x - r * 1.5, x + r * 1.5],
        [head - 0.3, head - 0.02],
        [0.1, 0.42],
        mint,
        {
          lid: false,
          floor: true,
        },
      );
  }
  if (brackets && level >= 2)
    block(out, 'paint', [-length / 2 - 0.1, length / 2 + 0.1], [head, y + h], [-0.1, 0.1], shade, {
      lid: false,
    });
  if (brackets && level >= 3) {
    // Two rows of arms, the upper one reaching further out.
    const count = Math.max(n * 2, Math.floor(length / 1.3));
    for (let i = 0; i < count; i++) {
      const x = length * ((i + 0.5) / count - 0.5);
      for (const [low, high, reach, half] of [
        [0.06, 0.5, 0.55, 0.32],
        [0.5, 0.94, 1.1, 0.12],
      ])
        block(
          out,
          'paint',
          [x - half, x + half],
          [head + brackets * low, head + brackets * high],
          [0.1, reach],
          (i + (low > 0.1 ? 1 : 0)) % 2 ? green : ochre,
          { lid: low < 0.1, floor: true },
        );
    }
  }
}

/** A flight of steps down from y = top along +z, starting at z. */
function stair(out, x, z, w, top, drop, level) {
  const count = level < 2 ? 2 : Math.max(2, Math.round(drop / (level === 2 ? 0.34 : 0.2)));
  const run = Math.max(0.36, (drop / count) * 1.55);
  for (let i = 0; i < count; i++) {
    const y = top - (drop * (i + 1)) / (count + 1);
    block(
      out,
      'granite',
      [x - w / 2, x + w / 2],
      [top - drop - 0.35, y],
      [z + run * i - 0.05, z + run * (i + 1)],
      gray,
    );
  }
  return run * count;
}

/** The stone bases of a part: its own plinth and, in front of the great halls, their terraces. */
function stage(out, part, w, d, level) {
  const bottom = part.bottom - part.floor;
  block(out, 'granite', [-w / 2, w / 2], [bottom, 0], [-d / 2, d / 2], gray);
  if (level === 0 && !part.terraces) return;
  let edge = d / 2;
  let foot = 0;
  for (const { width, front, top } of part.terraces ?? []) {
    block(out, 'granite', [-width / 2, width / 2], [bottom, top], [-d / 2 - 0.6, front], gray);
    if (level > 0)
      for (const x of part.flights ?? [0])
        stair(out, x, edge, x === 0 ? 4.6 : 2.4, foot, foot - top, level);
    edge = front;
    foot = top;
  }
  if (level === 0) return;
  const [front = 0, back = 0] = part.steps ?? [];
  if (front > foot * -1 + 0.12)
    for (const x of part.flights ?? [0])
      stair(
        out,
        x,
        edge,
        Math.min(w * 0.4, part.flights ? (x === 0 ? 4.6 : 2.4) : 5),
        foot,
        front + foot,
        level,
      );
  if (back > 0.12)
    stair(frame(out, [0, 0], Math.PI, 0), 0, d / 2, Math.min(w * 0.4, 5), 0, back, level);
}

const fill = (n, type) => Array.from({ length: n }, () => type);

/** A closed hall under a hipped and gabled roof. */
function hall(out, b, p, level) {
  const local = frame(out, p.center, p.angle, p.floor);
  const [w, d] = [p.width - 2 * b.eaves, p.depth - 2 * b.eaves];
  stage(local, p, w + 1.7, d + 1.7, level);
  const h = b.story;
  block(local, 'wood', [-w / 2, w / 2], [0, h], [-d / 2, d / 2], red, { lid: false });
  if (level > 0) {
    const front = b.front ?? fill(b.bays, 'door');
    const flank = b.flanks ?? 3;
    const kinds = [
      front,
      fill(flank, b.flank ?? 'window'),
      fill(b.bays, 'window'),
      fill(flank, b.flank ?? 'window'),
    ];
    sides(local, w, d).forEach((side, k) =>
      colonnade(side, k % 2 ? d : w, 0, h, kinds[k], b.post ?? 0.2, level, {
        brackets: b.brackets,
      }),
    );
  }
  roof(local, p.width, p.depth, h + THICK, p.depth * 0.27, level, b.roof ?? 'hipgable', {
    inner: [w, d],
    lift: b.lift ?? 0.55,
    pale: b.pale,
    ridge: b.ridge !== false,
  });
}

/** An open pavilion or covered walk: posts on a stone floor. */
function pavilion(out, b, p, level) {
  const local = frame(out, p.center, p.angle, p.floor);
  const [w, d] = [p.width - 2 * b.eaves, p.depth - 2 * b.eaves];
  stage(local, p, w + 1.4, d + 1.4, level);
  sides(local, w, d).forEach((side, k) => {
    const n = k % 2 ? (b.flanks ?? 3) : b.bays;
    const ends = b.open === 'ends' && k % 2;
    if (level === 0) {
      if (k % 2 === 0) for (const x of [-0.5, 0.5]) post(side, x * w, 0, 0, 0.2, b.story, 0);
    } else colonnade(side, k % 2 ? d : w, 0, b.story, fill(ends ? 1 : n, 'open'), 0.17, level);
  });
  roof(
    local,
    p.width,
    p.depth,
    b.story + THICK,
    p.depth * (b.roof === 'gable' ? 0.25 : 0.29),
    level,
    b.roof ?? 'hipgable',
    {
      inner: [w, d],
      lift: b.lift ?? 0.5,
    },
  );
}

/** A corridor two bays deep: boarded towards the outside, open towards its court (+z). */
function corridor(out, b, p, level) {
  const local = frame(out, p.center, p.angle, p.floor);
  const [w, d] = [p.width - 0.9, p.depth - 2 * b.eaves];
  const h = b.story;
  const plinth = d / 2 + 0.55;
  block(
    local,
    'granite',
    [-w / 2 - 0.3, w / 2 + 0.3],
    [p.bottom - p.floor, 0],
    [-plinth, plinth],
    gray,
  );
  // The boarded wall at the back and the two end walls, each with a face to both sides.
  const back = -d / 2;
  // The far level draws the rear half as one body.
  const rear = level === 0 ? 0 : back + 0.09;
  block(local, 'plank', [-w / 2, w / 2], [0, h], [back - 0.09, rear], plank, { lid: false });
  if (level > 0)
    for (const x of [-1, 1])
      block(
        local,
        'plank',
        [(x * w) / 2 - 0.09, (x * w) / 2 + 0.09],
        [0, h],
        [back, d / 2],
        plank,
        {
          lid: false,
        },
      );
  const bays = Math.max(1, Math.round(w / b.bay));
  if (level > 0) {
    const n = level === 1 ? Math.max(1, Math.round(bays / 3)) : bays;
    const [front, , behind] = sides(local, w, d);
    colonnade(front, w, 0, h, fill(n, 'open'), 0.17, level);
    if (level >= 2) {
      colonnade(behind, w, 0, h, fill(n, 'plank'), 0.13, level, { flat: true });
      if (d > 4.5)
        for (let i = 0; i <= n; i++) post(local, w * (i / n - 0.5), 0, 0, 0.15, h, level);
    }
  }
  roof(local, p.width, p.depth, h + THICK, p.depth * 0.25, level, 'gable', { inner: [w, d] });
}

/** A gate one storey high, or two in the case of Honghwamun: posts, door leaves and a passage. */
function gate(out, b, p, level) {
  const local = frame(out, p.center, p.angle, p.floor);
  const [w, d] = [p.width - 2 * b.eaves, p.depth - 2 * b.eaves];
  const h = b.story;
  stage(local, p, w + 1.3, d + 1.6, level);
  // Closed end walls carry the roof at every level; the passage stays open.
  for (const x of [-1, 1])
    block(
      local,
      'plank',
      [(x * w) / 2 - 0.12, (x * w) / 2 + 0.12],
      [0, level === 0 ? h : h - (b.brackets ?? 0)],
      [-d / 2, d / 2],
      plank,
      { lid: false },
    );
  const step = w / b.bays;
  const passages = b.passages ?? b.bays;
  const lowered = h * 0.72;
  // The door plane stands in the middle: a boarded panel over the leaves, walls in the closed bays.
  if (level > 0)
    block(local, 'plank', [-w / 2, w / 2], [lowered, h], [-0.08, 0.08], red, {
      lid: false,
      floor: true,
    });
  for (let i = 0; i < b.bays; i++) {
    const x = step * (i + 0.5 - b.bays / 2);
    if (Math.abs(i - (b.bays - 1) / 2) > passages / 2) {
      block(local, 'plank', [x - step / 2, x + step / 2], [0, lowered], [-0.08, 0.08], plank, {
        lid: false,
      });
      continue;
    }
    if (level >= 2)
      for (const s of [-1, 1]) {
        const hinge = x + s * (step / 2 - 0.2);
        block(
          local,
          'plank',
          [hinge - 0.05, hinge + 0.05],
          [0.1, lowered - 0.02],
          [-step * 0.4, -0.1],
          plank,
          {
            floor: true,
          },
        );
      }
  }
  if (level > 0) {
    const [front, right, rear, left] = sides(local, w, d);
    for (const side of [front, rear])
      colonnade(side, w, 0, h, fill(b.bays, 'open'), b.post ?? 0.2, level, {
        brackets: b.brackets,
      });
    for (const side of [right, left])
      colonnade(side, d, 0, h, fill(2, 'plank'), 0.16, level, {
        brackets: b.brackets,
        flat: true,
      });
    if (level >= 2)
      for (let i = 0; i <= b.bays; i++) post(local, step * (i - b.bays / 2), 0, 0, 0.19, h, level);
  }
  if (!b.upper) {
    roof(local, p.width, p.depth, h + THICK, p.depth * 0.27, level, b.roof ?? 'hipgable', {
      inner: [w, d],
      lift: b.lift ?? 0.45,
      pale: b.pale,
    });
    return;
  }
  // The upper storey stands back over a skirt roof and carries a hipped roof of its own.
  const [uw, ud] = [w * 0.78, d * 0.64];
  const slope = p.depth * 0.15;
  const head = h + THICK + slope + b.upper;
  roof(local, p.width, p.depth, h + THICK, slope, level, 'skirt', {
    inner: [w, d],
    lift: b.lift ?? 0.55,
    pale: b.pale,
    hole: [uw, ud],
  });
  if (level > 0)
    face(
      local,
      'paint',
      [
        [-w / 2, h, -d / 2],
        [w / 2, h, -d / 2],
        [w / 2, h, d / 2],
        [-w / 2, h, d / 2],
      ],
      mint,
      [0, -1, 0],
    );
  const upperStorey = frame(local, [0, 0], 0, h + THICK + slope - 0.35);
  const tall = b.upper + 0.35;
  block(upperStorey, 'wood', [-uw / 2, uw / 2], [0, tall], [-ud / 2, ud / 2], red, { lid: false });
  if (level > 0)
    sides(upperStorey, uw, ud).forEach((side, k) =>
      colonnade(
        side,
        k % 2 ? ud : uw,
        0.3,
        tall - 0.3,
        fill(k % 2 ? 2 : b.bays, 'plank'),
        0.17,
        level,
        { brackets: b.brackets, stone: false },
      ),
    );
  roof(local, p.width * 0.84, p.depth * 0.8, head + THICK, p.depth * 0.27, level, 'hipped', {
    inner: [uw, ud],
    lift: b.lift ?? 0.55,
    pale: b.pale,
  });
}

/** The palace wall beside the main gate: stone courses under a tiled coping. */
function curtain(out, b, p, level) {
  const local = frame(out, p.center, p.angle, p.floor);
  const half = 0.55;
  block(
    local,
    'granite',
    [-p.width / 2, p.width / 2],
    [p.bottom - p.floor, b.story],
    [-half, half],
    gray,
    {
      lid: false,
    },
  );
  if (level >= 3)
    for (const z of [-1, 1])
      for (let j = 1; j < 6; j++)
        plate(
          local,
          'plaster',
          [-p.width / 2, p.width / 2],
          [j * 0.42 - 0.025, j * 0.42 + 0.025],
          z * (half + 0.012),
          cream,
          z,
        );
  roof(
    local,
    p.width,
    Math.min(p.depth, 1.9),
    b.story + (level > 0 ? THICK : 0),
    0.62,
    Math.min(level, 1),
    'gable',
    {
      inner: [p.width, half * 2],
    },
  );
}

const makers = { hall, pavilion, corridor, gate, curtain };
function build(out, level) {
  for (const building of site.buildings)
    for (const part of building.parts) makers[building.style](out, building, part, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = (out) => build(out, 4);
