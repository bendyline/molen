import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  stadiumBand,
} from './football-stadium-geometry.mjs';

export const seatingSurfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.83 },
  trim: { slot: 'wall', graph: 'wood_plain', roughness: 0.92 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.53 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94 },
};

const concrete = rgb('aea99d');
const shadow = rgb('777c75');
const track = rgb('a36553');
const clay = rgb('9c5d4c');
const turf = rgb('638351');
const paint = rgb('e5ddc9');
const glass = rgb('5f7170');
const ice = rgb('c0c1b8');
const edge = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const raise = ([x, y, z], dy) => [x, y + dy, z];
function forEachSection(sections, visit) {
  for (const [i, current] of sections.entries()) {
    visit(current, sections[(i + 1) % sections.length], i);
  }
}

function trackRing(radius, arc, straight) {
  const half = 42.195;
  const pts = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < straight; i++)
      pts.push([mix(-side * half, side * half, i / straight), side * radius]);
    for (let j = 0; j < arc; j++) {
      const theta = (side * Math.PI) / 2 - (j * Math.PI) / arc;
      pts.push([side * half + radius * Math.cos(theta), radius * Math.sin(theta)]);
    }
  }
  return pts;
}

function athletics(out, mesh, frame, site, design, level) {
  const arc = [5, 7, 12, 17][level],
    straight = [2, 3, 4, 5][level];
  const radius = site.trackRadius,
    lanes = 8,
    laneWidth = 1.22;
  const ring = (r) => trackRing(r, arc, straight),
    inner = ring(radius),
    outer = ring(radius + lanes * laneWidth);
  const inside = inner.map((q) => frame.xy(...q));
  if (
    !mesh.addCap(
      'turf',
      'palette:#ffffff',
      inside,
      [],
      () => site.fieldY - 0.012,
      [0, 1, 0],
      (q) => q,
      turf,
    )
  )
    throw new Error('Could not cap stadium athletics infield');
  stadiumBand(out, 'turf', frame, outer, 0.041, inner, 0.041, design.track);
  for (let i = 0; i <= lanes; i += level === 0 ? 4 : level === 1 ? 2 : 1) {
    const r = radius + i * laneWidth;
    stadiumBand(out, 'mark', frame, ring(r + 0.042), 0.058, ring(r - 0.018), 0.058, paint);
  }
  if (level >= 1) {
    for (const u of [-39.3, -15.65, 26.64, 42.05])
      frame.rect(
        out,
        'mark',
        u,
        u + 0.052,
        radius + 0.02,
        radius + lanes * laneWidth - 0.01,
        0.06,
        paint,
      );
    frame.rect(out, 'turf', -61.6, 48.1, radius + 9.81, radius + 11.31, 0.038, clay);
    frame.rect(out, 'mark', -61.6, 48.1, radius + 11.25, radius + 11.31, 0.048, paint);
  }
}

function seatDeck(out, frame, sections, design, level) {
  for (const deck of design.decks) {
    const [t0, t1, y0, y1] = deck;
    const row = (section, t) => edge(section.inner, section.outer, t);
    const inner = sections.map((s) => row(s, t0)),
      outer = sections.map((s) => row(s, t1));
    stadiumBand(out, 'concrete', frame, outer, y1, inner, y0, concrete);
    if (level === 0) {
      stadiumBand(out, 'seats', frame, outer, y1 + 0.055, inner, y0 + 0.055, design.seats[0]);
      continue;
    }
    const n = [1, 4, 10, 24][level];
    for (let j = 0; j < n; j++) {
      const front = mix(t0, t1, (j + 0.12) / n),
        back = mix(t0, t1, (j + 0.91) / n);
      const y = mix(y0, y1, (j + 0.91) / n) + 0.13;
      forEachSection(sections, (a, b, i) => {
        const A = row(a, front),
          B = row(b, front),
          C = row(b, back),
          D = row(a, back);
        const p = (q, h) => frame.p(q[0], h, q[1]);
        const cut = Math.min(0.21, 0.39 / Math.hypot(B[0] - A[0], B[1] - A[1]));
        const a0 = p(edge(D, C, cut), y),
          a1 = p(edge(D, C, 1 - cut), y),
          b0 = p(edge(A, B, cut), y),
          b1 = p(edge(A, B, 1 - cut), y);
        const color = design.seats[(Math.floor(i / 2) + Math.floor(j / 6)) % design.seats.length];
        quad4(out, 'seats', a0, a1, b1, b0, color);
        if (level >= 2) quad4(out, 'seats', b0, b1, raise(b1, -0.24), raise(b0, -0.24), color);
      });
    }
  }
}

function stadiumRoof(out, frame, sections, design, level) {
  const p = (q, y) => frame.p(q[0], y, q[1]);
  const widths = design.ribs ? [0, 0, 1.65, 2.21] : [0, 0, 0, 0];
  forEachSection(sections, (a, b, i) => {
    const outer = (s) => p(edge(s.inner, s.outer, 0.987), design.roofTop(s));
    const inner = (s) => p(s.open, design.roofTop(s) + design.innerRise);
    const A = outer(a),
      B = outer(b),
      C = inner(b),
      D = inner(a);
    const color = design.roofTint(a, i);
    tri(out, 'roof', A, B, C, color);
    tri(out, 'roof', A, C, D, color);
    const face = design.fascia(a),
      g = (q, h) => [q[0], h + frame.p(0, 0, 0)[1], q[2]];
    quad4(out, face.slot, A, g(A, face.base), g(B, face.base), B, face.tint);
    if (level >= 1) {
      tri(out, 'frame', raise(A, -0.32), raise(C, -0.32), raise(B, -0.32), shadow);
      tri(out, 'frame', raise(A, -0.32), raise(D, -0.32), raise(C, -0.32), shadow);
      quad4(out, 'frame', D, C, raise(C, -0.31), raise(D, -0.31), ice);
    }
    if (widths[level] && (level === 2 || i % 2 === 0)) {
      const foot = edge(A, B, 0.53),
        head = edge(D, C, 0.53);
      const footR = raise(edge(foot, head, 0.09), 0.34),
        headR = raise(edge(foot, head, 0.91), 0.75);
      beam(out, 'roof', footR, headR, widths[level], level === 3 ? 0.7 : 0.46, design.ribColor);
      if (level === 3) beam(out, 'roof', raise(footR, 0.18), raise(headR, 0.21), 0.38, 0.28, ice);
    }
    if (design.rodHeight && level >= 1 && i % (level === 1 ? 2 : 1) === 0) {
      const at = p(edge(a.inner, a.outer, 0.978), design.roofTop(a));
      beam(out, 'frame', at, raise(at, design.rodHeight), level === 3 ? 0.077 : 0.105, 0.105, ice);
    }
  });
}

function concourse(out, frame, sections, design, level) {
  const p = (q, y) => frame.p(q[0], y, q[1]),
    xy = (q) => frame.xy(...q);
  forEachSection(sections, (a, b, i) => {
    const ground = (s) => Math.min(design.apron - 1.07, s.grade, design.streetGrade + 0.15);
    const A = a.outer,
      B = b.outer,
      C = edge(b.inner, b.outer, 0.72),
      D = edge(a.inner, a.outer, 0.72);
    quad4(
      out,
      'concrete',
      p(A, design.apron),
      p(B, design.apron),
      p(C, design.apron),
      p(D, design.apron),
      concrete,
    );
    quad4(
      out,
      'wall',
      p(A, ground(a) - 1.2),
      p(B, ground(b) - 1.2),
      p(B, design.apron),
      p(A, design.apron),
      shadow,
    );
    const facade = wallFace(xy(D), xy(C));
    fbox(
      out,
      'wall',
      facade,
      0,
      facade.length,
      design.apron - 0.32,
      design.gallery.at(-1) + 0.16,
      -0.22,
      0.18,
      design.wall,
    );
    if (level === 0) return;
    for (const y of design.gallery) {
      const dA = edge(a.inner, A, 0.94),
        dB = edge(b.inner, B, 0.94);
      quad4(out, 'concrete', p(dA, y), p(dB, y), p(C, y), p(D, y), concrete);
      quad4(out, 'wall', p(dA, y - 0.62), p(dB, y - 0.62), p(dB, y), p(dA, y), design.wall);
      if (level >= 2)
        fbox(
          out,
          'glass',
          facade,
          facade.length * 0.11,
          facade.length * 0.91,
          y - 1.68,
          y - 0.51,
          0.2,
          0.26,
          glass,
        );
    }
    const lower = p(edge(a.inner, A, 0.92), design.apron - 0.05);
    const top = design.ribs ? design.columnHeight : design.fascia(a).base + 0.27;
    const axle = p(edge(a.inner, A, 0.92), top);
    beam(out, 'wall', lower, axle, design.columnWidth, design.columnWidth, design.wall);
    if (design.ribs) {
      const a1 = p(edge(a.inner, A, 0.974), design.roofTop(a) - 0.31);
      const b1 = p(edge(b.inner, B, 0.974), design.roofTop(b) - 0.31);
      beam(out, 'wall', axle, a1, 0.47, 0.64, design.wall);
      if (level >= 2) beam(out, 'wall', axle, edge(a1, b1, 0.48), 0.53, 0.71, design.wall);
    }
    if (level >= 2 && i % 2 === 0 && design.stairs(a)) {
      const f = wallFace(xy(A), xy(B)),
        n = level === 3 ? 12 : 7;
      for (let i = 0; i < n; i++) {
        const y = mix(ground(a) - 0.2, design.apron + 0.12, (i + 1) / n);
        fbox(
          out,
          'concrete',
          f,
          f.length * 0.1,
          f.length * 0.91,
          ground(a) - 0.49,
          y,
          -(i + 1) * 1.0,
          -i * 1.0 + 0.04,
          concrete,
        );
      }
    }
  });
}

export function drawAthleticsStadium(out, site, design, level) {
  const frame = footballFrame(site),
    mesh = withFootprintCaps(out);
  const fraction = [10, 4, 2, 1][level];
  const sections = site.sections.filter((_, i) => i % fraction === 0);
  const bowl = sections.map((s) => frame.xy(...s.inner));
  markedFootballPitch(out, mesh, frame, { ...site, outline: bowl }, level);
  athletics(out, mesh, frame, site, design, level);
  seatDeck(out, frame, sections, design, level);
  stadiumRoof(out, frame, sections, design, level);
  concourse(out, frame, sections, design, level);
  return { frame, mesh };
}

export const runningTrack = track;
