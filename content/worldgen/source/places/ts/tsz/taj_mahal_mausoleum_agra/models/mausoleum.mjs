import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../native-map.json' with { type: 'json' };

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.74 },
  parapet: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.89 },
  seam: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.78 },
  grille: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
  door: { slot: 'door', graph: 'wood_weatherboard', roughness: 0.92 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.35 },
};
const colors = Object.fromEntries(
  Object.entries({
    ivory: 'efebe0',
    shaded: 'c7c1ae',
    stone: 'd8d0bf',
    edge: 'f3efe5',
    floor: 'e6e0d4',
    joint: '716d61',
    inlay: '50453a',
    opening: '68604e',
    grill: '9b8570',
    wood: '574234',
    gold: 'a98943',
    coral: '9d624f',
  }).map(([k, v]) => [k, rgb(v)]),
);
const foot = plan.outline.slice(0, -1),
  body = outwardRing(plan.body);
const yBase = 4.8,
  yTop = 31.35;
const revolve = (out, s, c, profile, n, col, options) =>
  lathe(
    out,
    s,
    c,
    profile.map(([y, r]) => [y, r, r]),
    n,
    col,
    options,
  );
const project = (x, z) => [
  x * plan.xaxis[0] + z * plan.zaxis[0],
  x * plan.xaxis[1] + z * plan.zaxis[1],
];

function platform(out, lod) {
  const shell = withFootprintCaps(out);
  extrude(shell, 'parapet', foot, -2.6, lod === 0 ? yBase : yBase - 0.38, colors.stone, {
    topColor: colors.floor,
  });
  if (lod >= 1) {
    extrude(shell, 'marble', foot, yBase - 0.41, yBase, colors.ivory, { topColor: colors.floor });
    const rim = outwardRing(foot);
    for (let i = 0; i < rim.length; i++) {
      const f = wallFace(rim[i], rim[(i + 1) % rim.length]);
      if (f.length < 14) continue;
      for (const [a, b] of [
        [1.25, 1.49],
        [3.31, 3.51],
      ])
        fbox(out, 'seam', f, 0.11, f.length - 0.11, a, b, 0.002, 0.022, colors.stone);
      if (lod < 2) continue;
      const n = Math.floor(f.length / 4.5);
      for (let j = 0; j < n; j++) {
        const x = (f.length * (j + 0.5)) / n;
        fbox(out, 'parapet', f, x - 0.8, x + 0.8, 1.82, 2.71, 0.004, 0.029, colors.shaded);
        fbox(out, 'marble', f, x - 0.72, x + 0.72, 1.93, 2.61, 0.022, 0.044, colors.floor);
      }
    }
  }
}

function archPath(u, spring, w, rise, count) {
  return pointedArch(w * 0.5, rise, count).map(([x, y]) => [u + x, spring + y]);
}
function archFill(out, slot, F, arc, bottom, depth, tone) {
  const path = [[arc[0][0], bottom], ...arc, [arc.at(-1)[0], bottom]];
  for (let j = 1; j < path.length - 1; j++)
    tri(
      out,
      slot,
      F.P(...path[0], depth),
      F.P(...path[j + 1], depth),
      F.P(...path[j], depth),
      tone,
    );
}
function vault(out, f, a, b, half, low, spring, head, depth, lod) {
  const u = (a + b) * 0.5;
  const arch = archPath(u, spring, half * 2, head, [2, 4, 6, 9][lod]);
  const base = [u - half, low],
    end = [u + half, low];
  fbox(out, 'marble', f, a, base[0], low, yTop, -0.25, 0, colors.ivory);
  fbox(out, 'marble', f, end[0], b, low, yTop, -0.25, 0, colors.ivory);
  for (let j = 1; j < arch.length; j++) {
    const [u1, y1] = arch[j - 1],
      [u2, y2] = arch[j];
    quad4(
      out,
      'marble',
      f.P(u1, y1, 0),
      f.P(u2, y2, 0),
      f.P(u2, yTop, 0),
      f.P(u1, yTop, 0),
      colors.ivory,
    );
  }
  const reveal = [base, ...arch, end];
  for (let j = 1; j < reveal.length; j++) {
    const A = reveal[j - 1],
      B = reveal[j];
    quad4(
      out,
      'marble',
      f.P(...B, 0),
      f.P(...A, 0),
      f.P(...A, -depth),
      f.P(...B, -depth),
      colors.shaded,
    );
  }
  archFill(out, 'grille', f, arch, low, -depth, colors.opening);
  quad4(
    out,
    'parapet',
    f.P(...base, 0),
    f.P(...end, 0),
    f.P(...end, -depth),
    f.P(...base, -depth),
    colors.floor,
  );
  return reveal;
}
function border(out, f, a, b, y0, y1, d, w, tone, slot = 'marble') {
  const pts = [
    [a, y0],
    [a, y1],
    [b, y1],
    [b, y0],
  ].map(([u, y]) => f.P(u, y, d));
  beamPath(out, slot, pts, w, w * 0.64, tone);
}
function grille(out, f, u, y, w, h, depth, lod) {
  const side = lod === 3 ? 5 : 3;
  for (let i = 1; i < side; i++) {
    const x = u - w * 0.5 + (w * i) / side;
    beam(out, 'grille', f.P(x, y, depth), f.P(x, y + h * 0.83, depth), 0.041, 0.048, colors.grill);
  }
  for (let i = 1; i < side; i++) {
    const d = y + ((h * i) / side) * 0.72;
    beam(
      out,
      'grille',
      f.P(u - w * 0.5, d, depth),
      f.P(u + w * 0.5, d, depth),
      0.045,
      0.05,
      colors.grill,
    );
  }
}
function archWindow(out, f, u, y, w, h, lod) {
  if (lod < 2) {
    archFill(
      out,
      'grille',
      f,
      archPath(u, y + h - w * 0.61, w, w * 0.61, 3),
      y,
      0.025,
      colors.opening,
    );
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'pointed',
    rise: w * 0.61,
    d: 0.06,
    glassSlot: 'grille',
    frameSlot: 'marble',
    glass: colors.opening,
    frame: colors.edge,
    frameWidth: lod === 3 ? 0.19 : 0,
    frameDepth: 0.36,
    sill: false,
  });
  if (lod >= 2) {
    grille(out, f, u, y + 0.04, w * 0.9, h, 0.13, lod);
    border(
      out,
      f,
      u - w * 0.63,
      u + w * 0.63,
      y - 0.31,
      y + h + 0.47,
      0.091,
      0.076,
      colors.inlay,
      'seam',
    );
  }
}

function tomb(out, lod) {
  if (lod === 0) {
    extrude(withFootprintCaps(out), 'marble', plan.body, yBase, yTop + 0.18, colors.ivory);
    for (let i = 0; i < body.length; i++) {
      const f = wallFace(body[i], body[(i + 1) % body.length]);
      if (f.length > 33)
        archFill(
          out,
          'grille',
          f,
          archPath(f.length * 0.5, 18.8, 13.14, 7.12, 2),
          yBase,
          0.02,
          colors.shaded,
        );
    }
    return;
  }
  for (let i = 0; i < body.length; i++) {
    const f = wallFace(body[i], body[(i + 1) % body.length]);
    const mid = f.length * 0.5,
      principal = f.length > 33;
    if (principal) {
      const reveal = vault(out, f, 0, f.length, 6.84, yBase, 18.8, 7.12, 3.38, lod);
      if (lod > 1)
        border(out, f, mid - 8.07, mid + 8.07, yBase + 0.13, 28.72, 0.213, 0.34, colors.edge);
      if (lod >= 2) {
        const path = reveal.map(([u, y]) => f.P(u, y, 0.265));
        beamPath(out, 'marble', path, 0.24, 0.19, colors.edge);
        border(
          out,
          f,
          mid - 7.65,
          mid + 7.65,
          yBase + 0.31,
          28.24,
          0.249,
          0.133,
          colors.inlay,
          'seam',
        );
        border(
          out,
          f,
          mid - 8.38,
          mid + 8.38,
          yBase + 0.09,
          29.27,
          0.17,
          0.089,
          colors.stone,
          'seam',
        );
        fbox(out, 'door', f, mid - 1.75, mid + 1.75, 5.08, 10.4, -3.397, -3.31, colors.wood);
        fbox(out, 'seam', f, mid - 0.18, mid + 0.18, 5.12, 10.35, -3.31, -3.26, colors.inlay);
        const transom = archPath(mid, 15.16, 3.18, 1.7, 5);
        archFill(out, 'grille', f, transom, 12.24, -3.27, colors.opening);
        grille(out, f, mid, 12.25, 2.7, 3.04, -3.22, lod);
      }
      for (const sign of [-1, 1]) {
        const u = mid + sign * 13.16;
        for (const y of [7.86, 18.08]) archWindow(out, f, u, y, 4.03, 7.56, lod);
      }
    } else {
      fbox(out, 'marble', f, 0, f.length, yBase, yTop, -0.24, 0, colors.ivory);
      if (lod >= 1) for (const y of [8.36, 18.47]) archWindow(out, f, mid, y, 3.57, 7.38, lod);
    }
    if (lod >= 1) {
      fbox(out, 'marble', f, 0, f.length, 29.48, 30.09, -0.08, 0.19, colors.edge);
      fbox(out, 'seam', f, 0, f.length, 30.09, 30.2, -0.05, 0.196, colors.stone);
      if (lod >= 2) {
        for (const u of [0.37, f.length - 0.37])
          fbox(out, 'seam', f, u - 0.079, u + 0.079, yBase + 0.02, 29.48, 0.02, 0.07, colors.inlay);
      }
    }
  }
  extrude(withFootprintCaps(out), 'marble', plan.body, yTop - 0.04, yTop + 0.18, colors.edge);
}

function lotus(out, center, y, r, scaled, lod) {
  if (lod < 2) return;
  const n = lod === 2 ? 12 : 18;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      d = (0.34 * Math.PI) / n;
    const p = (s, t, v) => [center[0] + s * Math.cos(a + t), v, center[1] + s * Math.sin(a + t)];
    const low = p(r * 0.95, -d, y),
      right = p(r * 0.95, d, y),
      top = p(r * 0.47, 0, y + scaled);
    const core = p(r * 1.05, 0, y + 0.17);
    tri(out, 'marble', low, core, top, colors.edge);
    tri(out, 'marble', core, right, top, colors.ivory);
  }
}
function finial(out, center, y, size, lod) {
  const p =
    lod < 2
      ? [
          [0, 0.25],
          [3.4, 0.28],
          [7.6, 0],
        ]
      : [
          [0, 0.53],
          [0.86, 0.81],
          [1.22, 0.57],
          [2.04, 0.23],
          [3.35, 0.46],
          [3.66, 0.24],
          [4.34, 0.19],
          [5.37, 0.44],
          [5.72, 0.3],
          [6.5, 0.14],
          [7.6, 0],
        ];
  revolve(
    out,
    'bronze',
    center,
    p.map(([dy, r]) => [y + dy * size, r * size]),
    lod < 2 ? 6 : 10,
    colors.gold,
  );
}
function mainDome(out, lod) {
  const c = project(0, 0);
  const dr = [
    [31.5, 12.54],
    [32.78, 12.54],
    [33.27, 12.13],
    [39.92, 12.13],
    [40.56, 12.35],
  ];
  const b = [
    [40.56, 12.35],
    [42.91, 14.52],
    [45.56, 16.24],
    [48.74, 16.88],
    [52.39, 16.24],
    [55.19, 14.6],
    [57.77, 11.94],
    [60.32, 8.86],
    [62.63, 5.46],
    [64.34, 2.81],
    [65.42, 1.08],
  ];
  let dome =
    lod === 0
      ? b.filter((_, i) => [0, 2, 3, 6, 9, 10].includes(i))
      : lod === 1
        ? b.filter((_, i) => i !== 2 && i !== 6 && i !== 8)
        : b;
  if (lod === 3) {
    const smooth = (a, b, c, d, t) =>
      0.5 *
      (2 * b +
        (-a + c) * t +
        (2 * a - 5 * b + 4 * c - d) * t * t +
        (-a + 3 * b - 3 * c + d) * t * t * t);
    dome = b.slice(0, -1).flatMap(([y, r], i) => {
      const [h, s] = b[i + 1];
      return [0, 1 / 3, 2 / 3].map((t) => [
        y + (h - y) * t,
        smooth(b[Math.max(i - 1, 0)][1], r, s, b[Math.min(i + 2, b.length - 1)][1], t),
      ]);
    });
    dome.push(b.at(-1));
  }
  revolve(
    out,
    'marble',
    c,
    lod === 0
      ? [
          [31.5, 12.54],
          [40.56, 12.35],
        ]
      : dr,
    [12, 16, 30, 64][lod],
    colors.ivory,
    { capTop: false },
  );
  revolve(out, 'marble', c, dome, [12, 16, 30, 64][lod], colors.ivory);
  lotus(out, c, 62.05, 5.41, 2.6, lod);
  finial(out, c, 65.09, 1.0, lod);
}
function openCanopy(out, center, y, r, lod) {
  if (lod === 0) {
    const p = [
      [y, r],
      [y + 0.25, r],
      [y + (2.66 * r) / 3.3, r * 0.74],
      [y + (2.71 * r) / 3.3, r],
      [y + r * 1.38, r * 0.59],
      [y + r * 1.82, 0],
    ];
    revolve(out, 'marble', center, p, 6, colors.ivory);
    return;
  }
  const n = lod === 1 ? 5 : 8;
  const seat = [
    [y, r],
    [y + 0.25, r],
    [y + 0.37, r * 0.87],
  ];
  revolve(out, 'marble', center, seat, n, colors.edge);
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    const x = center[0] + r * 0.78 * Math.cos(a),
      z = center[1] + r * 0.78 * Math.sin(a);
    beam(
      out,
      'marble',
      [x, y + 0.28, z],
      [x, y + (2.71 * r) / 3.3, z],
      r * 0.105,
      r * 0.105,
      colors.ivory,
    );
  }
  const band = y + (2.65 * r) / 3.3;
  const cap = [
    [band, r * 0.98],
    [band + 0.24, r * 0.97],
    [band + 0.51, r * 0.81],
    [band + r * 0.53, r * 0.68],
    [band + r * 0.74, r * 0.45],
    [band + r * 0.94, r * 0.17],
    [band + r * 1.03, 0.13],
  ];
  revolve(
    out,
    'marble',
    center,
    lod === 1 ? cap.filter((_, i) => [0, 2, 4, 6].includes(i)) : cap,
    [6, 8, 12, 24][lod],
    colors.ivory,
    { capBottom: true },
  );
  lotus(out, center, band + r * 0.76, r * 0.42, r * 0.22, lod);
  finial(out, center, band + r * 0.99, r * 0.063, lod);
}
function minaret(out, base, lod) {
  const radial = Math.hypot(...base),
    lean = base.map((x) => (x / radial) * 0.25);
  const top = base.map((v, i) => v + lean[i]);
  const n = [6, 8, 14, 28][lod];
  revolve(
    out,
    'marble',
    base,
    lod === 0
      ? [
          [yBase, 2.95],
          [40.0, 1.61],
        ]
      : lod === 1
        ? [
            [yBase, 3],
            [9, 2.49],
            [40, 1.6],
          ]
        : [
            [yBase, 3.02],
            [5.45, 3.06],
            [6.29, 2.69],
            [9.2, 2.49],
            [20.45, 2.09],
            [30.22, 1.83],
            [39.98, 1.6],
          ],
    n,
    colors.ivory,
  );
  const decks = lod === 0 ? [29.53] : [19.75, 29.53, 39.42];
  for (const [i, y] of decks.entries()) {
    const r = 2.52 - i * 0.24;
    revolve(
      out,
      'marble',
      base,
      lod < 2
        ? [
            [y, r],
            [y + 0.36, r],
          ]
        : [
            [y - 0.45, r - 0.34],
            [y, r],
            [y + 0.23, r],
            [y + 0.36, r - 0.08],
          ],
      n,
      colors.edge,
    );
    if (lod >= 2) {
      const f = facade(base, [1, 0.01]);
      fbox(out, 'grille', f, -0.3, 0.25, y + 1.03, y + 2.12, r - 0.46, r - 0.4, colors.opening);
      const posts = lod === 2 ? 5 : 14;
      for (let k = 0; k < posts; k++) {
        const a = (k * 2 * Math.PI) / posts;
        const x = base[0] + r * 0.87 * Math.cos(a),
          z = base[1] + r * 0.87 * Math.sin(a);
        beam(out, 'marble', [x, y + 0.26, z], [x, y + 0.56, z], 0.069, 0.072, colors.ivory);
      }
    }
  }
  openCanopy(out, top, 39.78, 1.92, lod);
}
function guldastas(out, lod) {
  if (lod < 2) return;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      for (const c of [project(x * 27.65, z * 20.9), project(x * 21.02, z * 27.8)]) {
        revolve(
          out,
          'marble',
          c,
          [
            [29.0, 0.45],
            [31.34, 0.49],
            [33.5, 0.34],
            [35.2, 0.31],
            [36.69, 0.13],
          ],
          lod === 1 ? 6 : 9,
          colors.edge,
        );
        finial(out, c, 36.62, 0.105, lod);
      }
    }
}
function build(out, lod) {
  platform(out, lod);
  tomb(out, lod);
  mainDome(out, lod);
  for (const center of plan.chhatris) openCanopy(out, center, 31.54, 3.21, lod);
  for (const { center } of plan.minarets) minaret(out, center, lod);
  guldastas(out, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
