import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  dome: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const { axis, cross, floor } = site;
const brick = rgb('c09175'),
  brickShade = rgb('ad816b'),
  stone = rgb('c7c0ae'),
  limestone = rgb('bcb29b');
const slate = rgb('777b76'),
  metal = rgb('6e7875'),
  glass = rgb('637373'),
  wood = rgb('6c5140'),
  iron = rgb('60645a');
const h = (y) => floor + y;
const xy = (u, v) => [u * axis[0] + v * cross[0], u * axis[1] + v * cross[1]];
const frame = (u0, v0, u1, v1) => wallFace(xy(u0, v0), xy(u1, v1));
const rect = (a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map((p) => xy(...p));

function roof(out, [a, b, c, d], eave, rise, turn = false) {
  const u = (a + b) / 2,
    v = (c + d) / 2;
  gableRoof(
    out,
    'roof',
    turn ? xy(u, c) : xy(a, v),
    turn ? xy(u, d) : xy(b, v),
    turn ? b - a : d - c,
    h(eave),
    h(eave + rise),
    slate,
    { endSlot: 'brick', endColor: brickShade, overhang: 0.12 },
  );
}

function stoneBand(out, f, y, depth = 0.24) {
  fbox(out, 'trim', f, 0, f.length, h(y), h(y + 0.25), -0.11, depth, stone);
}

function frontWindows(out, f, y0, y1, y2, level, style = 'ordinary') {
  const w = f.length;
  if (w < 3.06) return;
  const n = Math.max(1, Math.round(w / (level === 1 ? 7.2 : 4.48))),
    step = w / n;
  for (let i = 0; i < n; i++) {
    const x = step * (i + 0.5),
      width = Math.min(step * 0.58, 1.83);
    if (level >= 2 && step > 3.23)
      fbox(
        out,
        'trim',
        f,
        i * step + 0.07,
        i * step + 0.36,
        h(y0 - 0.09),
        h(y2 + 2.67),
        -0.07,
        0.173,
        stone,
      );
    opening(out, f, x, h(y0), width, 2.86, {
      head: 'round',
      glass,
      frame: stone,
      sill: level === 3,
      frameWidth: level === 3 ? 0.16 : 0,
    });
    opening(out, f, x, h(y1), width, 3.19, {
      head: 'flat',
      glass,
      frame: stone,
      sill: level === 3,
      frameWidth: level === 3 ? 0.14 : 0,
    });
    if (level >= 2) {
      opening(out, f, x, h(y2), width * 0.82, 2.01, {
        head: 'flat',
        glass,
        frame: stone,
        sill: false,
        frameWidth: level === 3 ? 0.125 : 0,
      });
      if (i % 2 === 0)
        tri(
          out,
          'trim',
          f.P(x - width * 0.59, h(y1 + 3.26), 0.18),
          f.P(x + width * 0.59, h(y1 + 3.26), 0.18),
          f.P(x, h(y1 + 3.68), 0.18),
          stone,
        );
    }
    if (level === 3 && step > 3.45 && style === 'principal') {
      const half = width * 0.83;
      fbox(out, 'trim', f, x - half, x + half, h(y1 - 0.43), h(y1 - 0.18), 0.06, 0.63, limestone);
      fbox(out, 'iron', f, x - half, x + half, h(y1 + 0.64), h(y1 + 0.74), 0.56, 0.638, iron);
      for (let j = 0; j <= 5; j++) {
        const u = x - half + (2 * half * j) / 5;
        fbox(out, 'iron', f, u - 0.025, u + 0.025, h(y1 - 0.19), h(y1 + 0.65), 0.572, 0.623, iron);
      }
    }
  }
}

function body(out, mesh, level) {
  extrude(mesh, 'brick', site.outline, site.base, h(15.75), brick, {
    holes: [site.court],
    topSlot: 'roof',
    topColor: slate,
  });
  extrude(mesh, 'paving', site.court, site.base, site.innerFloor, limestone);
  extrude(mesh, 'brick', rect(-17.48, 1.74, -21.59, 22.5), h(15.7), h(23.1), brick, {
    topSlot: 'roof',
    topColor: slate,
  });
  for (const [box, eave, rise, turn] of [
    [[-103.43, -20.0, -58.9, -41.76], 15.75, 4.12, false],
    [[-105.07, -21.0, 45.0, 60.34], 15.75, 4.2, false],
    [[-15.96, 47.89, -30.89, -12.9], 15.76, 5.38, false],
    [[-15.96, 46.9, 17.95, 32.32], 15.76, 5.36, false],
    [[33.6, 47.91, -13.1, 18.52], 15.76, 4.13, true],
    [[-16.2, 1.37, -20.8, 22.13], 23.14, 3.48, true],
  ])
    roof(out, box, eave, rise, turn);
  for (const ring of [outwardRing(site.outline), outwardRing(site.court).reverse()]) {
    for (const [i, a] of ring.entries()) {
      const f = wallFace(a, ring[(i + 1) % ring.length]);
      if (f.length < 2.55) continue;
      const [x, , z] = f.P(f.length * 0.5, 0),
        u = x * axis[0] + z * axis[1];
      const v = x * cross[0] + z * cross[1],
        outside = ring.length > 9;
      if (level === 0) {
        const d = 0.09;
        quad4(
          out,
          'trim',
          f.P(0, h(15.3), d),
          f.P(f.length, h(15.3), d),
          f.P(f.length, h(15.74), d),
          f.P(0, h(15.74), d),
          stone,
        );
        continue;
      }
      stoneBand(out, f, 15.55, 0.33);
      if (level >= 2) {
        stoneBand(out, f, 5.42);
        stoneBand(out, f, 11.34);
      }
      if (outside && Math.abs(v) < 15.6 && u > site.portal.u - 1 && u < -12) {
        const point = (distance) => {
          const [x, , z] = f.P(distance, 0);
          return [x, z];
        };
        for (const [start, end] of [
          [0.34, f.length * 0.238],
          [f.length * 0.748, f.length - 0.38],
        ]) {
          frontWindows(
            out,
            wallFace(point(start), point(end)),
            0.74,
            6.72,
            12.89,
            level,
            'principal',
          );
        }
        continue;
      }
      frontWindows(out, f, 0.74, 6.72, 12.89, level, outside && u < -11 ? 'principal' : 'ordinary');
    }
  }
}

function archFront(out, f, a, b, start, spring, top, depth, level) {
  const mid = (a + b) / 2,
    half = (b - a) * 0.5;
  const rise = Math.min(1, (top - spring - 0.13) / half);
  const arc = roundArch(half, [3, 4, 8, 11][level]).map(([u, y]) => [u, y * rise]);
  for (let i = 0; i < arc.length - 1; i++) {
    const [u, y] = arc[i],
      [v, z] = arc[i + 1];
    quad4(
      out,
      'trim',
      f.P(mid + u, spring + y),
      f.P(mid + v, spring + z),
      f.P(mid + v, top),
      f.P(mid + u, top),
      stone,
    );
    quad4(
      out,
      'trim',
      f.P(mid + v, spring + z),
      f.P(mid + u, spring + y),
      f.P(mid + u, spring + y, -depth),
      f.P(mid + v, spring + z, -depth),
      limestone,
    );
  }
  if (level >= 2) {
    for (const x of [a, b])
      fbox(out, 'trim', f, x - 0.07, x + 0.07, start, spring + 0.03, -0.14, 0.061, stone);
    fbox(
      out,
      'trim',
      f,
      mid - 0.13,
      mid + 0.13,
      spring + half * rise - 0.045,
      spring + half * rise + 0.23,
      -0.053,
      0.15,
      stone,
    );
  }
}

function entrance(out, level) {
  const { u, span, columns } = site.portal;
  const f = frame(u, span[0], u, span[1]),
    w = f.length,
    step = w / columns;
  const bottom = h(-0.46),
    depth = 2.97;
  fbox(out, 'paving', f, -0.21, w + 0.21, h(-1.91), h(0.07), -depth, 0.65, limestone);
  fbox(out, 'trim', f, -0.12, w + 0.12, h(6.53), h(7.66), -depth, 0.24, stone);
  for (let i = 0; i <= columns; i++) {
    const t = i * step,
      a = Math.max(0, t - 0.47),
      b = Math.min(w, t + 0.47);
    fbox(out, 'trim', f, a, b, bottom, h(6.62), -depth, 0.014, stone);
    if (i < columns)
      archFront(out, f, t + 0.47, t + step - 0.47, bottom, h(3.48), h(6.57), depth, level);
  }
  if (level >= 1) {
    const rear = frame(-16.28, span[0], -16.28, span[1]);
    for (let i = 0; i < columns; i++)
      opening(out, rear, ((i + 0.5) * rear.length) / columns, h(0.09), 2.89, 4.62, {
        head: 'round',
        glassSlot: 'timber',
        glass: wood,
        frame: stone,
        frameWidth: level >= 2 ? 0.22 : 0,
        sill: false,
        d: 0.17,
      });
  }
  const west = frame(-17.72, -22.18, -17.72, 22.19),
    W = west.length;
  for (const y of [11.3, 15.7, 19.91, 23.01]) stoneBand(out, west, y, 0.34);
  for (const side of [0, 1]) {
    const r = side === 0 ? [0, W * 0.277] : [W * 0.723, W];
    fbox(out, 'brick', west, ...r, h(18.65), h(22.97), -0.63, 0.09, brickShade);
  }
  const crest = frame(-17.7, -9.37, -17.7, 9.37),
    C = crest.length;
  const crown = [
    [0, 23.0],
    [2.76, 23.75],
    [4.12, 25.44],
    [5.36, 26.24],
    [7.16, 26.65],
    [C - 7.16, 26.65],
    [C - 5.36, 26.24],
    [C - 4.12, 25.44],
    [C - 2.76, 23.75],
    [C, 23.0],
  ];
  for (let i = 0; i < crown.length - 1; i++) {
    const [a, y] = crown[i],
      [b, Y] = crown[i + 1];
    quad4(
      out,
      'trim',
      crest.P(a, h(22.91), 0.16),
      crest.P(b, h(22.91), 0.16),
      crest.P(b, h(Y), 0.16),
      crest.P(a, h(y), 0.16),
      stone,
    );
    if (level)
      beam(
        out,
        'trim',
        crest.P(a, h(y + 0.09), 0.19),
        crest.P(b, h(Y + 0.09), 0.19),
        0.155,
        0.27,
        stone,
      );
  }
  for (const t of [0.18, 0.5, 0.82]) {
    const [x, , z] = crest.P(C * t, 0, -0.31),
      start = h(t === 0.5 ? 26.62 : 25.6),
      size = level === 0 ? 4 : 7;
    const layers =
      level === 0
        ? [
            [start, 0.28, 0.28],
            [start + 1.23, 0.22, 0.21],
            [start + 1.93, 0, 0],
          ]
        : [
            [start, 0.24, 0.26],
            [start + 0.54, 0.37, 0.37],
            [start + 1.12, 0.29, 0.27],
            [start + 1.37, 0.19, 0.18],
            [start + 1.73, 0.13, 0.12],
            [start + 1.93, 0, 0],
          ];
    lathe(out, 'trim', [x, z], layers, size, stone);
  }
  if (level >= 1) {
    frontWindows(out, west, 7.82, 13.01, 18.38, level, 'ordinary');
    opening(out, crest, C * 0.5, h(23.28), 2.17, 2.63, {
      head: 'round',
      glass: limestone,
      frame: stone,
      frameWidth: level > 1 ? 0.11 : 0,
      sill: false,
      d: 0.174,
    });
  }
}

function pavilions(out, level) {
  for (const { center, radius: r } of site.pavilion) {
    const n = [7, 12, 20, 24][level];
    lathe(
      out,
      'brick',
      center,
      [
        [h(15.5), r + 0.04, r + 0.04],
        [h(22.24), r + 0.04, r + 0.04],
      ],
      n,
      brick,
      { capTop: false },
    );
    if (level === 0) {
      lathe(
        out,
        'dome',
        center,
        [
          [h(22.3), r, r],
          [h(27.3), r * 0.62, r * 0.62],
          [h(29.6), r * 0.2, r * 0.2],
          [h(35.9), 0, 0],
        ],
        n,
        metal,
      );
      continue;
    }
    lathe(
      out,
      'trim',
      center,
      [
        [h(21.96), r + 0.1, r + 0.1],
        [h(22.4), r + 0.27, r + 0.27],
      ],
      n,
      stone,
      { capTop: false },
    );
    lathe(
      out,
      'dome',
      center,
      [
        [h(22.33), r, r],
        [h(24.78), r * 0.87, r * 0.87],
        [h(27.4), r * 0.58, r * 0.58],
        [h(29.28), r * 0.245, r * 0.245],
        [h(29.54), r * 0.198, r * 0.198],
      ],
      n,
      metal,
      { capTop: false },
    );
    lathe(
      out,
      'dome',
      center,
      [
        [h(29.42), 1.41, 1.41],
        [h(32.56), 1.18, 1.18],
        [h(34.21), 0.63, 0.63],
        [h(34.8), 0.04, 0.04],
      ],
      n,
      slate,
    );
    beam(
      out,
      'iron',
      [center[0], h(34.62), center[1]],
      [center[0], h(36.29), center[1]],
      0.1,
      0.11,
      iron,
    );
    if (level === 0) continue;
    const sides = level === 1 ? 8 : 12;
    for (let i = 0; i < sides; i++) {
      const angle = (2 * Math.PI * i) / sides,
        x = Math.cos(angle),
        z = Math.sin(angle);
      const a = [center[0] + (r + 0.03) * x - 0.92 * z, center[1] + (r + 0.03) * z + 0.92 * x];
      const b = [center[0] + (r + 0.03) * x + 0.92 * z, center[1] + (r + 0.03) * z - 0.92 * x];
      const f = wallFace(a, b);
      opening(out, f, f.length * 0.5, h(17.9), 1.73, 2.65, {
        head: 'round',
        glass,
        frame: stone,
        frameWidth: level > 1 ? 0.13 : 0,
        sill: false,
      });
    }
  }
}

function gallery(out, mesh, level) {
  const a = site.passage[19],
    b = site.passage[16],
    f = wallFace(a, b),
    w = f.length;
  const y = site.gateFloor + 0.49,
    top = y + 4.62;
  extrude(mesh, 'roof', site.passage, top - 0.21, top, slate);
  if (level === 0) {
    for (let i = 0; i <= 10; i++) {
      const a = Math.max(0, (w * i) / 10 - 0.34),
        b = Math.min(w, (w * i) / 10 + 0.34);
      quad4(out, 'trim', f.P(a, y - 0.4), f.P(b, y - 0.4), f.P(b, top), f.P(a, top), stone);
    }
  } else {
    const n = level === 1 ? 16 : 19;
    for (let i = 0; i < n; i++) {
      const u = (w * i) / n,
        v = (w * (i + 1)) / n;
      fbox(out, 'trim', f, u, u + 0.38, y - 0.4, top - 0.18, -0.31, 0.08, stone);
      archFront(out, f, u + 0.38, v - 0.035, y - 0.35, y + 2.15, top, 0.53, level);
    }
  }
  extrude(mesh, 'brick', site.gate, site.gateFloor - 0.74, site.gateFloor + 6.1, brick, {
    topSlot: 'roof',
    topColor: slate,
  });
  if (level >= 1) {
    const ring = outwardRing(site.gate);
    for (const [i, p] of ring.entries()) {
      const f = wallFace(p, ring[(i + 1) % ring.length]);
      if (f.length > 2.59)
        opening(out, f, f.length * 0.5, site.gateFloor + 2.18, 1.34, 2.55, {
          head: 'round',
          glass,
          frame: stone,
          frameWidth: level > 1 ? 0.125 : 0,
          sill: false,
        });
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  body(out, mesh, level);
  entrance(out, level);
  pavilions(out, level);
  gallery(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
