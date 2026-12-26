/**
 * Gedung Sate from open photographs of the front, the end and the rear: two arcaded storeys on the
 * mapped T plan, a dark skirt roof, a set-back upper storey under its own hipped roof along the
 * frontage, the low rear wing with an open arcade of five tall arches under one hipped roof, and
 * the plain white tower block with the stone window, the glazed turret, three stacked roofs and the
 * six-part skewer.
 * Heights are metres over the main floor (FLOOR), read off the photographs with the mapped
 * frontage as the scale.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  base: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark glazing and timber doors',
    roughness: 0.45,
  },
};
const white = rgb('e8e5dc'),
  cream = rgb('d9d5c9'),
  moulding = rgb('f0eee6'),
  plinth = rgb('5a5850'),
  steps = rgb('8a877d'),
  stone = rgb('625e50'),
  stoneLight = rgb('757060'),
  tileFront = rgb('55483f'),
  tileSide = rgb('4b4038'),
  soffit = rgb('2f2a27'),
  timber = rgb('6a4833'),
  pane = rgb('333a3d'),
  sky = rgb('55666c'),
  skewer = rgb('dfe3dc');

export const mappedOutline = site.outline;
const { front, center: cx, approach } = site;
const FLOOR = approach.top;
const Y = (h) => FLOOR + h;
/** Set-back of the upper storey, and how far the two eaves reach out. */
const SETBACK = 5.6,
  LOWER_EAVE = 1.9,
  UPPER_EAVE = 1.8;
const WALL_TOP = Y(10.35),
  LOWER_EDGE = Y(10.55),
  SKIRT_TOP = Y(14.0),
  UPPER_TOP = Y(17.0),
  UPPER_EDGE = Y(17.2),
  RIDGE = Y(23.8);
const PITCH = 4.02,
  BAYS = 9,
  FIRST = 14.4;
const TOWER = 8.95,
  towerFront = front - SETBACK + 0.12,
  tz = towerFront - 9;
/**
 * Rear wall of the upper storey, read from the photograph of the end: three groups of lights there
 * against seven bays below. The tower's rear wall stands free above the slope behind it.
 */
const UPPER_REAR = 8.7;
/** Rear wing, from a camera fitted to the photograph of the rear: ridge along the arcade. */
const REAR = { ridgeZ: -30, ridge: Y(15.6), arch: 2.1, spring: 7.25, pitch: 5.4, count: 5, depth: 4.2 };
const PORCH = { half: 9.6, out: 2.6, eave: 11.5, over: 1.6 };

const ring = outwardRing(mappedOutline);
/** The ring moved out by d (in for a negative d), with mitred corners. */
function offset(d) {
  const n = ring.length;
  const line = (i) => {
    const F = wallFace(ring[i], ring[(i + 1) % n]);
    const p = F.P(0, 0, d);
    return { p: [p[0], p[2]], v: F.along };
  };
  return ring.map((_, i) => {
    const a = line((i + n - 1) % n),
      b = line(i);
    const det = a.v[0] * b.v[1] - a.v[1] * b.v[0];
    const t = ((b.p[0] - a.p[0]) * b.v[1] - (b.p[1] - a.p[1]) * b.v[0]) / det;
    return [a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t];
  });
}
const at = (p, y) => [p[0], y, p[1]];
const isFront = (i) => ring[i][1] === front && ring[(i + 1) % ring.length][1] === front;
/** Corners by their place in the mapped outline. */
const corner = (k) => ring.findIndex((p) => p[0] === mappedOutline[k][0] && p[1] === mappedOutline[k][1]);
const [BR, FR, FL, BL, VL, RL, RR, VR] = [0, 1, 2, 3, 4, 5, 6, 7].map(corner);
const isStem = (i) => {
  const j = (i + 1) % ring.length;
  return i === RL || i === RR || j === RL || j === RR;
};
const isArcade = (i) => isStem(i) && Math.abs(ring[i][1] - ring[(i + 1) % ring.length][1]) < 1;
const eave = offset(LOWER_EAVE);
/** Foot of the upper storey on the roof below; the stem's own roof ends at the same height. */
const slopeOf = (REAR.ridge - LOWER_EDGE) / (REAR.ridgeZ - eave[RL][1]);
const deckRun = (SKIRT_TOP - LOWER_EDGE) / slopeOf;
const inner = offset(-SETBACK);
inner[BR] = [ring[BR][0] - SETBACK, UPPER_REAR];
inner[BL] = [ring[BL][0] + SETBACK, UPPER_REAR];
inner[VL] = [eave[VL][0] + deckRun, UPPER_REAR];
inner[VR] = [eave[VR][0] - deckRun, UPPER_REAR];
/** Upper storey: a plain rectangle along the frontage. */
const upper = outwardRing([inner[BR], inner[FR], inner[FL], inner[BL]]);
const upperEave = upper.map(([x, z]) => [
  x + Math.sign(x - cx) * UPPER_EAVE,
  z + (z > 20 ? UPPER_EAVE : -UPPER_EAVE),
]);

/** Arched door or window: dark leaf, pale archivolt. */
function archBay(out, F, u, y0, spring, half, detail, leaf = timber) {
  if (detail === 0) {
    const top = spring + half * 0.8;
    quad4(
      out,
      'glass',
      F.P(u - half, y0, 0.04),
      F.P(u + half, y0, 0.04),
      F.P(u + half, top, 0.04),
      F.P(u - half, top, 0.04),
      leaf,
    );
    return;
  }
  const n = [0, 4, 6, 10][detail];
  const pts = (r, d) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return F.P(u + r * Math.cos(a), spring + r * Math.sin(a), d);
    });
  const head = pts(half, 0.04);
  quad4(
    out,
    'glass',
    F.P(u - half, y0, 0.04),
    F.P(u + half, y0, 0.04),
    F.P(u + half, spring, 0.04),
    F.P(u - half, spring, 0.04),
    leaf,
  );
  fan(out, 'glass', head, detail >= 2 ? pane : leaf);
  if (detail < 2) return;
  const a = pts(half, 0.16),
    b = pts(half + 0.42, 0.16),
    back = pts(half, 0),
    far = pts(half + 0.42, 0);
  for (let i = 0; i < n; i++) {
    quad4(out, 'wall', a[i], b[i], b[i + 1], a[i + 1], moulding);
    quad4(out, 'wall', back[i], a[i], a[i + 1], back[i + 1], cream);
    quad4(out, 'wall', b[i], far[i], far[i + 1], b[i + 1], cream);
  }
  if (detail === 3) {
    fbox(out, 'trim', F, u - 0.06, u + 0.06, y0, spring, 0.04, 0.1, cream);
    fbox(out, 'trim', F, u - half, u + half, spring - 0.08, spring + 0.08, 0.04, 0.1, timber);
  }
}
/** Two storeys of openings on one straight wall, bays centred on the given stations. */
function storeyBays(out, F, stations, detail) {
  if (!stations.length) return;
  const u0 = stations[0] - PITCH / 2,
    u1 = stations[stations.length - 1] + PITCH / 2;
  if (detail > 0) {
    fbox(out, 'wall', F, u0, u1, Y(5.85), Y(6.12), 0, 0.2, moulding);
    fbox(out, 'wall', F, u0, u1, Y(8.62), Y(8.95), 0, 0.2, moulding);
  }
  stations.forEach((u) => {
    archBay(out, F, u, Y(0.12), Y(2.75), 1.12, detail);
    quad4(
      out,
      'glass',
      F.P(u - 0.92, Y(6.12), 0.05),
      F.P(u + 0.92, Y(6.12), 0.05),
      F.P(u + 0.92, Y(8.62), 0.05),
      F.P(u - 0.92, Y(8.62), 0.05),
      detail ? pane : timber,
    );
    if (detail >= 2) {
      for (const s of [-1, 1])
        fbox(
          out,
          'wall',
          F,
          u + s * 1.1 - 0.14,
          u + s * 1.1 + 0.14,
          Y(6.12),
          Y(8.62),
          0,
          0.17,
          moulding,
        );
      fbox(out, 'trim', F, u - 0.92, u + 0.92, Y(7.75), Y(7.9), 0.05, 0.12, timber);
      fbox(out, 'trim', F, u - 0.07, u + 0.07, Y(6.12), Y(8.62), 0.05, 0.115, timber);
    }
    if (detail === 3) {
      // Impost of the arcade between two arches.
      fbox(out, 'wall', F, u + 1.56, u + 2.46, Y(2.62), Y(2.84), 0, 0.2, moulding);
    }
  });
}
/** Groups of four narrow lights under the upper eave. */
function upperLights(out, F, stations, detail, lit = false) {
  if (!stations.length) return;
  const u0 = stations[0] - PITCH / 2,
    u1 = stations[stations.length - 1] + PITCH / 2;
  if (detail > 0) fbox(out, 'wall', F, u0, u1, Y(16.4), Y(16.66), 0, 0.2, moulding);
  if (detail === 0 && !lit) {
    quad4(
      out,
      'glass',
      F.P(u0 + 0.6, Y(14.3), 0.05),
      F.P(u1 - 0.6, Y(14.3), 0.05),
      F.P(u1 - 0.6, Y(16.2), 0.05),
      F.P(u0 + 0.6, Y(16.2), 0.05),
      sky,
    );
    return;
  }
  for (const u of stations) {
    if (detail < 2) {
      quad4(
        out,
        'glass',
        F.P(u - 1.4, Y(14.15), 0.05),
        F.P(u + 1.4, Y(14.15), 0.05),
        F.P(u + 1.4, Y(16.3), 0.05),
        F.P(u - 1.4, Y(16.3), 0.05),
        pane,
      );
      continue;
    }
    for (const k of [-1.5, -0.5, 0.5, 1.5])
      quad4(
        out,
        'glass',
        F.P(u + k * 0.74 - 0.25, Y(14.15), 0.05),
        F.P(u + k * 0.74 + 0.25, Y(14.15), 0.05),
        F.P(u + k * 0.74 + 0.25, Y(16.3), 0.05),
        F.P(u + k * 0.74 - 0.25, Y(16.3), 0.05),
        pane,
      );
  }
}
/** As many bays of the frontage's pitch as fit between two margins, centred. */
function evenBays(length, margin) {
  const n = Math.max(1, Math.floor((length - 2 * margin) / PITCH));
  return Array.from({ length: n }, (_, i) => length / 2 + (i - (n - 1) / 2) * PITCH);
}
/** Upright prism of n sides with several radii, for round columns and piers. */
function shaft(out, [x, z], rings, n, color) {
  const p = (r, y, i) => {
    const a = (-2 * Math.PI * (i + 0.5)) / n;
    return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
  };
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const [r0, y0] = rings[k],
        [r1, y1] = rings[k + 1];
      quad4(out, 'wall', p(r0, y0, i), p(r0, y0, i + 1), p(r1, y1, i + 1), p(r1, y1, i), color);
    }
}
/** Rounded corner pier of the rear wing with a moulded ring and a capital under the eave. */
function stemPier(out, b, detail) {
  const n = detail === 1 ? 6 : 12;
  shaft(out, b, [[1.15, FLOOR], [1.15, Y(9.0)]], n, white);
  shaft(out, b, [[1.15, Y(7.1)], [1.42, Y(7.35)], [1.42, Y(7.6)], [1.15, Y(7.7)]], n, moulding);
  shaft(out, b, [[1.15, Y(8.95)], [1.55, Y(9.3)], [1.55, Y(9.6)], [1.25, Y(9.7)], [1.25, WALL_TOP]], n, moulding);
}
/** The side walls of the rear wing carry barred windows high up; only two of them are seen. */
function stemWindows(out, F, a, b, detail) {
  for (const z of [-30.5, -23.4, -16.3, -9.2]) {
    const u = (z - a[1]) / F.along[1];
    if (u < 1.5 || u > F.length - 1.5) continue;
    if (detail > 0) fbox(out, 'wall', F, u - 1.0, u + 1.0, Y(7.1), Y(9.45), 0, 0.12, moulding, { bottom: true });
    quad4(out, 'glass', F.P(u - 0.75, Y(7.35), 0.15), F.P(u + 0.75, Y(7.35), 0.15), F.P(u + 0.75, Y(9.2), 0.15), F.P(u - 0.75, Y(9.2), 0.15), pane);
    if (detail >= 2)
      for (const k of [-0.45, -0.15, 0.15, 0.45]) fbox(out, 'trim', F, u + k - 0.03, u + k + 0.03, Y(7.35), Y(9.2), 0.15, 0.2, cream);
  }
}
/** Open arcade at the end of the rear wing: five tall round arches on slender columns. */
function loggia(out, F, detail) {
  const c = F.length / 2,
    { arch: r, pitch, count, depth } = REAR;
  const spring = Y(REAR.spring);
  const centres = Array.from({ length: count }, (_, k) => c + (k - (count - 1) / 2) * pitch);
  const face = (u0, u1, y0, y1, d = 0, color = white, slot = 'wall') =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  if (detail === 0) {
    face(0, F.length, FLOOR, WALL_TOP);
    for (const u of centres) face(u - r, u + r, Y(0.4), Y(8.9), 0.05, pane, 'glass');
    return;
  }
  const n = [4, 6, 8, 14][detail];
  const arc = (u, q) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n);
      return [u + q * Math.cos(a), spring + q * Math.sin(a)];
    });
  const [u0, u1] = [centres[0] - r, centres[count - 1] + r];
  face(0, u0, FLOOR, WALL_TOP);
  face(u1, F.length, FLOOR, WALL_TOP);
  const reveal = 0.9;
  centres.forEach((u, k) => {
    const pts = arc(u, r);
    for (let i = 0; i < n; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      quad4(out, 'wall', F.P(...p, 0), F.P(...q, 0), F.P(q[0], WALL_TOP, 0), F.P(p[0], WALL_TOP, 0), white);
      quad4(out, 'wall', F.P(...p, -reveal), F.P(...q, -reveal), F.P(...q, 0), F.P(...p, 0), cream);
      if (detail >= 2) {
        const [a, b] = [arc(u, r + 0.3)[i], arc(u, r + 0.3)[i + 1]];
        quad4(out, 'wall', F.P(...p, 0.1), F.P(...q, 0.1), F.P(...b, 0.1), F.P(...a, 0.1), moulding);
        quad4(out, 'wall', F.P(...a, 0.1), F.P(...b, 0.1), F.P(...b, 0), F.P(...a, 0), moulding);
      }
    }
    if (k === count - 1) return;
    const [a, b] = [u + r, u + pitch - r];
    face(a, b, spring, WALL_TOP);
    quad4(out, 'wall', F.P(a, spring, -reveal), F.P(b, spring, -reveal), F.P(b, spring, 0), F.P(a, spring, 0), cream);
    const at0 = F.P((a + b) / 2, 0, -reveal / 2);
    shaft(out, [at0[0], at0[2]], [[0.42, FLOOR], [0.36, spring - 0.55]], [4, 6, 8, 12][detail], white);
    if (detail > 0) {
      fbox(out, 'wall', F, (a + b) / 2 - 0.62, (a + b) / 2 + 0.62, spring - 0.3, spring, -reveal - 0.05, 0.12, moulding, { bottom: true });
      fbox(out, 'wall', F, (a + b) / 2 - 0.5, (a + b) / 2 + 0.5, spring - 0.6, spring - 0.3, -reveal + 0.05, 0.02, cream, { bottom: true });
      fbox(out, 'wall', F, (a + b) / 2 - 0.58, (a + b) / 2 + 0.58, FLOOR, Y(0.45), -reveal - 0.05, 0.05, cream);
    }
  });
  // The room behind: ends, floor, ceiling and a rear wall with tall dark glazing.
  const ceil = Y(9.95);
  quad4(out, 'wall', F.P(u0, FLOOR, 0), F.P(u0, FLOOR, -depth), F.P(u0, ceil, -depth), F.P(u0, ceil, 0), cream);
  quad4(out, 'wall', F.P(u1, FLOOR, -depth), F.P(u1, FLOOR, 0), F.P(u1, ceil, 0), F.P(u1, ceil, -depth), cream);
  quad4(out, 'base', F.P(u0, FLOOR, -0.4), F.P(u1, FLOOR, -0.4), F.P(u1, FLOOR, -depth), F.P(u0, FLOOR, -depth), steps);
  quad4(out, 'wall', F.P(u0, ceil, -depth), F.P(u1, ceil, -depth), F.P(u1, ceil, 0), F.P(u0, ceil, 0), cream);
  face(u0, u1, FLOOR, ceil, -depth, cream);
  for (const u of centres) {
    const q = 1.62,
      top = Y(6.6);
    face(u - q, u + q, Y(0.3), top, -depth + 0.05, pane, 'glass');
    const head = Array.from({ length: n + 1 }, (_, i) => F.P(u + q * Math.cos((Math.PI * i) / n), top + q * Math.sin((Math.PI * i) / n), -depth + 0.05));
    fan(out, 'glass', head, pane);
    if (detail >= 2)
      for (const k of [-0.54, 0.54]) fbox(out, 'trim', F, u + k - 0.06, u + k + 0.06, Y(0.3), top + 1.45, -depth + 0.05, -depth + 0.14, cream);
    if (detail >= 2) fbox(out, 'trim', F, u - q, u + q, top - 0.08, top + 0.08, -depth + 0.05, -depth + 0.14, cream);
  }
}
function lowerStoreys(out, detail) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    fbox(out, 'base', F, -0.15, F.length + 0.15, site.baseY, FLOOR, -0.4, 0.15, plinth);
    const span = (u0, u1, y0, y1) =>
      quad4(out, 'wall', F.P(u0, y0), F.P(u1, y0), F.P(u1, y1), F.P(u0, y1), white);
    if (isFront(i)) {
      const c = cx - a[0];
      // The upper of the two storeys opens in the middle, where the tower wall and its window show.
      span(0, c - 4.5, FLOOR, WALL_TOP);
      span(c + 4.5, F.length, FLOOR, WALL_TOP);
      span(c - 4.5, c + 4.5, FLOOR, Y(8.3));
      for (const s of [-1, 1]) {
        const stations = Array.from({ length: BAYS }, (_, k) => c + s * (FIRST + k * PITCH));
        storeyBays(
          out,
          F,
          stations.sort((p, q) => p - q),
          detail,
        );
      }
    } else if (isArcade(i)) loggia(out, F, detail);
    else {
      span(0, F.length, FLOOR, WALL_TOP);
      if (isStem(i)) stemWindows(out, F, a, b, detail);
      // Seven bays at the ends, as in the photograph from the front corner.
      else storeyBays(out, F, evenBays(F.length, Math.abs(F.along[0]) < 0.5 ? 5 : 2.2), detail);
    }
    const k = (i + 1) % ring.length;
    if (detail >= 1 && (k === RL || k === RR)) stemPier(out, b, detail);
    else if (detail >= 1) {
      // Corner piers with their heavy caps, on the outer corners only.
      const next = ring[(i + 2) % ring.length];
      const turn = (b[0] - a[0]) * (next[1] - b[1]) - (b[1] - a[1]) * (next[0] - b[0]);
      if (turn < 0) {
        abox(
          out,
          'wall',
          [b[0] - 0.8, FLOOR, b[1] - 0.8],
          [b[0] + 0.8, Y(8.3), b[1] + 0.8],
          cream,
          { bottom: false },
        );
        abox(out, 'wall', [b[0] - 1.1, Y(8.3), b[1] - 1.1], [b[0] + 1.1, Y(8.8), b[1] + 1.1], moulding);
      }
    }
  }
  // Return walls and floor of the middle recess.
  const back = towerFront;
  for (const s of [-1, 1]) {
    const x = cx + s * 4.5;
    const F = s < 0 ? wallFace([x, front], [x, back]) : wallFace([x, back], [x, front]);
    quad4(
      out,
      'wall',
      F.P(0, Y(8.3)),
      F.P(F.length, Y(8.3)),
      F.P(F.length, WALL_TOP),
      F.P(0, WALL_TOP),
      cream,
    );
  }
  quad4(
    out,
    'base',
    [cx - 4.5, Y(8.3), front],
    [cx + 4.5, Y(8.3), front],
    [cx + 4.5, Y(8.3), back],
    [cx - 4.5, Y(8.3), back],
    plinth,
  );
}
const FASCIA = 0.42;
/** Sloping panel with its dark edge and the underside back to the wall line. */
function eaveStrip(out, a, b, wa, wb, edge) {
  quad4(
    out,
    'tile',
    at(a, edge - FASCIA),
    at(b, edge - FASCIA),
    at(b, edge),
    at(a, edge),
    soffit,
  );
  quad4(
    out,
    'tile',
    at(wa, edge - FASCIA),
    at(wb, edge - FASCIA),
    at(b, edge - FASCIA),
    at(a, edge - FASCIA),
    soffit,
  );
}
function ridgeRolls(out, pairs) {
  for (const [p, q] of pairs) {
    const F = facade([p[0], p[2]], [q[0] - p[0], q[2] - p[2]]);
    const L = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const lift = (u) => p[1] + ((q[1] - p[1]) * u) / L;
    const top = (u, d) => F.P(u, lift(u) + 0.28, d),
      low = (u, d) => F.P(u, lift(u) - 0.25, d);
    quad4(out, 'tile', low(0, 0.2), low(L, 0.2), top(L, 0.2), top(0, 0.2), tileSide);
    quad4(out, 'tile', low(L, -0.2), low(0, -0.2), top(0, -0.2), top(L, -0.2), tileSide);
    quad4(out, 'tile', top(0, 0.2), top(L, 0.2), top(L, -0.2), top(0, -0.2), tileSide);
    quad4(out, 'tile', low(0, -0.2), low(0, 0.2), top(0, 0.2), top(0, -0.2), tileSide);
    quad4(out, 'tile', low(L, 0.2), low(L, -0.2), top(L, -0.2), top(L, 0.2), tileSide);
  }
}
function skirtRoof(out, detail) {
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [a, b, c, d] = [eave[i], eave[j], inner[j], inner[i]];
    if (isStem(i)) {
      eaveStrip(out, a, b, ring[i], ring[j], LOWER_EDGE);
      continue;
    }
    if (!isFront(i)) {
      quad4(out, 'tile', at(a, LOWER_EDGE), at(b, LOWER_EDGE), at(c, SKIRT_TOP), at(d, SKIRT_TOP), i % 2 ? tileSide : tileFront);
      eaveStrip(out, a, b, ring[i], ring[j], LOWER_EDGE);
      continue;
    }
    const ze = a[1],
      zt = towerFront;
    for (const s of [-1, 1]) {
      const near = [cx + s * 2.6, ze],
        top = [cx + s * 10.1, d[1]],
        foot = [cx + s * 2.6, zt];
      const [E, T] = s < 0 ? [a, d] : [b, c];
      if (s < 0)
        quad4(out, 'tile', at(E, LOWER_EDGE), at(near, LOWER_EDGE), at(top, SKIRT_TOP), at(T, SKIRT_TOP), tileFront);
      else
        quad4(out, 'tile', at(near, LOWER_EDGE), at(E, LOWER_EDGE), at(T, SKIRT_TOP), at(top, SKIRT_TOP), tileFront);
      const hip = [at(near, LOWER_EDGE), at(foot, LOWER_EDGE), at(top, SKIRT_TOP)];
      if (s < 0) tri(out, 'tile', hip[0], hip[1], hip[2], tileSide);
      else tri(out, 'tile', hip[1], hip[0], hip[2], tileSide);
      const wall = [E[0] - s * LOWER_EAVE, front],
        inside = [cx + s * 4.5, front];
      if (s < 0) eaveStrip(out, E, near, wall, inside, LOWER_EDGE);
      else eaveStrip(out, near, E, inside, wall, LOWER_EDGE);
      if (s < 0) eaveStrip(out, near, foot, inside, [cx + s * 4.5, zt], LOWER_EDGE);
      else eaveStrip(out, foot, near, [cx + s * 4.5, zt], inside, LOWER_EDGE);
      if (detail >= 2) ridgeRolls(out, [[at(near, LOWER_EDGE), at(top, SKIRT_TOP)]]);
    }
  }
  if (detail >= 2)
    ridgeRolls(
      out,
      [BR, FR, FL, BL].map((i) => [at(eave[i], LOWER_EDGE), at(inner[i], SKIRT_TOP)]),
    );
  stemRoof(out, detail);
}
/**
 * One hipped roof with its ridge along the arcade. Toward the tower it falls to a flat deck at the
 * foot of the upper storey; that part is an estimate, no photograph shows it.
 */
function stemRoof(out, detail) {
  const [eL, eR] = [eave[RL], eave[RR]];
  const run = REAR.ridgeZ - eL[1];
  const deckZ = REAR.ridgeZ + (REAR.ridge - SKIRT_TOP) / slopeOf;
  const L = [eL[0] + run, REAR.ridge, REAR.ridgeZ],
    R = [eR[0] - run, REAR.ridge, REAR.ridgeZ];
  const dL = [eL[0] + deckRun, SKIRT_TOP, deckZ],
    dR = [eR[0] - deckRun, SKIRT_TOP, deckZ];
  const eLm = [eL[0], LOWER_EDGE, deckZ],
    eRm = [eR[0], LOWER_EDGE, deckZ];
  const [vL, vR] = [at(eave[VL], LOWER_EDGE), at(eave[VR], LOWER_EDGE)];
  const [tL, tR] = [at(inner[VL], SKIRT_TOP), at(inner[VR], SKIRT_TOP)];
  quad4(out, 'tile', at(eR, LOWER_EDGE), at(eL, LOWER_EDGE), L, R, tileFront);
  quad4(out, 'tile', at(eL, LOWER_EDGE), eLm, dL, L, tileSide);
  quad4(out, 'tile', eLm, vL, tL, dL, tileSide);
  quad4(out, 'tile', eRm, at(eR, LOWER_EDGE), R, dR, tileSide);
  quad4(out, 'tile', vR, eRm, dR, tR, tileSide);
  quad4(out, 'tile', L, dL, dR, R, tileFront);
  quad4(out, 'tile', dL, tL, tR, dR, tileSide);
  if (detail < 2) return;
  ridgeRolls(out, [[L, R], [at(eL, LOWER_EDGE), L], [at(eR, LOWER_EDGE), R], [dL, L], [dR, R]]);
  // Row of ring tiles along the ridge.
  const F = facade([R[0], R[2]], [-1, 0]);
  const n = detail === 3 ? 34 : 17;
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) * (R[0] - L[0])) / n;
    fbox(out, 'tile', F, u - 0.17, u + 0.17, REAR.ridge + 0.28, REAR.ridge + 0.62, -0.07, 0.07, soffit);
  }
}
function upperStorey(out, detail) {
  const front4 = (i) => upper[i][1] > 20 && upper[(i + 1) % 4][1] > 20;
  for (let i = 0; i < 4; i++) {
    const F = wallFace(upper[i], upper[(i + 1) % 4]);
    quad4(
      out,
      'wall',
      F.P(0, Y(13.4)),
      F.P(F.length, Y(13.4)),
      F.P(F.length, UPPER_TOP),
      F.P(0, UPPER_TOP),
      white,
    );
    if (front4(i)) {
      const c = cx - upper[i][0];
      for (const s of [-1, 1]) {
        const stations = Array.from({ length: 8 }, (_, k) => c + s * (13.2 + k * PITCH));
        upperLights(
          out,
          F,
          stations.sort((p, q) => p - q),
          detail,
          true,
        );
      }
    } else upperLights(out, F, evenBays(F.length, F.length < 40 ? 4.6 : 2.6), detail);
  }
  // Hipped roof with one ridge along the frontage.
  const E = upperEave;
  const key = (test) => E.findIndex(test);
  const fl = key((p) => p[0] < cx && p[1] > 20),
    fr = key((p) => p[0] > cx && p[1] > 20),
    bl = key((p) => p[0] < cx && p[1] < 20),
    br = key((p) => p[0] > cx && p[1] < 20);
  const zr = (E[fl][1] + E[bl][1]) / 2;
  const L = [cx - 39, RIDGE, zr],
    R = [cx + 39, RIDGE, zr];
  const e = (i) => at(E[i], UPPER_EDGE);
  // Front slope, left open where the tower block stands in it.
  const lap = 7.2,
    zf = E[fl][1];
  const slope = (z) => UPPER_EDGE + ((RIDGE - UPPER_EDGE) * (zf - z)) / (zf - zr);
  for (const s of [-1, 1]) {
    const x = cx + s * lap,
      C = s < 0 ? fl : fr,
      K = s < 0 ? L : R;
    const p = [x, UPPER_EDGE, zf],
      q = [x, RIDGE, zr];
    if (s < 0) quad4(out, 'tile', e(C), p, q, K, tileFront);
    else quad4(out, 'tile', p, e(C), K, q, tileFront);
    const wallZ = front - SETBACK;
    const w = [E[C][0] - s * UPPER_EAVE, wallZ],
      m = [x, wallZ];
    if (s < 0) eaveStrip(out, E[C], [x, zf], w, m, UPPER_EDGE);
    else eaveStrip(out, [x, zf], E[C], m, w, UPPER_EDGE);
    // Cut end of the eave where it laps over the tower wall.
    const end = [
      [x, UPPER_EDGE - FASCIA, zf],
      [x, UPPER_EDGE - FASCIA, towerFront - 0.3],
      [x, slope(towerFront - 0.3), towerFront - 0.3],
      [x, UPPER_EDGE, zf],
    ];
    fan(out, 'tile', s < 0 ? end : end.slice().reverse(), soffit);
  }
  tri(out, 'tile', e(bl), e(fl), L, tileSide);
  tri(out, 'tile', e(fr), e(br), R, tileSide);
  quad4(out, 'tile', e(br), e(bl), L, R, tileFront);
  for (let i = 0; i < 4; i++)
    if (!front4(i)) eaveStrip(out, E[i], E[(i + 1) % 4], upper[i], upper[(i + 1) % 4], UPPER_EDGE);
  if (detail >= 2)
    ridgeRolls(out, [
      [e(fl), L],
      [e(bl), L],
      [e(fr), R],
      [e(br), R],
      [L, R],
    ]);
}
const square = (h, y) => [
  [cx - h, y, tz + h],
  [cx + h, y, tz + h],
  [cx + h, y, tz - h],
  [cx - h, y, tz - h],
];
const faces = (h) => {
  const p = square(h, 0).map(([x, , z]) => [x, z]);
  return p.map((a, i) => wallFace(a, p[(i + 1) % 4]));
};
/** One of the stacked roofs: dark eave, underside and a low tiled slope up to the next stage. */
function tier(out, half, y, topHalf, top, bodyHalf) {
  const a = square(half, y),
    low = square(half, y - 0.38),
    b = square(topHalf, top),
    w = square(bodyHalf, y - 0.38);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'tile', a[i], a[j], b[j], b[i], i % 2 ? tileSide : tileFront);
    quad4(out, 'tile', low[i], low[j], a[j], a[i], soffit);
    quad4(out, 'tile', w[i], w[j], low[j], low[i], soffit);
  }
}
function towerBlock(out, detail) {
  const top = Y(23.5);
  abox(
    out,
    'wall',
    [cx - TOWER, Y(8.2), towerFront - 18],
    [cx + TOWER, top, towerFront],
    white,
    { bottom: false },
  );
  for (const F of faces(TOWER)) {
    // Cornice and pierced parapet of the lookout terrace.
    fbox(out, 'wall', F, -0.35, F.length + 0.35, Y(22.95), Y(23.45), -0.05, 0.35, moulding, { bottom: true });
    fbox(out, 'wall', F, 0, F.length, Y(23.45), Y(24.2), -0.35, 0.1, white);
    if (detail >= 2)
      fbox(out, 'wall', F, 0, F.length, Y(24.2), Y(24.34), -0.42, 0.17, moulding, { bottom: true });
  }
  for (const [x, , z] of square(TOWER, 0)) {
    // Corner bartizans that hang over the wings' roofs.
    const r = 0.95;
    abox(out, 'wall', [x - r, Y(19.6), z - r], [x + r, Y(24.7), z + r], white);
    if (detail >= 1) {
      abox(out, 'wall', [x - r - 0.2, Y(23.3), z - r - 0.2], [x + r + 0.2, Y(23.7), z + r + 0.2], moulding);
      abox(out, 'wall', [x - r - 0.15, Y(19.3), z - r - 0.15], [x + r + 0.15, Y(19.75), z + r + 0.15], moulding);
      abox(out, 'wall', [x - 0.55, Y(24.7), z - 0.55], [x + 0.55, Y(25.15), z + 0.55], moulding, { bottom: false });
    }
  }
  // Stone window: sill, jambs, three lights and the stepped pediment.
  const F = facade([cx, towerFront], [1, 0]);
  fbox(out, 'base', F, -2.45, 2.45, Y(9.3), Y(16.6), -0.1, 0.35, stone);
  if (detail === 0)
    quad4(out, 'glass', F.P(-1.5, Y(11.4), 0.4), F.P(1.5, Y(11.4), 0.4), F.P(1.5, Y(15.7), 0.4), F.P(-1.5, Y(15.7), 0.4), sky);
  else
    for (const k of [-1, 0, 1])
      quad4(
        out,
        'glass',
        F.P(k * 1.12 - 0.42, Y(11.4), 0.4),
        F.P(k * 1.12 + 0.42, Y(11.4), 0.4),
        F.P(k * 1.12 + 0.42, Y(15.7), 0.4),
        F.P(k * 1.12 - 0.42, Y(15.7), 0.4),
        sky,
      );
  fbox(out, 'base', F, -3.0, 3.0, Y(16.6), Y(17.4), -0.1, 0.75, stoneLight, { bottom: true });
  const stages = detail >= 2 ? 6 : 2;
  for (let i = 0; i < stages; i++) {
    const w = 2.55 - (1.95 * i) / (stages - 1),
      h = 3.0 / stages;
    fbox(out, 'base', F, -w, w, Y(17.4 + i * h), Y(17.4 + (i + 1) * h), -0.1, 0.62 - (0.3 * i) / stages, i % 2 ? stoneLight : stone);
  }
  fbox(out, 'base', F, -0.4, 0.4, Y(20.4), Y(21.5), -0.1, 0.34, stone);
}
function turret(out, detail) {
  const h = 5.65;
  abox(out, 'wall', [cx - h, Y(23.4), tz - h], [cx + h, Y(28.6), tz + h], white, { bottom: false });
  for (const F of faces(h)) {
    const c = F.length / 2;
    if (detail === 0) {
      quad4(out, 'glass', F.P(0.9, Y(25.1), 0.05), F.P(F.length - 0.9, Y(25.1), 0.05), F.P(F.length - 0.9, Y(27.4), 0.05), F.P(0.9, Y(27.4), 0.05), pane);
      continue;
    }
    for (let k = -2; k <= 2; k++)
      quad4(
        out,
        'glass',
        F.P(c + k * 2.05 - 0.66, Y(25.1), 0.05),
        F.P(c + k * 2.05 + 0.66, Y(25.1), 0.05),
        F.P(c + k * 2.05 + 0.66, Y(27.4), 0.05),
        F.P(c + k * 2.05 - 0.66, Y(27.4), 0.05),
        pane,
      );
    if (detail >= 2) {
      for (let k = -2.5; k <= 2.5; k++)
        fbox(out, 'wall', F, c + k * 2.05 - 0.26, c + k * 2.05 + 0.26, Y(25.0), Y(27.5), 0, 0.24, moulding);
      fbox(out, 'wall', F, 0, F.length, Y(27.5), Y(27.85), 0, 0.2, moulding);
      fbox(out, 'wall', F, 0, F.length, Y(24.75), Y(25.0), 0, 0.27, moulding);
    }
  }
  tier(out, 8.4, Y(28.9), 4.7, Y(30.5), h);
  abox(out, 'tile', [cx - 4.6, Y(30.2), tz - 4.6], [cx + 4.6, Y(31.6), tz + 4.6], soffit, { bottom: false });
  tier(out, 6.05, Y(31.85), 3.15, Y(33.15), 4.6);
  abox(out, 'tile', [cx - 3.05, Y(32.9), tz - 3.05], [cx + 3.05, Y(34.3), tz + 3.05], soffit, { bottom: false });
  tier(out, 3.95, Y(34.5), 0.7, Y(35.9), 3.05);
  // The skewer: a foot, six cups and the needle.
  const sides = [4, 5, 8, 12][detail];
  const lathe = (rings) => {
    const p = (r, y, i) => {
      const a = (-2 * Math.PI * (i + 0.5)) / sides;
      return [cx + r * Math.cos(a), y, tz + r * Math.sin(a)];
    };
    for (let k = 0; k + 1 < rings.length; k++)
      for (let i = 0; i < sides; i++) {
        const [r0, y0] = rings[k],
          [r1, y1] = rings[k + 1];
        const a = p(r0, y0, i),
          b = p(r0, y0, i + 1),
          c = p(r1, y1, i + 1),
          d = p(r1, y1, i);
        if (r1 < 0.001) tri(out, 'trim', a, b, d, skewer);
        else quad4(out, 'trim', a, b, c, d, skewer);
      }
  };
  const rings = [
    [0.72, Y(35.85)],
    [0.3, Y(36.35)],
  ];
  if (detail === 0) rings.push([0.34, Y(39.9)]);
  else
    for (let k = 0; k < 6; k++) {
      const y = 36.35 + k * 0.6;
      if (detail >= 2) rings.push([0.24, Y(y + 0.08)], [0.25, Y(y + 0.3)]);
      rings.push([0.43, Y(y + 0.42)], [0.2, Y(y + 0.6)]);
    }
  rings.push([0.13, Y(40.0)], [0, Y(43.2)]);
  lathe(rings);
}
function porch(out, detail) {
  const z0 = front,
    z1 = front + PORCH.out;
  const h = PORCH.half;
  abox(out, 'base', [cx - h - 0.2, site.baseY, z0 - 0.2], [cx + h + 0.2, FLOOR, z1 + 0.2], plinth);
  abox(out, 'wall', [cx - h, FLOOR, z0 - 0.1], [cx + h, Y(5.1), z1], white, { bottom: false });
  const F = facade([cx, z1], [1, 0]);
  fbox(out, 'base', F, -2.6, 2.6, FLOOR + 0.02, Y(3.7), 0, 0.12, stone);
  quad4(out, 'glass', F.P(-1.7, FLOOR + 0.04, 0.17), F.P(1.7, FLOOR + 0.04, 0.17), F.P(1.7, Y(3.2), 0.17), F.P(-1.7, Y(3.2), 0.17), pane);
  if (detail >= 1)
    for (const s of [-1, 1]) {
      fbox(out, 'wall', F, s * (h - 0.75) - 0.65, s * (h - 0.75) + 0.65, FLOOR, Y(4.2), 0, 0.4, moulding);
      fbox(out, 'wall', F, s * (h - 0.75) - 0.95, s * (h - 0.75) + 0.95, Y(4.2), Y(4.65), 0, 0.65, moulding, { bottom: true });
      fbox(out, 'glass', F, s * 5.3 - 0.45, s * 5.3 + 0.45, Y(1.0), Y(3.0), 0, 0.06, pane);
    }
  if (detail >= 2) {
    // The lettered lintel is left plain; the two round coats of arms stay as dark shields.
    fbox(out, 'wall', F, -2.9, 2.9, Y(3.9), Y(4.9), 0, 0.08, cream);
    for (const s of [-1, 1]) fbox(out, 'trim', F, s * 5.3 - 0.45, s * 5.3 + 0.45, Y(3.6), Y(4.6), 0, 0.1, stone);
  }
  // Its own hipped roof, running back into the wall behind.
  const e = Y(5.45),
    r = Y(8.25),
    ze = z1 + PORCH.over,
    zr = front - 1.6;
  const a = [cx - PORCH.eave, e, ze],
    b = [cx + PORCH.eave, e, ze],
    c = [cx + PORCH.eave, e, front - 0.05],
    d = [cx - PORCH.eave, e, front - 0.05],
    p = [cx - 4.4, r, zr],
    q = [cx + 4.4, r, zr];
  quad4(out, 'tile', a, b, q, p, tileFront);
  // End slopes stop at the wall face behind.
  const cut = (from, to) => {
    const t = (from[2] - (front - 0.05)) / (from[2] - to[2]);
    return from.map((v, i) => v + (to[i] - v) * t);
  };
  const pc = cut(a, p),
    qc = cut(b, q);
  tri(out, 'tile', d, a, pc, tileSide);
  tri(out, 'tile', b, c, qc, tileSide);
  const y = e - FASCIA;
  const low = ([x, , z]) => [x, y, z];
  quad4(out, 'tile', low(a), low(b), b, a, soffit);
  quad4(out, 'tile', low(d), low(a), a, d, soffit);
  quad4(out, 'tile', low(b), low(c), c, b, soffit);
  quad4(out, 'tile', low(d), low(c), low(b), low(a), soffit);
  if (detail >= 2)
    ridgeRolls(out, [
      [a, pc],
      [b, qc],
    ]);
}
function entrySteps(out, detail) {
  const count = detail === 0 ? 3 : detail === 1 ? 5 : 10;
  const z0 = front + PORCH.out + 0.15,
    depth = 3.2,
    half = 4.6;
  for (let i = 0; i < count; i++) {
    const top = FLOOR + ((approach.floor - FLOOR) * i) / count - 0.02;
    abox(
      out,
      'base',
      [cx - half, site.baseY, z0 + (depth * i) / count],
      [cx + half, top, z0 + (depth * (i + 1)) / count],
      steps,
      { bottom: false },
    );
  }
}
function hall(out, detail) {
  lowerStoreys(out, detail);
  skirtRoof(out, detail);
  upperStorey(out, detail);
  towerBlock(out, detail);
  turret(out, detail);
  porch(out, detail);
  entrySteps(out, detail);
}
export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildStreet = (out) => hall(out, 2);
export const buildCloseup = (out) => hall(out, 3);
