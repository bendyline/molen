/**
 * Cairo Tower (Naoum Shebib, 1956-1961): an open net of concrete ribs round a slim core. Sixteen ribs
 * climb each way at a nearly constant radius; their crossings lie close together at the foot and draw
 * apart upwards, and above the last one the ribs lean out into a crown of sixteen points. Out of the
 * crown stands a pale drum with two window storeys, two smaller drums and the mast with its disc.
 * The foot is a square granite block with a blue glass front, a relief of an eagle and a flight of
 * steps on the north side.
 *
 * Y = 0 is the forecourt. The heights 187 m (top) and 160 m are published, the square and the steps
 * are mapped (ways 767933342 and 1232951257); all other sizes are read from openly licensed
 * photographs and tied to those (reference-rights/open-review.md).
 */
import {
  abox,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  shaft: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  lattice: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.77 },
  plinth: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  cap: { graph: 'metal_painted', slot: 'roof', metallic: 0.23, roughness: 0.55 },
  granite: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.7 },
  relief: { graph: 'metal_painted', slot: 'trim', metallic: 0.3, roughness: 0.55 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'observation window bands',
    slot: 'window',
    metallic: 0.14,
    roughness: 0.25,
  },
};
const RIB = rgb('d2bf9f'),
  RIB_INNER = rgb('8f7f68'),
  RIB_SIDE = rgb('a8967a'),
  CORE = rgb('8a7a66'),
  SLAB = rgb('7b6d5b'),
  DRUM = rgb('d6c8ad'),
  FRAME = rgb('c3b394'),
  PANE = rgb('39434a'),
  MAST = rgb('c4b698'),
  INSIDE = rgb('5f5447'),
  ROOF = rgb('a89b86'),
  GRANITE = rgb('a48c7f'),
  GRANITE_DARK = rgb('8c766b'),
  BLUE = rgb('2c5f78'),
  COPPER = rgb('a86a3c'),
  STEP = rgb('b7a99e');

const RIBS = 16; // each way
const RADIUS = 7.8; // outer face of the net
const TOP = 130.7; // last crossing
const ROWS = 40; // rings of crossings between the last one and the roof of the block
const ROOF_Y = 23.2;
const SHRINK = 0.945 ** 0.5; // each ring of crossings lies this much closer to the next, going down
const TIP = [9.9, 135.3];
const RIB_WIDTH = 0.7;
const turn = Math.PI / RIBS;
const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
/** Height and radius of ring j of the crossings, counted down from the last one. */
const ringY = (j) => TOP - ((TOP - ROOF_Y) * (1 - SHRINK ** j)) / (1 - SHRINK ** ROWS);
const ringR = (j) => [8.55, 7.95][j] ?? RADIUS;

/** A ring wall between two circles, seen from outside (`inside` turns it round). */
function band(out, slot, y0, r0, y1, r1, sides, color, inside = false) {
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides,
      b = ((i + 1) * 2 * Math.PI) / sides;
    const p = [at(a, y0, r0), at(b, y0, r0), at(b, y1, r1), at(a, y1, r1)];
    if (inside) p.reverse();
    quad4(out, slot, ...p, color);
  }
}
/** A flat ring facing up, or down. */
function plate(out, slot, y, r0, r1, sides, color, up = true) {
  if (up) band(out, slot, y, r1, y, r0, sides, color);
  else band(out, slot, y, r0, y, r1, sides, color);
}
function disc(out, slot, y, r, sides, color, up = true) {
  const p = Array.from({ length: sides }, (_, i) => at((i * 2 * Math.PI) / sides, y, r));
  fan(out, slot, up ? p : p.reverse(), color);
}
/** One stretch of a rib from angle a0 at height y0 to a1 at y1: a bar with four sides. */
function rib(out, [a0, y0, r0], [a1, y1, r1], width, depth) {
  const lean = Math.hypot((a1 - a0) * RADIUS, y1 - y0) / (y1 - y0);
  const half = (width * lean) / 2;
  const p = (a, y, r, side, inner) => at(a + (side * half) / r, y, r - (inner ? depth : 0));
  const [A, B, C, D] = [
    [a0, y0, r0, -1],
    [a0, y0, r0, 1],
    [a1, y1, r1, 1],
    [a1, y1, r1, -1],
  ].map((v) => p(...v, false));
  const [a, b, c, d] = [
    [a0, y0, r0, -1],
    [a0, y0, r0, 1],
    [a1, y1, r1, 1],
    [a1, y1, r1, -1],
  ].map((v) => p(...v, true));
  quad4(out, 'lattice', A, B, C, D, RIB);
  quad4(out, 'lattice', b, a, d, c, RIB_INNER);
  quad4(out, 'lattice', a, A, D, d, RIB_SIDE);
  quad4(out, 'lattice', B, b, c, C, RIB_SIDE);
}
function net(out) {
  for (let i = 0; i < RIBS; i++) {
    const a = 2 * i * turn;
    for (const sign of [-1, 1]) {
      const lift = sign > 0 ? 0.05 : 0;
      for (let j = ROWS; j > 0; j--)
        rib(
          out,
          [a + sign * j * turn, ringY(j), ringR(j) + lift],
          [a + sign * (j - 1) * turn, ringY(j - 1), ringR(j - 1) + lift],
          RIB_WIDTH,
          0.6,
        );
    }
  }
}
/** The net from afar: dark cells on a closed prism whose edges run through the cells' middles. */
function farNet(out, every) {
  const wide = every * turn,
    n = (2 * RIBS) / every;
  band(out, 'lattice', ROOF_Y, RADIUS, TOP, RADIUS, n, RIB);
  plate(out, 'shaft', TOP, 7, RADIUS, n, INSIDE);
  const keep = 1 - (RIB_WIDTH * 1.25) / (2 * RADIUS * turn);
  for (let j = 1; j < ROWS / every; j++)
    for (let i = j % 2; i < n; i += 2) {
      const a = i * wide,
        y = ringY(j * every),
        r = RADIUS + 0.06;
      // The side corners lie on the chords of the prism.
      const x = r * (1 - keep) + r * keep * Math.cos(wide),
        z = r * keep * Math.sin(wide);
      const side = (s) => [
        x * Math.sin(a) + s * z * Math.cos(a),
        y,
        x * Math.cos(a) - s * z * Math.sin(a),
      ];
      const low = at(a, y - (y - ringY((j + 1) * every)) * keep, r),
        top = at(a, y + (ringY((j - 1) * every) - y) * keep, r);
      tri(out, 'shaft', low, side(1), top, INSIDE);
      tri(out, 'shaft', top, side(-1), low, INSIDE);
    }
}
/** From each last crossing two bars lean out and meet their neighbours in a point. */
function crown(out) {
  for (let i = 0; i < RIBS; i++)
    for (const sign of [-1, 1])
      rib(
        out,
        [2 * i * turn, TOP, ringR(0)],
        [(2 * i - sign) * turn, TIP[1], TIP[0]],
        0.6,
        0.5,
      );
}
/** Sixteen window bays between piers, each storey y0..y1. */
function windowPiers(out, storeys, r0, r1, sides) {
  const w = 0.17 / r1;
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides;
    for (const [y0, y1] of storeys) {
      quad4(out, 'lattice', at(a - w, y0, r1), at(a + w, y0, r1), at(a + w, y1, r1), at(a - w, y1, r1), FRAME);
      quad4(out, 'lattice', at(a - w, y0, r0), at(a - w, y0, r1), at(a - w, y1, r1), at(a - w, y1, r0), FRAME);
      quad4(out, 'lattice', at(a + w, y0, r1), at(a + w, y0, r0), at(a + w, y1, r0), at(a + w, y1, r1), FRAME);
    }
  }
}
function drum(out, sides, detail) {
  // Pale drum, two window storeys, the roof terrace and two smaller drums.
  disc(out, 'shaft', 129.4, 7.25, sides, SLAB, false);
  band(out, 'shaft', 129.4, 7.25, 138.9, 7.3, sides, DRUM);
  plate(out, 'shaft', 138.9, 7.0, 7.3, sides, DRUM);
  band(out, 'glass', 138.9, 7.0, 143, 7.0, sides, PANE);
  plate(out, 'lattice', 143, 7.0, 7.35, sides, FRAME, false);
  band(out, 'lattice', 143, 7.35, 144, 7.35, sides, FRAME);
  plate(out, 'lattice', 144, 7.0, 7.35, sides, FRAME);
  band(out, 'glass', 144, 7.0, 148.3, 7.0, sides, PANE);
  plate(out, 'lattice', 148.3, 7.0, 7.35, sides, FRAME, false);
  band(out, 'lattice', 148.3, 7.35, 149.6, 7.05, sides, FRAME);
  plate(out, 'shaft', 149.6, 5.1, 7.05, sides, ROOF);
  band(out, 'shaft', 149.6, 5.1, 153, 5.1, sides, DRUM);
  plate(out, 'shaft', 153, 3.45, 5.1, sides, ROOF);
  band(out, 'shaft', 153, 3.45, 158, 3.45, sides, DRUM);
  disc(out, 'shaft', 158, 3.45, sides, ROOF);
  if (!detail) return;
  windowPiers(out, [[138.9, 143], [144, 148.3]], 6.95, 7.26, sides);
  for (const y of [141, 146.1]) band(out, 'lattice', y, 7.12, y + 0.14, 7.12, sides, FRAME);
  // Rails of the terraces.
  for (const [y, r] of [[149.6, 7.1], [153, 4.95], [158, 3.3]])
    for (const inside of [false, true]) band(out, 'cap', y + 0.75, r, y + 1.05, r, sides, MAST, inside);
}
function mast(out, sides) {
  const line = [[158, 1.85], [161.6, 1.2], [164, 0.82], [167.6, 0.7], [185.7, 0.55]].filter(
    (_, i) => sides > 4 || i !== 3,
  );
  for (let i = 1; i < line.length; i++)
    band(out, 'cap', ...line[i - 1], ...line[i], sides, MAST);
  plate(out, 'cap', 185.7, 0.55, 1.6, sides * 2, MAST, false);
  band(out, 'cap', 185.7, 1.6, 186.2, 1.95, sides * 2, MAST);
  band(out, 'cap', 186.2, 1.95, 187, 1.95, sides * 2, MAST);
  disc(out, 'cap', 187, 1.95, sides * 2, MAST);
}
/** The lift core with its landings, and the two glazed storeys behind the top of the net. */
function core(out, sides) {
  band(out, 'shaft', ROOF_Y, 2.2, 121.4, 2.2, sides, CORE);
  for (let y = 36; y < 115; y += 12) {
    band(out, 'shaft', y - 1.5, 2.2, y, 6.2, sides, SLAB);
    disc(out, 'shaft', y, 6.2, sides, SLAB);
  }
  disc(out, 'shaft', 121.4, 6.9, sides, SLAB, false);
  band(out, 'glass', 121.4, 6.9, 129.4, 6.9, sides, PANE);
  for (const y of [121.4, 125, 129])
    band(out, 'lattice', y, 6.98, y + 0.4, 6.98, sides, FRAME);
}
const SQUARE = { x0: -11.8, x1: 12, z0: -12.3, z1: 12.4 };
const LANDING = 2.7;
const FOUNDATION = -6; // the ground falls away west of the steps
/** The square block. Its front looks north (z0) and is symmetrical about x = 0.1. */
function block(out, level) {
  const { x0, x1, z0, z1 } = SQUARE,
    W = x1 - x0,
    mid = (x0 + x1) / 2;
  const X = (v) => mid + v * W,
    Y = (v) => LANDING + v * W;
  const back = z0 + 0.9; // plane of the glass
  // Body behind the front: sides, back and roof.
  abox(out, 'granite', [x0, FOUNDATION, back], [x1, ROOF_Y, z1], GRANITE, { bottom: false });
  const box = (u0, v0, u1, v1, depth, color = GRANITE, surface = 'granite') =>
    abox(out, surface, [X(u0), v0, back - depth], [X(u1), v1, back], color, {
      bottom: level !== 'skyline',
    });
  const top = ROOF_Y;
  // Outer frame.
  box(-0.5, FOUNDATION, -0.4365, top, 0.9);
  box(0.4365, FOUNDATION, 0.5, top, 0.9);
  box(-0.4365, Y(0.794), 0.4365, top, 0.9);
  // Blue glass between the frames.
  const pane = (u0, v0, u1, v1, d = 0.06) =>
    quad4(
      out,
      'glass',
      [X(u1), v0, back - d],
      [X(u0), v0, back - d],
      [X(u0), v1, back - d],
      [X(u1), v1, back - d],
      BLUE,
    );
  pane(-0.4365, LANDING, -0.361, Y(0.794));
  pane(0.361, LANDING, 0.4365, Y(0.794));
  pane(-0.361, Y(0.678), 0.361, Y(0.794));
  // Inner frame with a slot of glass on each side and the entrance below the eagle.
  if (level === 'skyline') {
    box(-0.361, Y(0.219), 0.361, Y(0.678), 0.5, GRANITE_DARK);
    pane(-0.361, LANDING, 0.361, Y(0.219));
  } else {
    box(-0.361, FOUNDATION, -0.297, Y(0.678), 0.7);
    box(0.297, FOUNDATION, 0.361, Y(0.678), 0.7);
    box(-0.297, Y(0.63), 0.297, Y(0.678), 0.7);
    box(-0.248, FOUNDATION, -0.195, Y(0.63), 0.5);
    box(0.195, FOUNDATION, 0.248, Y(0.63), 0.5);
    pane(-0.297, LANDING, -0.248, Y(0.63));
    pane(0.248, LANDING, 0.297, Y(0.63));
    box(-0.195, Y(0.219), 0.195, Y(0.63), 0.3, GRANITE_DARK);
    pane(-0.195, LANDING, 0.195, Y(0.219));
  }
  // Landing and steps down to the forecourt.
  const n = level === 'master' ? 18 : level === 'district' ? 6 : 1;
  const foot = -19.9,
    head = -14.2;
  abox(out, 'plinth', [x0, FOUNDATION, head], [x1, LANDING, z0], STEP, { bottom: false });
  if (level !== 'skyline')
    abox(out, 'plinth', [X(-0.4365), 0, z0], [X(0.4365), LANDING, back], STEP, { bottom: false });
  for (let i = 0; i < n; i++) {
    const y = LANDING - ((i + 1) * LANDING) / (n + 1);
    const a = head + ((foot - head) * i) / n,
      b = head + ((foot - head) * (i + 1)) / n;
    abox(out, 'plinth', [x0, FOUNDATION, b], [x1, y, a], STEP, { bottom: false });
  }
  if (level === 'skyline') return;
  eagle(out, mid, Y(0.258), W, back - 0.3, level === 'master');
}
/** The copper eagle: a relief plate cut to the outline, with the shield raised on it. */
function eagle(out, mid, y0, W, z, detail) {
  const s = 0.392 * W; // height
  const shape = (pts, d, color) => {
    const p = pts.map(([x, y]) => [mid - x * s, y0 + y * s, z - d]);
    fan(out, 'relief', p, color);
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      quad4(out, 'relief', b, a, [a[0], a[1], z], [b[0], b[1], z], color);
    }
  };
  // Seen from the front, counter-clockwise; x to the viewer's right.
  shape([[-0.3, 0.06], [-0.2, 0.15], [-0.13, 0.75], [-0.2, 0.78], [-0.27, 0.77], [-0.3, 0.71]], 0.25, COPPER);
  shape([[0.3, 0.06], [0.3, 0.71], [0.27, 0.77], [0.2, 0.78], [0.13, 0.75], [0.2, 0.15]], 0.25, COPPER);
  shape([[-0.2, 0.12], [0.2, 0.12], [0.13, 0.75], [-0.13, 0.75]], 0.2, COPPER);
  shape([[-0.075, 0.74], [0.075, 0.74], [0.05, 0.93], [-0.05, 0.93]], 0.32, COPPER);
  shape([[-0.13, 0.93], [-0.1, 0.9], [0.05, 0.92], [0.05, 1], [-0.07, 1]], 0.36, PANE);
  shape([[-0.21, 0], [0, -0.05], [0.21, 0], [0.21, 0.09], [0, 0.04], [-0.21, 0.09]].slice(0, 3).concat([[0.21, 0.08], [-0.21, 0.08]]), 0.35, COPPER);
  if (detail)
    shape([[0, 0.36], [0.11, 0.5], [0.15, 0.71], [0, 0.75], [-0.15, 0.71], [-0.11, 0.5]], 0.38, rgb('b87a48'));
}
// Every face is wound to look out of the solid it closes; an open net needs no mending pass.
export const buildSkyline = (out) => {
  block(out, 'skyline');
  farNet(out, 2);
  crown(out);
  drum(out, 8, false);
  mast(out, 4);
};
export const buildDistrict = (out) => {
  block(out, 'district');
  farNet(out, 1);
  crown(out);
  drum(out, 24, false);
  mast(out, 8);
};
export const buildMaster = (out) => {
  block(out, 'master');
  core(out, 16);
  net(out);
  crown(out);
  drum(out, 32, true);
  mast(out, 8);
};
