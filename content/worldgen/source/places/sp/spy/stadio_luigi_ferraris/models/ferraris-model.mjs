import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.81 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.94 },
};

const frame = footballFrame(site),
  { p, xy } = frame;
const h = (y) => site.fieldY + y;
const rust = rgb('b07250'),
  warm = rgb('b07959'),
  red = rgb('a16850'),
  brickDark = rgb('925c48');
const white = rgb('c5c9c3'),
  roof = rgb('c0c4bf'),
  gray = rgb('a49e8e');
const cream = rgb('c4aa81'),
  shadow = rgb('4b565a'),
  glass = rgb('566775');
const seats = ['435d78', '4f637a', '52657f', '475a74', '675967', '4e627a', '6d777d'].map(rgb);

const stands = [
  {
    side: 'v+',
    span: [-78.3, 77.5],
    seat: [-69.5, 69.6],
    back: 61.15,
    roof: [40.9, 61.14],
    depth: [36.28, 44.1, 46.1, 59.0],
    y: [0.5, 6.8, 9.78, 19.2],
    bays: 21,
    bank: true,
  },
  {
    side: 'v-',
    span: [-77.9, 77.8],
    seat: [-69.5, 69.6],
    back: 62.65,
    roof: [41.45, 62.54],
    depth: [36.35, 44.82, 46.55, 60.8],
    y: [0.55, 6.4, 10.7, 20.3],
    bays: 20,
  },
  {
    side: 'u+',
    span: [-42.35, 42.34],
    seat: [-34.9, 34.9],
    back: 106.82,
    roof: [73.1, 106.78],
    depth: [64.95, 78.5, 80.2, 103.65],
    y: [0.57, 8.8, 11.6, 22.3],
    bays: 12,
  },
  {
    side: 'u-',
    span: [-41.16, 42.82],
    seat: [-34.9, 34.9],
    back: 103.31,
    roof: [72.37, 103.3],
    depth: [64.92, 77.9, 79.4, 101.5],
    y: [0.55, 8.65, 11.3, 22.2],
    bays: 12,
  },
];

function sideWalls(out, stand, section, level) {
  const { face: f, span, p: point } = section;
  const [a, b] = span(stand.span),
    width = b - a,
    rear = stand.back;
  const base = site.outer - site.fieldY - 2.63,
    roofY = stand.side[0] === 'v' ? 28.3 : 28.86;
  const box = (slot, A, B, y0, y1, d0, d1, c) => fbox(out, slot, f, A, B, h(y0), h(y1), d0, d1, c);
  if (level <= 1) {
    box('brick', a, b, base, roofY - 0.12, rear - 0.68, rear, rust);
    box('glass', a + 0.35, b - 0.35, 19.81, 21.44, rear, rear + 0.04, shadow);
    if (stand.bank) box('wall', a + 11, b - 11, base, 6.6, rear - 0.18, rear + 0.08, cream);
    if (level === 1) {
      box('glass', a + 0.35, b - 0.35, 14.45, 16.06, rear, rear + 0.04, shadow);
      for (let i = 0; i < 8; i++) {
        const u = mix(a, b, i / 8);
        box('brick', u, u + 0.48, 10.28, roofY - 0.69, rear - 0.13, rear + 0.13, warm);
      }
    }
    return;
  }
  box('brick', a, b, base, stand.bank ? 5.8 : 9.4, rear - 0.96, rear, rust);
  box('brick', a, b, stand.bank ? 6.48 : 9.37, roofY - 0.85, rear - 2.28, rear - 2.14, red);
  box('brick', a, b, roofY - 0.87, roofY - 0.08, rear - 2.75, rear + 0.02, rust);
  box('brick', a, b, 9.27, 10.46, rear - 2.76, rear + 0.03, rust);
  for (const y of [14.69, 20.06, 25.4]) {
    box('concrete', a, b, y - 0.22, y + 0.31, rear - 2.28, rear - 0.08, warm);
    box('glass', a + 0.15, b - 0.15, y - 0.06, y + 1.9, rear - 2.1, rear - 1.98, shadow);
  }
  const count = stand.bays;
  for (let i = 0; i < count; i++) {
    const u = mix(a, b, i / count),
      v = mix(a, b, (i + 1) / count);
    box(
      'brick',
      u,
      u + 0.35,
      9.7,
      roofY - 0.6,
      rear - 2.75,
      rear + 0.015,
      i % 3 === 0 ? brickDark : warm,
    );
    box('frame', u + 0.35, v - 0.17, 14.97, 15.74, rear - 0.09, rear - 0.015, red);
    box('frame', u + 0.35, v - 0.17, 20.34, 21.11, rear - 0.09, rear - 0.015, red);
    if (level === 3) {
      const center = (u + v) / 2;
      box('frame', center - 0.036, center + 0.036, 15.01, 16.03, rear - 0.075, rear - 0.025, red);
      box('frame', center - 0.036, center + 0.036, 20.41, 21.42, rear - 0.075, rear - 0.025, red);
    }
  }
  for (const u of [a, b]) {
    quad4(
      out,
      'brick',
      point(u, base, rear),
      point(u, base, stand.roof[0]),
      point(u, roofY - 1, stand.roof[0]),
      point(u, roofY - 1, rear),
      rust,
    );
  }
  if (stand.bank) {
    const [left, right] = span([-61.5, 66.2]);
    const [x, , z] = f.P(0, 0, rear + 0.085);
    const entryFace = facade([x, z], f.along);
    box('wall', left, right, base, 6.26, rear - 0.24, rear + 0.085, cream);
    box('wall', left, right, 6.25, 6.63, rear - 0.24, rear + 0.14, cream);
    for (let i = 0; i < 19; i++) {
      const u = mix(left + 3.3, right - 3.3, i / 18);
      opening(out, entryFace, u, h(1.12), 2.26, 3.65, {
        d: 0.027,
        head: 'round',
        glass: shadow,
        frameSlot: 'wall',
        frame: cream,
        frameWidth: level === 3 ? 0.17 : 0,
        sill: false,
      });
      box('wall', u - 1.33, u - 1.18, 0.62, 5.84, rear - 0.16, rear + 0.18, cream);
    }
  }
}

function canopy(out, stand, section, level) {
  const { span, p: pt } = section;
  const [a, b] = span(stand.span),
    [near, far] = stand.roof;
  const inner = stand.side[0] === 'v' ? 29.48 : 30.1,
    outer = inner - 0.92;
  quad4(
    out,
    'roof',
    pt(a, inner, near),
    pt(a, outer, far),
    pt(b, outer, far),
    pt(b, inner, near),
    roof,
  );
  quad4(
    out,
    'roof',
    pt(a, inner - 0.32, near + 0.04),
    pt(b, inner - 0.32, near + 0.04),
    pt(b, outer - 0.32, far),
    pt(a, outer - 0.32, far),
    white,
  );
  beam(out, 'frame', pt(a, inner + 0.31, near), pt(b, inner + 0.31, near), 0.45, 0.46, white);
  beam(
    out,
    'frame',
    pt(a, inner + 2.67, near + 0.98),
    pt(b, inner + 2.67, near + 0.98),
    0.39,
    0.56,
    white,
  );
  beam(out, 'frame', pt(a, outer, far), pt(b, outer, far), 0.39, 0.58, white);
  const count = Math.ceil((b - a) / [49, 22, 8.2, 6.7][level]);
  for (let i = 0; i < count; i++) {
    const u = mix(a, b, i / count),
      v = mix(a, b, (i + 1) / count);
    beam(
      out,
      'frame',
      pt(u, inner + 0.32, near),
      pt((u + v) / 2, inner + 2.67, near + 0.98),
      0.23,
      0.31,
      white,
    );
    beam(
      out,
      'frame',
      pt((u + v) / 2, inner + 2.67, near + 0.98),
      pt(v, inner + 0.32, near),
      0.23,
      0.31,
      white,
    );
    if (level >= 1) {
      beam(
        out,
        'frame',
        pt(u, inner - 0.67, near + 0.4),
        pt(u, outer - 0.74, far - 0.43),
        0.25,
        0.4,
        white,
      );
      if (level >= 2) {
        beam(
          out,
          'frame',
          pt(u, inner + 0.05, near + 1.2),
          pt(u, outer + 0.05, far),
          0.07,
          0.12,
          gray,
        );
        if (i % 2 === 0)
          beam(
            out,
            'mark',
            pt(u, inner - 0.83, near - 0.13),
            pt(u + 0.68, inner - 0.83, near - 0.13),
            0.27,
            0.35,
            white,
          );
      }
    }
  }
  for (const [i, u] of [a, b].entries()) {
    const pull = mix(u, (a + b) / 2, 0.29);
    const anchorY = stand.side[0] === 'v' ? 43.75 : 42.58;
    const anchorU = stand.side[0] === 'v' ? mix(u, (a + b) / 2, 0.029) : u;
    const anchorDepth = stand.side[0] === 'v' ? near - 1.32 : near + 1.72;
    beam(
      out,
      'frame',
      pt(anchorU, anchorY, anchorDepth),
      pt(pull, inner + 2.67, near + 0.98),
      0.135,
      0.16,
      white,
    );
    if (level >= 1)
      beam(
        out,
        'frame',
        pt(anchorU, anchorY - 0.14, anchorDepth),
        pt(i ? b - 2.4 : a + 2.4, outer + 0.14, far - 0.54),
        0.117,
        0.134,
        white,
      );
  }
}

function towers(out, mesh, level) {
  for (const { box, grade, height, ring } of site.towers) {
    const [[a, b], [c, d]] = box;
    const floor = Math.min(grade - 0.85, site.fieldY - 4.33),
      top = grade + height;
    if (level <= 1) {
      extrude(mesh, 'brick', ring, floor, top, rust);
      continue;
    }
    extrude(mesh, 'brick', ring, floor, top - 5.7, rust, { top: false });
    const inset = 0.43,
      corners = [
        [a + inset, c + inset],
        [a + inset, d - inset],
        [b - inset, d - inset],
        [b - inset, c + inset],
      ].map((q) => xy(...q));
    extrude(mesh, 'brick', corners, top - 5.7, top - 0.83, red, {
      topSlot: 'concrete',
      topColor: warm,
    });
    extrude(mesh, 'brick', corners, top - 0.83, top, warm);
    for (const [i, q] of ring.entries()) {
      const f = wallFace(ring[(i + 1) % ring.length], q),
        w = f.length;
      if (w < 1.85) continue;
      fbox(out, 'brick', f, 0, w, top - 5.73, top - 5.06, -0.16, 0.17, warm);
      fbox(out, 'brick', f, 0.21, 0.46, floor, top - 5.62, -0.04, 0.11, brickDark);
      fbox(out, 'brick', f, w - 0.46, w - 0.21, floor, top - 5.62, -0.04, 0.11, warm);
      for (let y = grade + 3.5; y < top - 9; y += 4.76) {
        const size = i % 2 === 0 ? w * 0.44 : w * 0.25;
        fbox(
          out,
          'glass',
          f,
          w * 0.5 - size * 0.5,
          w * 0.5 + size * 0.5,
          y,
          y + 1.39,
          0.009,
          0.037,
          shadow,
        );
        if (level >= 2)
          fbox(
            out,
            'concrete',
            f,
            w * 0.5 - size * 0.5 - 0.13,
            w * 0.5 + size * 0.5 + 0.13,
            y - 0.14,
            y - 0.004,
            0.035,
            0.19,
            warm,
          );
      }
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, frame, site, level);
  for (const stand of stands) {
    const section = standFrame(site, stand.side);
    for (let i = 0; i < 2; i++)
      straightTier(
        out,
        section,
        {
          span: section.span(stand.seat),
          depth: stand.depth.slice(2 * i, 2 * i + 2),
          height: stand.y.slice(2 * i, 2 * i + 2),
          rows: i ? 25 : 16,
        },
        seats,
        level,
      );
    const [a, b] = section.span(stand.seat);
    fbox(
      out,
      'concrete',
      section.face,
      a,
      b,
      h(stand.y[1] - 0.45),
      h(stand.y[1]),
      stand.depth[1] - 0.39,
      stand.depth[2] + 1.52,
      gray,
    );
    fbox(
      out,
      'glass',
      section.face,
      a,
      b,
      h(stand.y[1] + 0.08),
      h(stand.y[2] - 0.31),
      stand.depth[2] + 0.07,
      stand.depth[2] + 0.2,
      shadow,
    );
    sideWalls(out, stand, section, level);
    canopy(out, stand, section, level);
  }
  towers(out, mesh, level);
}

export const buildSkyline = layered(
  outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 }),
);
export const buildDistrict = layered(
  outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 }),
);
export const buildStreet = layered(
  outward((out) => build(out, 2), { grade: -6, maxTriangles: 16000 }),
);
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -6 }));
export const buildMaster = buildCloseup;
