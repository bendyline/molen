import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#e4eeef', roughness: 0.41 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};

const white = rgb('e0e1d7'),
  metal = rgb('c7ceca'),
  light = rgb('b4c0c0');
const slate = rgb('717e83'),
  gray = rgb('a1a7a2'),
  asphalt = rgb('87908b');
const lightBlue = rgb('8caabf'),
  darkBlue = rgb('344e68'),
  blue = rgb('456d9b');
const glass = rgb('536d7d'),
  shadeGlass = rgb('3f5667');
const blues = ['355e9f', '3e65a3', '4374b0', '3763a3', '466a9d'].map(rgb);
const reds = ['a24650', 'a94b50', '904148', 'b45153', 'a64a50'].map(rgb);
const frame = footballFrame(site);
const { p, xy } = frame;
const top = site.roofHeight;
const ninian = site.stands[0];
const { face: outside, p: ninianPoint, span: ninianSpan } = standFrame(site, ninian.side);
const [n0, n1] = ninianSpan(ninian.range);
const h = (y) => site.fieldY + y;
const localLerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const at = ([u, v], y) => p(u, y, v);

function facadePanels(out, mesh, level) {
  for (const [i, a] of site.apron.entries()) {
    const b = site.apron[(i + 1) % site.apron.length];
    const face = wallFace(xy(...b), xy(...a));
    const w = face.length;
    if (w < 0.2) continue;
    const tall = Math.min(a[1], b[1]) < -90;
    const cap = tall ? 31.57 : 18.85;
    const dark = i < 15 || (i >= 21 && i < 43);
    const beamColor = dark ? blue : slate;
    const lower = dark ? darkBlue : gray;
    const faceBand = (slot, bottom, top, tint, d = 0) =>
      quad4(
        out,
        slot,
        face.P(0, h(bottom), d),
        face.P(w, h(bottom), d),
        face.P(w, h(top), d),
        face.P(0, h(top), d),
        tint,
      );
    if (level === 0) {
      faceBand('wall', -3.2, cap, dark ? light : metal);
      faceBand('frame', cap - 0.68, cap + 0.07, beamColor, 0.037);
      continue;
    }
    faceBand('wall', -3.2, 4.01, lower);
    faceBand('frame', 4.01, 4.64, beamColor);
    faceBand('wall', 4.64, cap, metal);
    faceBand('frame', 8.01, 9.72, dark ? blue : lightBlue, 0.021);
    faceBand('frame', 11.77, 13.08, dark ? darkBlue : slate, 0.022);
    faceBand('frame', cap - 0.5, cap + 0.07, beamColor, 0.05);
    if (tall) faceBand('frame', 21.7, 22.53, blue, 0.025);
    if (w < 5.8) continue;
    const count = Math.max(1, Math.round(w / (level === 1 ? 11.9 : 5.75)));
    for (let j = 0; j < count; j++) {
      const a = (w * j) / count,
        b = (w * (j + 1)) / count;
      if (b - a < 2.2) continue;
      fbox(out, 'frame', face, a + 0.18, a + 0.34, h(-0.42), h(cap), -0.05, 0.14, beamColor);
      if (level < 2) continue;
      fbox(out, 'glass', face, a + 0.71, b - 0.62, h(0.21), h(3.83), 0.02, 0.086, shadeGlass);
      if (tall && j % 2 === 0)
        fbox(out, 'glass', face, a + 0.83, b - 0.65, h(15.4), h(20.5), 0.03, 0.139, glass);
    }
  }

  const entrance = site.stands.find((s) => s.way === 984142002);
  const plan = entrance.outline.map((q) => xy(...q));
  extrude(mesh, 'wall', plan, h(0.11), h(10.68), light, { topSlot: 'roof', topColor: gray });
  const glassFace = wallFace(xy(-51.1, 81.04), xy(51.1, 81.04));
  for (const [a, b] of [
    [1, 25],
    [76, 101],
  ])
    fbox(out, 'glass', glassFace, a, b, h(3.14), h(9.42), 0.018, 0.16, glass);
  const centerFace = wallFace(xy(-23.8, 86.74), xy(23.8, 86.74));
  fbox(out, 'glass', centerFace, 1.32, 46.18, h(1.33), h(10.59), -0.1, 0.23, shadeGlass);
  if (level >= 2)
    for (let u = 3; u < 46; u += 3.5)
      fbox(out, 'frame', centerFace, u - 0.11, u + 0.1, h(1.52), h(10.61), 0.22, 0.34, blue);
  extrude(
    mesh,
    'concrete',
    [xy(-47.2, 81.5), xy(46.5, 81.5), xy(44.5, 89.2), xy(-43.1, 89.2)],
    h(-0.69),
    h(0.39),
    asphalt,
  );
}

function lowerRoof(out, level) {
  const segments = [3, 5, 7, 9][level],
    corners = [1, 2, 3, 4][level];
  const outer = roundedStand([98.56, 77.25, 33.8], segments, corners);
  const inner = roundedStand([64.26, 41.36, 6.9], segments, corners);
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const rear0 = outer[i],
      rear1 = outer[j],
      front0 = inner[i],
      front1 = inner[j];
    const t = [0, 1];
    const north = Math.max(rear0[1], rear1[1]) < -76.9;
    if (north)
      for (const x of ninian.range) {
        const k = (x - rear0[0]) / (rear1[0] - rear0[0]);
        if (k > 0 && k < 1) t.push(k);
      }
    t.sort((a, b) => a - b);
    for (let k = 1; k < t.length; k++) {
      const a = t[k - 1],
        b = t[k],
        mid = (a + b) / 2;
      const u = mix(rear0[0], rear1[0], mid);
      if (north && u > ninian.range[0] && u < ninian.range[1]) continue;
      const o0 = localLerp(rear0, rear1, a),
        o1 = localLerp(rear0, rear1, b);
      const i0 = localLerp(front0, front1, a),
        i1 = localLerp(front0, front1, b);
      quad4(
        out,
        'roof',
        at(o0, 19.24),
        at(o1, 19.24),
        at(i1, 22.81),
        at(i0, 22.81),
        i % 5 === 2 ? light : metal,
      );
      quad4(out, 'frame', at(i0, 22.81), at(i1, 22.81), at(i1, 22.03), at(i0, 22.03), darkBlue);
      if (level === 0) continue;
      quad4(out, 'roof', at(o1, 19.03), at(o0, 19.03), at(i0, 22.62), at(i1, 22.62), gray);
      const rear = localLerp(o0, o1, 0.5),
        lip = localLerp(i0, i1, 0.5);
      const head = localLerp(rear, lip, 0.22);
      beam(out, 'frame', at(rear, 19.62), at(head, 24.73), 0.195, 0.183, white);
      beam(out, 'frame', at(head, 24.73), at(lip, 23.03), 0.17, 0.181, white);
      if (level >= 2) {
        const innerRib = localLerp(rear, lip, 0.6);
        beam(out, 'frame', at(head, 24.73), at(innerRib, 21.94), 0.106, 0.117, white);
        beam(out, 'frame', at(rear, 19.16), at(lip, 22.13), 0.112, 0.122, light);
      }
    }
  }
}

function tallStand(out, level) {
  const p = ninianPoint;
  const rear = ninian.back,
    lip = ninian.lip - 3.7;
  const frontH = top - 0.16,
    rearH = 31.75;
  const bays = level === 0 ? 1 : [0, 7, 13, 19][level];
  for (let i = 0; i < bays; i++) {
    const a = mix(n0 - 0.55, n1 + 0.55, i / bays),
      b = mix(n0 - 0.55, n1 + 0.55, (i + 1) / bays);
    quad4(
      out,
      'roof',
      p(a, rearH, rear),
      p(b, rearH, rear),
      p(b, frontH, lip),
      p(a, frontH, lip),
      i % 5 === 0 ? light : metal,
    );
    quad4(
      out,
      'frame',
      p(a, frontH, lip),
      p(b, frontH, lip),
      p(b, frontH - 0.7, lip),
      p(a, frontH - 0.7, lip),
      slate,
    );
    if (level === 0) continue;
    quad4(
      out,
      'roof',
      p(b, rearH - 0.2, rear),
      p(a, rearH - 0.2, rear),
      p(a, frontH - 0.22, lip),
      p(b, frontH - 0.22, lip),
      gray,
    );
    const x = (a + b) / 2;
    beam(
      out,
      'frame',
      p(x, rearH + 0.1, rear - 1.3),
      p(x, top - 0.29, rear - 11.2),
      0.202,
      0.203,
      white,
    );
    beam(
      out,
      'frame',
      p(x, top - 0.29, rear - 11.2),
      p(x, frontH + 0.02, lip + 0.26),
      0.195,
      0.205,
      white,
    );
    if (level > 1) {
      for (const t of [0.29, 0.53, 0.76]) {
        const d = mix(rear, lip, t),
          y = mix(rearH, frontH, t);
        beam(out, 'frame', p(x, top - 0.34, rear - 11.2), p(x, y + 0.07, d), 0.095, 0.11, light);
      }
      if (level === 3)
        beam(out, 'frame', p(x, rearH - 0.29, rear), p(x, frontH - 0.37, lip), 0.2, 0.163, slate);
    }
  }
  for (const [i, x] of [n0, n1].entries()) {
    const a = p(x, 18.32, 54.0),
      b = p(x, 18.32, rear),
      c = p(x, rearH, rear),
      d = p(x, frontH, lip);
    const poly = [a, b, c, d];
    if (i === 1) poly.reverse();
    quad4(out, 'glass', ...poly, lightBlue);
    if (level > 0) tri(out, 'frame', ...poly.slice(0, 3).reverse(), slate);
  }
  const depth = [63.78, 91.5];
  straightTier(
    out,
    { p },
    { span: [n0 + 4.4, n1 - 4.4], depth, height: [18.27, 31.25], rows: 25 },
    reds,
    level,
  );
  fbox(out, 'frame', outside, n0 + 3.5, n1 - 3.5, h(14.52), h(15.27), 61.4, 64.1, blue);
  if (level > 0)
    fbox(out, 'glass', outside, n0 + 3.6, n1 - 3.6, h(15.29), h(18.29), 63.53, 64.12, shadeGlass);
  if (level >= 2)
    for (let j = 0; j < 14; j++) {
      const u = mix(n0 + 4.9, n1 - 4.9, j / 13);
      fbox(out, 'frame', outside, u - 0.12, u + 0.12, h(15.31), h(18.24), 63.41, 64.21, gray);
    }
}

const glyphs = {
  C: ['01110', '10001', '10000', '10000', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001'],
  R: ['11110', '10001', '11110', '10100', '10010', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '11110'],
  I: ['111', '010', '010', '010', '010', '111'],
  F: ['11111', '10000', '11110', '10000', '10000', '10000'],
};
function seatLettering(out) {
  const text = 'CARDIFF',
    cell = 2.15,
    width = 5 * cell,
    depth = 1.73;
  for (const [i, c] of Array.from(text).entries()) {
    const origin = -44.5 + i * (width + 2.05) + (c === 'I' ? cell : 0);
    for (const [r, line] of glyphs[c].entries())
      for (const [j, on] of Array.from(line).entries()) {
        if (on === '0') continue;
        const x = origin + j * cell,
          z = 45.5 + (5 - r) * depth;
        const a = z - 0.82,
          b = z + 0.82;
        const y = (d) => mix(0.96, 14.05, (d - 36.95) / (61.36 - 36.95)) + 0.66;
        quad4(
          out,
          'seats',
          p(x, y(a), -a),
          p(x + 2.12, y(a), -a),
          p(x + 2.12, y(b), -b),
          p(x, y(b), -b),
          white,
        );
      }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  spectatorTier(
    out,
    frame,
    { front: [58.2, 36.95, 6.85], back: [88.61, 61.36, 24.53], height: [0.96, 14.05], rows: 31 },
    blues,
    level,
  );
  if (level >= 1) seatLettering(out);
  facadePanels(out, mesh, level);
  lowerRoof(out, level);
  tallStand(out, level);
}

export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
