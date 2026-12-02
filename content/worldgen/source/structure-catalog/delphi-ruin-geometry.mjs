import {
  facade,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  marble: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
};
export const tints = ['c2b49d', 'b2a58f', 'aaa08b', 'bdb09b', 'b5aa97', 'aba693', 'c2b9a5'].map(
  rgb,
);
export const pale = rgb('d0c4ad'),
  shadow = rgb('8c8271'),
  soil = rgb('a99c7e');
export const mix = (a, b, t) => a + (b - a) * t;
const palette = 'palette:#ffffff';

export function gradeCap(mesh, slot, edge, tint, offset = 0) {
  const outline = edge.map(([x, z]) => [x, z]);
  const grades = new Map(edge.map(([x, z, g]) => [x + ',' + z, g + offset]));
  if (
    !mesh.addCap(
      slot,
      palette,
      outwardRing(outline),
      [],
      ([x, z]) => grades.get(x + ',' + z),
      [0, 1, 0],
      (p) => p,
      tint,
    )
  )
    throw Error('Delphi: invalid source paving polygon');
}

/** A low stone wall follows a native surveyed line with a continuous foundation. */
export function ruinWall(out, edge, height, width, level, seed, capSlot = 'stone') {
  for (let i = 1; i < edge.length; i++) {
    const [x, z, y] = edge[i - 1],
      [X, Z, Y] = edge[i];
    const f = wallFace([x, z], [X, Z]),
      l = f.length,
      d = width / 2;
    if (l < 0.1) continue;
    const n = level === 0 ? 1 : Math.max(1, Math.round(l / (level === 3 ? 1.65 : 3.15)));
    const course = (a, b, t) => {
      const tint = tints[(seed + i + t * 3) % tints.length];
      const aY = mix(y, Y, a / l),
        bY = mix(y, Y, b / l);
      const cap = height * (1 - ((t + seed * 3) % 7) * 0.041);
      const p = (u, h, v) => f.P(u, h, v);
      quad4(
        out,
        'stone',
        p(a, aY - 0.65, d),
        p(b, bY - 0.65, d),
        p(b, bY + cap, d),
        p(a, aY + cap, d),
        tint,
      );
      quad4(
        out,
        'stone',
        p(b, bY - 0.65, -d),
        p(a, aY - 0.65, -d),
        p(a, aY + cap, -d),
        p(b, bY + cap, -d),
        tint,
      );
      quad4(
        out,
        capSlot,
        p(a, aY + cap, d),
        p(b, bY + cap, d),
        p(b, bY + cap, -d),
        p(a, aY + cap, -d),
        tint,
      );
    };
    if (n > 1) course(0, l, 0);
    for (let j = 0; j < n; j++) {
      const a = (l * j) / n,
        b = (l * (j + 1)) / n;
      if (n === 1) {
        course(a, b, j);
        continue;
      }
      const y0 = mix(y, Y, a / l) + height * 0.78,
        y1 = mix(y, Y, b / l) + height * 0.78;
      const k = 0.027,
        c = (seed + j + i) % tints.length,
        cap = height * (0.29 + (c % 3) * 0.075);
      const p = (u, h, v) => f.P(u, h, v);
      quad4(
        out,
        capSlot,
        p(a + k, y0 + cap, d + 0.025),
        p(b - k, y1 + cap, d + 0.025),
        p(b - k, y1 + cap, -d - 0.025),
        p(a + k, y0 + cap, -d - 0.025),
        tints[c],
      );
      quad4(
        out,
        'stone',
        p(a + k, y0, d + 0.025),
        p(b - k, y1, d + 0.025),
        p(b - k, y1 + cap, d + 0.025),
        p(a + k, y0 + cap, d + 0.025),
        tints[c],
      );
    }
    for (const [u, g, sign] of [
      [0, y, -1],
      [l, Y, 1],
    ]) {
      const a = f.P(u, g - 0.65, -sign * d),
        b = f.P(u, g - 0.65, sign * d);
      quad4(
        out,
        'stone',
        a,
        b,
        f.P(u, g + height, sign * d),
        f.P(u, g + height, -sign * d),
        shadow,
      );
    }
  }
}

export function foundation(out, mesh, ruin, level, options = {}) {
  const { height = 0.65, width = 0.62, flat = false } = options;
  const edge = flat ? ruin.edge.map(([x, z]) => [x, z, ruin.grade]) : ruin.edge;
  gradeCap(mesh, 'soil', edge, soil, 0.09);
  ruinWall(out, [...edge, edge[0]], height, width, level, ruin.id % 11);
}

/** Doric shaft with a square abacus and optional drum joints close to the viewer. */
export function doric(out, center, y, height, radius, level, complete = false) {
  const radial = [6, 10, 18, 24][level],
    top = complete ? height - 0.34 : height;
  const layers = [
    [y, radius, radius],
    [y + top, radius * 0.825, radius * 0.825],
  ];
  if (level >= 2 && height > 1.5) {
    const drums = Math.ceil(top / 0.84);
    for (let i = 1; i < drums; i++) {
      const h = (top * i) / drums,
        r = mix(radius, radius * 0.825, h / top);
      layers.splice(
        layers.length - 1,
        0,
        [y + h - 0.023, r, r],
        [y + h, r * 0.972, r * 0.972],
        [y + h + 0.025, r, r],
      );
    }
  }
  if (complete) layers.push([y + height - 0.115, radius * 1.13, radius * 1.13]);
  if (level < 2 || height <= 1.5)
    lathe(out, 'marble', center, layers, radial, pale, { capBottom: complete });
  else {
    const flutes = level === 3 ? 18 : 12,
      count = flutes * 3;
    const point = (layer, i) => {
      const a = (2 * Math.PI * i) / count,
        inset = i % 3 === 1 ? 0.873 : 1;
      return [
        center[0] + layer[1] * inset * Math.cos(a),
        layer[0],
        center[1] + layer[2] * inset * Math.sin(a),
      ];
    };
    for (let j = 0; j < layers.length - 1; j++)
      for (let i = 0; i < count; i++) {
        const a = point(layers[j], i),
          b = point(layers[j], i + 1),
          c = point(layers[j + 1], i + 1),
          d = point(layers[j + 1], i);
        quad4(out, 'marble', a, d, c, b, i % 3 === 0 ? tints[4] : pale);
      }
    const layer = layers.at(-1),
      middle = [center[0], layer[0], center[1]];
    for (let i = 0; i < count; i++)
      tri(out, 'marble', middle, point(layer, i + 1), point(layer, i), pale);
  }
  if (complete) {
    const f = facade(center, [1, 0]),
      r = radius * 1.16;
    const p = (u, h, v) => f.P(u, h, v);
    for (const d of [-r, r]) {
      const ring = [
        p(-r, y + height - 0.13, d),
        p(r, y + height - 0.13, d),
        p(r, y + height, d),
        p(-r, y + height, d),
      ];
      if (d < 0) ring.reverse();
      quad4(out, 'marble', ...ring, pale);
    }
    quad4(
      out,
      'marble',
      p(-r, y + height, r),
      p(r, y + height, r),
      p(r, y + height, -r),
      p(-r, y + height, -r),
      pale,
    );
  }
}
