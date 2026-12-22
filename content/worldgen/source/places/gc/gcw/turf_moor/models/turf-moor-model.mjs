import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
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

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.81 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.48 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.91 },
};

const field = footballFrame(site),
  h = (y) => site.fieldY + y;
const claret = rgb('855762'),
  lightClaret = rgb('96676c'),
  brick = rgb('a17864'),
  shadow = rgb('4c5b61');
const steel = rgb('a7aeaa'),
  silver = rgb('b5b9af'),
  concrete = rgb('a4a59a'),
  cream = rgb('c4c2ad');
const navy = rgb('536f85'),
  blue = rgb('6c8ba0');
/**
 * The Bob Lord Stand's way holds the stand and, behind it along Harry Potts Way, a lower two-storey
 * brick range of offices with a flat roof. Both share the stand's back wall line.
 */
const bobLord = site.stands.find(({ side }) => side === 'v+');
const BACK_WALL = 54.65;
const standRing = (stand) => {
  if (stand !== bobLord) return stand.ring;
  const { ring } = stand;
  const at = (u) => field.xy(u, BACK_WALL);
  return [ring[0], at(-53.8), at(52.82), ...ring.slice(6)];
};
const offices = {
  ring: [
    field.xy(-31.2, BACK_WALL + 0.03),
    ...bobLord.ring.slice(3, 6),
    field.xy(52.84, 52.14),
    field.xy(52.84, BACK_WALL + 0.03),
  ],
  grade: bobLord.grade,
  height: 8.1,
};
const seats = [claret, lightClaret, claret, claret, blue, navy, claret, lightClaret, claret];

function stands(out, level) {
  for (const stand of site.stands) {
    const section = standFrame(site, stand.side),
      { span, p, face } = section;
    const [a, b] = span(stand.span),
      [left, right] = span(stand.seats),
      [near, far] = stand.roof;
    const [front, back] = stand.roofY;
    const low = stand.heights.length === 2;
    const tint = stand.side === 'u-' ? cream : stand.side === 'v+' ? concrete : silver;
    for (let i = 0; i < stand.heights.length / 2; i++) {
      straightTier(
        out,
        section,
        {
          span: [left, right],
          depth: stand.depth.slice(2 * i, 2 * i + 2),
          height: stand.heights.slice(2 * i, 2 * i + 2),
          rows: low ? 21 : i === 0 ? 16 : 24,
        },
        seats,
        level,
      );
    }
    if (!low) {
      fbox(
        out,
        'glass',
        face,
        left,
        right,
        h(stand.heights[1] + 0.1),
        h(stand.heights[2] - 0.42),
        stand.depth[2] + 0.1,
        stand.depth[2] + 0.34,
        shadow,
      );
      if (level >= 2) {
        const bays = Math.round((right - left) / 4.3);
        for (let i = 0; i < bays; i++) {
          const u = mix(left, right, i / bays);
          fbox(
            out,
            'frame',
            face,
            u,
            u + 0.135,
            h(stand.heights[1] + 0.1),
            h(stand.heights[2] - 0.42),
            stand.depth[2] + 0.04,
            stand.depth[2] + 0.38,
            silver,
          );
        }
      }
    }
    // The roof runs on to the back wall, which the map puts up to 0.4 m behind its measured edge.
    const { normal, origin } = section.face;
    const wall = Math.max(
      ...standRing(stand).map((q) =>
        q.reduce((sum, x, i) => sum + (x - origin[i]) * normal[i], 0),
      ),
    );
    // Walkways behind each tier: to the glazed boxes, and from the last row to the back wall.
    const walkways = low
      ? [[stand.depth[1], wall - 0.03, stand.heights[1]]]
      : [
          [stand.depth[1], stand.depth[2] + 0.2, stand.heights[1]],
          [stand.depth[3], wall - 0.03, stand.heights[3]],
        ];
    for (const [d0, d1, y] of walkways)
      quad4(out, 'concrete', p(a, y, d1), p(b, y, d1), p(b, y, d0), p(a, y, d0), concrete);
    const eave = back + ((back - front) * (wall - far)) / (far - near);
    canopy(out, level, p, a, b, near, wall - 0.02, front, eave, tint);
    exterior(out, stand, section, level, tint);
  }
}

function canopy(out, level, p, a, b, near, far, front, back, tint) {
  quad4(out, 'roof', p(a, front, near), p(a, back, far), p(b, back, far), p(b, front, near), tint);
  quad4(
    out,
    'roof',
    p(a, front - 0.21, near),
    p(b, front - 0.21, near),
    p(b, back - 0.21, far),
    p(a, back - 0.21, far),
    steel,
  );
  quad4(
    out,
    'frame',
    p(b, front - 0.54, near),
    p(a, front - 0.54, near),
    p(a, front + 0.12, near),
    p(b, front + 0.12, near),
    claret,
  );
  if (level === 0) return;
  const count = Math.ceil((b - a) / [17, 17, 7.4, 5.7][level]);
  for (let i = 0; i <= count; i++) {
    const u = mix(a, b, i / count);
    beam(
      out,
      'frame',
      p(u, front - 0.48, near + 0.1),
      p(u, back - 0.42, far - 0.43),
      0.17,
      0.2,
      steel,
    );
    const d = mix(near, far, 0.56),
      slope = mix(front, back, 0.56);
    if (level >= 2) {
      beam(out, 'frame', p(u, front - 0.17, near + 0.1), p(u, slope - 1.67, d), 0.11, 0.18, steel);
      beam(out, 'frame', p(u, slope - 1.67, d), p(u, back - 0.34, far - 0.55), 0.12, 0.16, steel);
      beam(out, 'frame', p(u, slope - 1.67, d), p(u, slope - 0.13, d), 0.097, 0.13, steel);
      if (i % 2 === 0 && i < count)
        beam(
          out,
          'mark',
          p(u + 0.32, front - 0.58, near + 0.11),
          p(u + 1.54, front - 0.58, near + 0.11),
          0.16,
          0.27,
          silver,
        );
    }
  }
}

function exterior(out, stand, section, level, tint) {
  const { normal, origin } = section.face,
    ring = outwardRing(standRing(stand));
  const depth = (p) => p.reduce((v, x, i) => v + (x - origin[i]) * normal[i], 0);
  const bottom = stand.grade - 0.73,
    top = stand === bobLord ? h(stand.roofY[1] - 0.12) : h(stand.endHeight),
    start = stand.depth[0] - 0.93;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      f = wallFace(a, b),
      w = f.length;
    if (w < 0.29 || Math.max(depth(a), depth(b)) < start + 1.02) continue;
    const glazingY = top - 2.76;
    const pane = (slot, y0, y1, d, color) =>
      quad4(out, slot, f.P(0, y0, d), f.P(w, y0, d), f.P(w, y1, d), f.P(0, y1, d), color);
    pane('brick', bottom, Math.min(bottom + 4.1, glazingY - 0.09), 0, brick);
    pane('wall', bottom + 4.1, glazingY, 0, concrete);
    pane('roof', glazingY, top, 0.03, tint);
    if (level === 0) continue;
    pane('frame', glazingY - 0.17, glazingY + 0.1, 0.08, claret);
    const bays = Math.max(1, Math.round(w / (level === 1 ? 13 : 6.1)));
    for (let j = 0; j < bays; j++) {
      const u = (w * j) / bays,
        v = (w * (j + 1)) / bays;
      fbox(out, 'glass', f, u + 0.25, v - 0.21, bottom + 4.19, bottom + 5.92, 0.019, 0.047, shadow);
      if (level >= 2 && i % 2 === 0 && v - u > 2.3) {
        fbox(out, 'frame', f, u + 0.62, u + 1.96, bottom + 0.23, bottom + 2.87, 0.014, 0.1, navy);
        fbox(out, 'frame', f, u + 0.12, u + 0.23, bottom + 3.95, top - 0.38, 0.013, 0.09, concrete);
      }
    }
  }
}

function corners(out, mesh, level) {
  for (const { ring, grade, height, kind } of site.wings) {
    const store = kind === 'store';
    const top = grade + height;
    extrude(mesh, store ? 'brick' : 'wall', ring, grade - 0.61, top, store ? brick : concrete, {
      topSlot: 'roof',
      topColor: steel,
    });
    if (level === 0) continue;
    const wall = outwardRing(ring);
    for (const [i, a] of wall.entries()) {
      const f = wallFace(a, wall[(i + 1) % wall.length]),
        w = f.length;
      if (w < 1.27) continue;
      if (store) {
        fbox(out, 'frame', f, 0, w, grade + 3.07, grade + 4.64, 0.01, 0.22, claret);
        const bays = Math.ceil(w / 4.9);
        for (let j = 0; j < bays; j++) {
          const u = (w * j) / bays,
            v = (w * (j + 1)) / bays;
          fbox(out, 'glass', f, u + 0.22, v - 0.22, grade + 0.6, grade + 2.93, 0.012, 0.056, navy);
          fbox(
            out,
            'glass',
            f,
            u + 0.34,
            v - 0.28,
            grade + 5.28,
            grade + 6.96,
            0.014,
            0.084,
            shadow,
          );
          if (level >= 2 && v - u > 2.15) {
            const x = (u + v) / 2;
            fbox(
              out,
              'frame',
              f,
              x - 0.045,
              x + 0.045,
              grade + 0.58,
              grade + 2.98,
              0.053,
              0.104,
              blue,
            );
            fbox(
              out,
              'frame',
              f,
              u + 0.26,
              v - 0.21,
              grade + 5.18,
              grade + 5.29,
              0.028,
              0.176,
              cream,
            );
          }
        }
      } else if (w > 3.8) {
        fbox(out, 'glass', f, 0.43, w - 0.46, top - 4.26, top - 2.86, 0.02, 0.087, shadow);
        if (level >= 2)
          fbox(out, 'frame', f, 0.77, 2.68, grade + 0.16, grade + 2.92, 0.018, 0.12, navy);
      }
    }
  }
}

function officeRange(out, mesh, level) {
  const { ring, grade, height } = offices;
  const top = grade + height;
  extrude(mesh, 'brick', ring, grade - 0.73, top, brick, { topSlot: 'roof', topColor: steel });
  if (level === 0) return;
  const walls = outwardRing(ring);
  const start = field.xy(0, BACK_WALL + 0.5);
  const behind = ([x, z]) => (x - start[0]) * site.cross[0] + (z - start[1]) * site.cross[1] > 0;
  for (const [i, a] of walls.entries()) {
    const b = walls[(i + 1) % walls.length];
    if (!behind(a) && !behind(b)) continue;
    const f = wallFace(a, b);
    if (f.length < 4) continue;
    const bays = Math.max(1, Math.round(f.length / (level === 1 ? 13 : 6.1)));
    for (let j = 0; j < bays; j++) {
      const u = (f.length * j) / bays,
        v = (f.length * (j + 1)) / bays;
      fbox(
        out,
        'glass',
        f,
        mix(u, v, 0.28),
        mix(u, v, 0.72),
        grade + 4.5,
        grade + 6.4,
        0.019,
        0.047,
        shadow,
      );
      if (level >= 2 && j % 4 === 1)
        fbox(out, 'frame', f, u + 0.62, u + 1.96, grade - 0.5, grade + 2.14, 0.014, 0.1, navy);
    }
  }
}

function floodlights(out, level) {
  for (const [u, v] of [
    [-85.4, -40.13],
    [-86.81, 44.64],
    [77.94, -62.03],
    [83.06, 51.18],
  ]) {
    const p = field.p,
      peak = v < 0 ? 38.8 : 35.92;
    beam(out, 'frame', p(u, -0.44, v), p(u, peak, v), 0.32, 0.38, steel);
    const dir = u > 0 ? -1 : 1;
    beam(out, 'frame', p(u, peak - 0.5, v), p(u + dir * 1.27, peak - 0.5, v), 0.26, 0.29, steel);
    const a = p(u + dir * 1.29, peak - 1.38, v - 1.53),
      b = p(u + dir * 1.29, peak - 1.38, v + 1.53);
    const c = p(u + dir * 0.91, peak + 0.51, v + 1.53),
      d = p(u + dir * 0.91, peak + 0.51, v - 1.53);
    quad4(out, 'frame', a, b, c, d, shadow);
    quad4(out, 'frame', d, c, b, a, steel);
    if (level >= 2)
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 3; j++) {
          const z = v - 1.27 + i * 0.51,
            y = peak - 1.19 + j * 0.58;
          beam(
            out,
            'mark',
            p(u + dir * 1.35, y, z - 0.17),
            p(u + dir * 1.35, y, z + 0.17),
            0.257,
            0.16,
            silver,
          );
        }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedFootballPitch(out, mesh, field, site, level);
  stands(out, level);
  officeRange(out, mesh, level);
  corners(out, mesh, level);
  floodlights(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
