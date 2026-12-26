/**
 * Basílica do Senhor do Bonfim: a seventeen metre wide tiled front with two towers under yellow
 * bulb domes, a dark scrolled gable, low arcaded porches along the nave and the ribbon-hung
 * railing above the broad steps. y = 0 is the square; the church floor stands on a terrace.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

const palette = 'palette:#ffffff';
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.83, metallic: 0 },
  footing: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  tile: { graph: 'tile_glazed', slot: 'wall', roughness: 0.6, metallic: 0 },
  inset: { localRef: palette, slot: 'trim', roughness: 0.78, metallic: 0 },
};

const white = rgb('f1efe6');
const tiled = rgb('dcdcd2');
const cream = rgb('ece1c2');
const stone = rgb('9c8a78');
const weathered = rgb('57504a');
const gold = rgb('f0b91f');
const clay = rgb('a4583c');
const granite = rgb('8b867b');
const glass = rgb('33404a');
const joinery = rgb('f4f3ee');
const shade = rgb('2b2723');
const blue = rgb('2a5f9e');
// Thousands of thin ribbons blur into a mauve ground with single colors showing through.
const ribbons = ['b0506a', 'c69a5a', '6573a5', '6f8f78', 'c3b4b4', '96608f', 'b9705a', '7f97ab'].map(rgb);

const { floor, front, halfWidth, halfFacade, rear, terraceFront, footing, steps } = site;
const up = (y) => floor + y;
const cornice = up(12.4);
const F = facade([0, front], [1, 0]);

/** Convex outline in a wall frame, drawn as a slab from d0 to d1 with its front face. */
function slab(out, slot, frame, outline, d0, d1, color, back = false) {
  const area = outline.reduce((sum, [u, y], i) => {
    const [v, w] = outline[(i + 1) % outline.length];
    return sum + u * w - v * y;
  }, 0);
  const points = area < 0 ? [...outline].reverse() : outline;
  const at = (d) => points.map(([u, y]) => frame.P(u, y, d));
  const near = at(d1);
  const far = at(d0);
  fan(out, slot, near, color);
  if (back) fan(out, slot, [...far].reverse(), color);
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    quad4(out, slot, far[i], far[j], near[j], near[i], color);
  }
}

/** One flat rectangle in front of a wall. */
function patch(out, slot, frame, u0, u1, y0, y1, d, color) {
  quad4(out, slot, frame.P(u0, y0, d), frame.P(u1, y0, d), frame.P(u1, y1, d), frame.P(u0, y1, d), color);
}

/** Moulding along a line of [u, y] points running in +u: front, top and underside, no inner ends. */
function moulding(out, slot, frame, line, low, high, d0, d1, color, back = false) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, ya], [b, yb]] = [line[i], line[i + 1]];
    const at = (u, y, d) => frame.P(u, y, d);
    quad4(out, slot, at(a, ya + low, d1), at(b, yb + low, d1), at(b, yb + high, d1), at(a, ya + high, d1), color);
    quad4(out, slot, at(a, ya + high, d1), at(b, yb + high, d1), at(b, yb + high, d0), at(a, ya + high, d0), color);
    quad4(out, slot, at(a, ya + low, d0), at(b, yb + low, d0), at(b, yb + low, d1), at(a, ya + low, d1), color);
    if (back) quad4(out, slot, at(b, yb + low, d0), at(a, ya + low, d0), at(a, ya + high, d0), at(b, yb + high, d0), color);
  }
}

const disc = (u, y, ru, ry, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return [u + ru * Math.cos(a), y + ry * Math.sin(a)];
  });

/** Opening with a low or half-round head: dark face, stone surround and optional white bars. */
function opening(out, frame, u, y, width, height, rise, options = {}) {
  const { fill = glass, border = 0.3, color = stone, bars = false, arc = 6, depth = 0.2 } = options;
  const half = width / 2;
  const spring = y + height - rise;
  const head = Array.from({ length: arc + 1 }, (_, i) => {
    const a = Math.PI - (i / arc) * Math.PI;
    return [Math.cos(a), arc === 1 ? 1 : Math.sin(a)]; // one step is a flat lintel
  });
  const line = (w, r) => [
    [u - w, y],
    ...head.map(([c, s]) => [u + w * c, spring + r * s]),
    [u + w, y],
  ];
  const inner = line(half, rise);
  fan(out, 'inset', [...inner].reverse().map(([a, b]) => frame.P(a, b, 0.05)), fill);
  if (border) {
    const outer = line(half + border, rise + border);
    const at = ([a, b], d) => frame.P(a, b, d);
    for (let i = 0; i + 1 < inner.length; i++) {
      const [p, q, r, s] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
      quad4(out, 'trim', at(p, depth), at(q, depth), at(r, depth), at(s, depth), color);
      quad4(out, 'trim', at(p, 0), at(q, 0), at(q, depth), at(p, depth), color);
      quad4(out, 'trim', at(s, depth), at(r, depth), at(r, 0), at(s, 0), color);
    }
  }
  if (!bars) return;
  fbox(out, 'inset', frame, u - 0.05, u + 0.05, y, y + height - 0.1, 0.03, 0.1, joinery);
  for (const t of [0.22, 0.44, 0.7])
    fbox(out, 'inset', frame, u - half, u + half, y + height * t - 0.04, y + height * t + 0.04, 0.03, 0.1, joinery);
}

function terrace(out, detail) {
  abox(out, 'footing', [-halfWidth, footing, rear], [halfWidth, floor, terraceFront], granite);
  if (!detail) {
    const end = terraceFront + steps.count * steps.tread;
    for (const [z, y] of [[end, 0.45], [terraceFront + 1.5, 0.9]])
      abox(out, 'footing', [-halfWidth, footing, terraceFront], [halfWidth, y, z], granite);
    return;
  }
  for (let i = 0; i < steps.count; i++) {
    const z = terraceFront + i * steps.tread;
    const y = floor - ((i + 1) * floor) / (steps.count + 1);
    abox(out, 'footing', [-halfWidth, footing, z], [halfWidth, y, z + steps.tread], granite);
  }
}

/** The railing before the doors is covered in wish ribbons; the sides are plain iron. */
function railing(out, detail) {
  const height = 1.5;
  const z = terraceFront - 0.35;
  for (const side of [-1, 1]) {
    const path = [[1.5, z], [10.4, z], [12.8, z - 2.3]].map(([x, d]) => [side * x, d]);
    if (side < 0) path.reverse();
    for (let k = 0; k + 1 < path.length; k++) {
      const [a, b] = [path[k], path[k + 1]];
      const frame = facade(a, [b[0] - a[0], b[1] - a[1]]);
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const count = Math.max(1, Math.round(length / [2, 1, 0.17][detail]));
      const rows = detail ? 2 : 1;
      for (let i = 0; i < count; i++)
        for (let j = 0; j < rows; j++) {
          const pick = (i * 5 + j * 3 + k + (i % 3) * j) % ribbons.length;
          const [u0, u1] = [(length * i) / count, (length * (i + 1)) / count];
          const [y0, y1] = [floor + (height * j) / rows, floor + (height * (j + 1)) / rows];
          patch(out, 'inset', frame, u0, u1, y0, y1, 0.08, ribbons[pick]);
          quad4(out, 'inset', frame.P(u1, y0, -0.08), frame.P(u0, y0, -0.08), frame.P(u0, y1, -0.08), frame.P(u1, y1, -0.08), ribbons[pick]);
        }
      fbox(out, 'inset', frame, 0, length, floor + height, floor + height + 0.05, -0.1, 0.1, shade);
      if (detail)
        for (const u of [0.06, length / 2, length - 0.06])
          fbox(out, 'inset', frame, u - 0.07, u + 0.07, floor, floor + 1.8, -0.13, 0.13, shade);
    }
    if (!detail) continue;
    const x = side * 12.8;
    for (const y of [0.25, 1.2])
      abox(out, 'inset', [x - 0.04, up(y), site.porchFront], [x + 0.04, up(y + 0.08), z - 2.45], shade);
    for (let i = 1; i < 6; i++) {
      const q = site.porchFront + ((z - 2.4 - site.porchFront) * i) / 6;
      abox(out, 'inset', [x - 0.06, floor, q - 0.06], [x + 0.06, up(1.4), q + 0.06], shade);
    }
  }
}

function porches(out, detail) {
  const [eave, top] = [up(4.3), up(6.1)];
  for (const side of [-1, 1]) {
    const [near, far] = [side * site.nave, side * (halfWidth - 0.15)];
    const [x0, x1] = [Math.min(near, far), Math.max(near, far)];
    abox(out, 'wall', [x0, floor, rear + 0.4], [x1, eave, site.porchFront], cream, { bottom: false });
    const z0 = rear + 0.15;
    const z1 = site.porchFront + 0.25;
    const lip = side * (halfWidth + 0.15);
    const roof = [[lip, eave - 0.05, z1], [lip, eave - 0.05, z0], [near, top, z0], [near, top, z1]];
    quad4(out, 'roof', ...(side > 0 ? roof : roof.reverse()), clay);
    for (const [z, flip] of [[z0, side > 0], [z1, side < 0]]) {
      const end = [[lip, eave - 0.05, z], [near, eave - 0.05, z], [near, top, z]];
      fan(out, 'wall', flip ? end : end.reverse(), cream);
    }
    const under = [[lip, eave - 0.05, z0], [lip, eave - 0.05, z1], [near, eave - 0.05, z1], [near, eave - 0.05, z0]];
    quad4(out, 'wall', ...(side > 0 ? under : under.reverse()), cream);
    const length = site.porchFront - rear - 0.4;
    const wall = side > 0 ? facade([far, site.porchFront], [0, -1]) : facade([far, rear + 0.4], [0, 1]);
    const style = { fill: shade, border: detail === 2 ? 0.22 : 0, color: white, arc: detail === 2 ? 8 : 5, depth: 0.12 };
    if (!detail) {
      for (let i = 0; i < 7; i++) {
        const u = (length * (i + 0.5)) / 7;
        patch(out, 'inset', wall, u - 1.25, u + 1.25, up(0.05), up(3.2), 0.05, shade);
      }
      continue;
    }
    for (let i = 0; i < 7; i++) opening(out, wall, (length * (i + 0.5)) / 7, up(0.05), 2.7, 3.5, 1.35, style);
    const head = facade([(near + far) / 2, site.porchFront], [1, 0]);
    opening(out, head, 0, up(0.05), 2.7, 3.5, 1.35, style);
  }
}

function nave(out, detail) {
  const eave = up(8.8);
  const back = front - site.towerDepth - 0.3;
  abox(out, 'wall', [-site.nave, floor, rear + 0.4], [site.nave, eave, back], white, { bottom: false });
  gableRoof(out, 'roof', [0, rear + 0.4], [0, back], site.nave * 2, eave, eave + 3.3, clay, {
    overhang: 0.4,
    endSlot: 'wall',
    endColor: white,
  });
  if (!detail) return;
  for (const side of [-1, 1]) {
    const wall = side > 0 ? facade([site.nave, back], [0, -1]) : facade([-site.nave, rear + 0.4], [0, 1]);
    for (let i = 0; i < 6; i++)
      opening(out, wall, 3.2 + i * 5.6, up(6.75), 1.0, 1.5, 0.2, { border: 0.18, arc: 1, depth: 0.12 });
  }
  const end = facade([0, rear + 0.4], [-1, 0]);
  for (const u of [-4.2, 4.2]) opening(out, end, u, up(5.6), 1.1, 2, 0.25, { border: 0.18, arc: 1, depth: 0.12 });
}

function frontBlock(out, detail) {
  const back = front - site.towerDepth - 0.3;
  const band = up(5.65);
  abox(out, 'wall', [-halfFacade, floor, back], [halfFacade, band, front], white, { bottom: false });
  abox(out, 'tile', [-halfFacade, band, back], [halfFacade, up(11.3), front], tiled, { bottom: false });
  for (const [low, high, reach, color] of [[11.3, 11.85, 0.3, stone], [11.85, 12.4, 0.72, weathered]])
    abox(
      out,
      'trim',
      [-halfFacade - reach, up(low), back - reach * 0.4],
      [halfFacade + reach, up(high), front + reach],
      color,
    );
  for (const side of [-1, 1]) {
    const [a, b] = [side * (halfFacade - 0.72), side * (halfFacade + 0.2)];
    abox(out, 'trim', [Math.min(a, b), floor, front - 0.75], [Math.max(a, b), up(11.3), front + 0.2], stone);
    fbox(out, 'trim', F, side * 4.38 - 0.4, side * 4.38 + 0.4, floor, up(11.3), 0, 0.2, stone);
  }
  const windows = [-6.28, -2.45, 0, 2.45, 6.28];
  if (!detail) {
    for (const u of windows) patch(out, 'inset', F, u - 0.65, u + 0.65, up(6.3), up(9.2), 0.06, glass);
    for (const [u, w, h] of [[-2.45, 0.75, 2.8], [0, 0.95, 3.5], [2.45, 0.75, 2.8]])
      patch(out, 'inset', F, u - w, u + w, floor, up(h), 0.06, shade);
    return;
  }
  for (const [a, b] of [[-halfFacade + 0.72, -4.78], [-3.98, 3.98], [4.78, halfFacade - 0.72]])
    fbox(out, 'trim', F, a, b, band - 0.09, band + 0.09, 0, 0.12, weathered);
  const arc = detail === 2 ? 8 : 4;
  for (const u of windows) {
    opening(out, F, u, up(6.35), 1.14, 2.85, 0.5, { bars: detail === 2, arc, border: 0.3 });
    const y = up(9.55);
    const hood = [[u - 0.98, y], [u + 0.98, y], [u + 0.98, y + 0.1], [u + 0.45, y + 0.42], [u - 0.45, y + 0.42], [u - 0.98, y + 0.1]];
    slab(out, 'trim', F, hood, 0, 0.36, weathered);
    fbox(out, 'trim', F, u - 0.92, u + 0.92, up(6.12), up(6.35), 0, 0.28, stone);
  }
  const doorStone = rgb('d2cabb');
  for (const [u, w, h, rise] of [[-2.45, 1.4, 2.7, 0.2], [0, 1.75, 3.45, 0.3], [2.45, 1.4, 2.7, 0.2]]) {
    opening(out, F, u, floor + 0.02, w, h, rise, { fill: shade, border: 0.3, color: doorStone, arc: 4 });
    const y = up(h + 0.36);
    const half = w / 2 + 0.42;
    const peak = u === 0 ? 0.62 : 0.32;
    slab(out, 'trim', F, [[u - half, y], [u + half, y], [u + half, y + 0.14], [u, y + peak], [u - half, y + 0.14]], 0, 0.34, stone);
  }
}

/** The dark stone gable: scrolled horns and volutes around a white tiled field, with its cross. */
function gable(out, detail) {
  const at = (y) => cornice + y;
  const wall = facade([0, front - 0.1], [1, 0]);
  const field = [[-3.9, 0.35], [-2.9, 0.75], [-2.0, 1.75], [-1.0, 2.5], [0, 3.5], [1.0, 2.5], [2.0, 1.75], [2.9, 0.75], [3.9, 0.35]];
  for (let i = 0; i + 1 < field.length; i++) {
    const [[a, ya], [b, yb]] = [field[i], field[i + 1]];
    slab(out, 'tile', wall, [[a, at(0)], [b, at(0)], [b, at(yb)], [a, at(ya)]], -0.55, 0, tiled, true);
  }
  if (detail)
    moulding(out, 'trim', wall, field.map(([u, y]) => [u, at(y)]), -0.22, 0.22, -0.62, 0.16, weathered, true);
  const n = detail === 2 ? 12 : 8;
  for (const side of [-1, 1]) {
    const mirror = (points) => points.map(([u, y]) => [side * u, at(y)]);
    if (detail) {
      slab(out, 'inset', wall, disc(side * 3.42, at(0.72), 0.6, 0.66, n), -0.6, 0.24, weathered, true);
      if (detail === 2) slab(out, 'inset', wall, disc(side * 3.42, at(0.72), 0.3, 0.33, n), 0.22, 0.3, stone);
      slab(out, 'inset', wall, mirror([[2.55, 1.15], [3.0, 1.1], [3.3, 1.75], [2.95, 2.0]]), -0.5, 0.2, weathered, true);
    }
    const stem = [[1.15, 2.5], [1.95, 1.9], [2.35, 2.35], [2.2, 3.3], [1.6, 3.7]];
    const horn = [[2.1, 2.45], [2.75, 2.7], [3.05, 3.2], [2.55, 3.55], [2.25, 4.0], [1.6, 3.65]];
    slab(out, 'inset', wall, mirror(stem), -0.45, 0.26, weathered, true);
    slab(out, 'inset', wall, mirror(horn), -0.5, 0.34, weathered, true);
    if (detail === 2) slab(out, 'inset', wall, disc(side * 2.2, at(3.1), 0.36, 0.36, n), 0.32, 0.4, stone);
  }
  slab(out, 'inset', wall, [[-0.5, at(2.75)], [0.5, at(2.75)], [0.95, at(4.25)], [-0.95, at(4.25)]], -0.55, 0.3, weathered, true);
  slab(out, 'inset', wall, [[-0.72, at(4.25)], [0.72, at(4.25)], [0.3, at(4.85)], [-0.3, at(4.85)]], -0.5, 0.25, weathered, true);
  const cross = rgb('453f3a');
  fbox(out, 'inset', wall, -0.13, 0.13, at(4.85), at(6.85), -0.25, 0.01, cross);
  fbox(out, 'inset', wall, -0.82, 0.82, at(6.02), at(6.26), -0.22, 0.05, cross, { bottom: true });
  if (!detail) return;
  slab(out, 'inset', wall, disc(0, at(1.25), 0.98, 1.05, n), 0, 0.22, weathered);
  slab(out, 'inset', wall, disc(0, at(1.25), 0.58, 0.62, n), 0.2, 0.27, rgb('6d3f22'));
}

function tower(out, side, detail) {
  const x = side * site.towerCentre;
  const z = front - site.towerDepth / 2;
  const half = site.towerDepth / 2;
  const ledge = up(18.55);
  abox(out, 'tile', [x - half, cornice, z - half], [x + half, up(19.4), z + half], tiled, { bottom: false });
  const sides = [facade([x, z + half], [1, 0]), facade([x + half, z], [0, -1]), facade([x, z - half], [-1, 0]), facade([x - half, z], [0, 1])];
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const [cx, cz] = [x + a * (half - 0.26), z + b * (half - 0.26)];
      abox(out, 'trim', [cx - 0.38, cornice, cz - 0.38], [cx + 0.38, ledge, cz + 0.38], stone, { bottom: false });
      if (detail)
        lathe(
          out,
          'trim',
          [x + a * (half + 0.02), z + b * (half + 0.02)],
          (detail === 2 ? [[19.4, 0.3], [19.75, 0.17], [20.1, 0.32], [20.4, 0.12], [20.75, 0.16]] : [[19.4, 0.26], [20.1, 0.3], [20.7, 0.1]])
            .map(([y, r]) => [up(y), r, r]),
          detail === 2 ? 8 : 5,
          weathered,
        );
    }
  for (const [k, wall] of sides.entries()) {
    if (!detail) {
      fbox(out, 'trim', wall, -half - 0.4, half + 0.4, ledge, up(19.4), 0, 0.4, weathered, { bottom: true });
      if (k === 0) patch(out, 'inset', wall, -0.5, 0.5, up(15.5), up(17.9), 0.06, shade);
      continue;
    }
    // The cornice lifts into a low arch over each belfry opening.
    const crest = detail === 2 ? [[-0.8, 0.42], [0, 0.6], [0.8, 0.42]] : [[0, 0.6]];
    const lift = (end) => [[-end, 0], [-1.35, 0], ...crest, [1.35, 0], [end, 0]].map(([u, y]) => [u, ledge + y]);
    moulding(out, 'trim', wall, lift(half + 0.24), 0, 0.45, -0.1, 0.24, stone, true);
    moulding(out, 'trim', wall, lift(half + 0.5), 0.45, 0.85, -0.14, 0.5, weathered, true);
    fbox(out, 'trim', wall, -half, half, up(14.42), up(14.6), 0, 0.18, weathered, { bottom: true });
    opening(out, wall, 0, up(15.45), 1.0, 2.45, 0.42, { fill: shade, border: 0.3, arc: detail === 2 ? 8 : 4, depth: 0.22 });
    fbox(out, 'trim', wall, -0.86, 0.86, up(15.24), up(15.45), 0, 0.3, stone);
  }
  const n = detail === 2 ? 16 : 8;
  if (side < 0) {
    slab(out, 'trim', sides[0], disc(0, up(13.4), 0.86, 0.86, n), 0, 0.12, stone);
    slab(out, 'inset', sides[0], disc(0, up(13.4), 0.74, 0.74, n), 0.1, 0.17, joinery);
    if (detail) {
      const hand = (du, dy) => {
        const l = Math.hypot(du, dy);
        const [a, b] = [(-dy / l) * 0.045, (du / l) * 0.045];
        slab(out, 'inset', sides[0], [[-a, up(13.4) - b], [a, up(13.4) + b], [du + a, up(13.4) + dy + b], [du - a, up(13.4) + dy - b]], 0.16, 0.21, shade);
      };
      hand(0.1, 0.42);
      hand(0.56, -0.1);
      const bell = [[-0.34, 15.75], [0.34, 15.75], [0.2, 16.25], [0.14, 16.75], [-0.14, 16.75], [-0.2, 16.25]];
      slab(out, 'inset', sides[0], bell.map(([u, y]) => [u, up(y)]), 0.03, 0.12, rgb('7b6f55'));
    }
  } else if (detail) {
    slab(out, 'trim', sides[0], disc(0, up(13.4), 0.78, 0.72, 8), 0, 0.14, stone);
    slab(out, 'inset', sides[0], disc(0, up(13.4), 0.42, 0.42, 8), 0.12, 0.19, blue);
  }
  // Octagonal bulb of yellow tiles over a white drum band, ending in a dark stone finial.
  const ring = (rows) => rows.map(([y, r]) => [up(y), r, r]);
  const spin = { rotation: Math.PI / 8 };
  const bulb = [[20.5, 1.98], [20.62, 2.1], [21.1, 2.04], [21.45, 1.72], [21.6, 1.25], [21.85, 0.72], [22.2, 0.4], [22.5, 0.33]];
  const finial = [[22.48, 0.42], [22.7, 0.4], [22.85, 0.18], [23.0, 0.29], [23.25, 0.25], [23.4, 0.08]];
  const some = (rows, keep) => ring(detail ? rows : keep.map((i) => rows[i]));
  lathe(out, 'tile', [x, z], ring([[19.4, 1.98], [20.5, 1.98]]), 8, joinery, { ...spin, capTop: false });
  lathe(out, 'tile', [x, z], some(bulb, [0, 2, 4, 7]), 8, gold, spin);
  lathe(out, 'trim', [x, z], some(finial, [0, 5]), detail === 2 ? 8 : 5, weathered);
}

function basilica(out, detail) {
  terrace(out, detail);
  railing(out, detail);
  porches(out, detail);
  nave(out, detail);
  frontBlock(out, detail);
  gable(out, detail);
  for (const side of [-1, 1]) tower(out, side, detail);
}

export const buildSkyline = (out) => basilica(out, 0);
export const buildDistrict = (out) => basilica(out, 1);
export const buildMaster = (out) => basilica(out, 2);
