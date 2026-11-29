import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { footballFrame, markedFootballPitch, mix } from './football-stadium-geometry.mjs';
import { standFrame, straightTier } from './grandstand-geometry.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.96 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
  mark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
};
const concrete = rgb('a09f90');
const ash = rgb('8e918b');
const discolored = rgb('838683');
const dial = rgb('ded6c1');
const ink = rgb('57534b');
const xz = ([x, , z]) => [x, z];

const standGlyphs = {
  C: ['01110', '10001', '10000', '10000', '10001', '01110'],
  H: ['10001', '10001', '11111', '10001', '10001', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001'],
  S: ['01111', '10000', '01110', '00001', '00001', '11110'],
  I: ['01110', '00100', '00100', '00100', '00100', '01110'],
  R: ['11110', '10001', '11110', '10100', '10010', '10001'],
};

function northStandLetters(out, frame, tier, level, paint) {
  const { p } = frame;
  const [near, far] = tier.depth;
  const [low, high] = tier.height;
  const count = level === 3 ? tier.rows : Math.ceil(tier.rows * 0.64);
  const word = 'CHANSIRI';
  const cell = 1.88;
  for (let row = 0; row < count; row++) {
    const next = (row + 0.91) / count;
    if (next < 0.3 || next >= 0.855) continue;
    const glyphRow = 5 - Math.floor((next - 0.3) / (0.555 / 6));
    const d0 = mix(near, far, (row + 0.15) / count);
    const d1 = mix(near, far, next);
    const y = mix(low, high, (row + 0.92) / count) + 0.145;
    for (const [i, letter] of [...word].entries()) {
      const line = standGlyphs[letter][glyphRow];
      for (const [j, mark] of [...line].entries()) {
        if (mark !== '1') continue;
        const right = (23.4 - i * 6 - j) * cell;
        const left = right - cell * 0.96;
        quad4(
          out,
          'seats',
          p(left, y, d1),
          p(right, y, d1),
          p(right, y, d0),
          p(left, y, d0),
          paint,
        );
        quad4(
          out,
          'seats',
          p(right, y - 0.24, d0 - 0.044),
          p(left, y - 0.24, d0 - 0.044),
          p(left, y, d0 - 0.044),
          p(right, y, d0 - 0.044),
          paint,
        );
      }
    }
  }
}

function envelope(out, mesh, site, s, palette, level) {
  const f = standFrame(site, s.side);
  const ring = outwardRing(s.ring);
  const ground = site.fieldY + Math.min(-1.2, s.grade - 0.74);
  const top = s.roof[1] + site.fieldY - 0.14;
  const [near, deep] = s.depth;
  const material = s.role === 'clock' || s.role === 'barclay' ? 'brick' : 'wall';
  if (level >= 1)
    extrude(mesh, 'concrete', ring, ground, site.fieldY + 0.23, concrete, { top: false });
  const align = (q) => f.face.normal.reduce((sum, n, i) => sum + n * (q[i] - site.center[i]), 0);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const extent = [align(a), align(b)];
    const back = Math.min(...extent) > deep - (deep - near) * 0.24;
    const side = Math.max(...extent) - Math.min(...extent) > 4;
    if (!back && !side) continue;
    const F = wallFace(a, b);
    const upper = (d) =>
      back ? top : mix(site.fieldY + 4, top, Math.max(0, Math.min(1, (d - near) / (deep - near))));
    quad4(
      out,
      material,
      F.P(0, ground, 0),
      F.P(F.length, ground, 0),
      F.P(F.length, upper(extent[1]), 0),
      F.P(0, upper(extent[0]), 0),
      palette[material],
    );
    if (!back || level === 0 || F.length < 4.6) continue;
    const count = Math.max(1, Math.round(F.length / (level === 1 ? 12.5 : 5.8)));
    const step = F.length / count;
    for (let j = 0; j < count; j++) {
      const u = (j + 0.5) * step,
        half = step * 0.32;
      for (const y of s.role === 'clock' || s.role === 'long' ? [1.3, 6.7, 12.1] : [1.3, 6.7]) {
        const hi = Math.min(site.fieldY + y + 2.33, top - 0.2);
        if (hi <= site.fieldY + y) continue;
        quad4(
          out,
          'glass',
          F.P(u - half, site.fieldY + y, 0.073),
          F.P(u + half, site.fieldY + y, 0.073),
          F.P(u + half, hi, 0.073),
          F.P(u - half, hi, 0.073),
          palette.glass,
        );
        if (level >= 2)
          fbox(
            out,
            'frame',
            F,
            u - 0.055,
            u + 0.055,
            site.fieldY + y,
            hi,
            0.075,
            0.129,
            palette.frame,
          );
      }
    }
    fbox(
      out,
      'brick',
      F,
      0.015,
      F.length - 0.015,
      ground,
      Math.min(top, site.fieldY + 1.28),
      -0.28,
      0.044,
      palette.brick,
    );
  }
}

function canopy(out, f, s, palette, level) {
  const { p } = f;
  const [left, right] = f.span(s.span),
    [near, far] = s.depth;
  const [tip, back, ridge] = s.roof,
    crown = mix(near, far, s.role === 'clock' ? 0.62 : 0.74);
  const point = (u, d) => p(u, d === near ? tip : d === far ? back : ridge, d);
  const under = ([x, y, z]) => [x, y - 0.52, z];
  for (const [a, b, color] of [
    [near, crown, palette.roof],
    [crown, far, ash],
  ]) {
    const A = point(left, a),
      B = point(right, a),
      C = point(right, b),
      D = point(left, b);
    quad4(out, 'roof', D, C, B, A, color);
    quad4(out, 'roof', under(A), under(B), under(C), under(D), discolored);
    quad4(out, 'wall', A, under(A), under(D), D, palette.wall);
    quad4(out, 'wall', C, under(C), under(B), B, palette.wall);
  }
  const A = point(left, near),
    B = point(right, near);
  quad4(out, 'frame', A, B, under(B), under(A), palette.frame);
  const rear = far - 0.24;
  const { height } = s.tiers.at(-1);
  const floor = Math.min(height[1] - 0.14, back - 0.86);
  const inner = s.role === 'city' ? palette.frame : palette.wall;
  quad4(
    out,
    'wall',
    p(right, floor, rear),
    p(left, floor, rear),
    p(left, back - 0.45, rear),
    p(right, back - 0.45, rear),
    inner,
  );
  if (level === 0) return;
  const count = Math.max(3, Math.round((right - left) / (level === 1 ? 16 : 8.1)));
  for (let i = 0; i <= count; i++) {
    const u = mix(left, right, i / count);
    const low = p(u, back - 0.9, far - 0.48),
      high = p(u, ridge - 0.63, crown),
      nose = under(point(u, near + 0.0));
    beam(out, 'frame', nose, high, 0.17, 0.23, palette.frame);
    beam(out, 'frame', high, low, 0.21, 0.22, palette.frame);
    if (level >= 2) {
      beam(
        out,
        'frame',
        nose,
        p(u, tip - 1.92, near + (crown - near) * 0.42),
        0.12,
        0.15,
        palette.frame,
      );
      beam(
        out,
        'frame',
        p(u, tip - 1.92, near + (crown - near) * 0.42),
        high,
        0.14,
        0.19,
        palette.frame,
      );
    }
  }
  if (s.role === 'long' || s.role === 'cantilever') {
    const n = level === 1 ? 6 : 12;
    for (let i = 0; i < n; i++) {
      const a = mix(left, right, i / n),
        b = mix(left, right, (i + 1) / n),
        m = (a + b) / 2;
      const top = p(m, ridge + 1.47, crown);
      beam(out, 'frame', p(a, ridge, crown), top, 0.16, 0.16, palette.frame);
      beam(out, 'frame', top, p(b, ridge, crown), 0.16, 0.16, palette.frame);
    }
  }
}

function clockGable(out, f, palette, level) {
  const { p } = f;
  const a = 40.2,
    b = 71.84,
    center = 0.1,
    base = 26.15,
    point = 35.62,
    w = 12.8;
  const front = wallFace(xz(p(center + w / 2, 0, a)), xz(p(center - w / 2, 0, a)));
  const back = wallFace(xz(p(center - w / 2, 0, b)), xz(p(center + w / 2, 0, b)));
  const y = (h) => p(0, h, 0)[1];
  gableRoof(
    out,
    'roof',
    xz(p(center, 0, a)),
    xz(p(center, 0, b)),
    w,
    y(base),
    y(point),
    discolored,
    { overhang: 0.25, endSlot: 'brick', endColor: palette.brick },
  );
  const count = level >= 2 ? 20 : 12;
  for (const F of [front, back]) {
    const u = F.length / 2;
    const at = (x, z) => F.P(u + x, y(30.54 + z), 0.035);
    fan(
      out,
      'mark',
      Array.from({ length: count }, (_, i) => {
        const phi = (i * 2 * Math.PI) / count;
        return at(1.53 * Math.cos(phi), 1.53 * Math.sin(phi));
      }),
      dial,
    );
    if (level >= 1) {
      const A = F.P(u, y(30.53), 0.065);
      for (const [x, z] of [
        [-0.49, 0.7],
        [0.78, 0.14],
      ])
        beam(out, 'mark', A, F.P(u + x, y(30.53 + z), 0.069), 0.099, 0.095, ink);
      for (const i of [0, 1, 2, 3]) {
        const a = (i * Math.PI) / 2;
        const [x, z] = [Math.cos(a), Math.sin(a)];
        beam(
          out,
          'mark',
          F.P(u + x * 1.18, y(30.54 + z * 1.18), 0.072),
          F.P(u + x * 1.39, y(30.54 + z * 1.39), 0.072),
          0.07,
          0.071,
          ink,
        );
      }
    }
  }
  beam(
    out,
    'frame',
    p(center, point - 0.1, a + 0.15),
    p(center, point + 1.84, a + 0.15),
    0.15,
    0.14,
    palette.frame,
  );
}

function annex(out, mesh, site, row, palette, level) {
  const { ring, grade, height, rise, center } = row;
  const top = site.fieldY + height;
  extrude(mesh, 'brick', ring, site.fieldY + grade - 0.73, top, palette.brick, {
    topSlot: 'roof',
    topColor: ash,
  });
  if (rise > 0) {
    const roof = ring.map((q) => q.map((x, i) => mix(x, center[i], 0.16)));
    extrude(mesh, 'roof', roof, top - 0.015, top + rise, palette.roof);
  }
  if (level < 2) return;
  const r = outwardRing(ring);
  for (const [i, a] of r.entries()) {
    const F = wallFace(a, r[(i + 1) % r.length]);
    if (F.length < 7) continue;
    for (const u of [0.23, 0.5, 0.77])
      fbox(
        out,
        'glass',
        F,
        F.length * u - 1.12,
        F.length * u + 1.12,
        site.fieldY + 0.24,
        site.fieldY + 3.22,
        0.024,
        0.09,
        palette.glass,
      );
  }
}

export function drawEnglishFootballGround(out, site, level) {
  const mesh = withFootprintCaps(out);
  const palette = Object.fromEntries(
    Object.entries(site.scheme).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.map(rgb) : rgb(value),
    ]),
  );
  markedFootballPitch(out, mesh, footballFrame(site), site, level);
  for (const s of site.stands) {
    const f = standFrame(site, s.side);
    envelope(out, mesh, site, s, palette, level);
    const span = f.span(s.span).map((n, i) => n + (i ? -1 : 1) * 0.4);
    const colors =
      s.role === 'barclay' ? [palette.seats[2], palette.seats[0], palette.seats[1]] : palette.seats;
    for (const tier of s.tiers) {
      straightTier(out, f, { ...tier, span }, colors, level);
      if (s.role === 'cantilever' && level >= 2)
        northStandLetters(out, f, tier, level, palette.stripe);
      if (level >= 2) {
        const [a, b] = span,
          [n, d] = tier.depth,
          [y, h] = tier.height;
        for (const u of [a + 0.08, b - 0.22])
          quad4(
            out,
            'mark',
            f.p(u, h + 0.12, d),
            f.p(u + 0.14, h + 0.12, d),
            f.p(u + 0.14, y + 0.12, n),
            f.p(u, y + 0.12, n),
            palette.stripe,
          );
      }
    }
    canopy(out, f, s, palette, level);
    if (s.role === 'clock') clockGable(out, f, palette, level);
    if (level >= 1 && ['clock', 'river', 'barclay'].includes(s.role)) {
      const [a, b] = span;
      const d = s.tiers[1].depth[0] - 0.35;
      const h = s.tiers[1].height[0];
      const F = wallFace(xz(f.p(b, 0, d)), xz(f.p(a, 0, d)));
      const y = f.p(0, h, 0)[1];
      fbox(out, 'concrete', F, 0, F.length, y - 1.02, y - 0.63, -1.21, 0.38, concrete);
      fbox(out, 'glass', F, 0.5, F.length - 0.5, y - 0.62, y + 0.64, -0.25, 0.03, palette.glass);
      if (level >= 2)
        for (let i = 1; i < 18; i++) {
          const u = (F.length * i) / 18;
          fbox(
            out,
            'frame',
            F,
            u - 0.065,
            u + 0.065,
            y - 0.63,
            y + 0.65,
            0.035,
            0.137,
            palette.frame,
          );
        }
    }
  }
  for (const row of site.annexes) annex(out, mesh, site, row, palette, level);
}
