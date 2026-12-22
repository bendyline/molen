import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_granite', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  ditch: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.97 },
};

const {
  axis,
  front,
  shape: { gate, deck, trench },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const rubble = rgb('8a8470'),
  ashlar = rgb('9d947c'),
  coping = rgb('8f8673'),
  shadow = rgb('726d60');
const road = rgb('938c7d'),
  plank = rgb('8b725b'),
  railing = rgb('654538'),
  steel = rgb('424144'),
  grass = rgb('858a63');
const tone = (rgb, n) => rgb.map((v) => Math.max(0, Math.min(1, v + n)));
const block = (out, slot, u0, u1, v0, v1, y, h, c) =>
  extrude(
    out,
    slot,
    outwardRing(
      [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ].map(X),
    ),
    y,
    y + h,
    c,
  );
const q = (out, slot, corners, c) => quad4(out, slot, ...corners.map((p) => P(...p)), c);
const t = (out, slot, corners, c) => tri(out, slot, ...corners.map((p) => P(...p)), c);
const rod = (out, slot, a, b, width, depth, c) =>
  beam(out, slot, P(...a), P(...b), width, depth, c);
const yAt = (v) =>
  deck.firstY + ((deck.lastY - deck.firstY) * (v - deck.from)) / (deck.to - deck.from);
const archY = (u) => gate.spring + gate.rise * Math.cos((Math.PI * u) / (2 * gate.halfWidth));
const panel = (out, slot, v, a, ya, b, yb, topA, topB, c, outward = true) => {
  const corners = [
    [a, ya, v],
    [a, topA, v],
    [b, topB, v],
    [b, yb, v],
  ];
  q(out, slot, outward ? corners : corners.reverse(), c);
};
const slab = (out, slot, a, b, s, e, ys, ye, thickness, c) => {
  q(
    out,
    slot,
    [
      [a, ys, s],
      [b, ys, s],
      [b, ye, e],
      [a, ye, e],
    ],
    c,
  );
  q(
    out,
    slot,
    [
      [a, ys, s],
      [a, ye, e],
      [a, ye - thickness, e],
      [a, ys - thickness, s],
    ],
    tone(c, -0.05),
  );
  q(
    out,
    slot,
    [
      [b, ye, e],
      [b, ys, s],
      [b, ys - thickness, s],
      [b, ye - thickness, e],
    ],
    tone(c, -0.05),
  );
  q(
    out,
    slot,
    [
      [b, ys - thickness, s],
      [a, ys - thickness, s],
      [a, ye - thickness, e],
      [b, ye - thickness, e],
    ],
    tone(c, -0.08),
  );
};

function masonry(out, tier) {
  const { front: f, rear: r, halfWidth: w, height: h, base } = gate;
  const pieces = [6, 10, 14, 18][tier];
  for (const [xF, xR, xOpen, side] of [
    [gate.outerLoFront, gate.outerLoRear, -w, -1],
    [gate.outerHiFront, gate.outerHiRear, w, 1],
  ]) {
    const corners = [
      [xF, base, f],
      [xR, base, r],
      [xR, h, r],
      [xF, h, f],
    ];
    q(out, 'rubble', side < 0 ? corners : corners.reverse(), rubble);
    const inside = [
      [xOpen, base, r],
      [xOpen, base, f],
      [xOpen, gate.spring, f],
      [xOpen, gate.spring, r],
    ];
    q(out, 'rubble', side < 0 ? inside : inside.reverse(), tone(rubble, -0.04));
    for (const [v, x, facing] of [
      [f, xF, true],
      [r, xR, false],
    ]) {
      panel(
        out,
        'rubble',
        v,
        Math.min(x, xOpen),
        base,
        Math.max(x, xOpen),
        base,
        h,
        h,
        rubble,
        facing,
      );
      const a = side < 0 ? xOpen - 0.673 : xOpen + 0.014;
      const b = side < 0 ? xOpen - 0.014 : xOpen + 0.673;
      const width = tier === 0 ? 0.046 : 0.12;
      const courses = [base, 0.03, 0.497, 0.951, 1.402, 1.867, 2.315, 2.772, 3.211, 3.74, 4.23, h];
      const rows = tier === 0 ? [base, 3.211, h] : courses;
      for (let j = 0; j < rows.length - 1; j++) {
        const y = rows[j] + 0.008,
          top = rows[j + 1] - 0.011;
        const c = tone(ashlar, (((j * 7 + side + 8) % 11) - 5) * 0.008);
        if (tier < 2)
          panel(out, 'ashlar', v + (facing ? width : -width), a, y, b, y, top, top, c, facing);
        else
          block(
            out,
            'ashlar',
            a,
            b,
            v - (facing ? 0.009 : width),
            v + (facing ? width : 0.009),
            y,
            top - y,
            c,
          );
      }
    }
  }
  for (let i = 0; i < pieces; i++) {
    const a = w * ((2 * i) / pieces - 1),
      b = w * ((2 * (i + 1)) / pieces - 1);
    const ya = archY(a),
      yb = archY(b);
    panel(out, 'rubble', f, a, ya, b, yb, h, h, rubble);
    panel(out, 'rubble', r, a, ya, b, yb, h, h, rubble, false);
    q(
      out,
      'ashlar',
      [
        [a, ya, f],
        [b, yb, f],
        [b, yb, r],
        [a, ya, r],
      ],
      tone(shadow, (i % 3) * 0.016),
    );
    const off = tier === 0 ? 0 : 0.015;
    for (const [v, facing] of [
      [f, true],
      [r, false],
    ]) {
      const outer = v + (facing ? 0.136 : -0.075);
      panel(
        out,
        'ashlar',
        outer,
        a + off,
        archY(a + off),
        b - off,
        archY(b - off),
        ya + 0.421,
        yb + 0.421,
        tone(ashlar, (((i * 7 + (facing ? 1 : 3)) % 9) - 4) * 0.009),
        facing,
      );
      const reveal = [
        [b - off, archY(b - off), outer],
        [a + off, archY(a + off), outer],
        [a + off, archY(a + off), v],
        [b - off, archY(b - off), v],
      ];
      q(out, 'ashlar', facing ? reveal.reverse() : reveal, shadow);
    }
  }
  // The masonry wings join the independent bastion walls on the exact footprint boundary.
  q(
    out,
    'rubble',
    [
      [gate.outerLoRear, h, r],
      [gate.outerHiRear, h, r],
      [gate.outerHiFront, h, f],
      [gate.outerLoFront, h, f],
    ],
    rubble,
  );
  slab(out, 'paving', -w, w, r, f, gate.sill, gate.sill, 0.16, road);
  const span = 2.289,
    low = h + 0.619,
    peak = gate.crest;
  const back = r + 0.529,
    edge = f + 0.183;
  for (const [v, facing] of [
    [edge, true],
    [back, false],
  ]) {
    panel(out, 'ashlar', v, -span, h - 0.012, span, h - 0.012, low, low, ashlar, facing);
    const crest = [
      [-span, low, v],
      [0, peak, v],
      [span, low, v],
    ];
    t(out, 'ashlar', facing ? crest : crest.reverse(), ashlar);
  }
  for (const s of [-1, 1]) {
    const u = s * span;
    const roof = [
      [u, low, edge],
      [0, peak, edge],
      [0, peak, back],
      [u, low, back],
    ];
    q(out, 'ashlar', s < 0 ? roof.reverse() : roof, coping);
    const side = [
      [u, h, back],
      [u, h, edge],
      [u, low, edge],
      [u, low, back],
    ];
    q(out, 'ashlar', s < 0 ? side.reverse() : side, tone(ashlar, -0.06));
    rod(
      out,
      'ashlar',
      [0, peak + 0.028, edge + 0.08],
      [u * 1.066, low + 0.016, edge + 0.08],
      0.378,
      0.118,
      coping,
    );
    rod(
      out,
      'ashlar',
      [0, peak + 0.016, back - 0.075],
      [u * 1.035, low + 0.016, back - 0.075],
      0.25,
      0.095,
      coping,
    );
  }
  block(out, 'ashlar', -span, span, back - 0.019, edge + 0.029, h - 0.071, 0.16, ashlar);
  const shieldV = edge + 0.041;
  panel(out, 'ashlar', shieldV, -0.794, 4.267, 0.794, 4.267, 4.902, 4.902, tone(shadow, 0.018));
  panel(
    out,
    'ashlar',
    shieldV + 0.018,
    -0.252,
    4.768,
    0.252,
    4.768,
    5.181,
    5.181,
    tone(ashlar, 0.029),
  );
  t(
    out,
    'ashlar',
    [
      [-0.252, 4.768, shieldV + 0.018],
      [0.0, 4.594, shieldV + 0.018],
      [0.252, 4.768, shieldV + 0.018],
    ].reverse(),
    tone(ashlar, 0.029),
  );
  if (tier > 1) {
    for (const u of [-0.215, -0.071, 0.073, 0.218]) {
      rod(
        out,
        'ashlar',
        [u, 5.162, shieldV + 0.02],
        [u, 5.299, shieldV + 0.032],
        0.037,
        0.047,
        tone(ashlar, 0.088),
      );
    }
    for (const u of [-w + 0.041, w - 0.041]) {
      const chain = (v) => gate.front + 0.168 + v * 0.132;
      const links = tier > 2 ? 19 : 8;
      for (let i = 0; i < links; i++) {
        const a = i / links,
          b = (i + 1) / links;
        rod(
          out,
          'metal',
          [u, 3.241 - a * 2.753, chain(a)],
          [u, 3.241 - b * 2.753, chain(b)],
          0.025,
          0.029,
          steel,
        );
      }
    }
  }
}

function ditch(out, tier) {
  const { u, v, ground } = trench;
  for (let j = 0; j < v.length - 1; j++)
    for (let i = 0; i < u.length - 1; i++) {
      const corners = [
        [u[i], ground[j][i], v[j]],
        [u[i + 1], ground[j][i + 1], v[j]],
        [u[i + 1], ground[j + 1][i + 1], v[j + 1]],
        [u[i], ground[j + 1][i], v[j + 1]],
      ];
      q(out, 'ditch', corners, tone(grass, (((i * 3 + j * 7) % 11) - 5) * 0.005));
    }
  if (tier > 1) {
    for (const [i, v] of deck.piers.entries()) {
      for (const s of [-1, 1]) {
        const k = trench.v.findIndex((row) => row > v);
        const ground = trench.ground[k][s < 0 ? 2 : 4];
        const bump = v + (((i * 7 + s + 2) % 5) - 2) * 0.234;
        block(
          out,
          'rubble',
          s * 1.545 - 0.21,
          s * 1.545 + 0.21,
          bump - 0.18,
          bump + 0.18,
          ground - 0.036,
          0.184,
          tone(rubble, -0.038),
        );
      }
    }
  }
}

function walkway(out, tier) {
  const { from, to, halfWidth: w } = deck;
  slab(out, 'wood', -w, w, from, to, yAt(from), yAt(to), 0.155, tone(plank, -0.06));
  if (tier > 0) {
    const n = [0, 50, 92, 117][tier];
    for (let i = 0; i < n; i++) {
      const a = from + ((to - from) * i) / n + 0.004,
        b = from + ((to - from) * (i + 1)) / n - 0.008;
      const c = tone(plank, (((i * 17 + 2) % 21) - 10) * 0.005);
      q(
        out,
        'wood',
        [
          [-w, yAt(a) + 0.003, a],
          [w, yAt(a) + 0.003, a],
          [w, yAt(b) + 0.003, b],
          [-w, yAt(b) + 0.003, b],
        ],
        c,
      );
    }
  }
  for (const [i, v] of deck.piers.entries()) {
    const k = trench.v.findIndex((row) => row > v),
      end = yAt(v) - 0.085;
    const bottom = Math.min(trench.ground[k - 1][3], trench.ground[k][3]) - 0.145;
    const length = [1.002, 1.093, 0.987, 0.938][i];
    block(
      out,
      'rubble',
      -1.381,
      1.381,
      v - length * 0.5,
      v + length * 0.5,
      bottom,
      end - bottom,
      tone(rubble, i * 0.008),
    );
    if (tier > 0) {
      block(
        out,
        'ashlar',
        -1.451,
        1.451,
        v - length * 0.57,
        v + length * 0.57,
        end - 0.131,
        0.134,
        coping,
      );
      block(
        out,
        'rubble',
        -1.484,
        1.484,
        v - length * 0.61,
        v + length * 0.61,
        bottom,
        0.24,
        tone(rubble, -0.062),
      );
    }
  }
  const start = from + 0.418,
    stop = to - 0.202,
    bays = tier === 0 ? 7 : 11;
  for (const s of [-1, 1]) {
    const u = s * (w - 0.096);
    rod(
      out,
      'wood',
      [u, yAt(start) + 0.993, start],
      [u, yAt(stop) + 0.993, stop],
      0.137,
      0.104,
      railing,
    );
    const vAt = (i) => start + ((stop - start) * i) / bays;
    for (let i = 0; i <= bays; i++) {
      const v = vAt(i),
        supports = i <= 0 || i >= bays;
      const size = supports ? 0.076 : 0.059;
      block(
        out,
        'wood',
        u - size,
        u + size,
        v - size,
        v + size,
        yAt(v) - 0.063,
        1.109,
        tone(railing, (i % 2) * 0.017),
      );
      if (i < bays) {
        const a = v + size,
          b = vAt(i + 1) - size;
        rod(out, 'wood', [u, yAt(a) + 0.101, a], [u, yAt(b) + 0.919, b], 0.076, 0.103, railing);
        if (tier > 0 || i % 2 === 0) {
          rod(
            out,
            'wood',
            [u - 0.017 * s, yAt(a) + 0.919, a],
            [u - 0.017 * s, yAt(b) + 0.101, b],
            0.058,
            0.091,
            tone(railing, -0.033),
          );
        }
        if (tier > 1) {
          rod(
            out,
            'wood',
            [u, yAt(a) + 0.107, a],
            [u, yAt(b) + 0.107, b],
            0.095,
            0.091,
            tone(railing, -0.021),
          );
          block(
            out,
            'metal',
            u - 0.073,
            u + 0.073,
            v - 0.034,
            v + 0.034,
            yAt(v) + 0.879,
            0.033,
            steel,
          );
        }
      }
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  ditch(out, tier);
  masonry(out, tier);
  walkway(out, tier);
}

export const buildSkyline = outwardFaces((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outwardFaces((out) => build(out, 1), { grade: -2 });
export const buildStreet = outwardFaces((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outwardFaces((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
