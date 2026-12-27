/** The Ningxia Grand Theatre's square platform, west lobby and sculpted stone petals. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  platform: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.89, metallic: 0 },
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.83, metallic: 0 },
  petal: { slot: 'wall', graph: 'stone_travertine', roughness: 0.79, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.58, metallic: 0.15 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#c4d6d6',
    name: 'Blue-grey theatre curtain wall',
    roughness: 0.25,
    metallic: 0.11,
  },
};
const colors = {
  podium: rgb('aba79a'),
  granite: rgb('b6b3a7'),
  tread: rgb('c7c3b6'),
  riser: rgb('9e9c91'),
  stone: rgb('dcd0b8'),
  ashlar: rgb('d5c9b2'),
  stonePale: rgb('e5d8bf'),
  seam: rgb('817b69'),
  roof: rgb('b2ada0'),
  copper: rgb('a8a39a'),
  glass: rgb('52717a'),
  glassShade: rgb('46636b'),
  doors: rgb('668389'),
  mullion: rgb('767d79'),
  shadow: rgb('576368'),
};
const tau = 2 * Math.PI;
const lerp = (a, b, r) => a + (b - a) * r;
const ref = 'palette:#ffffff';

function face(out, slot, points, outward, color) {
  const p = points.filter(
    (v, i) => !points.slice(0, i).some((w) => w.every((n, j) => Math.abs(n - v[j]) < 1e-7)),
  );
  if (p.length < 3) return;
  const n = normalFor(...p);
  const ring = n.reduce((a, v, i) => a + v * outward[i], 0) > 0 ? p : [...p].reverse();
  const normal = normalFor(...ring);
  if (ring.length === 3)
    out.addTriangle(
      slot,
      ref,
      ring,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, ring, normal, color);
}

const radial = (a, y, rx, rz) => [Math.sin(a) * rx, y, Math.cos(a) * rz];
const normal = (a) => [Math.sin(a), 0, Math.cos(a)];
const shape = (d) => Math.sign(d) * Math.pow(Math.abs(d), 0.87);
const lobby = (a, y, rx, rz) => [shape(Math.sin(a)) * rx, y, shape(Math.cos(a)) * rz];

function lowerPlatform(out, detail) {
  const n = site.topRing.length;
  const step = detail < 0 ? 2 : 1;
  const inner = (i) => [site.inner[i][0], site.floor, site.inner[i][1]];
  const foot = (p) => [p[0], site.footing, p[2]];
  const center = [0, site.floor, 0];
  for (let i = 0; i < n; i += step) {
    const j = (i + step) % n,
      a = site.topRing[i],
      b = site.topRing[j];
    const d = [(a[0] + b[0]) * 0.5, 0, (a[2] + b[2]) * 0.5];
    if (i < 4 || i >= 8) {
      face(out, 'granite', [a, b, inner(j), inner(i)], [0, 1, 0], colors.granite);
      face(out, 'platform', [foot(a), foot(b), b, a], d, colors.podium);
    }
    face(out, 'granite', [inner(i), inner(j), center], [0, 1, 0], colors.granite);
    face(out, 'platform', [foot(a), foot(b), [0, site.footing, 0]], [0, -1, 0], colors.podium);
  }
}

function steps(out, detail) {
  const line = site.stepLine.filter((_, i) => detail >= 0 || i % 2 === 0);
  const flights = detail < 0 ? 2 : detail === 0 ? 6 : 8;
  const pos = ([x, y, z], step, inner) => [
    x,
    lerp(y, site.floor, step / flights),
    lerp(z, 54.47, (step + Number(inner)) / flights),
  ];
  for (let j = 0; j < flights; j++) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i],
        b = line[i + 1];
      if(j===0){
        // Close the whole front, including the low end where the plaza slopes.
        face(out,'platform',[[a[0],site.footing,a[2]],[b[0],site.footing,b[2]],b,a],[0,0,1],colors.podium);
      }
      face(
        out,
        'granite',
        [pos(a, j, false), pos(b, j, false), pos(b, j, true), pos(a, j, true)],
        [0, 1, 0],
        colors.tread,
      );
      face(
        out,
        'granite',
        [pos(a, j, true), pos(b, j, true), pos(b, j + 1, false), pos(a, j + 1, false)],
        [0, 0, 1],
        colors.riser,
      );
    }
    for (const [i, s] of [
      [0, -1],
      [line.length - 1, 1],
    ]) {
      const a = pos(line[i], j, false),
        b = pos(line[i], j, true);
      face(
        out,
        'platform',
        [a, b, [b[0], site.footing, b[2]], [a[0], site.footing, a[2]]],
        [s, 0, 0],
        colors.podium,
      );
    }
  }
}

function facade(out, detail) {
  const n = detail < 0 ? 18 : detail === 0 ? 48 : 72;
  const storeys = [
    [site.floor, 52.0, 54.35],
    [7.75, 53.3, 56.1],
    [14.75, 54.1, 56.95],
    [21.4, 51.0, 54.35],
    [27.31, 44.2, 47.65],
  ];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    const outward = normal((a + b) / 2);
    const entry = outward[2] > 0.912;
    // Roof edge between the top of the wall and the dome.
    const rim = [lobby(a, ...storeys[4]), lobby(b, ...storeys[4]), radial(b, 27.4, 42.6, 45.7), radial(a, 27.4, 42.6, 45.7)];
    face(out, 'roof', rim, [0, 1, 0], colors.roof);
    for (let j = 1; j < storeys.length; j++) {
      const lower = storeys[j - 1],
        upper = storeys[j];
      const ma = lobby(a, ...lower),
        mb = lobby(b, ...lower),
        pa = lobby(a, ...upper),
        pb = lobby(b, ...upper);
      const cladding = !entry && (j === 1 || j === 4);
      face(
        out,
        cladding ? 'petal' : 'glazing',
        [ma, mb, pb, pa],
        outward,
        cladding
          ? colors.ashlar
          : entry && j === 1
            ? colors.doors
            : i % 3
              ? colors.glass
              : colors.glassShade,
      );
      if (detail > 0 && !cladding && (j < 4 || i % 2 === 0)) {
        beam(out, 'metal', ma, pa, 0.112, 0.104, colors.mullion);
        if (j < 3) beam(out, 'metal', pa, pb, 0.119, 0.111, colors.mullion);
      }
      if (detail > 1 && entry && j === 1) {
        const q = ma.map((v, k) => lerp(v, mb[k], 0.54)),
          r = pa.map((v, k) => lerp(v, pb[k], 0.54));
        beam(out, 'metal', q, r, 0.074, 0.061, colors.shadow);
      }
    }
  }
}

function publicDoors(out, detail) {
  const lower = site.floor,
    upper = lower + 3.5;
  const position = (a, y) => {
    const t = (y - lower) / (7.75 - lower);
    return lobby(a, y, lerp(52, 53.3, t) + 0.17, lerp(54.35, 56.1, t) + 0.17);
  };
  for (const a of [-0.3, -0.15, 0, 0.15, 0.3]) {
    const u = a - 0.056,
      v = a + 0.056;
    const p = position(u, lower),
      q = position(v, lower);
    const r = position(v, upper),
      s = position(u, upper);
    face(out, 'glazing', [p, q, r, s], normal(a), colors.glassShade);
    if (detail < 0) continue;
    for (const [x, y] of [
      [p, s],
      [q, r],
      [s, r],
    ])
      beam(out, 'metal', x, y, 0.174, 0.163, colors.mullion);
    if (detail > 0)
      for (const offset of [-0.025, 0, 0.025])
        beam(
          out,
          'metal',
          position(a + offset, lower),
          position(a + offset, upper),
          0.062,
          0.074,
          colors.mullion,
        );
  }
}

function foldedStone(out, detail) {
  const petals = 8;
  const rows = detail < 0 ? 2 : detail === 0 ? 6 : detail === 1 ? 8 : 12;
  const columns = detail < 0 ? 4 : detail === 0 ? 6 : detail === 1 ? 12 : 18;
  const point = (middle, u, v) => {
    // Two equal lobes per side of the mapped square. Leave a narrow
    // joint at the foot and taper to half width at the crown.
    const a=middle+u*(Math.PI/petals)*.94*(1-.5*v*v);
    const start=5+8*Math.pow(Math.max(0,Math.cos(a)),8)+u*u;
    const end=26+7*(1-u*u);
    const y=lerp(start,end,v);
    // Bow a shell between the lobby glazing and dome, within the plinth.
    const radius=lerp(53,45,v)+(9-3*u*u)*Math.sin(Math.PI*v);
    return radial(a,y,radius,radius*1.06);
  };
  const inside = ([x, y, z]) => {
    const f = 1 - (detail < 0 ? 1 : 0.6) / Math.hypot(x, z);
    return [x * f, y, z * f];
  };
  for (let sector = 0; sector < petals; sector++) {
    const middle = (tau * (sector + 0.5)) / petals;
    for (let j = 0; j < rows; j++) {
      const a = j / rows,
        b = (j + 1) / rows;
      for (let k = 0; k < columns; k++) {
        const u = (2 * k) / columns - 1,
          v = (2 * (k + 1)) / columns - 1;
        const p = point(middle, u, a),
          q = point(middle, v, a),
          r = point(middle, v, b),
          s = point(middle, u, b);
        const tint =
          detail > 0 && (sector * 7 + k + j * 3) % 13 === 0
            ? colors.stonePale
            : detail > 0 && (sector + k * 2 + j) % 7 === 0
              ? colors.ashlar
              : colors.stone;
        face(out, 'petal', [p, q, r, s], [p[0] + r[0], 0.3, p[2] + r[2]], tint);
        // The inner side of the petal, seen over the roof and past its edges; same diagonals as outside.
        face(out, 'petal', [q, r, s, p].map(inside), [-p[0] - r[0], -0.3, -p[2] - r[2]], colors.ashlar);
        if (j === rows - 1) face(out, 'petal', [s, r, inside(r), inside(s)], [0, 1, 0], colors.stone);
        if (j === 0 && detail >= 0) face(out, 'petal', [p, q, inside(q), inside(p)], [0, -1, 0], colors.ashlar);
        if (detail > 1 && j > 0 && k % 2 === 0) {
          const inner = (p) => [p[0] * 1.0012, p[1] + 0.012, p[2] * 1.0012];
          beam(out, 'metal', inner(p), inner(q), 0.03, 0.034, colors.seam);
        }
      }
      // Stone edge of the petal.
      for (const side of [-1, 1]) {
        const [p, q] = [point(middle, side, a), point(middle, side, b)];
        const [from, to] = [point(middle, side * 0.8, (a + b) / 2), point(middle, side, (a + b) / 2)];
        const along = to.map((v, i) => v - from[i]);
        face(out, 'petal', [p, q, inside(q), inside(p)], along, colors.stone);
      }
      if (detail > 0) {
        for (const side of [-1, 1])
          beam(
            out,
            'metal',
            point(middle, side, a),
            point(middle, side, b),
            0.11,
            0.092,
            colors.seam,
          );
      }
    }
  }
}

function dome(out, detail) {
  const n = detail < 0 ? 18 : detail === 0 ? 36 : 72;
  const tiers = detail < 0 ? 3 : detail === 0 ? 6 : detail === 1 ? 10 : 14;
  const point = (t, a) =>
    radial(
      a,
      24.78 + (site.roofHeight - 24.78) * Math.cos(t),
      43.68 * Math.sin(t),
      46.81 * Math.sin(t),
    );
  for (let k = 0; k < tiers; k++) {
    const a = ((Math.PI / 2) * k) / tiers,
      b = ((Math.PI / 2) * (k + 1)) / tiers;
    for (let i = 0; i < n; i++) {
      const u = (i * tau) / n,
        v = ((i + 1) * tau) / n;
      const ring = [point(a, u), point(b, u), point(b, v), point(a, v)];
      face(
        out,
        'roof',
        ring,
        [Math.sin((u + v) / 2), 0.7, Math.cos((u + v) / 2)],
        i % 10 === 0 ? colors.copper : colors.roof,
      );
      if (detail > 0 && i % 6 === 0 && k > 0)
        beam(out, 'roof', point(a, u), point(b, u), 0.082, 0.077, colors.copper);
    }
  }
}

function build(out, detail) {
  lowerPlatform(out, detail);
  steps(out, detail);
  facade(out, detail);
  publicDoors(out, detail);
  foldedStone(out, detail);
  dome(out, detail);
}
export const buildSkyline = outward((out) => build(out, -1), { ground: ['granite'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 0), { ground: ['granite'], grade: -3 });
export const buildStreet = outward((out) => build(out, 1), { ground: ['granite'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 2), { ground: ['granite'], grade: -3 });
