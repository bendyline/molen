/**
 * Markthal, Rotterdam. The section is a horseshoe swept along the mapped 118.3 m axis: grey stone
 * end walls with small square windows round a cable-net glass front, fifteen bays of recessed
 * balconies on both long sides, a broad pale roof, and a coloured vault over the market stalls.
 * +Z is the end toward Binnenrotte and Blaak station (east), +X the Grotemarkt side (north).
 */
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.82, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.72, metallic: 0.05 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.08 },
  pavement: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  pane: {
    localRef: 'palette:#7f8d93',
    name: 'cable-net end glazing',
    slot: 'window',
    roughness: 0.14,
    metallic: 0.05,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.2, 0.25, 0.28, 0.46],
  },
  apartment: {
    localRef: 'palette:#ffffff',
    name: 'apartment glazing',
    slot: 'window',
    roughness: 0.32,
    metallic: 0.06,
  },
  vault: {
    localRef: 'palette:#ffffff',
    name: 'abstract painted vault',
    slot: 'roof',
    roughness: 0.86,
    metallic: 0,
  },
};

const stone = rgb('8b8e90'),
  slab = rgb('7d8082'),
  fin = rgb('76797b'),
  roofing = rgb('a9afb2'),
  steel = rgb('43484c'),
  floor = rgb('8e8d89'),
  dark = rgb('2f363b'),
  balustrade = rgb('a7b7bd');
const glazing = ['3a444b', '4b565d', '69757a', '3f4a50', '8d9493', '46525a'].map(rgb);
const small = ['55626a', '8ea0a8', '3c474e', '6f7f87', 'b9c3c6'].map(rgb);
const half = 59.15;

// Outer and inner section read from the end elevation: [height, half width].
const outer = [
  [0, 35.15],
  [4.2, 35.15],
  [8.2, 34.95],
  [11.3, 34.55],
  [14.4, 34.0],
  [17.5, 33.3],
  [20.6, 32.4],
  [23.7, 31.2],
  [26.8, 29.6],
  [29.9, 27.8],
  [33.0, 25.3],
  [36.1, 21.4],
  [37.9, 17.0],
  [39.1, 11.6],
  [39.8, 5.8],
  [40, 0],
];
const inner = [
  [0, 18.7],
  [4.2, 20.2],
  [8.2, 20.9],
  [13, 20.9],
  [18, 20.3],
  [22.6, 19.0],
  [26.6, 16.9],
  [29.8, 13.9],
  [32.3, 9.6],
  [33.7, 4.5],
  [34, 0],
];
const levels = [8.2, 11.3, 14.4, 17.5, 20.6, 23.7, 26.8, 29.9, 33.0, 36.1];
const at = (table, y) => {
  for (let i = 1; i < table.length; i++) {
    const [y0, x0] = table[i - 1],
      [y1, x1] = table[i];
    if (y <= y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  }
  return 0;
};
/** A closed half section, right side base to left side base. */
const horseshoe = (table) => [
  ...table.map(([y, x]) => [x, y]),
  ...table
    .slice(0, -1)
    .reverse()
    .map(([y, x]) => [-x, y]),
];
const outside = horseshoe(outer),
  vault = horseshoe(inner);
/** A quad on one long side: mirrored for the south side with its winding kept. */
function sided(out, slot, side, a, b, c, d, color) {
  const m = ([x, y, z]) => [side * x, y, z];
  if (side > 0) quad4(out, slot, a, b, c, d, color);
  else quad4(out, slot, m(b), m(a), m(d), m(c), color);
}
/** A face of constant section, z1 to z0, seen from outside with +Z on the viewer's left. */
const strip = (out, slot, side, [xa, ya], [xb, yb], z0, z1, color) =>
  sided(out, slot, side, [xa, ya, z1], [xa, ya, z0], [xb, yb, z0], [xb, yb, z1], color);

/** Stitch two open section lines into one flat wall in the plane z. */
function ringFace(out, slot, z, facing, color) {
  const steps = 26;
  const pick = (line, t) => {
    const lengths = [0];
    for (let i = 1; i < line.length; i++)
      lengths.push(
        lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
      );
    const target = t * lengths.at(-1);
    let i = 1;
    while (i < line.length - 1 && lengths[i] < target) i++;
    const f = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    return [0, 1].map((k) => line[i - 1][k] + (line[i][k] - line[i - 1][k]) * f);
  };
  // Shared corner points: every table point of the outer line, matched along the inner line.
  const total = outside.length - 1;
  const inside = Array.from({ length: outside.length }, (_, i) => pick(vault, i / total));
  for (let i = 0; i < total; i++) {
    const a = [...outside[i], z],
      b = [...outside[i + 1], z],
      c = [...inside[i + 1], z],
      d = [...inside[i], z];
    if (facing > 0) quad4(out, slot, a, b, c, d, color);
    else quad4(out, slot, d, c, b, a, color);
  }
  return { steps, inside };
}

function endWalls(out, detail) {
  let lining;
  for (const side of [-1, 1]) {
    const z = side * half;
    lining = ringFace(out, 'stone', z, side, stone).inside;
    // The stone returns 0.9 m round the edge; its back closes the balcony ends.
    const back = z - side * 0.9;
    for (let i = 0; i + 1 < outside.length; i++) {
      const [xa, ya] = outside[i],
        [xb, yb] = outside[i + 1];
      const p = [xa, ya, Math.max(z, back)],
        q = [xa, ya, Math.min(z, back)],
        r = [xb, yb, Math.min(z, back)],
        s = [xb, yb, Math.max(z, back)];
      quad4(out, 'stone', p, q, r, s, stone);
    }
    if (detail) {
      for (const wing of [-1, 1])
        for (let k = 0; k + 1 < outer.length - 4; k++) {
          const [y0, x0] = outer[k],
            [y1, x1] = outer[k + 1];
          const a = [wing * x0, y0, back],
            b = [wing * x1, y1, back],
            c = [wing * (x1 - 2.6), y1, back],
            d = [wing * (x1 - 2.6), y0, back];
          if (side * wing > 0) quad4(out, 'stone', d, c, b, a, stone);
          else quad4(out, 'stone', a, b, c, d, stone);
        }
    }
    endWindows(out, side, detail);
  }
  return lining;
}

/** Small square windows, staggered from floor to floor between the two edges of the stone. */
function endWindows(out, side, detail) {
  const rows = [2.0, 6.1, ...levels.slice(0, 9).map((y) => y + 1.6), 37.4];
  const z = side * (half + 0.045);
  rows.forEach((y, row) => {
    const size = row < 2 ? 0.95 : 0.74,
      tall = row === 0 ? 1.35 : size;
    const out0 = at(outer, y + tall) - 1.2,
      in0 = y > 32.4 ? -1 : at(inner, Math.max(0, y - tall)) + 1.3;
    const step = 4.55,
      shift = row % 2 ? step / 2 : 0;
    for (let i = -9; i <= 9; i++) {
      const x = i * step + shift;
      if (Math.abs(x) + size > out0 || Math.abs(x) - size < in0) continue;
      const tone = small[(((i * 7 + row * 3 + side) % 5) + 5) % 5];
      const p = (dx, dy, dz = 0) => [x + dx * side, y + dy, z + dz * side];
      quad4(
        out,
        'apartment',
        p(-size, -tall),
        p(size, -tall),
        p(size, tall),
        p(-size, tall),
        detail ? tone : small[0],
      );
      if (detail > 1)
        quad4(
          out,
          'trim',
          p(-0.05, -tall, 0.03),
          p(0.05, -tall, 0.03),
          p(0.05, tall, 0.03),
          p(-0.05, tall, 0.03),
          steel,
        );
    }
  });
}

function longSides(out, detail) {
  const z0 = -half + 0.9,
    z1 = half - 0.9,
    bay = (z1 - z0) / 15;
  const decks = [4.2, ...levels];
  for (const side of [-1, 1]) {
    if (!detail) {
      // From afar each floor is a slab edge over a dark band on the section line.
      const stops = [0, ...decks];
      for (let k = 0; k + 1 < stops.length; k++) {
        const y0 = stops[k],
          y1 = stops[k + 1],
          cut = y1 - 0.75;
        strip(
          out,
          'apartment',
          side,
          [at(outer, y0), y0],
          [at(outer, cut), cut],
          z0,
          z1,
          rgb('5a666c'),
        );
        strip(out, 'stone', side, [at(outer, cut), cut], [at(outer, y1), y1], z0, z1, slab);
      }
    } else {
      const recess = 1.9;
      let below = 35.15 - 1.1;
      // Shop fronts below the first deck, then one recessed glass wall a floor.
      const floors = [0, ...decks];
      for (let k = 0; k + 1 < floors.length; k++) {
        const y0 = floors[k],
          y1 = floors[k + 1];
        const x0 = at(outer, y0),
          x1 = at(outer, y1);
        const wall = k < 2 ? 35.15 - 1.1 - k * 0.2 : x1 - recess;
        if (k) {
          // The deck: front edge, walking surface and soffit.
          strip(out, 'stone', side, [x0, y0 - 0.42], [x0, y0 + 0.06], z0, z1, slab);
          strip(out, 'stone', side, [x0, y0 + 0.06], [wall, y0 + 0.06], z0, z1, slab);
          strip(out, 'stone', side, [below, y0 - 0.42], [x0, y0 - 0.42], z0, z1, slab);
        }
        const parts = detail > 1 ? 3 : 1;
        for (let j = 0; j < 15; j++)
          for (let n = 0; n < parts; n++) {
            const a = z0 + bay * (j + n / parts),
              b = z0 + bay * (j + (n + 1) / parts);
            const tone =
              detail > 1
                ? glazing[(j * 5 + n * 2 + k * 3 + (side > 0 ? 1 : 0)) % glazing.length]
                : rgb('505c62');
            strip(out, 'apartment', side, [wall, y0 + 0.06], [wall, y1 - 0.42], a, b, tone);
          }
        if (k > 0) {
          const rail = x0 - 0.1;
          strip(out, 'trim', side, [rail, y0 + 0.06], [rail, y0 + 1.02], z0, z1, balustrade);
          if (detail > 1)
            sided(
              out,
              'trim',
              side,
              [rail - 0.06, y0 + 0.06, z0],
              [rail - 0.06, y0 + 0.06, z1],
              [rail - 0.06, y0 + 1.02, z1],
              [rail - 0.06, y0 + 1.02, z0],
              balustrade,
            );
          if (detail > 1)
            strip(out, 'trim', side, [rail, y0 + 1.02], [rail - 0.06, y0 + 1.02], z0, z1, steel);
        }
        below = wall;
      }
      // Curved fins between the bays, one piece a floor.
      const stops = detail > 1 ? floors : floors.filter((_, k) => k % 2 === 0 || k === 11);
      for (let j = 1; j < 15; j++) {
        const z = z0 + bay * j,
          w = 0.21;
        for (let k = 0; k + 1 < stops.length; k++) {
          const y0 = stops[k],
            y1 = stops[k + 1];
          const a = [at(outer, y0) + 0.09, y0],
            b = [at(outer, y1) + 0.09, y1];
          const c = [b[0] - 2.1, y1],
            d = [a[0] - 2.1, y0];
          strip(out, 'stone', side, a, b, z - w, z + w, fin);
          sided(
            out,
            'stone',
            side,
            [...d, z + w],
            [...a, z + w],
            [...b, z + w],
            [...c, z + w],
            fin,
          );
          sided(
            out,
            'stone',
            side,
            [...a, z - w],
            [...d, z - w],
            [...c, z - w],
            [...b, z - w],
            fin,
          );
        }
      }
    }
    // The roof slab: a lip over the top floor, then the shallow crown.
    const crown = outer.filter(([y]) => y >= 36.1),
      lip = crown[0][1];
    if (detail) {
      strip(out, 'roof', side, [lip, 35.68], [lip + 0.35, 36.45], z0, z1, roofing);
      strip(out, 'roof', side, [lip - 3.4, 35.68], [lip, 35.68], z0, z1, slab);
      strip(out, 'roof', side, [lip + 0.35, 36.45], [crown[1][1], crown[1][0]], z0, z1, roofing);
    } else strip(out, 'roof', side, [lip, 36.1], [crown[1][1], crown[1][0]], z0, z1, roofing);
    for (let i = 1; i + 1 < crown.length; i++)
      strip(
        out,
        'roof',
        side,
        [crown[i][1], crown[i][0]],
        [crown[i + 1][1], crown[i + 1][0]],
        z0,
        z1,
        roofing,
      );
  }
}

// An invented field of fruit, leaf and sky tones; the commissioned picture is not reproduced.
const sky = ['5f93b8', '7aa9c4', '4f86ad'].map(rgb),
  leaf = ['5d8a3f', '7ba04a', '426f38'].map(rgb);
const fruit = [
  [0.14, 0.12, 0.13, 'c4402f'],
  [0.36, 0.2, 0.12, 'e0a534'],
  [0.62, 0.13, 0.14, 'a83a5c'],
  [0.85, 0.24, 0.12, 'd9722b'],
  [0.23, 0.45, 0.13, 'd7c04a'],
  [0.5, 0.42, 0.12, 'c8452f'],
  [0.76, 0.52, 0.13, '7c4c86'],
  [0.12, 0.72, 0.13, 'dc8a2f'],
  [0.4, 0.7, 0.13, 'b53440'],
  [0.64, 0.82, 0.12, 'e3bb42'],
  [0.88, 0.8, 0.13, 'c24a36'],
].map(([s, t, r, hex]) => [s, t, r, rgb(hex)]);
function paint(s, t, i, j) {
  for (const [a, b, r, color] of fruit) {
    const d = Math.hypot(s - a, (t - b) * 0.9);
    if (d < r) return d > r * 0.72 ? color.map((v) => v * 0.72) : color;
  }
  return (i * 3 + j * 5) % 7 < 4 ? leaf[(i + j) % 3] : sky[(i + 2 * j) % 3];
}
function hall(out, detail, line) {
  const parts = [2, 8, 20][detail],
    z0 = -half,
    z1 = half;
  const points = line;
  for (let i = 0; i + 1 < points.length; i++)
    for (let j = 0; j < parts; j++) {
      const a = z0 + ((z1 - z0) * j) / parts,
        b = z0 + ((z1 - z0) * (j + 1)) / parts;
      const [xa, ya] = points[i],
        [xb, yb] = points[i + 1];
      quad4(
        out,
        'vault',
        [xa, ya, a],
        [xa, ya, b],
        [xb, yb, b],
        [xb, yb, a],
        paint((i + 0.5) / (points.length - 1), (j + 0.5) / parts, i, j),
      );
      if (detail > 1 && (i + j) % 3 === 0 && yb < 33 && ya > 3) {
        // Kitchen windows of the flats look into the hall.
        const m = (f, g) => {
          const x = xa + (xb - xa) * f,
            y = ya + (yb - ya) * f,
            l = Math.hypot(x, y - 8);
          return [x - (x / l) * 0.06, y - ((y - 8) / l) * 0.06, a + (b - a) * g];
        };
        quad4(out, 'apartment', m(0.3, 0.38), m(0.3, 0.62), m(0.7, 0.62), m(0.7, 0.38), dark);
      }
    }
  abox(out, 'pavement', [-18.7, 0.02, -half + 0.4], [18.7, 0.12, half - 0.4], floor, {
    bottom: false,
  });
}

/** The two glass ends hang flush in the stone on a net of cables, over dark entrance frames. */
function glassEnds(out, detail, line) {
  // The farthest level has no vault to see through the pane: it shows the mean of the paint behind glass.
  const [slot, color] = detail ? ['pane', [1, 1, 1]] : ['apartment', rgb('6b6056')];
  for (const side of [-1, 1]) {
    const z = side * (half - 0.35);
    const ring = line;
    for (let i = 0; i + 1 < ring.length; i++) {
      const a = [0, 0.1, z],
        b = [...ring[i], z],
        c = [...ring[i + 1], z];
      if (b[1] < 0.2) b[1] = 0.1;
      if (c[1] < 0.2) c[1] = 0.1;
      if (side > 0) tri(out, slot, a, b, c, color);
      else tri(out, slot, a, c, b, color);
    }
    if (!detail) continue;
    const n = detail > 1 ? 13 : 5,
      r = 0.05,
      d = side * 0.05;
    const flat = (x0, x1, y0, y1, dz, color) => {
      const p = [
        [x0, y0, z + dz],
        [x1, y0, z + dz],
        [x1, y1, z + dz],
        [x0, y1, z + dz],
      ];
      quad4(out, 'trim', ...p, color);
      quad4(out, 'trim', ...p.toReversed(), color);
    };
    for (let i = 1; i < n; i++) {
      const x = -21 + (42 * i) / n;
      let top = 33.8;
      while (top > 1 && at(inner, top) < Math.abs(x)) top -= 0.1;
      flat(x - r, x + r, 3.6, top, d, steel);
    }
    for (let i = 1; i < (detail > 1 ? 12 : 5); i++) {
      const y = 3.6 + (30.2 * i) / (detail > 1 ? 12 : 5);
      flat(-at(inner, y), at(inner, y), y - r, y + r, d, steel);
    }
    const lo = Math.min(z, z + side * 0.3),
      hi = Math.max(z, z + side * 0.3);
    abox(out, 'trim', [-19.9, 3.3, lo], [19.9, 3.62, hi], steel);
    if (detail > 1)
      for (const x of [-10.5, 0, 10.5]) {
        const front = z + side * 1.1;
        abox(
          out,
          'trim',
          [x - 3, 0, Math.min(z, front)],
          [x - 2.6, 3.3, Math.max(z, front)],
          steel,
        );
        abox(
          out,
          'trim',
          [x + 2.6, 0, Math.min(z, front)],
          [x + 3, 3.3, Math.max(z, front)],
          steel,
        );
        abox(
          out,
          'trim',
          [x - 3, 2.85, Math.min(z, front)],
          [x + 3, 3.45, Math.max(z, front)],
          steel,
        );
      }
  }
}

// Mapped market stalls: x0, x1, z0, z1 in this frame.
const stalls = [
  [6.5, 14.9, 41.5, 52.8],
  [5.1, 16.3, 32.7, 39.8],
  [5.1, 16.4, 23.5, 30.5],
  [9.5, 16.5, 6.9, 21.3],
  [6.9, 15.2, -8.0, 3.2],
  [4.8, 16.0, -17.4, -10.3],
  [7.1, 15.4, -30.9, -19.7],
  [5.7, 16.9, -41.8, -33.3],
  [4.4, 15.6, -51.2, -44.0],
  [-4.1, 3.0, 18.4, 41.3],
  [-17.2, -10.3, -7.4, 6.8],
  [-16.9, -5.6, 32.8, 41.3],
  [-15.4, -7.2, -53.2, -42.0],
  [-3.7, 3.2, -13.7, -2.6],
  [-3.5, 3.4, -41.0, -29.8],
  [-16.0, -7.6, 10.6, 21.9],
  [-3.7, 3.4, -27.5, -16.1],
  [-16.2, -5.0, -39.7, -32.6],
  [-15.7, -7.3, -21.0, -9.7],
  [-16.8, -5.5, 23.4, 30.5],
  [-16.3, -5.2, -30.3, -23.4],
  [-16.1, -5.0, 43.7, 50.6],
];
function market(out, detail) {
  const line = endWalls(out, detail);
  longSides(out, detail);
  hall(out, detail, line);
  // Foundation skirt below the pavement of the squares round the building.
  const ring = [
    [-35.15, half],
    [35.15, half],
    [35.15, -half],
    [-35.15, -half],
  ];
  for (let i = 0; i < 4; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 4]);
    fbox(out, 'pavement', F, 0, F.length, -1.4, 0, -1.6, 0, floor);
  }
  if (detail) {
    stalls.forEach(([x0, x1, a, b], i) => {
      abox(out, 'vault', [x0, 0.12, a], [x1, 2.7, b], fruit[i % fruit.length][3], {
        bottom: false,
      });
      if (detail > 1)
        abox(out, 'trim', [x0 - 0.35, 2.7, a - 0.35], [x1 + 0.35, 3.0, b + 0.35], steel);
    });
    if (detail > 1) shops(out);
  }
  glassEnds(out, detail, line);
}
/** Entrance doors and lit shop signs on the two retail floors. */
function shops(out) {
  const z0 = -half + 0.9,
    bay = (2 * half - 1.8) / 15;
  for (const side of [-1, 1])
    for (let j = 0; j < 15; j++) {
      const a = z0 + bay * (j + 0.36),
        b = z0 + bay * (j + 0.64),
        x = 35.15 - 1.02;
      strip(out, 'trim', side, [x, 0.06], [x, 2.7], a, b, dark);
      if (j % 2 === 0)
        strip(out, 'apartment', side, [x, 3.0], [x, 3.6], a - 1.2, b + 1.2, rgb('d8d2bd'));
    }
}
export const buildMaster = (out) => market(out, 2);
export const buildDistrict = (out) => market(out, 1);
export const buildSkyline = (out) => market(out, 0);
