/** Shanghai Museum East exterior, with a wave-shaped marble skin over the glazed levels. */
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.76, metallic: 0 },
  pavement: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  mullion: { graph: 'metal_painted', slot: 'trim', roughness: 0.61, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.12 },
};

const ivory = [0.85, 0.85, 0.83];
const limestone = [0.68, 0.69, 0.68];
const soffit = [0.62, 0.62, 0.57];
const glazing = [0.09, 0.15, 0.22];
const darkGlass = [0.04, 0.07, 0.1];
const membrane = [0.54, 0.55, 0.52];
const beams = [0.33, 0.37, 0.37];
const trim = [0.66, 0.66, 0.63];
const recolor = (color, scale) => color.map((component) => component * scale);
const fitX = 1.17;
const fitZ = 0.94;

// The original facade study uses its own plan proportions. Fit all tiers to the
// surveyed plan before authoring the material UVs, keeping the builder's height.
function surveyedPlan(out) {
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(
        slot,
        ref,
        points.map(([x, y, z]) => [x * fitX, y, z * fitZ]),
        normalize([normal[0] / fitX, normal[1], normal[2] / fitZ]),
        uv,
        color,
      );
    },
  };
}

function panel(out, slot, points, color, reverse = false) {
  const face = reverse ? [...points].reverse() : points;
  quad(out, slot, face, normalFor(...face.slice(0, 3)), color);
}

const facadeAxes = [
  {
    a: [-78, 58], b: [78, 58], outward: [0, 1], tone: 0, face: 'north',
    lobby: [0.34, 0.53], sill: 0.34,
  },
  { a: [78, 58], b: [78, -58], outward: [1, 0], tone: 1.2, face: 'west' },
  {
    a: [78, -58], b: [-78, -58], outward: [0, -1], tone: 2.6, face: 'south',
    lobby: [0.84, 0.93], sill: 0.34,
  },
  {
    a: [-78, -58], b: [-78, 58], outward: [-1, 0], tone: 3.8, face: 'east',
    lobby: [0.31, 0.52], sill: 0.34,
  },
];

function verticalSkin(out, axis, count, detailed) {
  const { a, b, outward, tone, face } = axis;
  const point = (t, y, offset) => {
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    const offsetX = outward[0] || x / 78;
    const offsetZ = outward[1] || z / 58;
    return [x + offsetX * offset, y, z + offsetZ * offset];
  };
  const wrap = (t) => Math.sin(Math.PI * t);
  // A few metres per scallop in the close view. Keep the larger wave at distance.
  const wave = (t) => {
    const ripple = detailed ? 0.48 * (1 - Math.cos(34 * Math.PI * t)) : 0;
    return 1 + ripple + wrap(t) * (1.2 + Math.sin(2 * Math.PI * t + tone));
  };
  const hem = (t) => 27 + 4.5 * wrap(t) * Math.sin(2 * Math.PI * t + tone);
  const yHigh = (t) => 43.3 + wrap(t) * (0.7 + 0.6 * Math.sin(2 * Math.PI * t + tone + 1));
  const facade = (slot, a0, b0, lo, hi, offset, tint) => {
    panel(
      out,
      slot,
      [point(a0, lo, offset), point(b0, lo, offset), point(b0, hi, offset), point(a0, hi, offset)],
      tint,
    );
  };
  // The stone overhang and recessed bands represent a continuous building envelope.
  facade('marble', 0, 1, 0.14, 44.7, -3.6, soffit);
  for (let i = 0; i < count; i++) {
    const l = i / count;
    const r = (i + 1) / count;
    const middle = (l + r) / 2;
    const [hhL, hhR] = [hem(l), hem(r)];
    const [wL, wR] = [wave(l), wave(r)];
    const [yL, yR] = [yHigh(l), yHigh(r)];
    const tint = recolor(ivory, detailed ? 0.95 + (i % 6) * 0.018 : 0.99);
    panel(
      out,
      'marble',
      [point(l, hhL, wL), point(r, hhR, wR), point(r, yR, wR * 0.54), point(l, yL, wL * 0.54)],
      tint,
    );
    panel(
      out,
      'marble',
      [
        point(l, yL, wL * 0.54),
        point(r, yR, wR * 0.54),
        point(r, 44.78, -1.8),
        point(l, 44.78, -1.8),
      ],
      ivory,
    );
    panel(
      out,
      'marble',
      [
        point(l, hhL - 1.25, -2.7),
        point(r, hhR - 1.25, -2.7),
        point(r, hhR, wR),
        point(l, hhL, wL),
      ],
      soffit,
    );
    // Glazed terraces behind the stone hem, with broad covered marble panels between them.
    const glazed = middle < 0.16 || middle > 0.68 || (face === 'north' && middle < 0.45);
    const lobby = axis.lobby && middle > axis.lobby[0] && middle < axis.lobby[1];
    const shop = middle < 0.22 || middle > 0.78 || lobby;
    if (lobby) facade('pavement', l, r, 0.14, axis.sill, -2.8, limestone);
    facade(
      shop ? 'glass' : 'marble', l, r, lobby ? axis.sill : 0.14, 7.2, -2.8,
      shop ? glazing : limestone,
    );
    facade('marble', l, r, 7.2, 12.4, -1.73, ivory);
    facade('marble', l, r, 12.4, 18.8, -1.73, limestone);
    facade('marble', l, r, 18.8, 20.15, -1.73, ivory);
    panel(
      out,
      glazed ? 'glass' : 'marble',
      [
        point(l, 20.15, -2.65),
        point(r, 20.15, -2.65),
        point(r, hhR - 0.55, -2.65),
        point(l, hhL - 0.55, -2.65),
      ],
      glazed ? darkGlass : limestone,
    );
    if (detailed) {
      if (face === 'north' && middle > 0.15 && middle < 0.62) {
        const ribbon = (t, y, offset, lower, upper) =>
          point(t, y, offset * (1 - 0.46 * (y - lower) / (upper - lower)) + 0.035);
        panel(
          out,
          'glass',
          [
            ribbon(l, 34.5, wL, hhL, yL),
            ribbon(r, 34.5, wR, hhR, yR),
            ribbon(r, 36, wR, hhR, yR),
            ribbon(l, 36, wL, hhL, yL),
          ],
          darkGlass,
        );
      }
      const t = l + 0.09 / count;
      const width = 0.045 / count;
      const hemTint = recolor(ivory, 0.88);
      const groove = (side, hi) =>
        point(side, hi ? yHigh(side) : hem(side), wave(side) * (hi ? 0.54 : 1) + 0.075);
      panel(
        out,
        'mullion',
        [groove(t, false), groove(t + width, false), groove(t + width, true), groove(t, true)],
        hemTint,
      );
      for (const [present, bottom, top, depth] of [
        [shop, lobby ? axis.sill : 0.15, 7.2, -2.7],
        [glazed, 20.2, Math.min(hhL, hhR) - 0.6, -2.55],
      ]) {
        if (!present) continue;
        for (const part of [0.25, 0.75]) {
          const u = l + part / count;
          facade('mullion', u, u + 0.035 / count, bottom, top, depth, beams);
        }
      }
    }
  }
}

function terraceRoof(out, detailed) {
  const sides = [
    [
      [-76.22, 43.8, -56.22],
      [-13, 44.6, 56.22],
    ],
    [
      [35, 43.8, -56.22],
      [76.22, 44.6, 56.22],
    ],
    [
      [-13, 43.8, -56.22],
      [35, 44.6, -11.5],
    ],
    [
      [-13, 43.8, 11.5],
      [35, 44.6, 56.22],
    ],
  ];
  for (const [lo, hi] of sides) box(out, 'roof', lo, hi, membrane);
  box(out, 'marble', [-13.8, 43.75, -12.25], [-12.95, 45, 12.25], ivory);
  box(out, 'marble', [34.92, 43.75, -12.25], [35.8, 45, 12.25], ivory);
  box(out, 'marble', [-12.94, 43.75, -12.24], [34.91, 45, -11.42], ivory);
  box(out, 'marble', [-12.94, 43.75, 11.42], [34.91, 45, 12.24], ivory);
  box(out, 'pavement', [-12.9, 10.1, -11.36], [34.9, 11.3, 11.36], limestone);
  box(out, 'marble', [-13.11, 11.29, -11.44], [-12.88, 43.9, 11.44], soffit);
  box(out, 'marble', [34.89, 11.29, -11.44], [35.12, 43.9, 11.44], soffit);
  box(out, 'glass', [-12.88, 11.3, -11.52], [34.89, 43.9, -11.34], darkGlass);
  box(out, 'glass', [-12.88, 11.3, 11.34], [34.89, 43.9, 11.52], darkGlass);
  if (!detailed) return;
  for (const [x, z, lx, lz] of [
    [-37, -22, 23, 11],
    [47, -22, 17, 11],
    [-42, 21, 28, 9],
  ]) {
    box(out, 'roof', [x, 44.61, z], [x + lx, 44.9, z + lz], recolor(membrane, 0.85));
  }
}

function spiral(out, sections) {
  const route = (i, outer, y) => {
    const t = i / sections;
    const angle = (0.03 + 1.62 * t) * Math.PI * 2;
    return [
      11 + (outer ? 21.5 : 16.4) * Math.cos(angle),
      18.2 + 15 * t + y,
      (outer ? 9.8 : 6.35) * Math.sin(angle),
    ];
  };
  for (let i = 0; i < sections; i++) {
    const j = i + 1;
    const slab = [route(i, true, 0), route(j, true, 0), route(j, false, 0), route(i, false, 0)];
    panel(out, 'marble', slab, ivory, true);
    for (const outer of [true, false]) {
      panel(
        out,
        'mullion',
        [route(i, outer, -0.65), route(j, outer, -0.65), route(j, outer, 0), route(i, outer, 0)],
        trim,
        !outer,
      );
      panel(
        out,
        'glass',
        [
          route(i, outer, 0.03),
          route(j, outer, 0.03),
          route(j, outer, 0.99),
          route(i, outer, 0.99),
        ],
        glazing,
        !outer,
      );
    }
  }
}

function arrivalAprons(out) {
  // Each apron reaches from the recessed doors to the adjoining Mapzen grade.
  const aprons = [
    [[-20, 0.13, 60.8], [-1, 0.13, 60.8], [-1, 0.34, 54.9], [-20, 0.34, 54.9]],
    [[-75, 0.34, -19], [-81, 0.13, -19], [-81, 0.13, -3], [-75, 0.34, -3]],
    [[-55, 0.13, -62], [-66, 0.13, -62], [-66, 0.34, -54.9], [-55, 0.34, -54.9]],
  ];
  const base = ([x, y, z]) => [x, y - 1.15, z];
  for (const points of aprons) {
    panel(out, 'pavement', points, limestone);
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      panel(out, 'pavement', [base(a), base(b), b, a], limestone);
    }
  }
}

function museum(target, tier) {
  const out = surveyedPlan(target);
  const detailed = tier === 'master';
  box(out, 'pavement', [-78.55, -4.25, -59.1], [78.55, 0.15, 58.62], limestone);
  for (const edge of facadeAxes)
    verticalSkin(out, edge, detailed ? 68 : tier === 'district' ? 24 : 10, detailed);
  terraceRoof(out, detailed);
  spiral(out, detailed ? 78 : tier === 'district' ? 37 : 14);
  arrivalAprons(out);
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
