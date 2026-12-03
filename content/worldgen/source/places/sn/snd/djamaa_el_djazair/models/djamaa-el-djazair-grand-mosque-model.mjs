import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.87 },
  concrete: { slot: 'trim', graph: 'concrete_panel', roughness: 0.89 },
  terrace: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  rib: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.79 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.61 },
  dark: { slot: 'door', localRef: 'moat-and-loggia-shadow', roughness: 0.71 },
};
const C = {
  limestone: rgb('dad7c8'),
  white: rgb('e1ddcc'),
  roof: rgb('c2b8a4'),
  paving: rgb('b5b1a4'),
  ribs: rgb('bfad86'),
  window: rgb('506668'),
  shadow: rgb('575850'),
};
const Y = site.grade;
const xz = ([x, , z]) => [x, z];

function minaret(out, detail) {
  const { ring, grade, center, height } = site.tower;
  const crown = grade + height,
    body = grade + 223.5;
  extrude(out, 'limestone', ring, grade - 1.73, grade + 15.2, C.limestone);
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const W = wallFace(a, r[(i + 1) % r.length]);
    const mid = W.length / 2,
      span = W.length * 0.143;
    if (!detail) {
      fbox(out, 'limestone', W, 0, W.length, grade + 15.16, body, -2.3, 0, C.limestone);
      fbox(
        out,
        'dark',
        W,
        mid - span,
        mid + span,
        grade + 25.4,
        body - 3.9,
        -0.07,
        0.065,
        C.shadow,
      );
    } else {
      fbox(out, 'limestone', W, 0, mid - span, grade + 15.16, body, -4.01, 0, C.limestone);
      fbox(out, 'limestone', W, mid + span, W.length, grade + 15.16, body, -4.01, 0, C.limestone);
      fbox(out, 'dark', W, mid - span, mid + span, grade + 15.16, body, -4.03, -3.29, C.shadow);
      fbox(
        out,
        'limestone',
        W,
        mid - span,
        mid + span,
        grade + 15.16,
        grade + 25.07,
        -3.32,
        0,
        C.limestone,
      );
      if (detail > 1) {
        for (const side of [-1, 1]) {
          const line = mid + side * (span + 0.59);
          fbox(
            out,
            'concrete',
            W,
            line - 0.24,
            line + 0.24,
            grade + 20.2,
            body + 0.22,
            -0.11,
            0.143,
            C.white,
          );
        }
        for (let j = 1; j < 24; j++) {
          const h = grade + 19.7 + j * 8.35;
          fbox(out, 'concrete', W, mid - span, mid + span, h, h + 0.27, -3.31, -2.72, C.limestone);
        }
      }
    }
    fbox(out, 'concrete', W, 0, W.length, body - 1.3, body + 2.8, -0.18, 0.067, C.white);
  }
  const crownRing = r.map((p) => p.map((v, i) => center[i] + (v - center[i]) * 0.956));
  extrude(out, 'glass', crownRing, body + 2.55, crown - 1.1, C.window, {
    topSlot: 'concrete',
    topColor: C.limestone,
  });
  extrude(out, 'concrete', crownRing, crown - 1.13, crown, C.limestone);
  if (detail)
    crownRing.forEach((a, i) => {
      const W = wallFace(a, crownRing[(i + 1) % crownRing.length]);
      const n = detail > 1 ? 8 : 4;
      for (let j = 0; j <= n; j++) {
        const u = (W.length * j) / n;
        fbox(
          out,
          'dark',
          W,
          u - 0.076,
          u + 0.076,
          body + 2.62,
          crown - 0.99,
          -0.032,
          0.051,
          C.shadow,
        );
      }
    });
}

function column(out, F, x, base, top, detail) {
  const p = xz(F.P(x, 0, -1.58));
  const w = detail === 3 ? 8 : detail === 2 ? 6 : 5;
  lathe(
    out,
    'limestone',
    p,
    [
      [base, 0.84, 0.84],
      [base + 0.59, 0.76, 0.76],
      [top - 3.31, 0.67, 0.67],
      [top - 0.97, 1.59, 1.59],
      [top, 1.95, 1.95],
    ],
    w,
    C.limestone,
  );
}

function court(out, detail) {
  const lower = Y + 0.04,
    deck = Y + 3.83,
    eaves = Y + 18.18;
  const [middle, west, hall] = site.podium;
  extrude(out, 'terrace', middle.ring, site.foundation, deck, C.paving, { holes: [site.court] });
  extrude(out, 'terrace', site.court, site.foundation + 0.23, lower, C.paving);
  extrude(out, 'terrace', west.ring, site.foundation, deck, C.paving);
  extrude(out, 'limestone', hall.ring, site.foundation, deck, C.paving);
  for (const item of [middle, west]) {
    const ring = outwardRing(item.ring);
    for (const [i, p] of ring.entries()) {
      const W = wallFace(p, ring[(i + 1) % ring.length]);
      if (W.length < 12) continue;
      const shortWest = item === west && W.length < 35;
      if (shortWest) continue;
      fbox(
        out,
        'concrete',
        W,
        0.047,
        W.length - 0.047,
        eaves - 0.49,
        eaves + 0.16,
        -3.51,
        0.113,
        C.white,
        { bottom: true },
      );
      const n = Math.ceil(W.length / [45.2, 25.7, 12.7, 8.41][detail]);
      for (let j = 0; j < n; j++) {
        const u = (W.length * (j + 0.5)) / n;
        if (detail === 0)
          fbox(
            out,
            'limestone',
            W,
            u - 0.65,
            u + 0.65,
            deck - 0.15,
            eaves,
            -2.07,
            -1.1,
            C.limestone,
          );
        else column(out, W, u, deck, eaves, detail);
      }
    }
  }
}

function prayerHall(out, detail) {
  const ring = outwardRing(site.hall.ring),
    top = Y + site.hall.roof,
    base = Y + 3.81;
  extrude(out, 'limestone', ring, base - 0.27, top, C.white);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    const band = top - 1.46;
    fbox(out, 'concrete', W, 0.01, W.length - 0.01, band, top + 0.11, -0.35, 0.24, C.limestone);
    if (!detail) continue;
    const n = detail > 1 ? Math.floor(W.length / 3.84) : Math.floor(W.length / 7.67);
    const pitch = W.length / n;
    for (let j = 0; j < n; j++) {
      const u = pitch * (j + 0.5),
        y = base + 4.62,
        frame = 0.09;
      opening(out, W, u, y, pitch * 0.59, band - y - 1.94, {
        d: 0.023,
        glass: C.shadow,
        glassSlot: 'dark',
        frameSlot: 'concrete',
        frameWidth: detail > 1 ? frame : 0,
        frameDepth: 0.095,
        frame: C.white,
        mullions: detail > 1 ? 1 : 0,
        transoms: detail === 3 ? 3 : 0,
        sill: false,
      });
      if (detail > 1)
        fbox(
          out,
          'limestone',
          W,
          u + 0.43 * pitch,
          u + 0.51 * pitch,
          base + 0.97,
          band - 0.62,
          -0.14,
          0.154,
          C.white,
        );
    }
  }
}

function dome(out, detail) {
  const { center, ring, height } = site.dome;
  const base = Y + site.hall.roof - 0.035,
    top = Y + height,
    cap = top - 1.08;
  const radius = ring.reduce(
    (s, p) => s + Math.hypot(p[0] - center[0], p[1] - center[1]) / ring.length,
    0,
  );
  const profile = [
    [0, 1],
    [0.15, 1.002],
    [0.31, 0.962],
    [0.47, 0.89],
    [0.62, 0.77],
    [0.75, 0.618],
    [0.86, 0.46],
    [0.94, 0.27],
    [0.98, 0.118],
    [1, 0.023],
  ];
  const rows = profile
    .filter((_, i) => detail > 0 || i % 2 === 0 || i === profile.length - 1)
    .map(([h, r]) => [base + (cap - base) * h, r * radius, r * radius]);
  const sides = [12, 24, 44, 64][detail];
  lathe(out, 'metal', center, rows, sides, C.roof);
  lathe(
    out,
    'rib',
    center,
    [
      [cap - 0.13, 0.75, 0.75],
      [cap + 0.27, 0.61, 0.61],
      [top, 0.11, 0.11],
    ],
    8,
    C.ribs,
  );
  if (detail > 1)
    for (let i = 0; i < 26; i++) {
      const a = (i * Math.PI * 2) / 26,
        point = (row, k) => {
          const b = a + k * 0.009,
            r = row[1] + 0.19;
          return [center[0] + r * Math.cos(b), row[0], center[1] + r * Math.sin(b)];
        };
      for (let j = 1; j < rows.length; j++)
        quad4(
          out,
          'rib',
          point(rows[j - 1], -1),
          point(rows[j], -1),
          point(rows[j], 1),
          point(rows[j - 1], 1),
          C.ribs,
        );
    }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  minaret(out, detail);
  court(out, detail);
  prayerHall(out, detail);
  dome(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
