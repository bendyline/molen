/**
 * CerModern arts centre in Ankara as photographs of 2023 show it: a long hall of the former railway
 * workshops with a stone gable, three lower halls beside it with stone fronts to a courtyard, and a
 * low glazed concrete wing with a taller plain block.
 * +X runs along the long hall to the south-east, +Z points to the street in the south-west. The plan
 * follows OpenStreetMap ways 419271093, 419271107 and 419271044. Y = 0 is the floor of the courtyard.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  render: { slot: 'wall', graph: 'stucco', roughness: 0.84, metallic: 0 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.92, metallic: 0 },
  sheeting: { slot: 'wall', graph: 'siding_lap', roughness: 0.6, metallic: 0.1 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.86, metallic: 0 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
  timber: { slot: 'trim', graph: 'wood_vertical', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.08 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'tinted glass',
    roughness: 0.26,
    metallic: 0.05,
  },
};
const grey = rgb('b9b4a8'),
  darkGrey = rgb('a29d92'),
  white = rgb('c8c6bd'),
  cladding = rgb('a4a8aa'),
  pilaster = rgb('8f9496'),
  stone = rgb('8b8376'),
  redStone = rgb('9c8b7d'),
  cornice = rgb('bfb6a2'),
  tile = rgb('754839'),
  wood = rgb('5a4a3d'),
  gravel = rgb('a9a79f'),
  dark = rgb('2b3439'),
  frame = rgb('d3d6d4'),
  sash = rgb('9ea4a6'),
  teal = rgb('86a5a1'),
  sky = rgb('9fb0b8'),
  plant = rgb('474d4f'),
  duct = rgb('b9bdbd'),
  deck = rgb('8b8881'),
  floorGlass = rgb('46545a'),
  ballast = rgb('8f8c85'),
  rail = rgb('6d5647'),
  blue = rgb('3a8fdc'),
  cream = rgb('ddd6c0'),
  canvas = rgb('4c4e50'),
  blind = rgb('74443f');

const BASE = -4;
/** Long hall. */
const LONG = { x0: -37.8, x1: 56.4, z0: -36.6, z1: -23.1, zr: -29.85, top: 9.7, slope: 0.453, over: 0.7 };
/** Lower halls beside it: ridge at 9.1 m, valleys at 7 m. */
const HALLS = [
  { x0: 5.4, x1: 56.2, z0: -23.1, zr: -14.25, z1: -5.3 },
  { x0: 5.2, x1: 38.8, z0: -5.3, zr: 3.6, z1: 13 },
  { x0: 4.9, x1: 23.4, z0: 13, zr: 22.2, z1: 32.6 },
];
const VALLEY = 7;
const RIDGE = 9.1;
const PITCH = 5.06;
/** Low wing: roof edge and glass head. */
const WING = 5.86;
const HEAD = 4.66;
const BLOCK = 10.1;
const BAY = [[-49, 13.2], [-49.4, 16], [-49.1, 19], [-48.2, 21.9], [-46.8, 24.6]];
const ARC = [[-44.3, 24.6], [-44.2, 32.6], [-39.8, 35.8], [-34.6, 37.6], [-29, 38.1], [-23.6, 37.2], [-17.4, 37]];
const DRUM = [[-14.5, 38.6], [-12.2, 40.9], [-11, 43], [-9.3, 44.2], [-7.1, 45.1], [-4.7, 45.4], [-2.2, 45.1],
  [-0.1, 44.2], [1.8, 42.6], [3.3, 40.7], [4.2, 38.5], [4.5, 36.1], [3.8, 32.9]];
export const DECK = [[-41, -23.1], [5.4, -23.1], [5.4, 12.4], [-49, 12.4], [-49, -14]];

/** Solid with a cross-section of [z, y] points, wound counterclockwise seen from +X, from x0 to x1. */
function prism(out, slots, section, x0, x1, colors, caps) {
  const n = section.length;
  for (let i = 0; i < n; i++) {
    const [z0, y0] = section[i],
      [z1, y1] = section[(i + 1) % n];
    quad4(out, slots[i % slots.length], [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], colors[i % colors.length]);
  }
  for (const cap of caps) {
    const ring = cap.map((i) => section[i]);
    fan(out, cap.slot ?? slots[0], ring.map(([z, y]) => [x1, y, z]).reverse(), cap.color ?? colors[0]);
    fan(out, cap.slot ?? slots[0], ring.map(([z, y]) => [x0, y, z]), cap.color ?? colors[0]);
  }
}
/** Walls of a hall up to the middle of its roof. */
function walls(out, slot, h, y0, yr, y1, color) {
  prism(out, [slot], [[h.z0, BASE], [h.z1, BASE], [h.z1, y1], [h.zr, yr], [h.z0, y0]], h.x0, h.x1, [color],
    [Object.assign([0, 1, 2, 3, 4], { slot, color })]);
}
/** Tiled roof slab over two slopes with timber undersides. */
function slab(out, x0, x1, left, ridge, right, thick = 0.24) {
  const s = [left, [left[0], left[1] - thick], [ridge[0], ridge[1] - thick], [right[0], right[1] - thick], right, ridge];
  prism(out, ['timber', 'timber', 'timber', 'timber', 'tile', 'tile'], s, x0, x1, [wood, wood, wood, wood, tile, tile],
    [Object.assign([0, 1, 2, 5], { slot: 'timber', color: wood }), Object.assign([5, 2, 3, 4], { slot: 'timber', color: wood })]);
}
/** Small glazed or metal roof standing over a ridge. */
function monitor(out, x0, x1, zr, half, base, side, crest, slot, color, body) {
  prism(out, [body ? 'trim' : slot, body ? 'trim' : slot, body ? 'trim' : slot, slot, slot],
    [[zr - half, base], [zr + half, base], [zr + half, side], [zr, crest], [zr - half, side]], x0, x1,
    [body ?? color, body ?? color, body ?? color, color, color], [Object.assign([0, 1, 2, 3, 4], { slot: 'trim', color: body ?? sash })]);
}

/** Glazed opening with posts and rails in front of a wall face. */
function sashes(out, F, u0, u1, y0, y1, cols, rows, detail, color = frame, bar = 0.06) {
  fbox(out, 'glass', F, u0, u1, y0, y1, -0.05, 0.05, dark);
  if (detail < 2) return;
  const edge = 0.09;
  fbox(out, 'trim', F, u0 - edge, u0, y0 - edge, y1 + edge, 0, 0.11, color);
  fbox(out, 'trim', F, u1, u1 + edge, y0 - edge, y1 + edge, 0, 0.11, color);
  fbox(out, 'trim', F, u0, u1, y1, y1 + edge, 0, 0.11, color);
  fbox(out, 'trim', F, u0, u1, y0 - edge, y0, 0, 0.13, color);
  if (detail < 3) return;
  for (let i = 1; i < cols; i++) {
    const u = u0 + ((u1 - u0) * i) / cols;
    fbox(out, 'trim', F, u - bar / 2, u + bar / 2, y0, y1, 0.04, 0.09, color);
  }
  for (let j = 1; j < rows; j++) {
    const y = y0 + ((y1 - y0) * j) / rows;
    fbox(out, 'trim', F, u0, u1, y - bar / 2, y + bar / 2, 0.04, 0.09, color);
  }
}
/** Half-round window with a stone surround. */
function lunette(out, F, u, y, r, detail, surround) {
  const n = detail > 2 ? 12 : detail > 1 ? 8 : 5;
  const p = (k, q, d) => {
    const a = (Math.PI * k) / n;
    return F.P(u + q * Math.cos(a), y + q * Math.sin(a), d);
  };
  const pane = [];
  for (let k = 0; k <= n; k++) pane.push(p(k, r, 0.05));
  fan(out, 'glass', pane, dark);
  if (detail < 2) return;
  const R = r + 0.34;
  for (let k = 0; k < n; k++) {
    quad4(out, 'render', p(k, r, 0.14), p(k, R, 0.14), p(k + 1, R, 0.14), p(k + 1, r, 0.14), surround);
    quad4(out, 'render', p(k, R, 0.14), p(k, R, 0), p(k + 1, R, 0), p(k + 1, R, 0.14), surround);
    quad4(out, 'render', p(k, r, 0), p(k, r, 0.14), p(k + 1, r, 0.14), p(k + 1, r, 0), surround);
  }
  fbox(out, 'render', F, u - R - 0.1, u + R + 0.1, y - 0.2, y, 0, 0.18, surround);
}

function longHall(out, detail) {
  const h = LONG,
    yw = h.top - h.slope * (h.zr - h.z0) - 0.12,
    eave = (z) => h.top - h.slope * Math.abs(z - h.zr);
  walls(out, 'render', h, yw, h.top - 0.12, yw, white);
  const left = [h.z0 - h.over, eave(h.z0 - h.over)],
    ridge = [h.zr, h.top];
  // The courtyard side has eaves; behind the lower halls the roof ends at the wall.
  slab(out, h.x0 - 1, 4.2, left, ridge, [h.z1 + h.over, eave(h.z1 + h.over)]);
  slab(out, 4.2, h.x1 + 1, left, ridge, [h.z1, eave(h.z1)]);
  const start = -34.92;
  for (let k = 0; k < 18; k++)
    if (detail) monitor(out, start + PITCH * k + 0.45, start + PITCH * (k + 1) - 0.45, h.zr, 1.15, h.top - 0.7, h.top + 0.04, h.top + 0.46, 'glass', sky, detail > 1 ? sash : undefined);

  // Courtyard side: ribbed cladding, posts and one tall window in each bay.
  const C = wallFace([h.x0, h.z1], [5.4, h.z1]);
  fbox(out, 'sheeting', C, 0.02, C.length - 0.02, BASE, yw - 0.05, -0.1, 0.06, cladding);
  const F = wallFace([h.x0, h.z1 + 0.06], [5.4, h.z1 + 0.06]);
  for (let k = 0; k < 8; k++) {
    const u = start + PITCH * k - h.x0;
    if (detail) fbox(out, 'render', F, u - 0.24, u + 0.24, BASE, yw - 0.1, -0.05, 0.12, pilaster);
    const c = u + PITCH / 2;
    if (k < 8 && c + 1.2 < F.length) sashes(out, F, c - 1.15, c + 1.15, 1.1, 4.42, 4, 7, detail);
  }
  sashes(out, F, 0.35, 1.9, 1.1, 4.42, 3, 7, detail);

  // Street side in the north-east.
  const N = wallFace([h.x1, h.z0], [h.x0, h.z0]);
  for (let k = 0; k < 18; k++) {
    const c = h.x1 - (-34.3 + PITCH * k);
    sashes(out, N, c - 1.1, c + 1.1, 0.95, 4.25, 3, 7, detail, sash);
    if (detail > 1) fbox(out, 'render', N, c + 2.42, c + 2.58, BASE, yw - 0.1, -0.05, 0.08, pilaster);
  }

  for (const G of [wallFace([h.x0, h.z0], [h.x0, h.z1]), wallFace([h.x1, h.z1], [h.x1, h.z0])]) {
    const w = G.length,
      m = w / 2;
    // Stone gable between a level and two raking cornices.
    fan(out, 'rubble', [G.P(1, 5.84, 0.05), G.P(w - 1, 5.84, 0.05), G.P(m, 8.62, 0.05)], redStone);
    if (detail) {
      fbox(out, 'render', G, 0, w, 5.3, 5.86, -0.05, 0.16, cornice, { bottom: true });
      for (const s of [0, 1]) {
        const a = s ? w : 0,
          at = (u, y, d) => G.P(a + (s ? -u : u), y, d),
          line = (u) => 6.42 - 0.12 + u * h.slope;
        const lo = [at(0.02, line(0) - 0.98, 0.14), at(m, line(m) - 0.98, 0.14), at(m, line(m), 0.14), at(0.02, line(0), 0.14)];
        const back = [at(0.02, line(0) - 0.98, -0.05), at(m, line(m) - 0.98, -0.05), at(m, line(m), -0.05), at(0.02, line(0), -0.05)];
        quad4(out, 'render', ...(s ? lo.slice().reverse() : lo), cornice);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4,
            q = [back[i], back[j], lo[j], lo[i]];
          quad4(out, 'render', ...(s ? q.reverse() : q), cornice);
        }
        quad4(out, 'render', ...(s ? back : back.slice().reverse()), cornice);
      }
    }
    lunette(out, G, m, 6.05, 1.15, detail, cornice);
    for (const u of [2.05, m + 0.25]) sashes(out, G, u, u + 4.45, 0, 4.25, 2, 2, detail, frame, 0.12);
  }
}

function lowHalls(out, detail) {
  HALLS.forEach((h, i) => {
    walls(out, 'rubble', h, VALLEY - 0.12, RIDGE - 0.12, VALLEY - 0.12, stone);
    slab(out, h.x0 - 1, h.x1 + 1, [h.z0, VALLEY], [h.zr, RIDGE], [h.z1, VALLEY]);
    if (detail)
      for (const x of [11.6, 27.6, 43.6])
        if (x + 9 < h.x1) monitor(out, x, x + 8.8, h.zr, 1.5, RIDGE - 0.5, RIDGE + 0.35, RIDGE + 0.85, 'flat', gravel, darkGrey);
    if (i > 1) return;
    const F = wallFace([h.x0, h.z0], [h.x0, h.z1 - (i ? 0.6 : 0)]),
      c = h.zr - h.z0;
    if (detail) {
      fbox(out, 'render', F, 0.05, F.length - 0.02, 4.2, 4.52, -0.05, 0.22, grey, { bottom: true });
      fbox(out, 'render', F, 0.05, F.length - 0.02, 5.2, 5.68, -0.05, 0.16, grey, { bottom: true });
    }
    lunette(out, F, c, 6.05, 0.98, detail, grey);
    for (const u of [c - 5.27, c, c + 5.25]) {
      sashes(out, F, u - 1.82, u + 1.82, 0, 4.16, 2, 1, detail, frame, 0.1);
      if (detail > 2) fbox(out, 'trim', F, u - 1.82, u + 1.82, 2.75, 2.85, 0.04, 0.09, frame);
      if (detail > 1) for (const s of [-1, 1]) fbox(out, 'render', F, u + s * 2.08 - 0.17, u + s * 2.08 + 0.17, BASE, 4.2, -0.05, 0.18, grey);
    }
  });
  // Plain rear ends with a door opening each; not seen in a photograph.
  if (detail)
    for (const h of HALLS) {
      const F = wallFace([h.x1, h.z1], [h.x1, h.z0]),
        c = h.z1 - h.zr;
      fbox(out, 'render', F, 0.1, F.length - 0.1, 5.2, 5.68, -0.05, 0.16, grey, { bottom: true });
      lunette(out, F, c, 6.05, 0.98, detail, grey);
      sashes(out, F, c - 1.82, c + 1.82, 0, 4.16, 2, 1, detail, frame, 0.1);
    }
}

function wing(out, detail) {
  // Low body, with the glass front set back under the concrete edge.
  const body = [[4.9, 12.7], [4.9, 32.8], [3.8, 32.9], ...(detail ? DRUM.slice().reverse() : [[3.3, 40.7], [-4.7, 45.4], [-12.2, 40.9]]), [-17.4, 37], [-20, 26], [-46.8, 24.6],
    ...(detail ? BAY.slice().reverse() : [[-49.1, 19]]), [-49, 12.7]];
  extrude(out, 'concrete', body, BASE, WING - 0.3, grey, { topSlot: 'flat', topColor: gravel });
  extrude(out, 'concrete', [...ARC, [-5, 37], [-5, 24.6]], BASE, BLOCK, grey, { topSlot: 'flat', topColor: gravel });
  const F = wallFace([4.9, 12.4], [-49, 12.4]),
    end = F.length - 2.3;
  fbox(out, 'concrete', F, 0, end, HEAD, WING, -0.6, 0, grey, { bottom: true });
  fbox(out, 'concrete', F, end, end + 2.3, BASE, WING + 0.75, -1.2, 0.02, grey);
  fbox(out, 'glass', F, 0, end, BASE, HEAD, -0.6, -0.12, dark);
  if (detail) {
    const n = 27,
      w = end / n;
    for (let k = detail > 1 ? 0 : 3; k < n; k += detail > 1 ? 1 : 3) fbox(out, 'trim', F, w * k, w * k + 0.09, 0, HEAD, -0.14, -0.02, frame);
    for (const y of detail > 1 ? [0.02, 1.26, 2.4, 3.5] : [1.26, 3.5]) fbox(out, 'trim', F, 0, end, y, y + 0.09, -0.14, -0.04, frame);
  }
  // Roof edge of the other sides of the low body.
  const edge = [[4.9, 12.7], [4.9, 32.8], [3.8, 32.9], ...DRUM.slice().reverse()];
  if (detail)
    for (let i = 2; i + 1 < edge.length; i++) {
      const G = wallFace(edge[i + 1], edge[i]);
      fbox(out, 'concrete', G, 0, G.length, WING - 0.9, WING, -0.35, 0.03, grey, { bottom: true });
    }
  // Curved green glass at the north-west end.
  const bay = detail ? BAY : [[-49, 13.2], [-49.1, 19], [-46.8, 24.6]];
  for (let i = 0; i + 1 < bay.length; i++) {
    const G = wallFace(bay[i], bay[i + 1]);
    fbox(out, 'glass', G, 0, G.length, 1.3, WING - 0.1, -0.3, 0.05, teal);
    fbox(out, 'glass', G, 0, G.length, BASE, 1.3, -0.3, 0.05, i ? dark : teal);
    if (detail < 2) continue;
    for (const y of [1.3, 2.82, 4.33, WING - 0.1]) fbox(out, 'trim', G, 0, G.length, y - 0.04, y + 0.04, 0, 0.1, sash);
    for (const u of [0, G.length / 2]) fbox(out, 'trim', G, u, u + 0.07, 0, WING - 0.1, 0, 0.11, sash);
  }

  // Taller block: joints, a tall slit and a small window at the corner.
  const B = wallFace([-5, 24.6], [-44.3, 24.6]),
    E = wallFace([-44.3, 24.6], [-44.2, 32.6]);
  if (detail > 1) {
    for (let u = B.length - 2; u > 1; u -= 4.1) fbox(out, 'concrete', B, u, u + 0.08, WING - 0.4, BLOCK - 0.02, -0.02, 0.04, darkGrey);
    fbox(out, 'concrete', E, 2.2, 8, 9.05, 9.13, -0.02, 0.04, darkGrey);
    fbox(out, 'glass', B, B.length - 1.2, B.length - 0.35, 6.5, 8.05, -0.05, 0.05, dark);
  }
  if (detail) fbox(out, 'glass', E, 1.05, 2.05, WING - 0.3, 9.25, -0.05, 0.05, dark);
  if (!detail) return;
  // Louvred plant box, chiller and air duct.
  abox(out, 'sheeting', [-26.5, WING - 0.5, 16], [-15.6, 7.75, 21], cladding);
  abox(out, 'trim', [-24.5, BLOCK + 0.35, 28], [-16.9, 11.95, 31.5], plant);
  abox(out, 'trim', [-24, BLOCK - 0.1, 28.4], [-17.4, BLOCK + 0.36, 31.1], plant);
  if (detail > 1) {
    const n = 8;
    lathe(out, 'trim', [-51, 23], [[BASE, 0.42, 0.42], [4.4, 0.42, 0.42]], n, duct);
    beam(out, 'trim', [-51, 4.35, 22.7], [-51, 4.35, 24.4], 0.86, 0.86, duct);
  }
}

/** Courtyard floor with its glass inlay, and the railway carriage in front of the long hall. */
function court(out, detail) {
  extrude(out, 'timber', DECK, BASE, 0, deck);
  if (detail) {
    const ring = [];
    const n = detail > 1 ? 16 : 8;
    for (let k = 0; k < n; k++) {
      const a = (2 * Math.PI * k) / n;
      ring.push([-17 + 7.2 * Math.cos(a), 9 + 3.2 * Math.sin(a)]);
    }
    extrude(out, 'glass', ring, -0.3, 0.04, floorGlass);
  }
  const zc = -27.4;
  abox(out, 'concrete', [-64, BASE, zc - 1.7], [LONG.x0, -0.02, zc + 1.7], ballast);
  if (detail > 1) for (const s of [-0.75, 0.75]) abox(out, 'trim', [-64, -0.1, zc + s - 0.05], [LONG.x0 - 0.02, 0.16, zc + s + 0.05], rail);
  if (detail > 2) for (let x = -63.6; x < LONG.x0 - 0.4; x += 0.85) abox(out, 'timber', [x, -0.1, zc - 1.25], [x + 0.25, 0.05, zc + 1.25], wood);
  if (!detail) return;
  const x0 = -57,
    x1 = -43,
    w = 1.5;
  abox(out, 'trim', [x0 + 0.3, 0.6, zc - 1.2], [x1 - 0.3, 1.16, zc + 1.2], plant);
  for (const x of [x0 + 2.6, x1 - 2.6]) abox(out, 'trim', [x - 1.4, 0.05, zc - 0.95], [x + 1.4, 0.7, zc + 0.95], plant);
  abox(out, 'trim', [x0, 1.15, zc - w], [x1, 2.15, zc + w], blue);
  abox(out, 'trim', [x0, 2.15, zc - w], [x1, 3.3, zc + w], cream);
  const n = detail > 1 ? 8 : 4,
    arch = [];
  for (let k = 0; k <= n; k++) {
    const a = (Math.PI * k) / n;
    arch.push([zc + (w + 0.12) * Math.cos(a), 3.28 + 0.95 * Math.sin(a)]);
  }
  arch.reverse();
  for (let k = 0; k < n; k++) quad4(out, 'trim', [x1 + 0.3, arch[k][1], arch[k][0]], [x0 - 0.3, arch[k][1], arch[k][0]], [x0 - 0.3, arch[k + 1][1], arch[k + 1][0]], [x1 + 0.3, arch[k + 1][1], arch[k + 1][0]], canvas);
  quad4(out, 'trim', [x0 - 0.3, 3.28, zc - w - 0.12], [x1 + 0.3, 3.28, zc - w - 0.12], [x1 + 0.3, 3.28, zc + w + 0.12], [x0 - 0.3, 3.28, zc + w + 0.12], canvas);
  fan(out, 'trim', arch.map(([z, y]) => [x0 - 0.3, y, z]), blue);
  fan(out, 'trim', arch.map(([z, y]) => [x1 + 0.3, y, z]).reverse(), blue);
  if (detail < 2) return;
  for (const S of [wallFace([x0, zc + w], [x1, zc + w]), wallFace([x1, zc - w], [x0, zc - w])])
    for (let k = 0; k < 9; k++) fbox(out, 'glass', S, 0.65 + k * 1.5, 1.45 + k * 1.5, 2.25, 3.12, -0.05, 0.04, k % 3 ? blind : dark);
  const E = wallFace([x0, zc - w], [x0, zc + w]);
  for (const u of [0.5, 1.7]) fbox(out, 'glass', E, u, u + 0.8, 2.25, 3.15, -0.05, 0.04, blind);
  for (const u of [0.62, 2.38]) beam(out, 'trim', E.P(u, 0.95, 0), E.P(u, 0.95, 0.55), 0.34, 0.34, plant);
}

function centre(out, detail) {
  longHall(out, detail);
  lowHalls(out, detail);
  wing(out, detail);
  court(out, detail);
}
const OVER = ['concrete', 'render', 'rubble', 'sheeting', 'glass', 'timber', 'tile', 'flat', 'trim'];
const level = (detail, maxTriangles) =>
  layered(outward((out) => centre(out, detail), { grade: -1, maxTriangles }), { over: OVER, grade: -1 });
export const buildCloseup = level(3, 64000);
export const buildStreet = level(2, 16000);
export const buildDistrict = level(1, 4000);
export const buildSkyline = level(0, 1000);
