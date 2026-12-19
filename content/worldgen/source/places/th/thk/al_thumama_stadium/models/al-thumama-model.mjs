import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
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
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  fabric: { slot: 'wall', graph: 'metal_perforated_round', roughness: 0.9 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#eaf2f0', roughness: 0.38 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#fffef3', roughness: 0.91 },
};

const light = rgb('edefe6');
const white = rgb('e9e9e0');
const parchment = rgb('d5dcd3');
const roofTint = rgb('dce1d8');
const shade = rgb('c1ccc6');
const framework = rgb('aebdbb');
const clinker = rgb('9faaa5');
const concrete = rgb('bab8ae');
const lower = rgb('959b95');
const glass = rgb('536669');
const screen = rgb('25353c');
const seatColors = ['ad4856', '853b50', '9b4556', 'c36166', '757e82', 'b65457'].map(rgb);
const frame = footballFrame(site);
const { p, xy } = frame;
const TAU = 2 * Math.PI;
const deck = site.externalGrade - site.fieldY;
const top = site.roofHeight;
const direction = (a) => [Math.cos(a), Math.sin(a)];
const determinant = (a, b) => a[0] * b[1] - a[1] * b[0];
const radial = (a, r) => direction(a).map((x) => x * r);

function boundaryRadius(angle, ring) {
  const d = direction(angle);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      edge = [b[0] - a[0], b[1] - a[1]];
    const divisor = determinant(d, edge);
    if (Math.abs(divisor) < 1e-8) continue;
    const r = determinant(a, edge) / divisor,
      fraction = determinant(a, d) / divisor;
    if (r > 0 && fraction >= -1e-7 && fraction <= 1 + 1e-7) return r;
  }
  throw Error('Missing stadium boundary in direction ' + angle);
}

function cladding(out, level) {
  const count = [24, 48, 80, 120][level];
  const azimuths = Array.from({ length: count }, (_, i) => (-TAU * i) / count);
  const baseRadii = azimuths.map((a) => boundaryRadius(a, site.apron));
  const contour = (ratio) => azimuths.map((a, i) => radial(a, baseRadii[i] * ratio));
  const links = (slot, a, h0, b, h1, tint) => stadiumBand(out, slot, frame, a, h0, b, h1, tint);
  const apron = contour(0.991),
    entry = contour(0.936);
  links('concrete', apron, deck - 6, apron, deck + 0.43, concrete);
  links('concrete', apron, deck + 0.43, entry, deck + 0.43, concrete);
  links('glass', entry, deck + 0.43, entry, deck + 7.72, glass);
  for (const h of [deck + 0.62, deck + 7.74]) links('frame', entry, h, entry, h + 0.25, framework);
  if (level > 0)
    for (let i = 0; i < count; i += level === 3 ? 1 : 2) {
      const a = entry[i],
        b = entry[(i + 1) % count];
      const F = wallFace(xy(...a), xy(...b));
      const w = F.length / 2,
        base = site.fieldY + deck;
      fbox(out, 'wall', F, w - 0.39, w + 0.39, base - 0.5, base + 7.88, -0.41, 0.5, lower);
      if (level >= 2 && i % 4 === 0)
        fbox(out, 'frame', F, w + 1.3, w + 3.2, base + 0.47, base + 3.69, 0.035, 0.17, framework);
    }
  const bands = [3, 6, 12, 16][level];
  const skinHeight = (t) => mix(deck + 7.95, top, t);
  const shell = (t) => 1 - 0.046 * t * t + Math.sin(t * Math.PI) * 0.011;
  const backing = contour(0.947);
  links('membrane', backing, skinHeight(1) - 0.12, backing, skinHeight(0) + 0.12, parchment);
  links('membrane', backing, skinHeight(0) + 0.1, backing, skinHeight(1) - 0.12, light);
  const toneAt = (i, j) => {
    const t = (j / bands) * 2.02,
      u = (i * 22) / count + (Math.floor(t) % 2) * 0.5;
    const distance =
      Math.abs(u - Math.floor(u) - 0.5) * 1.92 + Math.abs(t - Math.floor(t) - 0.5) * 1.92;
    if (distance < 0.13 || (distance > 0.76 && distance < 1.05)) return shade;
    return distance < 0.64 ? light : parchment;
  };
  for (let j = 0; j < bands; j++) {
    const a = j / bands,
      b = (j + 1) / bands,
      first = contour(shell(a)),
      second = contour(shell(b));
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      const P = p(first[i][0], skinHeight(a), first[i][1]),
        Q = p(first[k][0], skinHeight(a), first[k][1]);
      const R = p(second[k][0], skinHeight(b), second[k][1]),
        S = p(second[i][0], skinHeight(b), second[i][1]);
      if (level < 2) quad4(out, 'fabric', P, Q, R, S, white);
      else if ((i + j) % 2 === 0) {
        tri(out, 'fabric', P, Q, R, toneAt(i + 2 / 3, j + 1 / 3));
        tri(out, 'fabric', P, R, S, toneAt(i + 1 / 3, j + 2 / 3));
      } else {
        tri(out, 'fabric', P, Q, S, toneAt(i + 1 / 3, j + 1 / 3));
        tri(out, 'fabric', Q, R, S, toneAt(i + 2 / 3, j + 2 / 3));
      }
    }
  }
  return { azimuths, roofEdge: contour(shell(1)) };
}

function canopy(out, level, azimuths, roofEdge) {
  const inner = azimuths.map((a) => radial(a, boundaryRadius(a, site.roofOpening)));
  const point = (i, t) => roofEdge[i].map((q, k) => mix(q, inner[i][k], t));
  const height = (t) => top - 2.25 * t + 0.68 * Math.sin(t * Math.PI);
  const count = azimuths.length,
    divisions = [1, 3, 5, 8][level];
  for (let j = 0; j < divisions; j++) {
    const t = j / divisions,
      s = (j + 1) / divisions;
    if (level === 0) {
      stadiumBand(out, 'membrane', frame, roofEdge, height(0), inner, height(1), white);
      break;
    }
    for (let i = 0; i < count; i++) {
      const k = (i + 1) % count;
      const at = (index, f, h) => {
        const [u, v] = point(index, f);
        return p(u, h, v);
      };
      const tone = (i + j) % 7 === 0 ? parchment : (i + j) % 2 === 0 ? light : roofTint;
      quad4(
        out,
        'membrane',
        at(i, t, height(t)),
        at(k, t, height(t)),
        at(k, s, height(s)),
        at(i, s, height(s)),
        tone,
      );
      if (j === 0 && level > 1)
        quad4(
          out,
          'membrane',
          at(k, 0, height(0) - 0.18),
          at(i, 0, height(0) - 0.18),
          at(i, 1, height(1) - 0.18),
          at(k, 1, height(1) - 0.18),
          roofTint,
        );
    }
  }
  stadiumBand(out, 'frame', frame, inner, height(1), inner, height(1) - 1.16, framework);
  if (level === 0) return;
  const girders = level === 1 ? 20 : 40;
  for (let i = 0; i < girders; i++) {
    const a = (-TAU * i) / girders;
    const edge = boundaryRadius(a, site.apron) * 0.954,
      hole = boundaryRadius(a, site.roofOpening);
    const beamAt = (t, drop) => {
      const [u, v] = radial(a, mix(edge, hole, t));
      return p(u, height(t) - drop, v);
    };
    const topIn = beamAt(1, 0.39),
      lowerIn = beamAt(1, 2.76);
    const topOut = beamAt(0, 0.51),
      lowerOut = beamAt(0, 3.22);
    beam(out, 'frame', topOut, topIn, 0.22, 0.22, framework);
    beam(out, 'frame', lowerOut, lowerIn, 0.27, 0.24, framework);
    if (level < 2) continue;
    const pieces = level === 2 ? 4 : 7;
    for (let j = 0; j < pieces; j++) {
      const l = j / pieces,
        r = (j + 1) / pieces;
      beam(out, 'frame', beamAt(l, 2.94), beamAt(r, 0.53), 0.092, 0.11, framework);
      if (level === 3) beam(out, 'frame', beamAt(l, 0.58), beamAt(l, 2.98), 0.08, 0.095, framework);
    }
  }
  stadiumBand(out, 'frame', frame, inner, height(1) - 2.62, inner, height(1) - 2.89, clinker);
}

function seating(out, level) {
  const sections = [
    { front: [58, 39.1, 8.6], back: [75, 61.5, 19], height: [1.05, 14.6], rows: 24 },
    { front: [77.5, 63.6, 20.5], back: [86.8, 75.2, 26], height: [17.1, 23.2], rows: 12 },
    { front: [87.6, 76.9, 44], back: [101, 90.7, 57.8], height: [25.8, 35.1], rows: 26 },
  ];
  for (const tier of sections) spectatorTier(out, frame, tier, seatColors, level);
  if (level === 0) return;
  for (const [u, v, scale] of [
    [73, 60, 1],
    [72, -61, 1],
    [-75, 60, -1],
    [-74, -61, -1],
  ]) {
    const [x, z] = xy(u, v);
    const F = wallFace(
      [x + site.cross[0] * 6 * scale, z + site.cross[1] * 6 * scale],
      [x - site.cross[0] * 6 * scale, z - site.cross[1] * 6 * scale],
    );
    fbox(
      out,
      'frame',
      F,
      0.1,
      11.9,
      site.fieldY + 31.2,
      site.fieldY + 38.06,
      -0.2,
      0.13,
      framework,
    );
    fbox(out, 'glass', F, 0.5, 11.5, site.fieldY + 31.7, site.fieldY + 37.63, 0.13, 0.29, screen);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  seating(out, level);
  const { azimuths, roofEdge } = cladding(out, level);
  canopy(out, level, azimuths, roofEdge);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
