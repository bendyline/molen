import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  centroid,
  gableOverQuad,
  loft,
  oculus,
  pane,
} from '../../../../../structure-catalog/surveyed-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};
const stone = rgb('baaf9a'),
  old = rgb('b2a798'),
  mould = rgb('cbbda7'),
  shaded = rgb('928776');
const copper = rgb('79a397'),
  lead = rgb('7b8a87'),
  tile = rgb('8f6b57'),
  glass = rgb('4d6269'),
  oak = rgb('54473d');
const { parts, floor, axis } = site;
const p = (u, v) => [u * axis[0] - v * axis[1], u * axis[1] + v * axis[0]];
const west = (u) => facade(p(u, 0), [-axis[1], axis[0]]);
const towerIds = new Set([
  776574837, 776574838, 776574839, 776574840, 776574847, 776574848, 776728213, 776728214, 776728215,
  776728216, 776728217, 776728218,
]);
const majorIds = new Set([
  776574820, 776574821, 776574822, 776574826, 776574827, 776574835, 776574841, 776574845, 776574846,
  776574849,
]);
const mainRoofs = new Set([776574845, 776574846, 776574849]);
const transeptPiers = new Set([776747050, 776747051, 776747052, 776747053]);

function pointed(out, f, u, y, w, h, level, door = false) {
  if (level < 3) {
    pane(out, f, u, floor + y, w, h, {
      head: 'pointed',
      level,
      panel: door ? 'oak' : 'glass',
      frame: 'cut',
      field: door ? oak : glass,
      surround: stone,
    });
    return;
  }
  opening(out, f, u, floor + y, w, h, {
    head: 'pointed',
    rise: Math.min(w * 0.83, h * 0.53),
    glassSlot: door ? 'oak' : 'glass',
    frameSlot: 'cut',
    glass: door ? oak : glass,
    frame: stone,
    frameWidth: level > 1 ? 0.23 : 0.15,
    frameDepth: 0.17,
    sill: false,
    d: 0.04,
    mullions: door ? 0 : level > 1 ? 2 : 0,
    mullionColor: mould,
  });
}

function part(out, mesh, id, level) {
  const s = parts[id];
  const eave = s.height - s.roofHeight;
  const lower = s.bottom || -1.14;
  const slot = s.tile ? 'tile' : transeptPiers.has(id) ? 'cut' : 'roof';
  const color = s.tile ? tile : transeptPiers.has(id) ? mould : mainRoofs.has(id) ? copper : lead;
  if (eave > lower)
    extrude(mesh, 'stone', s.ring, floor + lower, floor + eave, stone, { top: s.roofHeight === 0 });
  if (s.roofHeight > 0) {
    if (s.kind === 'gabled' && s.ring.length === 4)
      gableOverQuad(
        out,
        slot,
        s.ring,
        floor + eave,
        floor + s.height,
        color,
        { overhang: 0.13, endSlot: 'ashlar', endColor: stone },
        id >= 776574828 && id <= 776574833,
      );
    else
      loft(
        out,
        slot,
        s.ring,
        [
          [floor + eave, 1.018],
          [floor + s.height, 0],
        ],
        color,
      );
  }
  if (
    level < 1 ||
    (level === 1 && !mainRoofs.has(id)) ||
    (!mainRoofs.has(id) && s.height !== 27 && id !== 776574836 && id !== 776574841)
  )
    return;
  const front = outwardRing(s.ring);
  for (let i = 0; i < front.length; i++) {
    const edge = wallFace(front[i], front[(i + 1) % front.length]);
    if (edge.length < 3.65) continue;
    if (id === 776574849 && edge.length < 20) continue;
    const n = Math.max(1, Math.round(edge.length / 8.12));
    for (let j = 0; j < n; j += level === 1 ? 2 : 1) {
      const u = (edge.length * (j + 0.5)) / n;
      // The narrow roof end faces meet the nave or transept. The long elevations carry the bays.
      if (n === 1 && edge.length > 10.5 && level < 2) continue;
      const y = mainRoofs.has(id) ? 24.05 : s.height === 27 ? 11.3 : 6.8;
      const h = mainRoofs.has(id) ? 11.8 : s.height === 27 ? 7.9 : 9.75;
      pointed(out, edge, u, y, Math.min(3.35, (edge.length / n) * 0.7), h, level);
      if (level > 1 && n > 2) {
        const d = 0.32;
        const bay = (edge.length * (j + 1)) / n;
        if (j + 1 < n)
          fbox(
            out,
            'cut',
            edge,
            bay - d,
            bay + d,
            floor + y - 0.3,
            floor + y + h + 1.2,
            0.018,
            0.49,
            stone,
          );
      }
    }
  }
}

function finial(out, mesh, center, r, lo, top, level) {
  tower(
    mesh,
    'cut',
    center,
    r,
    level > 1 ? 6 : 4,
    floor + lo,
    floor + lo + (top - lo) * 0.55,
    mould,
    { top: false },
  );
  const ring = Array.from({ length: 4 }, (_, i) => [
    center[0] + r * Math.cos((i * Math.PI) / 2),
    center[1] + r * Math.sin((i * Math.PI) / 2),
  ]);
  loft(
    out,
    'cut',
    ring,
    [
      [floor + lo + (top - lo) * 0.5, 1],
      [floor + top, 0],
    ],
    mould,
  );
}

function towers(out, mesh, level) {
  for (const [id, north] of [
    [776574847, true],
    [776574848, false],
  ]) {
    const base = parts[id];
    const ring = outwardRing(base.ring);
    extrude(mesh, 'ashlar', ring, floor - 1.32, floor + base.height, stone);
    const bell = north ? parts[776574838] : parts[776574840];
    const shaft = centroid(bell.ring);
    if (north) {
      loft(
        out,
        'ashlar',
        parts[776574839].ring,
        [
          [floor + 44.75, 1.04],
          [floor + 47, 1],
          [floor + 62, 1],
        ],
        stone,
      );
      loft(
        out,
        'cut',
        bell.ring,
        [
          [floor + 61.95, 1.04],
          [floor + 63.05, 1],
          [floor + 76, 1],
          [floor + 84, 0.67],
        ],
        mould,
      );
      loft(
        out,
        'cut',
        parts[776574837].ring,
        [
          [floor + 78.9, 1.02],
          [floor + 84, 1],
          [floor + 95, 0.67],
          [floor + 108, 0.28],
          [floor + 112, 0],
        ],
        old,
      );
      if (level > 0) {
        for (const [i, [x, z]] of outwardRing(bell.ring).entries()) {
          if (level === 1 && i % 2) continue;
          finial(out, mesh, [x, z], 0.66, 62, 80.5, level);
          finial(
            out,
            mesh,
            [shaft[0] + (x - shaft[0]) * 0.7, shaft[1] + (z - shaft[1]) * 0.7],
            0.47,
            77.8,
            88.7,
            level,
          );
        }
      }
    } else {
      loft(
        out,
        'cut',
        bell.ring,
        [
          [floor + 40.82, 1.03],
          [floor + 48.15, 1],
          [floor + 59, 0.78],
          [floor + 92.7, 0.17],
          [floor + 102, 0],
        ],
        old,
      );
      if (level > 0)
        for (const corner of [776728213, 776728214, 776728215, 776728216]) {
          const item = parts[corner];
          loft(
            out,
            'cut',
            item.ring,
            [
              [floor + 40.78, 1],
              [floor + 49.1, 0.93],
              [floor + 59, 0],
            ],
            mould,
          );
        }
    }
    finial(out, mesh, shaft, 0.48, north ? 111.25 : 101.43, north ? 114.75 : 104.64, level);
    const tip = facade(shaft, axis);
    const top = north ? 115 : 105;
    fbox(out, 'cut', tip, -0.08, 0.08, floor + top - 1.18, floor + top, -0.08, 0.08, mould);
    if (level === 0) continue;
    for (let i = 0; i < ring.length; i++) {
      const f = wallFace(ring[i], ring[(i + 1) % ring.length]);
      for (const y of [12.55, 26.97, north ? 44.77 : 40.77])
        fbox(out, 'cut', f, 0, f.length, floor + y - 0.19, floor + y + 0.26, -0.14, 0.22, mould);
      for (const x of [0.235, 0.765])
        pointed(out, f, f.length * x, 29.6, Math.min(2.85, f.length * 0.23), 9.7, level);
      if (level > 1)
        for (const u of [0.38, f.length - 0.38])
          fbox(out, 'cut', f, u - 0.29, u + 0.29, floor + 2, floor + base.height, 0, 0.44, mould);
    }
    if (north) {
      const square = outwardRing(parts[776574839].ring);
      for (let i = 0; i < square.length; i++) {
        const f = wallFace(square[i], square[(i + 1) % square.length]);
        pointed(out, f, f.length * 0.5, 48.6, f.length * 0.43, 10.3, level);
      }
      const oct = outwardRing(bell.ring);
      for (let i = 0; i < oct.length; i++) {
        const f = wallFace(oct[i], oct[(i + 1) % oct.length]);
        pointed(out, f, f.length * 0.5, 64.05, Math.min(f.length * 0.66, 2.65), 10.3, level);
      }
    }
  }
}

function front(out, level) {
  const f = west(-9.73);
  fbox(out, 'ashlar', f, 0.11, 18.12, floor - 1.2, floor + 41.25, -8.6, 0, stone);
  if (level === 0) return;
  for (const [u, y, w, h] of [
    [3.55, 0, 3.14, 9.6],
    [9.15, 0, 4.1, 11.5],
    [14.57, 0, 3.21, 9.7],
  ]) {
    fbox(
      out,
      'cut',
      f,
      u - w * 0.58,
      u + w * 0.58,
      floor + y - 0.13,
      floor + y + h * 0.53,
      -0.03,
      0.34,
      shaded,
    );
    pointed(out, f, u, y + 0.12, w, h, level, true);
    if (level > 1)
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = u + sign * (w * 0.51 + i * 0.24);
          fbox(
            out,
            'cut',
            f,
            x - 0.075,
            x + 0.075,
            floor + 0.35,
            floor + h * 0.63,
            -0.015,
            0.27 + 0.18 * i,
            mould,
          );
        }
      }
  }
  for (const [u, y, h] of [
    [4.2, 13.85, 10.0],
    [9.1, 13.85, 11.9],
    [14.07, 13.85, 10],
  ])
    pointed(out, f, u, y, 3.54, h, level);
  oculus(out, f, 9.15, floor + 31.62, 5.29, {
    level,
    frame: 'cut',
    border: mould,
    panel: 'glass',
    field: glass,
    ribs: 12,
  });
  for (const y of [12.05, 25.67, 39.24, 41.2])
    fbox(out, 'cut', f, 0.08, 18.21, floor + y - 0.22, floor + y + 0.22, -0.07, 0.31, mould);
  if (level > 1)
    for (let u = 0.87; u < 17.7; u += 1.22)
      fbox(out, 'cut', f, u - 0.2, u + 0.2, floor + 41.23, floor + 42.77, -0.12, 0.22, mould);
}

function bridge(out, brace, level, lower) {
  const f = wallFace(brace.from, brace.to);
  const reach = f.length;
  const base = floor + (lower ? 16.45 : 25.68);
  const rise = lower ? 7.16 : 9.5;
  const cross = lower ? 0.46 : 0.595;
  const count = [3, 3, 7, 13][level];
  const point = (t, y, z) => f.P(reach * t, y, z);
  for (let i = 1; i <= count; i++) {
    const a = (i - 1) / count,
      b = i / count;
    const arch = (t) => base + rise * Math.sin(t * Math.PI * 0.49);
    const cap = (t) => base + 2.65 + rise * (0.1 + 0.9 * t);
    const y0 = arch(a),
      y1 = arch(b),
      z0 = Math.max(y0 + 0.63, cap(a)),
      z1 = Math.max(y1 + 0.63, cap(b));
    quad4(
      out,
      'ashlar',
      point(a, y0, cross),
      point(b, y1, cross),
      point(b, z1, cross),
      point(a, z0, cross),
      stone,
    );
    quad4(
      out,
      'ashlar',
      point(b, y1, -cross),
      point(a, y0, -cross),
      point(a, z0, -cross),
      point(b, z1, -cross),
      stone,
    );
    if (level > 1) {
      quad4(
        out,
        'cut',
        point(a, z0, cross),
        point(b, z1, cross),
        point(b, z1, -cross),
        point(a, z0, -cross),
        mould,
      );
      quad4(
        out,
        'cut',
        point(b, y1, cross),
        point(a, y0, cross),
        point(a, y0, -cross),
        point(b, y1, -cross),
        shaded,
      );
    }
  }
}

function buttresses(out, mesh, level) {
  for (const [i, brace] of site.buttresses.entries()) {
    if (level === 0 && i % 2 === 0 && i < 18) continue;
    const f = wallFace(brace.from, brace.to);
    fbox(out, 'ashlar', f, -1.52, 0.62, floor - 1.58, floor + 28.77, -0.87, 0.87, stone);
    bridge(out, brace, level, false);
    if (level > 0) {
      if (level > 1) bridge(out, brace, level, true);
      if (level > 1 || i % 2 === 0) finial(out, mesh, brace.from, 0.67, 28.36, 32.38, level);
      fbox(out, 'cut', f, -1.78, 0.82, floor + 26.3, floor + 26.78, -1.05, 1.05, mould);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  const footprint = level < 2 ? site.outlineCoarse : site.outlineMedium;
  extrude(mesh, 'stone', footprint, floor - 5.25, floor + 0.38, old, { top: level > 1 });
  for (const value of Object.keys(parts)) {
    const id = +value;
    if (towerIds.has(id) || (level === 0 && !majorIds.has(id))) continue;
    if (level === 1 && !majorIds.has(id) && parts[id].height < 16) continue;
    part(out, mesh, id, level);
  }
  towers(out, mesh, level);
  front(out, level);
  for (const [side, v] of [
    [-1, -23.68],
    [1, 41.22],
  ]) {
    const f = facade(p(58.4, v), side > 0 ? axis : axis.map((x) => -x));
    if (level < 1) continue;
    for (const u of [-8.08, 0, 8.08]) pointed(out, f, u, 0.22, 3.5, 11.23, level, true);
    oculus(out, f, 0, floor + 27.2, 5.18, {
      level,
      frame: 'cut',
      border: mould,
      panel: 'glass',
      field: glass,
      ribs: 10,
    });
    for (const u of [-11.8, 11.8])
      fbox(out, 'cut', f, u - 0.67, u + 0.67, floor + 1, floor + 36.6, -0.2, 0.56, mould);
  }
  buttresses(out, mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
