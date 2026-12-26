/**
 * Museum of Pop Culture (MoPOP, built 2000 as the Experience Music Project), Seattle Center:
 * Frank Gehry's cluster of undulating sheet-metal masses, each on its mapped OSM building part
 * in footprint.json and each in its own skin color: the tall rose-purple Sky Church mass in the
 * middle, sky-blue to the southwest, gold to the southeast, red along 5th Avenue North and
 * silver at the north end, with the Seattle Center Monorail's twin beams running through the
 * building between the blue and gold masses (+X east, +Z south).
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { emitPlaceMaster } from '../../../../../../../../packages/worldgen/scripts/place-master-emitter.mjs';
import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const col = {
  purple: rgb('7e4069'),
  silver: rgb('aeb2b6'),
  gold: rgb('b8924c'),
  red: rgb('a3212b'),
  blue: rgb('6f9ddc'),
  glass: rgb('4a5a66'),
  mullion: rgb('8c9196'),
  portal: rgb('25282c'),
  landing: rgb('b9b3a6'),
  landingWall: rgb('a8a295'),
};
const surfaces = {
  // Tinted sheets carry diffuse color even when the terrain viewer has no sky reflections.
  landing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  steelSkin: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.2 },
  paintSkin: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0 },
  mullion: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2, metallic: 0.25 },
};

const frame = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));
/** The whole (unclipped) mapped piece of a feature, with its ground range. */
function part(id) {
  const feature = frame.features.find((f) => f.id === id);
  const piece = feature.pieces.filter((p) => !p.crossesTileEdge)[0];
  return {
    outline: piece.outline,
    groundMin: Math.min(...piece.groundAtVertices),
    groundMax: Math.max(...piece.groundAtVertices),
    height: feature.height,
  };
}

// ---------------------------------------------------------------- small geometry helpers
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function shoelace(ring) {
  let s = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}
function centroid(ring) {
  let cx = 0,
    cz = 0,
    a = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i],
      q = ring[(i + 1) % ring.length];
    const w = p[0] * q[1] - q[0] * p[1];
    a += w;
    cx += (p[0] + q[0]) * w;
    cz += (p[1] + q[1]) * w;
  }
  return [cx / (3 * a), cz / (3 * a)];
}
/** Resample a closed ring to n points at equal arc length, starting at ring[0]. */
function resample(ring, n) {
  const lengths = [0];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    lengths.push(lengths[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = lengths[ring.length];
  const out = [];
  let seg = 0;
  for (let k = 0; k < n; k++) {
    const s = (total * k) / n;
    while (lengths[seg + 1] < s) seg++;
    const a = ring[seg],
      b = ring[(seg + 1) % ring.length];
    const t = (s - lengths[seg]) / (lengths[seg + 1] - lengths[seg] || 1);
    out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
  }
  return out;
}
const perimeter = (ring) =>
  ring.reduce((sum, p, i) => {
    const q = ring[(i + 1) % ring.length];
    return sum + Math.hypot(q[0] - p[0], q[1] - p[1]);
  }, 0);
/** One step of discrete curve-shortening: every point moves toward its neighbours' midpoint. */
const relax = (ring, lambda) =>
  ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    return [p[0] + lambda * ((a[0] + b[0]) / 2 - p[0]), p[1] + lambda * ((a[1] + b[1]) / 2 - p[1])];
  });
/** Outward unit normals of a ring ordered as outwardRing() orders it. */
const normals = (ring) =>
  ring.map((_, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    return [-dz / len, dx / len];
  });
/** Triangle that skips slivers the Float32 validation would reject. */
function face(out, slot, a, b, c, color) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (Math.hypot(...n) < 2e-3) return;
  tri(out, slot, a, b, c, color);
}

/**
 * Two approximate glazed doors in the northwest shell, centred on ODbL entrance nodes
 * 1735589670 and 11099857318. The shared sill is +2.35 m from the local 1 m USGS survey.
 * Divide only triangles crossing the door limits and assign glass in the enclosed rectangle.
 */
const plazaDoor = { x: -32.5, zMin: -22.45, zMax: -17.75, sill: 2.35, head: 5.05 };

function splitFace(points, distance) {
  const inside = [];
  const outside = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const da = distance(a);
    const db = distance(b);
    if (da >= 0) inside.push(a);
    if (da <= 0) outside.push(a);
    if (da * db < 0) {
      const t = da / (da - db);
      const cut = a.map((axis, j) => lerp(axis, b[j], t));
      inside.push(cut);
      outside.push(cut);
    }
  }
  return [inside, outside];
}

function plazaDoorFace(out, slot, a, b, c, color) {
  const {x, zMin, zMax, sill, head} = plazaDoor;
  let remainder = [a, b, c];
  const planes = [
    (p) => x - p[0], (p) => p[2] - zMin, (p) => zMax - p[2],
    (p) => p[1] - sill, (p) => head - p[1],
  ];
  // Keep exact vertices and smoothing on every source triangle outside the doorway.
  if (planes.some((distance) => remainder.every((p) => distance(p) <= 0))) {
    face(out, slot, a, b, c, color);
    return;
  }
  const fragments = [];
  for (const plane of planes) {
    const [inner, outer] = splitFace(remainder, plane);
    fragments.push(outer);
    remainder = inner;
    if (remainder.length < 3) {
      face(out, slot, a, b, c, color);
      return;
    }
  }
  const emit = (points, surface, tint) => {
    for (let i = 1; i + 1 < points.length; i++) face(out, surface, points[0], points[i], points[i + 1], tint);
  };
  for (const polygon of fragments) emit(polygon, slot, color);
  // Mid-door panel divider and reflective lower leaves are simplified; no brand or signage.
  const [north, joint, south] = [ -22.45, -20.1, -17.75 ];
  const boundaries = [north + .09, joint - .055, joint + .055, south - .09];
  let panel = remainder;
  for (const [index, z] of boundaries.entries()) {
    const [next, strip] = splitFace(panel, (p) => p[2] - z);
    const frame = index % 2 === 0;
    emit(strip, frame ? 'mullion' : 'glass', frame ? col.mullion : col.glass);
    panel = next;
  }
  emit(panel, 'mullion', col.mullion);
}

// ---------------------------------------------------------------- the sheet-metal masses
/**
 * A curved shell over a mapped outline: rings shrink by curve-shortening (rounding first, then
 * contracting) under a superellipse height profile, bulge out over the ground storey, lean, ripple
 * around the plan and carry crown waves; the top closes on an apex. Returns the base ring.
 */
function shell(out, outline, o, detail) {
  const n = Math.max(40, Math.min(76, Math.round(perimeter(outline) / 2)));
  let ring = resample(outwardRing(outline), n);
  for (let k = 0; k < 3; k++) ring = relax(ring, 0.4);
  const base = ring;
  const area0 = Math.abs(shoelace(ring));
  const radius0 = Math.sqrt(area0 / Math.PI);
  const c0 = centroid(ring);
  const height = o.yTop - o.yBase;
  const us = [0, 0.2, 0.36, 0.5, 0.61, 0.7, 0.78, 0.845, 0.9, 0.94, 0.968, 0.986, 0.997];
  // A guideway mouth holds the skin plumb up to its head: add a ring row there.
  if (o.hold) us.push((o.hold - o.yBase) / height);
  us.sort((a, b) => a - b);
  const rings = [];
  let work = ring;
  for (const u of us) {
    const target = area0 * Math.pow(1 - Math.pow(u, o.p), 2 / o.p) * (1 - (o.taper ?? 0) * u);
    let guard = 0;
    while (Math.abs(shoelace(work)) > target && guard++ < 20000) work = relax(work, 0.5);
    rings.push({ u, ring: work });
  }
  // Crown shaping: travelling waves and a tilt that lifts one side of the roll-over.
  const crown = (x, z, u) => {
    let dy = 0;
    for (const w of o.waves ?? [])
      dy +=
        w.amp *
        Math.sin(w.freq * (x * w.dir[0] + z * w.dir[1]) + w.phase) *
        smoothstep(w.from ?? 0.45, 1, u);
    if (o.tilt)
      dy +=
        ((o.tilt.amp * ((x - c0[0]) * o.tilt.dir[0] + (z - c0[1]) * o.tilt.dir[1])) / radius0) *
        smoothstep(0.35, 1, u);
    return dy;
  };
  // Portals keep the skin plumb on the mapped line so the guideway mouths sit flush.
  const calm = base.map((p) =>
    (o.pinch ?? []).reduce(
      (f, [x, z, r]) => Math.min(f, smoothstep(0.55 * r, r, Math.hypot(p[0] - x, p[1] - z))),
      1,
    ),
  );
  const layers = rings.map(({ u, ring: r }) => {
    const ns = normals(r);
    const swell =
      (o.bulge ?? 0) * smoothstep(0.12, 0.5, u) * (1 - smoothstep(0.72, 1, u)) +
      (o.flare ?? 0) * smoothstep(0.3, 0.8, u) * (1 - smoothstep(0.85, 1, u));
    const lean = [(o.lean?.[0] ?? 0) * u * u, (o.lean?.[1] ?? 0) * u * u];
    return r.map((p, i) => {
      const ripple =
        (o.ripple?.amp ?? 0) *
        Math.sin((2 * Math.PI * (o.ripple?.lobes ?? 3) * i) / n + (o.ripple?.phase ?? 0)) *
        smoothstep(0.1, 0.45, u);
      const f = u < 0.75 ? calm[i] : lerp(calm[i], 1, smoothstep(0.75, 0.95, u));
      const d = (swell + ripple) * f;
      const x = p[0] + ns[i][0] * d + lean[0] * f,
        z = p[1] + ns[i][1] * d + lean[1] * f;
      const y = o.yBase + height * u + crown(x, z, u);
      // Near a mouth the skin stays on the mapped line up to the mouth head, then rolls over.
      const held = o.hold ? (1 - calm[i]) * (1 - smoothstep(o.hold, o.hold + 3, y)) : 0;
      return [lerp(x, base[i][0], held), y, lerp(z, base[i][1], held)];
    });
  });
  const skyline = detail === 'skyline';
  const district = detail === 'district';
  const count = skyline ? 14 : district ? Math.round(n * 0.54) : n;
  const visibleLevels = skyline ? [0, 0.5, 0.845, 0.997] : [0, 0.2, 0.5, 0.7, 0.845, 0.94, 0.997];
  if (skyline && o.waves?.length > 1) visibleLevels.push(0.94);
  // Keep the same crown and base points, and the extra row bracing each beam portal.
  const levels = skyline || district
    ? layers.filter((_, index) => visibleLevels.includes(rings[index].u) || (o.hold && rings[index].u === (o.hold - o.yBase) / height))
    : layers;
  const indices = Array.from({ length: count }, (_, i) => Math.floor((i * n) / count));
  const panel = o.plazaDoors ? plazaDoorFace : face;
  for (let j = 0; j + 1 < levels.length; j++) {
    const lo = levels[j];
    const hi = levels[j + 1];
    for (let i = 0; i < count; i++) {
      const a = indices[i];
      const b = indices[(i + 1) % count];
      panel(out, o.surface, lo[a], lo[b], hi[b], o.color);
      panel(out, o.surface, lo[a], hi[b], hi[a], o.color);
    }
  }
  const top = layers.at(-1);
  const c = centroid(top.map((p) => [p[0], p[2]]));
  const apex = [c[0], o.yTop + crown(c[0], c[1], 1), c[1]];
  for (let i = 0; i < count; i++)
    face(out, o.surface, top[indices[i]], top[indices[(i + 1) % count]], apex, o.color);
  return skyline || district ? indices.map((index) => base[index]) : base;
}

/** Storefront glazing just proud of the vertical base of a shell, inside the given boxes. */
function glazing(out, ring, zones, y0, y1, trim) {
  const n = ring.length;
  const ns = normals(ring);
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (
      !zones.some(
        ([x0, z0, x1, z1]) => mid[0] >= x0 && mid[0] <= x1 && mid[1] >= z0 && mid[1] <= z1,
      )
    )
      continue;
    const na = ns[i],
      nb = ns[(i + 1) % n];
    const pa = [a[0] + na[0] * 0.12, a[1] + na[1] * 0.12],
      pb = [b[0] + nb[0] * 0.12, b[1] + nb[1] * 0.12];
    quad4(
      out,
      'glass',
      [pa[0], y0, pa[1]],
      [pb[0], y0, pb[1]],
      [pb[0], y1, pb[1]],
      [pa[0], y1, pa[1]],
      col.glass,
    );
    if (!trim) continue;
    // Mullion at each panel joint and a head rail.
    const F = facade(pa, [pb[0] - pa[0], pb[1] - pa[1]]);
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    fbox(out, 'mullion', F, -0.08, 0.08, y0, y1, 0, 0.12, col.mullion);
    fbox(out, 'mullion', F, 0, len, y1 - 0.25, y1 + 0.1, 0, 0.16, col.mullion);
  }
}

/** Guideway mouth: a dark opening just proud of the held, plumb skin, with a slim head rail. */
function mouth(out, ring, m, trim) {
  const n = ring.length;
  const ns = normals(ring);
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n];
    if (Math.hypot((a[0] + b[0]) / 2 - m.c[0], (a[1] + b[1]) / 2 - m.c[1]) > m.hw) continue;
    const na = ns[i],
      nb = ns[(i + 1) % n];
    const pa = [a[0] + na[0] * 0.14, a[1] + na[1] * 0.14],
      pb = [b[0] + nb[0] * 0.14, b[1] + nb[1] * 0.14];
    quad4(
      out,
      'glass',
      [pa[0], m.y0, pa[1]],
      [pb[0], m.y0, pb[1]],
      [pb[0], m.y1, pb[1]],
      [pa[0], m.y1, pa[1]],
      col.portal,
    );
    if (!trim) continue;
    const F = facade(pa, [pb[0] - pa[0], pb[1] - pa[1]]);
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    fbox(out, 'mullion', F, -0.05, len + 0.05, m.y1, m.y1 + 0.4, 0, 0.25, col.mullion);
  }
}

// Portal wall lines and the skin pinches that keep them plumb.
const westPortal = { pinch: [-31, 23.5, 11], mouth: { c: [-31, 23.5], hw: 5, y0: 7.2, y1: 13.6 } };
const eastPortal = { pinch: [18, 48.6, 11], mouth: { c: [18, 48.6], hw: 5.4, y0: 7.2, y1: 13.6 } };

// ---------------------------------------------------------------- the building
function building(out, detail) {
  const loft = (outline, shape) => shell(out, outline, shape, detail);
  const purple = part('35185906997820');
  const silverWest = part('35185906997821');
  const silverNorth = part('35185906997822');
  const blue = part('35185906997823');
  const red = part('35185906997824');
  const redWedge = part('35185906997825');
  const gold = part('35185906997826');

  // Sky Church: the tallest mass, its crown 85 ft above the Seattle Center entrance level,
  // leaning in over the middle of the cluster (mapped roof:shape=pyramidal).
  const skyChurch = loft(purple.outline, {
    surface: 'steelSkin',
    color: col.purple,
    yBase: purple.groundMin - 1,
    yTop: 26.5,
    p: 2.0,
    taper: 0.45,
    bulge: 1.6,
    lean: [4.5, -2.2],
    ripple: { amp: 0.9, lobes: 3, phase: 0.7 },
    tilt: { amp: 2.5, dir: [0.8, -0.6] },
    waves: [{ amp: 1.0, freq: 0.32, dir: [0.8, 0.6], phase: 0.4 }],
  });
  // Silver at the northwest corner rolls up toward Harrison Street.
  loft(silverWest.outline, {
    surface: 'steelSkin',
    color: col.silver,
    plazaDoors: true,
    yBase: silverWest.groundMin - 1,
    yTop: silverWest.groundMin + silverWest.height - 0.5,
    p: 2.8,
    bulge: 1.4,
    lean: [-3.6, -3.0],
    ripple: { amp: 1.1, lobes: 4, phase: 2.1 },
    tilt: { amp: 4.0, dir: [-0.6, -0.8] },
    waves: [{ amp: 1.3, freq: 0.42, dir: [1, 0.25], phase: 1.2 }],
  });
  // The north mass rises in a run of silver waves (mapped roof:shape=sawtooth).
  loft(silverNorth.outline, {
    surface: 'steelSkin',
    color: col.silver,
    yBase: silverNorth.groundMin - 1,
    yTop: silverNorth.groundMin + silverNorth.height,
    p: 3.4,
    bulge: 1.6,
    lean: [2.0, -3.6],
    ripple: { amp: 1.3, lobes: 5, phase: 0.3 },
    waves: [
      { amp: 2.8, freq: 0.6, dir: [0.94, 0.34], phase: 0.5, from: 0.3 },
      { amp: 0.8, freq: 0.3, dir: [-0.3, 0.95], phase: 1.9 },
    ],
  });
  // Sky blue facing the Space Needle, overhanging its southwest side; the guideways leave
  // through its west wall.
  const blueBase = loft(blue.outline, {
    surface: 'paintSkin',
    color: col.blue,
    yBase: blue.groundMin - 1,
    yTop: blue.groundMin + blue.height,
    p: 2.5,
    bulge: 1.5,
    lean: [-3.4, 3.6],
    ripple: { amp: 1.0, lobes: 3, phase: 1.4 },
    tilt: { amp: 3.6, dir: [-0.6, 0.8] },
    waves: [{ amp: 0.9, freq: 0.36, dir: [0.6, -0.8], phase: 0.2 }],
    pinch: [westPortal.pinch],
    hold: westPortal.mouth.y1 + 0.6,
  });
  // Red along 5th Avenue North: a butterfly crown (mapped roof:shape=butterfly) leaning out
  // over the sidewalk.
  const redBase = loft(red.outline, {
    surface: 'paintSkin',
    color: col.red,
    yBase: red.groundMin - 1,
    yTop: red.groundMin + red.height,
    p: 3.0,
    bulge: 1.3,
    lean: [4.2, 0.6],
    ripple: { amp: 1.0, lobes: 4, phase: 2.6 },
    waves: [{ amp: -3.2, freq: 0.16, dir: [0.2, 0.98], phase: 1.75 }],
  });
  loft(redWedge.outline, {
    surface: 'paintSkin',
    color: col.red,
    yBase: redWedge.groundMin - 1,
    yTop: redWedge.groundMin + redWedge.height,
    p: 2.4,
    bulge: 0.6,
    lean: [0.6, 0.6],
  });
  // Gold sweeps down toward the southeast corner, over the guideways' east mouth.
  const goldBase = loft(gold.outline, {
    surface: 'steelSkin',
    color: col.gold,
    yBase: gold.groundMin - 1,
    yTop: gold.groundMin + gold.height + 2,
    p: 2.6,
    bulge: 1.6,
    lean: [2.6, 3.2],
    ripple: { amp: 1.2, lobes: 4, phase: 0.9 },
    tilt: { amp: -4.5, dir: [0.6, 0.8] },
    waves: [{ amp: 1.1, freq: 0.3, dir: [0.7, 0.7], phase: 2.2 }],
    pinch: [eastPortal.pinch],
    hold: eastPortal.mouth.y1 + 0.6,
  });

  // Entrances: the Seattle Center (west) doors under the Sky Church and silver masses, and the
  // 5th Avenue North doors under the red and gold.
  const trim = detail === 'closeup';
  glazing(out, skyChurch, [[-40, -16, -24, 16]], purple.groundMax - 0.5, purple.groundMax + 4.2, trim);
  glazing(out, redBase, [[29, -12, 40, 8]], red.groundMax - 0.6, red.groundMax + 3.8, trim);
  glazing(out, goldBase, [[22, 8, 40, 30]], -0.2, 3.9, trim);
  mouth(out, blueBase, westPortal.mouth, trim);
  mouth(out, goldBase, eastPortal.mouth, trim);
  glazing(out, blueBase, [[-34, 26, -26, 50]], blue.groundMax - 0.4, blue.groundMax + 3.6, trim);
}

/**
 * Approximate west-entrance paving and its mapped seven-step connector.
 * Local points follow ODbL ways 1196116722, 1196116728 and the layer -1 entrance footway.
 * The separate flatter approach and 33-step northern stair remain native context.
 * The 1 m USGS profiles constrain the landing and total west step rise, while nominal lateral
 * edges and softened stair nosings approximate the continuous exterior in both Earth tiers.
 */
function westLanding(out, detail) {
  const sill = 2.35;
  const stairRise = 1.406;
  const toe = [-46.86, -12.71];
  const head = [-43.26, -12.66];
  const length = Math.hypot(head[0] - toe[0], head[1] - toe[1]);
  const axis = [(head[0] - toe[0]) / length, (head[1] - toe[1]) / length];
  const width = 2.4;
  const foundation = -2.35;
  const section = (s, y) => {
    const x = toe[0] + s * axis[0], z = toe[1] + s * axis[1];
    return [
      [x + axis[1] * width / 2, y, z - axis[0] * width / 2],
      [x - axis[1] * width / 2, y, z + axis[0] * width / 2],
    ];
  };
  const at = (p, y) => [p[0], y, p[2]];
  const band = ([a,b], [c,d]) => {
    quad4(out, 'landing', a, b, d, c, col.landing);
    quad4(out, 'landing', a, c, at(c,foundation), at(a,foundation), col.landingWall);
    quad4(out, 'landing', b, at(b,foundation), at(d,foundation), d, col.landingWall);
    quad4(out, 'landing', at(a,foundation), at(c,foundation), at(d,foundation), at(b,foundation), col.landingWall);
  };
  const cap = ([a,b], east) => {
    const corners = [a, at(a,foundation), at(b,foundation), b];
    if (east) corners.reverse();
    quad4(out, 'landing', ...corners, col.landingWall);
  };

  // The low edge extends 0.85 m into the measured paved apron. Its base is fully supported
  // below both native terrain meshes, while the top rises smoothly into the first tread.
  const apronTop = sill - stairRise;
  const toePad = section(-0.85, apronTop - 0.045);
  const start = section(0, apronTop);
  cap(toePad, false);
  band(toePad, start);
  let last = start;
  if (detail !== 'skyline') {
    for (let step = 0; step < 7; step++) {
      const station = step * length / 7;
      const floor = apronTop + step * stairRise / 7;
      const toe = section(station + 0.07, floor);
      const nose = section(station + 0.07, floor + 0.05);
      const tread = section(station + 0.32, floor + stairRise / 7);
      band(last, toe);
      quad4(out, 'landing', toe[0], toe[1], nose[1], nose[0], col.landingWall);
      band(nose, tread);
      last = tread;
    }
  }
  const top = section(length, sill);
  band(last, top);

  // The upper strip passes through the ODbL diagonal pavement junction, widens into the
  // door landing and terminates just inside the nominal façade. Its edge near the maze
  // remains within the MoPOP approach and outside the independent playground.
  const landing = [
    top,
    [[-41.1,sill,-16.85],[-41.1,sill,-14.16]],
    [[-39.25,sill,-21.3],[-39.25,sill,-16.5]],
    [[-37.9,sill,-23.1],[-37.9,sill,-17.35]],
    [[-36.05,sill,-23.1],[-36.0,sill,-17.35]],
  ];
  for (let i = 1; i < landing.length; i++) band(landing[i - 1], landing[i]);
  cap(landing.at(-1),true);
  if (detail !== 'skyline') westLandingHandrails(out, [start, ...landing]);
}

/** Simple metal handrails flag the mapped west connector; exact post locations are approximate. */
function westLandingHandrails(out, sections) {
  const width = 0.06;
  for (const side of [0, 1]) {
    const path = sections.map(section => section[side].map((value, axis) =>
      lerp(value, section[1 - side][axis], 0.075)));
    const strip = path.map(([x, y, z], index) => {
      const preceding = path[Math.max(0, index - 1)];
      const following = path[Math.min(path.length - 1, index + 1)];
      const offsetX = following[2] - preceding[2];
      const offsetZ = preceding[0] - following[0];
      const distance = Math.hypot(offsetX, offsetZ);
      const dx = (offsetX * width) / (2 * distance);
      const dz = (offsetZ * width) / (2 * distance);
      return [
        [x + dx, y + 0.98, z + dz], [x - dx, y + 0.98, z - dz],
        [x - dx, y + 1.04, z - dz], [x + dx, y + 1.04, z + dz],
      ];
    });
    for (let i = 1; i < strip.length; i++) {
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4;
        quad4(out, 'mullion', strip[i - 1][j], strip[i][j], strip[i][k], strip[i - 1][k], col.mullion);
      }
    }
    quad4(out, 'mullion', ...strip[0], col.mullion);
    quad4(out, 'mullion', ...strip.at(-1).toReversed(), col.mullion);
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1], q = path[i];
      const run = Math.hypot(q[0] - p[0], q[2] - p[2]);
      const steps = Math.ceil(run / 1.75);
      for (let j = 0; j < steps; j++) {
        const [x, y, z] = p.map((v, axis) => lerp(v, q[axis], j / steps));
        const F = facade([x, z], [1, 0]);
        fbox(out, 'mullion', F, -0.03, 0.03, y - 0.13, y + 0.982, -0.03, 0.03, col.mullion);
      }
    }
  }
}

function build(out, detail) {
  building(out, detail);
  westLanding(out, detail);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await emitPlaceMaster({
  generator: import.meta.url,
  planId: 'A05',
  title: 'Museum of Pop Culture, Seattle',
  wikidataId: 'Q1384356',
  brief:
    "Frank Gehry's 2000 Museum of Pop Culture (built as the Experience Music Project): a cluster of undulating sheet-metal masses on the mapped building parts, each clad in its own color of stainless steel or painted aluminum shingles: the tall rose-purple Sky Church crown in the middle, sky blue to the southwest, gold to the southeast, red along 5th Avenue North and rippling silver at the north end; passage mouths between the blue and gold masses receive the native Seattle Center Monorail guideways; glazed entrances on the Seattle Center and 5th Avenue sides.",
  surfaces,
  smooth: { steelSkin: 50, paintSkin: 50 },
  build: (out) => build(out, 'closeup'),
  runtimeLodOverlay: {
    module: 'generate-museum-of-pop-culture.mjs',
    export: 'buildSkyline',
    errorMeters: 4.5,
    authoredLevels: { district: { export: 'buildDistrict', errorMeters: 1.5 } },
  },
  dimensions: [
    {
      fact: 'Plan: the mapped OSM building 35184533676574 (way 161587742, MoPOP) and its seven parts 35185906997820-35185906997826; each part is one colored mass',
      source: 'footprint.json',
    },
    {
      fact: 'Part colors as mapped: 1534908988 maroon (h 22, tallest, the purple Sky Church crown), 1534908989 and 1534908990 silver (h 20), 1534908991 #6495ED blue (h 20), 1534908992 and 1534908993 red (h 19, 18), 1534908994 gold (h 19)',
      source: 'https://www.openstreetmap.org/way/1534908988',
    },
    {
      fact: '140,000 sq ft on a 35,000 sq ft footprint; highest point 85 ft at the Sky Church; widest 210 ft at W Harrison St; 360 ft long on 5th Ave N; about 3,000 panels of 21,000 stainless steel and painted aluminum shingles',
      source: 'https://www.mopop.org/building',
    },
    {
      fact: 'Purple, gold and silver skins are stainless steel; red and blue skins are painted aluminum; curved steel ribs carry the skin',
      source: 'https://special.seattletimes.com/o/special/emp/bldg/cons20.html',
    },
    {
      fact: 'The Sky Church is the purple-skinned central tower',
      source: 'https://www.thestranger.com/news/its-a-bird-its-a-plane-4134/',
    },
    {
      fact: 'Monorail guideways: OSM ways 505897789 and 916411048 (tunnel=building_passage) through the building; beams 3 ft wide by 5 ft deep, about 20 ft clear underneath',
      source: 'https://en.wikipedia.org/wiki/Seattle_Center_Monorail',
    },
  ],
  limitations: [
    'Each mass is a smooth lofted shell over its mapped outline with an estimated profile, lean and crown ripple; the real crumpled folds, fins and shingle courses are not modelled, and crown heights follow the mapped part heights above local ground (the Sky Church crown is set to the published 85 ft).',
    'Colors are the mapped part colors matched to published finishes; the iridescent shift of the stainless skins is a single tint per mass.',
    'The paired monorail mouths mark the mapped building passage. In geographic use, the existing native mapped guideways and their station-controlled profile supply the tracks and columns.',
    'The two Seattle Center entrance leaves use a local surveyed sill and simplified glazing. The supported exterior landing follows the mapped diagonal approach and seven-step west connector. The mapped handrail is represented by plain metal bars. Canopies and interior spaces remain approximate.',
  ],
});
