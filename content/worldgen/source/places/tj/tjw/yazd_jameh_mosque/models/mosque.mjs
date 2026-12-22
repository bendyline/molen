import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['roof'];

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.96 },
  tile: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.47 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.87 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.35 },
};
const p = palette({
  brick: 'e4d3b6',
  light: 'eee0c9',
  roof: 'd3c4ac',
  blue: 'a3b8b4',
  turquoise: '94b6ad',
  ivory: 'e5dbbd',
  darkBlue: '476a80',
  ochre: 'c9b48f',
  stone: 'd4cabc',
  wood: '706751',
  metal: '85847c',
});
const base = -4.2,
  outline = site.outline;
function cap(out, slot, rings, y, color) {
  const pts = rings.flat(),
    holes = [];
  let count = rings[0].length;
  for (const r of rings.slice(1)) {
    holes.push(count);
    count += r.length;
  }
  const ind = earcut(pts.flat(), holes);
  for (let i = 0; i < ind.length; i += 3)
    face(
      out,
      slot,
      ind.slice(i, i + 3).map((i) => [pts[i][0], y, pts[i][1]]),
      [0, 1, 0],
      color,
    );
}
function plane(cx, cz, angle = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return {
    at: (x, y, z = 0) => [cx + c * x + s * z, y, cz - s * x + c * z],
    normal: [s, 0, c],
    along: [c, 0, -s],
  };
}
function quad(out, slot, w, a, b, y0, y1, d, color) {
  if (b - a < 1e-7 || y1 - y0 < 1e-7) return;
  face(
    out,
    slot,
    [w.at(a, y0, d), w.at(b, y0, d), w.at(b, y1, d), w.at(a, y1, d)],
    w.normal,
    color,
  );
}
function rect(out, slot, w, a, b, y0, y1, front, back, color) {
  const side = slot === 'tile' ? 'brick' : slot,
    sideColor = slot === 'tile' ? p.brick : color;
  for (const d of [front, back])
    face(
      out,
      d === front ? slot : side,
      [w.at(a, y0, d), w.at(b, y0, d), w.at(b, y1, d), w.at(a, y1, d)],
      w.normal.map((v) => v * (d === front ? 1 : -1)),
      d === front ? color : sideColor,
    );
  for (const [u, n] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      side,
      [w.at(u, y0, front), w.at(u, y0, back), w.at(u, y1, back), w.at(u, y1, front)],
      w.along.map((v) => v * n),
      sideColor,
    );
  for (const [y, n] of [
    [y0, -1],
    [y1, 1],
  ])
    face(
      out,
      side,
      [w.at(a, y, front), w.at(b, y, front), w.at(b, y, back), w.at(a, y, back)],
      [0, n, 0],
      sideColor,
    );
}
const curve = (u, rx, spring, rise) =>
  spring +
  rise * (Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(u) + rx) / (rx * 2), 2))) / Math.sqrt(0.75));
function pointed(
  out,
  w,
  {
    cx = 0,
    width,
    height,
    spring,
    rise,
    front = 0,
    back = -1,
    bottom = base,
    slot = 'brick',
    color = p.brick,
    steps = 10,
    span = width / 2,
  },
) {
  const r = width / 2;
  rect(out, slot, w, cx - span, cx - r, bottom, height, front, back, color);
  rect(out, slot, w, cx + r, cx + span, bottom, height, front, back, color);
  for (let i = 0; i < steps; i++) {
    const a = -r + (width * i) / steps,
      b = -r + (width * (i + 1)) / steps,
      ya = curve(a, r, spring, rise),
      yb = curve(b, r, spring, rise);
    for (const [d, n] of [
      [front, 1],
      [back, -1],
    ])
      face(
        out,
        n === 1 ? slot : 'brick',
        [
          w.at(cx + a, ya, d),
          w.at(cx + b, yb, d),
          w.at(cx + b, height, d),
          w.at(cx + a, height, d),
        ],
        w.normal.map((v) => v * n),
        n === 1 ? color : p.brick,
      );
    const a0 = w.at(cx + a, ya, front),
      b0 = w.at(cx + b, yb, front),
      b1 = w.at(cx + b, yb, back),
      a1 = w.at(cx + a, ya, back);
    face(out, slot, [a0, b0, b1, a1], [0, -1, 0], slot === 'tile' ? p.blue : p.light);
  }
  for (const [u, n] of [
    [-r, 1],
    [r, -1],
  ])
    face(
      out,
      slot,
      [
        w.at(cx + u, bottom, front),
        w.at(cx + u, bottom, back),
        w.at(cx + u, spring, back),
        w.at(cx + u, spring, front),
      ],
      w.along.map((v) => v * n),
      p.light,
    );
}
function archBand(out, w, cx, r, spring, rise, d, width, color, steps) {
  const nodes = [];
  for (let i = 0; i <= steps; i++) {
    const x = -r + (2 * r * i) / steps;
    nodes.push([x, curve(x, r, spring, rise)]);
  }
  for (let i = 1; i < nodes.length; i++) {
    const [a, y] = nodes[i - 1],
      [b, z] = nodes[i];
    face(
      out,
      'tile',
      [
        w.at(cx + a, y, d),
        w.at(cx + b, z, d),
        w.at(cx + b, z + width, d),
        w.at(cx + a, y + width, d),
      ],
      w.normal,
      color,
    );
  }
  for (const u of [-r, r])
    quad(out, 'tile', w, cx + u - width / 2, cx + u + width / 2, 0, spring, d, color);
}
function lathe(out, slot, x, z, profile, sides, color) {
  for (let j = 1; j < profile.length; j++) {
    const [y0, r0] = profile[j - 1],
      [y1, r1] = profile[j];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2,
        b = ((i + 1) / sides) * Math.PI * 2,
        pts = [
          [x + r0 * Math.cos(a), y0, z + r0 * Math.sin(a)],
          [x + r0 * Math.cos(b), y0, z + r0 * Math.sin(b)],
          [x + r1 * Math.cos(b), y1, z + r1 * Math.sin(b)],
          [x + r1 * Math.cos(a), y1, z + r1 * Math.sin(a)],
        ];
      face(out, slot, pts, [Math.cos((a + b) / 2), r0 - r1, Math.sin((a + b) / 2)], color);
    }
  }
}
function dome(out, x, z, baseY, r, h, lod, decorated = true) {
  const sides = [8, 8, 20, 28][lod],
    rings = [3, 3, 7, 9][lod],
    profile = [[baseY, r]];
  for (let i = 1; i <= rings; i++) {
    const t = i / rings;
    profile.push([baseY + h * t, r * Math.cos((t * Math.PI) / 2)]);
  }
  profile.at(-1)[1] = 0.055;
  lathe(out, decorated ? 'tile' : 'roof', x, z, profile, sides, decorated ? p.ochre : p.roof);
  if (decorated && lod >= 1) {
    for (let j = 0; j < rings; j++) {
      const [y0, r0] = profile[j],
        [y1, r1] = profile[j + 1];
      if (r1 < 0.5) continue;
      for (let i = 0; i < sides; i++) {
        const a = ((i + (j % 2) / 2) / sides) * Math.PI * 2,
          da = (Math.PI / sides) * 0.72,
          ym = (y0 + y1) / 2,
          rm = (r0 + r1) / 2 + 0.025;
        face(
          out,
          'tile',
          [
            [x + r0 * Math.cos(a), y0 + 0.035, z + r0 * Math.sin(a)],
            [x + rm * Math.cos(a + da), ym, z + rm * Math.sin(a + da)],
            [x + r1 * Math.cos(a), y1 - 0.025, z + r1 * Math.sin(a)],
            [x + rm * Math.cos(a - da), ym, z + rm * Math.sin(a - da)],
          ],
          [Math.cos(a), 0.9, Math.sin(a)],
          p.turquoise,
        );
      }
    }
  }
  if (lod >= 1)
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [baseY + h, 0.09],
        [baseY + h + 0.55, 0.09],
        [baseY + h + 0.7, 0.22],
        [baseY + h + 0.9, 0.05],
        [baseY + h + 1.3, 0.025],
      ],
      6,
      p.metal,
    );
}
function minaret(out, x, z, lod) {
  const n = [6, 8, 16, 24][lod];
  lathe(
    out,
    'tile',
    x,
    z,
    [
      [30.8, 1.55],
      [32.2, 1.5],
      [41.4, 1.16],
      [42.5, 1.15],
      [43.5, 1.7],
      [44, 1.95],
      [44.3, 1.9],
      [44.5, 1.06],
      [50.5, 0.92],
      [51, 0.99],
      [51.8, 0.04],
    ],
    n,
    p.ochre,
  );
  if (lod >= 1) {
    for (const [y, r, h] of [
      [32, 1.54, 1.5],
      [40.7, 1.22, 1.0],
      [44.6, 1.1, 0.8],
      [48.4, 0.98, 0.5],
    ])
      lathe(
        out,
        'tile',
        x,
        z,
        [
          [y, r],
          [y + h, r - 0.025],
        ],
        n,
        p.darkBlue,
      );
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [51.8, 0.06],
        [52, 0.02],
      ],
      6,
      p.ochre,
    );
  }
  if (lod >= 2) {
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) / 2) / n) * Math.PI * 2,
          da = (Math.PI / n) * 0.8,
          y = 34 + j * 0.9,
          r = 1.54 - (y - 32.2) * (0.34 / 9.2);
        face(
          out,
          'tile',
          [
            [x + r * Math.cos(a), y - 0.4, z + r * Math.sin(a)],
            [x + r * Math.cos(a + da), y, z + r * Math.sin(a + da)],
            [x + r * Math.cos(a), y + 0.4, z + r * Math.sin(a)],
            [x + r * Math.cos(a - da), y, z + r * Math.sin(a - da)],
          ],
          [Math.cos(a), 0, Math.sin(a)],
          j % 2 ? p.turquoise : p.ivory,
        );
      }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      beam(
        out,
        'metal',
        [x + 1.84 * Math.cos(a), 44.2, z + 1.84 * Math.sin(a)],
        [x + 1.84 * Math.cos(a), 45.25, z + 1.84 * Math.sin(a)],
        0.04,
        0.04,
        p.metal,
      );
    }
    lathe(
      out,
      'metal',
      x,
      z,
      [
        [45.2, 1.85],
        [45.27, 1.85],
      ],
      12,
      p.metal,
    );
  }
}
function mosaic(out, w, l, r, y0, y1, d, lod, test = () => true) {
  if (lod < 2) return;
  const spacing = lod === 2 ? 1.05 : 0.65,
    cols = Math.floor((r - l) / spacing),
    rows = Math.floor((y1 - y0) / spacing);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = l + ((i + 0.5) * (r - l)) / cols,
        y = y0 + ((j + 0.5) * (y1 - y0)) / rows,
        radius = spacing * 0.34;
      if (!test(x, y)) continue;
      const q = [
        [x, y - radius],
        [x + radius, y],
        [x, y + radius],
        [x - radius, y],
      ];
      face(
        out,
        'tile',
        q.map(([u, v]) => w.at(u, v, d)),
        w.normal,
        (i + j) % 3 ? p.ivory : p.darkBlue,
      );
      if (lod === 3)
        face(
          out,
          'tile',
          q.map(([u, v]) => w.at(x + (u - x) * 0.45, y + (v - y) * 0.45, d + 0.008)),
          w.normal,
          p.turquoise,
        );
    }
}
function panelDecoration(out, w, cx, l, r, y0, y1, d, lod) {
  quad(out, 'tile', w, l, r, y0, y1, d, p.blue);
  const stripe = lod >= 2 ? 0.15 : 0.24;
  for (const [a, b] of [
    [l, l + stripe],
    [r - stripe, r],
  ])
    quad(out, 'tile', w, a, b, y0, y1, d + 0.018, p.ivory);
  for (const [y, z] of [
    [y0, y0 + stripe],
    [y1 - stripe, y1],
  ])
    quad(out, 'tile', w, l, r, y, z, d + 0.018, p.ivory);
  mosaic(out, w, l + stripe, r - stripe, y0 + stripe, y1 - stripe, d + 0.028, lod);
}
function build(out, lod) {
  const court = site.courtyard;
  // Exact connected roof envelope and open court: no neighboring shrine or dwelling is absorbed.
  const roofCourt = [
    court[0],
    court[1],
    [-5.75, 26.81],
    [-5.75, 36.5],
    [5.75, 36.5],
    [5.75, 26.81],
    court[2],
    court[3],
  ];
  const portalRoofHole = [
    [20.7, 10.3],
    [27.45, 10.3],
    [27.45, 18.9],
    [20.7, 18.9],
  ];
  cap(out, 'roof', [outline, roofCourt, portalRoofHole], 8.0, p.roof);
  cap(out, 'stone', [court], 0.04, p.stone);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = Math.hypot(dx, dz),
      w = plane((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx));
    if (i === 6 || i === 7) {
      continue;
    }
    rect(out, 'brick', w, -len / 2, len / 2, base, 8.1, 0, -0.4, p.brick);
    if (lod >= 1) rect(out, 'brick', w, -len / 2, len / 2, 8.1, 8.65, -0.05, -0.45, p.brick);
  }
  // Three long courtyard sides and the short northeast arcade; pointed openings remain recesses.
  for (const side of [-1, 1]) {
    const w = plane(side * 10.68, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2);
    if (lod === 0) {
      quad(out, 'brick', w, -26.8, 26.8, base, 8, 0, p.brick);
    } else
      for (let i = 0; i < 11; i++) {
        const cx = -24.35 + i * 4.87;
        pointed(out, w, {
          cx,
          width: 3.35,
          height: 8,
          spring: 3.8,
          rise: 2.5,
          front: 0,
          back: -2.9,
          steps: lod === 1 ? 2 : 8,
          span: 2.435,
        });
        quad(out, 'brick', w, cx - 2.435, cx + 2.435, base, 8, -2.91, p.light);
      }
  }
  const north = plane(0, -26.8, 0);
  if (lod === 0) quad(out, 'brick', north, -10.68, 10.68, base, 8, 0, p.brick);
  else
    for (let i = 0; i < 4; i++) {
      const cx = -8.0 + i * 5.34;
      pointed(out, north, {
        cx,
        width: 3.7,
        height: 8,
        spring: 3.8,
        rise: 2.6,
        front: 0,
        back: -3,
        steps: lod === 1 ? 2 : 8,
        span: 2.67,
      });
      quad(out, 'brick', north, cx - 2.67, cx + 2.67, base, 8, -3.01, p.light);
    }
  // Southwest domed sanctuary and its open courtyard iwan.
  for (const [a, b] of [
    [
      [-9.7, base, 36.5],
      [-8.3, 14.3, 56],
    ],
    [
      [8.3, base, 36.5],
      [9.7, 14.3, 56],
    ],
    [
      [-9.7, base, 54.6],
      [9.7, 14.3, 56],
    ],
  ])
    box(out, 'brick', a, b, p.brick);
  pointed(out, plane(0, 36.5, Math.PI), {
    width: 6,
    height: 14.3,
    spring: 8.0,
    rise: 4.8,
    front: 0,
    back: -1,
    steps: [2, 4, 8, 12][lod],
    span: 8.3,
    slot: 'tile',
    color: p.blue,
  });
  cap(
    out,
    'roof',
    [
      [
        [-9.7, 36.5],
        [9.7, 36.5],
        [9.7, 56],
        [-9.7, 56],
      ],
    ],
    14.3,
    p.roof,
  );
  lathe(
    out,
    'brick',
    0,
    46,
    [
      [14.25, 8.6],
      [16.5, 8.6],
    ],
    lod === 0 ? 8 : 16,
    p.brick,
  );
  lathe(
    out,
    'tile',
    0,
    46,
    [
      [16, 8.65],
      [18, 8.65],
    ],
    lod === 0 ? 8 : 16,
    p.blue,
  );
  dome(out, 0, 46, 18, 8.6, 8, lod);
  const iw = plane(0, 26.8, Math.PI);
  pointed(out, iw, {
    width: 11.5,
    height: 21.7,
    spring: 11.5,
    rise: 7.3,
    front: 0,
    back: -10,
    steps: [4, 6, 10, 14][lod],
    span: 9.3,
    slot: 'tile',
    color: p.blue,
  });
  for (const side of [-1, 1]) {
    box(
      out,
      'brick',
      [side < 0 ? -24.1 : 9.7, 8, 27],
      [side < 0 ? -9.7 : 27.8, 10.1, 57.1],
      p.brick,
    );
    if (lod >= 2)
      for (let j = 0; j < 4; j++)
        dome(out, side < 0 ? -16.8 : 18.7, 31 + j * 7.1, 10.05, 3.2, 1.55, lod, false);
  }
  if (lod >= 1) {
    archBand(out, iw, 0, 5.75, 11.5, 7.3, 0.025, 0.45, p.ivory, [4, 6, 10, 14][lod]);
    for (const side of [-1, 1])
      panelDecoration(
        out,
        iw,
        side * 7.7,
        side < 0 ? -9.2 : 6.1,
        side < 0 ? -6.1 : 9.2,
        1.3,
        20.9,
        0.03,
        lod,
      );
  }
  // Eastern entrance portal occupies the mapped recess between the plaza and courtyard.
  const en = plane(27.58, 14.6, Math.PI / 2),
    half = 7.0;
  pointed(out, en, {
    width: 8.6,
    height: 31.1,
    spring: 18.4,
    rise: 8.3,
    front: 0,
    back: -6.8,
    steps: [4, 8, 14, 18][lod],
    span: half,
    slot: 'tile',
    color: p.blue,
  });
  const back = plane(20.75, 14.6, Math.PI / 2);
  pointed(out, back, {
    width: 3.0,
    height: 17.3,
    spring: 4.7,
    rise: 1.7,
    front: 0,
    back: -0.55,
    steps: [2, 4, 6, 8][lod],
    span: 4.3,
    slot: 'tile',
    color: p.turquoise,
  });
  pointed(out, back, {
    width: 2.4,
    height: 31.1,
    spring: 20.1,
    rise: 1.7,
    bottom: 17.3,
    front: 0,
    back: -0.55,
    steps: [2, 4, 6, 8][lod],
    span: 4.3,
    slot: 'tile',
    color: p.blue,
  });
  // Direct public entrance stays open below the decorated tympanum.
  rect(out, 'brick', en, -7, 7, 27.1, 31.1, -0.2, -8, p.brick);
  minaret(out, ...en.at(-5.5, 0, -1.8).filter((_, i) => i !== 1), lod);
  minaret(out, ...en.at(5.5, 0, -1.8).filter((_, i) => i !== 1), lod);
  if (lod >= 1) {
    for (const [u, v] of [
      [-7, -4.4],
      [4.4, 7],
    ])
      for (const [y0, y1] of [
        [1.2, 9],
        [9.3, 17],
        [17.3, 25.3],
        [25.6, 30.4],
      ])
        panelDecoration(out, en, (u + v) / 2, u, v, y0, y1, 0.035, lod);
    quad(out, 'tile', en, -7, 7, 29.7, 31.1, 0.04, p.turquoise);
    archBand(out, en, 0, 4.3, 18.4, 8.3, 0.045, 0.45, p.ivory, [4, 8, 14, 18][lod]);
    for (const [y, rise] of [
      [6.4, 0],
      [10.2, 0],
      [14.3, 0],
    ])
      quad(out, 'tile', back, -4.1, 4.1, y, y + 0.6, 0.03, p.ivory);
  }
  const vaultSteps = [4, 4, 12, 18][lod],
    vaultRows = lod < 2 ? 2 : 4;
  for (let row = 0; row < vaultRows; row++)
    for (let j = 0; j < vaultSteps; j++) {
      const ring = (k) => {
        const t = k / vaultRows,
          rx = 4.3 * (1 - 0.54 * t),
          x = -rx + (2 * rx * j) / vaultSteps,
          x1 = -rx + (2 * rx * (j + 1)) / vaultSteps;
        return [
          en.at(x, curve(x, rx, 18.4 + 2 * t, 8.3 - 4 * t), -6.2 * t),
          en.at(x1, curve(x1, rx, 18.4 + 2 * t, 8.3 - 4 * t), -6.2 * t),
        ];
      };
      const a = ring(row),
        b = ring(row + 1);
      face(
        out,
        'tile',
        [a[0], a[1], b[1], b[0]],
        [1, -0.6, 0],
        (row + j) % 3 ? p.turquoise : p.ivory,
      );
    }
  mosaic(out, en, -4.2, 4.2, 26.9, 29.5, 0.05, lod);
  mosaic(out, back, -4.1, 4.1, 7, 17, 0.05, lod);
  // Low modern wings and rooftop lanterns follow the published courtyard roof photograph.
  for (const [x, z] of [
    [-5, -32],
    [6, -32],
    [17, -27],
    [-17, 21],
  ]) {
    if (lod === 0) continue;
    dome(out, x, z, 8, 3.3, 1.8, lod, false);
    lathe(
      out,
      'brick',
      x,
      z,
      [
        [9.7, 0.75],
        [11.4, 0.72],
      ],
      8,
      p.brick,
    );
    dome(out, x, z, 11.35, 0.76, 0.65, lod, false);
  }
  if (lod >= 2) {
    for (const side of [-1, 1]) {
      beam(
        out,
        'metal',
        [side * 10.8, 8.75, -26.6],
        [side * 10.8, 8.75, 26.6],
        0.055,
        0.055,
        p.metal,
      );
      for (let j = 0; j <= 12; j++)
        beam(
          out,
          'metal',
          [side * 10.8, 8, -26.6 + (j * 53.2) / 12],
          [side * 10.8, 8.75, -26.6 + (j * 53.2) / 12],
          0.04,
          0.04,
          p.metal,
        );
    }
    beam(out, 'metal', [-10.6, 8.75, -26.9], [10.6, 8.75, -26.9], 0.05, 0.05, p.metal);
  }
}
export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS }),
  buildDistrict = layered((out) => build(out, 1), { over: LAYERS }),
  buildStreet = layered((out) => build(out, 2), { over: LAYERS }),
  buildCloseup = layered((out) => build(out, 3), { over: LAYERS }),
  buildMaster = buildCloseup;
