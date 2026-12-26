import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  brick: { slot: 'trim', graph: 'brick_longformat', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const cloisonne = rgb('baa78d');
const rubble = rgb('a79a84');
const limestone = rgb('c3b49e');
const marble = rgb('d6ccbc');
const brick = rgb('9d6853');
const tile = rgb('a46952');
const terrace = rgb('b0aa9a');
const timber = rgb('6d5848');
const shadow = rgb('4f483f');
const { floor, outline, narthex, crown } = site;

function face(out, slot, f, u0, u1, y0, y1, d, color) {
  if (u1 - u0 < 0.001 || y1 - y0 < 0.001) return;
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
}

function roof(out, a, b, w, eave, crest) {
  gableRoof(out, 'tile', a, b, w, eave, crest, tile, {
    overhang: 0.18,
    endSlot: 'stone',
    endColor: cloisonne,
  });
}

function portalWall(out, f, bays, base, wallTop, d, level, coloredStone = 'stone') {
  let prior = 0;
  const pier = (u0, u1) => {
    if (level === 0) face(out, coloredStone, f, u0, u1, base, wallTop, 0, cloisonne);
    else fbox(out, coloredStone, f, u0, u1, base, wallTop, -d, 0, cloisonne);
  };
  for (const { center, width, spring, rise } of bays) {
    const half = width * 0.5;
    pier(prior, center - half);
    const head = pointedArch(half, rise, [1, 3, 7, 10][level]);
    for (let i = 1; i < head.length; i++) {
      const [u, y] = head[i - 1],
        [v, z] = head[i];
      const a = f.P(center + u, spring + y),
        b = f.P(center + v, spring + z);
      quad4(out, coloredStone, a, b, f.P(center + v, wallTop), f.P(center + u, wallTop), cloisonne);
      if (level > 0)
        quad4(
          out,
          coloredStone,
          f.P(center + v, spring + z, -d),
          f.P(center + u, spring + y, -d),
          f.P(center + u, wallTop, -d),
          f.P(center + v, wallTop, -d),
          cloisonne,
        );
      if (level > 0)
        quad4(
          out,
          'cut',
          b,
          a,
          f.P(center + u, spring + y, -d),
          f.P(center + v, spring + z, -d),
          limestone,
        );
      if (level > 1) {
        const offsetU = 0.14 * (u / half),
          offsetV = 0.14 * (v / half);
        const a0 = f.P(center + u, spring + y, 0.033),
          b0 = f.P(center + v, spring + z, 0.033);
        quad4(
          out,
          'cut',
          a0,
          b0,
          f.P(center + v + offsetV, spring + z + 0.15, 0.033),
          f.P(center + u + offsetU, spring + y + 0.15, 0.033),
          limestone,
        );
      }
    }
    prior = center + half;
  }
  pier(prior, f.length);
}

function dome(out, level) {
  const n = [12, 20, 36, 48][level];
  const profile = [
    [floor + 8.1, 3.44],
    [floor + 8.32, 3.64],
    [floor + 10.62, 3.6],
    [floor + 10.83, 3.83],
    [floor + 11.02, 3.71],
    [floor + 11.64, 3.23],
    [floor + 12.4, 2.56],
    [floor + 13.03, 1.69],
    [floor + 13.48, 0.63],
    [floor + 13.55, 0.22],
  ];
  const skin = level === 0 ? [profile[0], profile[3], profile[5], profile[7], profile[9]] : profile;
  const point = (band, i) => {
    const t = (i * Math.PI * 2) / n;
    return [
      crown[0] + Math.cos(t) * skin[band][1],
      skin[band][0],
      crown[1] - Math.sin(t) * skin[band][1],
    ];
  };
  for (let k = 1; k < skin.length; k++) {
    for (let i = 0; i < n; i++) {
      const roofRow = level === 0 ? 2 : 5;
      const slot = k >= roofRow ? 'tile' : k === 4 ? 'brick' : 'stone';
      const color = k >= roofRow ? tile : k === 4 ? brick : cloisonne;
      const a = point(k - 1, i),
        b = point(k - 1, i + 1),
        c = point(k, i + 1),
        d = point(k, i);
      quad4(out, slot, a, b, c, d, color);
      if (k === 2 && level > 1 && i % Math.max(2, Math.floor(n / 12)) === 0) {
        const f = wallFace([a[0], a[2]], [b[0], b[2]]);
        opening(out, f, f.length * 0.5, floor + 8.65, Math.min(0.27, f.length * 0.58), 1.44, {
          head: 'round',
          glassSlot: 'timber',
          frameSlot: 'cut',
          frame: marble,
          glass: shadow,
          frameWidth: 0.055,
          frameDepth: 0.064,
          sill: false,
          d: 0.039,
        });
      }
    }
  }
  for (let i = 0; i < n; i++)
    tri(
      out,
      'tile',
      [crown[0], floor + 13.61, crown[1]],
      point(skin.length - 1, i),
      point(skin.length - 1, i + 1),
      tile,
    );
  const top = facade(crown, [1, 0]);
  fbox(out, 'cut', top, -0.042, 0.042, floor + 13.56, floor + 14.14, -0.045, 0.045, limestone);
  fbox(out, 'cut', top, -0.228, 0.228, floor + 13.89, floor + 13.97, -0.045, 0.045, limestone);
}

function church(out, mesh, level) {
  const mainTop = floor + 5.47;
  extrude(mesh, 'stone', outline, floor - 0.62, mainTop, cloisonne, {
    topSlot: 'tile',
    topColor: tile,
  });
  extrude(
    mesh,
    'cut',
    outline.map(([x, z]) => [x + (x - crown[0]) * 0.009, z + (z - crown[1]) * 0.009]),
    floor - 0.36,
    floor + 1.86,
    limestone,
    { top: false },
  );
  roof(out, [2.0, 8.35], [15.95, 8.95], 7.2, mainTop - 0.12, floor + 8.72);
  roof(out, [8.18, 1.06], [7.6, 16.66], 5.48, mainTop - 0.13, floor + 8.66);
  roof(out, [8.9, 8.5], [16.53, 8.84], 4.76, floor + 6.74, floor + 8.03);
  for (const [indices, y] of [
    [[9, 10, 11, 12], 6.76],
    [[7, 8, 9, 10], 5.28],
    [[11, 12, 13, 14], 5.28],
  ]) {
    const edge = indices.map((i) => outline[i]);
    if (y > 5.47)
      extrude(mesh, 'stone', edge, mainTop - 0.025, floor + y, cloisonne, {
        topSlot: 'tile',
        topColor: tile,
      });
  }
  const side = outwardRing(outline);
  if (level > 0) {
    for (let i = 0; i < side.length; i++) {
      const f = wallFace(side[i], side[(i + 1) % side.length]);
      if (f.length < 2.35 || f.normal[0] < 0.16) continue;
      const full = f.origin[0] > 14;
      const width = Math.min(1.53, f.length * 0.62),
        center = f.length * 0.5;
      opening(out, f, center, floor + 2.0, width, 2.05, {
        head: 'round',
        glassSlot: 'timber',
        glass: shadow,
        frameSlot: 'brick',
        frame: brick,
        frameWidth: 0.13,
        frameDepth: 0.081,
        d: 0.057,
        sill: false,
        mullions: 1,
        mullionColor: marble,
      });
      if (full)
        opening(out, f, center, floor + 4.55, width * 0.76, 1.5, {
          head: 'round',
          glassSlot: 'timber',
          glass: shadow,
          frameSlot: 'brick',
          frame: brick,
          frameWidth: 0.12,
          frameDepth: 0.076,
          d: 0.052,
          sill: false,
          mullions: 1,
          mullionColor: marble,
        });
      if (level > 1)
        for (const y of [2.02, 3.02, 4.0, 4.95])
          face(
            out,
            'brick',
            f,
            0.025,
            f.length - 0.025,
            floor + y,
            floor + y + 0.047,
            0.026,
            brick,
          );
    }
  }
  dome(out, level);
}

function exonarthex(out, mesh, level) {
  const west = wallFace(narthex[0], narthex[3]);
  const end = west.length;
  const y = floor + 7.46;
  const bays = [0.152, 0.304, 0.52, 0.73, 0.87].map((part, i) => ({
    center: part * end,
    width: [1.53, 1.64, 2.63, 1.51, 1.39][i],
    spring: floor + 3.3,
    rise: i === 2 ? 1.62 : 1.16,
  }));
  portalWall(out, west, bays, floor - 0.22, y, 0.82, level);
  for (const edge of [
    [1, 0],
    [3, 2],
  ]) {
    const f = wallFace(...edge.map((i) => narthex[i]));
    fbox(out, 'rubble', f, 0, f.length, floor - 0.33, y, -0.6, 0, rubble);
  }
  // The inner wall stands on the katholikon's mapped west arm face, inside the narthex's east edge.
  const [ax, az] = site.axis;
  const westFace = Math.min(...outline.map(([x, z]) => x * ax + z * az));
  const inset = narthex[1][0] * ax + narthex[1][1] * az - westFace;
  const shift = ([x, z]) => [x - inset * ax, z - inset * az];
  const back = wallFace(shift(narthex[1]), shift(narthex[2]));
  fbox(out, 'stone', back, 0, back.length, floor - 0.32, y, -0.52, 0, cloisonne);
  opening(out, back, back.length * 0.48, floor + 0.18, 2.45, 3.73, {
    head: 'round',
    glassSlot: 'timber',
    glass: shadow,
    frameSlot: 'cut',
    d: 0.051,
  });
  extrude(mesh, 'cut', narthex, floor - 0.32, floor + 0.12, limestone, { topColor: terrace });
  const [mx, mz] = narthex.reduce((a, [x, z]) => [a[0] + x / 4, a[1] + z / 4], [0, 0]);
  const lid = narthex.map(([x, z]) => [mx + (x - mx) * 0.977, mz + (z - mz) * 0.977]);
  extrude(mesh, 'cut', lid, y - 0.28, y, limestone, { topSlot: 'tile', topColor: tile });
  // The open exonarthex is the outer half of the narthex depth west of the inner wall.
  const porch = (narthex[1][0] * ax + narthex[1][1] * az - inset - narthex[0][0] * ax - narthex[0][1] * az) / 2;
  const ridge = (p, end) => [
    p[0] + (porch / 2) * ax - end * 0.5 * az,
    p[1] + (porch / 2) * az + end * 0.5 * ax,
  ];
  roof(out, ridge(narthex[0], 1), ridge(narthex[3], -1), porch, y - 0.31, floor + 8.5);
  fbox(out, 'cut', west, -0.05, end + 0.05, y - 0.12, y + 0.06, -0.93, 0.1, limestone);
  for (const [a, b, h] of [
    [0, 1.51, 0.74],
    [3.81, 4.48, 0.35],
    [5.22, 6.13, 0.46],
    [8.14, 9.03, 0.42],
    [end - 1.34, end, 0.69],
  ])
    fbox(out, 'stone', west, a, b, y, y + h, -0.74, -0.015, cloisonne);
  if (level > 0) {
    for (let i = 0; i < bays.length - 1; i++) {
      const left = bays[i];
      const right = bays[i + 1];
      const u = (left.center + left.width / 2 + right.center - right.width / 2) / 2;
      const [x, , z] = west.P(u, 0, 0.12);
      const r = i === 1 ? 0.225 : 0.19;
      tower(mesh, 'cut', [x, z], r, level === 3 ? 12 : 8, floor + 0.18, floor + 3.28, marble, {
        top: true,
      });
      fbox(out, 'cut', west, u - 0.32, u + 0.32, floor + 0.08, floor + 0.26, -0.13, 0.35, marble);
      fbox(out, 'cut', west, u - 0.32, u + 0.32, floor + 3.18, floor + 3.43, -0.16, 0.36, marble);
    }
    for (const [w, up] of [
      [0.55, 0.02],
      [0.97, -0.11],
    ])
      fbox(out, 'cut', west, 1.19, end - 1.1, floor - 0.22, floor + up, -0.08, w, limestone);
  }
}

function wing(out, mesh, w, index, level) {
  const ring = outwardRing(w.ring);
  const edges = ring.map((point, i) => wallFace(point, ring[(i + 1) % ring.length]));
  const inward = index === 0 ? 1 : -1;
  const eave = w.eave + floor;
  const doorRow = edges.find((f) => f.length > 14 && f.normal[0] * inward > 0.8);
  roof(
    out,
    [(w.ring[0][0] + w.ring[1][0]) * 0.5, (w.ring[0][1] + w.ring[1][1]) * 0.5],
    [(w.ring[2][0] + w.ring[3][0]) * 0.5, (w.ring[2][1] + w.ring[3][1]) * 0.5],
    edges.reduce((m, f) => Math.min(m, f.length), Infinity),
    eave,
    eave + w.rise,
  );
  for (const f of edges) {
    if (f !== doorRow) {
      fbox(out, 'rubble', f, 0, f.length, floor - 0.6, eave, -0.42, 0, rubble);
      if (level > 0 && f.length > 14)
        for (let u = 1.75; u < f.length - 1.1; u += 3.05)
          opening(out, f, u, floor + 3.22, 0.65, 1.17, {
            glassSlot: 'timber',
            glass: shadow,
            frameSlot: 'cut',
            frameWidth: 0.071,
            frameDepth: 0.11,
            d: 0.055,
            sill: false,
          });
      continue;
    }
    const n = index === 0 ? 7 : 6;
    const width = f.length / n;
    const bays = Array.from({ length: n }, (_, i) => ({
      center: (i + 0.5) * width,
      width: width - 0.38,
      spring: floor + 1.76,
      rise: 1.0,
    }));
    portalWall(out, f, bays, floor - 0.38, floor + 3.39, 0.41, level, 'rubble');
    fbox(out, 'rubble', f, 0.015, f.length - 0.015, floor + 3.39, floor + 4.22, -0.39, 0, rubble);
    fbox(out, 'cut', f, 0, f.length, floor + 4.16, floor + 4.24, -0.47, 0.045, limestone);
    fbox(out, 'rubble', f, 0, f.length, floor - 0.27, eave, -2.33, -1.99, rubble);
    if (level > 0) {
      for (const [i, g] of bays.entries()) {
        fbox(
          out,
          'timber',
          f,
          g.center - width * 0.5 + 0.055,
          g.center - width * 0.5 + 0.17,
          floor + 4.19,
          eave + 0.055,
          -0.18,
          0.007,
          timber,
        );
        opening(out, f, g.center, floor + 0.05, Math.min(width - 0.46, 1.16), 2.2, {
          glassSlot: 'timber',
          glass: shadow,
          frameSlot: 'cut',
          d: -1.97,
          frameDepth: -1.9,
          frameWidth: 0,
          sill: false,
        });
        if (level > 1 && i > 0)
          fbox(
            out,
            'cut',
            f,
            g.center - width * 0.5 - 0.105,
            g.center - width * 0.5 + 0.104,
            floor + 0.06,
            floor + 1.8,
            -0.08,
            0.035,
            marble,
          );
      }
      fbox(out, 'timber', f, 0, f.length, eave - 0.18, eave, -0.27, 0.07, timber);
    }
  }
}

// The skyline joins wall runs whose plan and footing stay within `tolerance` of the chord.
function straighten(points, tolerance) {
  if (points.length < 3) return points;
  const [x0, z0, y0] = points[0],
    [x1, z1, y1] = points.at(-1);
  const dx = x1 - x0,
    dz = z1 - z0,
    span = dx * dx + dz * dz;
  let worst = 0,
    split = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, z, y] = points[i];
    const t = span > 1e-9 ? Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / span)) : 0;
    const off = Math.max(
      Math.hypot(x - x0 - t * dx, z - z0 - t * dz),
      Math.abs(y - y0 - t * (y1 - y0)),
    );
    if (off > worst) [worst, split] = [off, i];
  }
  if (worst <= tolerance) return [points[0], points.at(-1)];
  return [
    ...straighten(points.slice(0, split + 1), tolerance).slice(0, -1),
    ...straighten(points.slice(split), tolerance),
  ];
}

// Depth of the curtain below the sampled ground line: the coarser planet terrain lies up to 0.87 m
// under that line along the north side.
const FOOTING = 1.2;

function curtain(out, wall, index, level) {
  const { width, height } = wall;
  const points = level === 0 ? straighten(wall.points, 0.3) : wall.points;
  for (let i = 1; i < points.length; i++) {
    const [x, z, a] = points[i - 1],
      [u, v, b] = points[i];
    const f = wallFace([x, z], [u, v]);
    const parts = level === 0 ? 1 : Math.ceil(f.length / 3.3);
    const p = (t, y, d) => f.P(f.length * t, a + (b - a) * t + y, d);
    for (let j = 0; j < parts; j++) {
      const l = j / parts,
        r = (j + 1) / parts;
      const h = (t) => height + 0.32 * Math.sin(t * 5.4 + index) + 0.15 * Math.sin(t * 13.7 + i);
      for (const side of [-1, 1]) {
        const lo = p(l, -FOOTING, (side * width) / 2),
          ro = p(r, -FOOTING, (side * width) / 2);
        const lt = p(l, h(l), side * width * 0.42),
          rt = p(r, h(r), side * width * 0.42);
        if (side === 1) quad4(out, 'rubble', lo, ro, rt, lt, rubble);
        else quad4(out, 'rubble', ro, lo, lt, rt, rubble);
      }
      quad4(
        out,
        'cut',
        p(l, h(l), width * 0.42),
        p(r, h(r), width * 0.42),
        p(r, h(r), -width * 0.42),
        p(l, h(l), -width * 0.42),
        limestone,
      );
    }
    for (const [t, flip] of [
      [0, true],
      [1, false],
    ]) {
      const vertices = [
        p(t, -FOOTING, width / 2),
        p(t, -FOOTING, -width / 2),
        p(t, height, -width * 0.42),
        p(t, height, width * 0.42),
      ];
      quad4(out, 'rubble', ...(flip ? vertices.reverse() : vertices), rubble);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  church(out, mesh, level);
  exonarthex(out, mesh, level);
  for (const [id, w] of site.wings.entries()) wing(out, mesh, w, id, level);
  if (level > 0)
    extrude(
      mesh,
      'cut',
      [
        [-1.97, 19.37],
        [14.84, 19.74],
        [13.74, 42.6],
        [-3.46, 42.37],
      ],
      floor - 0.38,
      floor + 0.08,
      terrace,
      { topSlot: 'stone', topColor: terrace },
    );
  for (const [i, wall] of site.perimeter.entries()) {
    if (level > 0 || wall.height > 2.4) curtain(out, wall, i, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
