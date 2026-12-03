import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import plan from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'earth_adobe', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_copper', roughness: 0.82, metallic: 0.28 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.84 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.83 },
  gravel: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  glaze: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
};
const c = Object.fromEntries(
  Object.entries({
    wall: '9c624d',
    roof: '63727a',
    skirt: '8c7556',
    lip: '6c6458',
    timber: '6b4d3a',
    door: '503a31',
    gravel: '92644b',
    glaze: '39474b',
    skylight: '69775f',
  }).map(([key, value]) => [key, rgb(value)]),
);
const outline = plan.outline;
const edges = outline.map((a, i) => [a, outline[(i + 1) % outline.length]]);
const x0 = Math.min(...outline.map((p) => p[0])),
  x1 = Math.max(...outline.map((p) => p[0]));
const lerp = (a, b, t) => a + (b - a) * t;
const point = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));
const atY = (v, y) => [v[0], y, v[2]];
const clamp = (x) => Math.min(1, Math.max(0, x));
const ribs = [0.12, 0.28, 0.42, 0.55, 0.7, 0.78, 0.9].map((t) => lerp(x0, x1, t));
const stations = [...new Set(outline.map((p) => p[0]).concat(ribs))].sort((a, b) => a - b);
function groundAt([x, , z]) {
  const { origin, step, elevation } = plan.groundGrid;
  const [u, v] = [(x - origin[0]) / step, (z - origin[1]) / step];
  const i = Math.min(elevation[0].length - 2, Math.max(0, Math.floor(u)));
  const j = Math.min(elevation.length - 2, Math.max(0, Math.floor(v)));
  return lerp(
    lerp(elevation[j][i], elevation[j][i + 1], clamp(u - i)),
    lerp(elevation[j + 1][i], elevation[j + 1][i + 1], clamp(u - i)),
    clamp(v - j),
  );
}

function roofSection(x) {
  const hits = edges.flatMap(([a, b]) => {
    const t = (x - a[0]) / (b[0] - a[0]);
    return t >= 0 && t <= 1 ? [lerp(a[1], b[1], t)] : [];
  });
  const left = Math.min(...hits),
    right = Math.max(...hits),
    width = right - left;
  const n = (x - x0) / (x1 - x0);
  const pod = Math.max(0, 1 - Math.abs(n - 0.17) * 4.8);
  const gallery = Math.max(0, 1 - Math.abs(n - 0.81) * 3.35);
  const heel = Math.max(0, 1 - Math.abs(n - 0.47) * 6);
  const eave = 2.6 + 0.24 * heel + 0.32 * gallery;
  const rise = Math.min(width * 0.43, 1.26 * pod + 2.68 * gallery + 0.34 * heel + 0.48);
  const ridge = eave + rise;
  const skirt = eave + rise * 0.3;
  const clerestory = clamp((rise - 0.85) / 1.3) * 0.56;
  const mid = 0.45 + 0.12 * n;
  const v = (t, y) => [x, y, lerp(left, right, t)];
  return {
    x,
    n,
    width,
    eave,
    ridge,
    eaves: [v(1, eave), v(0, eave)],
    lower: [v(0.76, skirt), v(0.24, skirt)],
    upper: [v(0.79, skirt + clerestory), v(0.21, skirt + clerestory)],
    middle: [v(mid + 0.13, ridge - rise * 0.08), v(mid - 0.13, ridge - rise * 0.08)],
    crown: v(mid, ridge),
  };
}

function face(out, slot, points, color, up = false) {
  let n = normalFor(...points);
  if (Math.hypot(...n) < 0.1) return;
  if (up && n[1] < 0) {
    points = [points[0], points[2], points[1]];
    n = n.map((v) => -v);
  }
  out.addTriangle(slot, '', points, n, null, color);
}
function quad(out, slot, a, b, c, d, color, up = false) {
  face(out, slot, [a, b, c], color, up);
  face(out, slot, [a, c, d], color, up);
}
function connect(out, slot, a, b, c, d, color, south) {
  if (south) quad(out, slot, a, b, c, d, color);
  else quad(out, slot, b, a, d, c, color);
}
function addRoof(out, a, b, detail) {
  for (let side = 0; side < 2; side++) {
    const south = side === 0;
    quad(out, 'roof', a.eaves[side], a.lower[side], b.lower[side], b.eaves[side], c.skirt, true);
    quad(out, 'roof', a.upper[side], a.middle[side], b.middle[side], b.upper[side], c.roof, true);
    quad(out, 'roof', a.middle[side], a.crown, b.crown, b.middle[side], c.roof, true);
    const glassA = point(a.upper[side], a.middle[side], 0.1);
    const glassB = point(b.upper[side], b.middle[side], 0.1);
    const frameA = atY(glassA, glassA[1] - 0.085),
      frameB = atY(glassB, glassB[1] - 0.085);
    connect(out, 'glaze', a.lower[side], b.lower[side], frameB, frameA, c.glaze, south);
    connect(out, 'timber', frameA, frameB, glassB, glassA, c.lip, south);
    if (detail > 1 && a.width > 2.5 && Math.floor(a.x / 1.37) !== Math.floor(b.x / 1.37)) {
      beam(
        out,
        'roof',
        atY(a.upper[side], a.upper[side][1] + 0.016),
        atY(a.middle[side], a.middle[side][1] + 0.016),
        0.026,
        0.028,
        c.roof,
      );
    }
  }
}
const recess = (s, side) => {
  const v = s.eaves[side],
    d = Math.min(s.width * 0.17, 0.45 + 0.88 * clamp((s.n - 0.24) * 9) * clamp((0.95 - s.n) * 12));
  return [v[0], v[1], v[2] + (side === 0 ? -d : d)];
};
function addWall(out, a, b, side, detail) {
  const south = side === 0,
    w1 = recess(a, side),
    w2 = recess(b, side);
  const foot1 = atY(w1, groundAt(w1) - 0.37),
    foot2 = atY(w2, groundAt(w2) - 0.37);
  const under1 = atY(w1, w1[1] + 0.13),
    under2 = atY(w2, w2[1] + 0.13);
  const bay = Math.floor((a.x - x0) / 1.8);
  const opened =
    detail &&
    a.width > 4.4 &&
    b.width > 4.4 &&
    a.n > (south ? 0.11 : 0.22) &&
    a.n < 0.92 &&
    bay % 5 !== 0;
  if (opened) {
    const door = south && bay % 7 === 0;
    const sill1 = atY(w1, door ? groundAt(w1) + 0.13 : 1.02),
      sill2 = atY(w2, door ? groundAt(w2) + 0.13 : 1.02);
    const head1 = atY(w1, 2.34),
      head2 = atY(w2, 2.34);
    const back = ([x, y, z]) => [x, y, z + (south ? -0.11 : 0.11)];
    connect(out, 'wall', foot1, foot2, sill2, sill1, c.wall, south);
    connect(out, 'wall', head1, head2, under2, under1, c.wall, south);
    connect(
      out,
      door ? 'door' : 'glaze',
      back(sill1),
      back(sill2),
      back(head2),
      back(head1),
      door ? c.door : c.glaze,
      south,
    );
    connect(out, 'timber', sill1, back(sill1), back(head1), head1, c.timber, south);
    connect(out, 'timber', back(sill2), sill2, head2, back(head2), c.timber, south);
    quad(out, 'timber', sill1, sill2, back(sill2), back(sill1), c.timber, true);
    if (detail > 2 && south && !door && a.n > 0.63 && a.n < 0.86) {
      const span = Math.hypot(w2[0] - w1[0], w2[2] - w1[2]);
      const columns = Math.floor(span / 0.22);
      const screenWidth = 0.05;
      if (columns > 0)
        for (let col = 0; col < columns; col++) {
          const q0 = point(sill1, sill2, col / columns),
            q1 = point(sill1, sill2, (col + 1) / columns);
          for (let y = 1.13; y < 2.11; y += 0.23) {
            beam(out, 'wall', atY(q0, y), atY(q1, y + 0.22), screenWidth, 0.085, c.wall);
            beam(out, 'wall', atY(q0, y + 0.22), atY(q1, y), screenWidth, 0.085, c.wall);
          }
        }
    }
  } else {
    connect(out, 'wall', foot1, foot2, under2, under1, c.wall, south);
  }
  connect(
    out,
    'timber',
    atY(a.eaves[side], a.eave - 0.1),
    atY(b.eaves[side], b.eave - 0.1),
    b.eaves[side],
    a.eaves[side],
    c.timber,
    south,
  );
  if (!south || a.n < 0.16 || b.n > 0.96 || a.width < 4 || b.width < 4) return;
  const p1 = point(a.eaves[side], w1, 0.19),
    p2 = point(b.eaves[side], w2, 0.19);
  const deck1 = atY(p1, groundAt(p1) + 0.09),
    deck2 = atY(p2, groundAt(p2) + 0.09);
  quad(
    out,
    'gravel',
    deck1,
    deck2,
    atY(w2, groundAt(w2) + 0.09),
    atY(w1, groundAt(w1) + 0.09),
    c.gravel,
    true,
  );
  if (Math.floor((a.x - x0) / 2.4) !== Math.floor((b.x - x0) / 2.4)) {
    const peak = atY(deck1, a.eave - 0.025);
    beam(out, 'timber', deck1, peak, 0.16, 0.13, c.timber);
    if (detail > 1)
      beam(
        out,
        'timber',
        atY(peak, peak[1] - 0.37),
        point(peak, b.eaves[side], 0.62),
        0.093,
        0.1,
        c.timber,
      );
  }
}
function build(out, stride, detail) {
  const xs = stations.filter(
    (x, i) => i % stride === 0 || i === stations.length - 1 || ribs.includes(x),
  );
  for (let i = 1; i < xs.length; i++) {
    const a = roofSection(xs[i - 1]),
      b = roofSection(xs[i]);
    addRoof(out, a, b, detail);
    addWall(out, a, b, 0, detail);
    addWall(out, a, b, 1, detail);
  }
  const cap = roofSection(lerp(x0, x1, 0.19)).crown;
  const sides = detail > 1 ? 24 : detail ? 16 : 10;
  loft(
    out,
    'roof',
    [
      radialRing(cap[1] - 0.11, 0.63, 0.56, sides, [cap[0], cap[2]]),
      radialRing(cap[1] + 0.31, 0.56, 0.48, sides, [cap[0], cap[2]]),
    ],
    c.skylight,
  );
}
export const buildSkyline = (out) => build(out, 5, 0);
export const buildDistrict = (out) => build(out, 3, 1);
export const buildStreet = (out) => build(out, 1, 2);
export const buildMaster = (out) => build(out, 1, 3);
export const buildCloseup = buildMaster;
