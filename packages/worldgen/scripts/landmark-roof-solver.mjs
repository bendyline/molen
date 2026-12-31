/**
 * Roofs over any simple footprint, by shrinking its outline (a weighted straight skeleton).
 *
 * Every wall line moves inward at the speed of its weight; the surface it sweeps is that wall's roof
 * slope, and the traces of the corners are the hips, valleys and ridges. A wall with weight 0 stays
 * where it is, which makes a gable: its two neighbours meet above it. The result is a set of planar
 * faces in (s, t): s meters along the wall, t meters of travel. `roofFaces` turns t into height with
 * any profile, so one solution serves a plain hip, a mansard, a gambrel, a bell-cast eave or a roof
 * cut off by a flat deck.
 *
 * Footprints are rings of [x, z] in the order of outwardRing() in place-recipe-kit.mjs. Mapped
 * outlines are full of near-parallel walls and corners that arrive together, so the answer is checked
 * (the faces must cover the plan exactly) and tried again with the walls nudged by a hair; a plan
 * that still fails returns undefined and the caller draws a flat roof.
 */
import './install-deterministic-math.mjs';

const EPS = 1e-7;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

/** Signed area in the solver's plane (x, −z): positive for an outward ring. */
export function planArea(ring) {
  let sum = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    sum += -a[0] * b[1] + b[0] * a[1];
  }
  return sum / 2;
}

/** Drop repeated points and corners that bend less than `tolerance` meters off the line. */
export function tidyRing(ring, tolerance = 0.06) {
  let r = ring.map((p) => [p[0], p[1]]);
  if (r.length > 1 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 1e-6) r.pop();
  for (let changed = true; changed && r.length > 3; ) {
    changed = false;
    for (let i = 0; i < r.length && r.length > 3; i++) {
      const a = r[(i + r.length - 1) % r.length],
        b = r[i],
        c = r[(i + 1) % r.length];
      const ac = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const off =
        ac < 1e-6
          ? 0
          : Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / ac;
      const short = Math.hypot(b[0] - a[0], b[1] - a[1]) < tolerance;
      if (off < tolerance || short) {
        r = r.filter((_, k) => k !== i);
        changed = true;
        i--;
      }
    }
  }
  return r;
}

/** The corner between two moving lines: where it is at time t, as p + v·t. */
function corner(a, b, near) {
  const det = a.n[0] * b.n[1] - a.n[1] * b.n[0];
  if (Math.abs(det) < 1e-6) {
    const w = (a.w + b.w) / 2;
    const at0 = [near.p[0] - a.n[0] * w * near.t, near.p[1] - a.n[1] * w * near.t];
    return { p: at0, v: [a.n[0] * w, a.n[1] * w] };
  }
  const solve = (ca, cb) => [(ca * b.n[1] - cb * a.n[1]) / det, (a.n[0] * cb - b.n[0] * ca) / det];
  return { p: solve(a.c, b.c), v: solve(a.w, b.w) };
}

const where = (vertex, t) => [vertex.p[0] + vertex.v[0] * t, vertex.p[1] + vertex.v[1] * t];

function solve(rings, weights) {
  const lines = [];
  const loops = [];
  for (const ring of rings) {
    const first = lines.length,
      m = ring.length;
    const pts = ring.map(([x, z]) => [x, -z]);
    for (let i = 0; i < m; i++) {
      const a = pts[i],
        b = pts[(i + 1) % m],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        n = [-d[1], d[0]];
      lines.push({ d, n, c: dot(n, a), w: weights[lines.length] ?? 1, s0: dot(d, a), a, b });
    }
    const loop = [];
    for (let i = 0; i < m; i++) {
      const into = first + ((i + m - 1) % m),
        from = first + i;
      loop.push(vertex(into, from, pts[i], 0));
    }
    for (let i = 0; i < m; i++) {
      const next = loop[(i + 1) % m];
      loop[i].seg = { line: loop[i].from, left: [[pts[i], 0]], right: [[next.at, 0]] };
    }
    loops.push(loop);
  }
  const faces = [];
  function vertex(into, from, p, t) {
    const { p: q, v } = corner(lines[into], lines[from], { p, t });
    // Trust the event's own point: long thin corners amplify the lines' rounding.
    return { into, from, p: q, v, at: p, born: t };
  }
  const close = (seg) => {
    const points = [...seg.right, ...seg.left.slice().reverse()];
    const line = lines[seg.line];
    const local = [];
    for (const [p, t] of points) {
      const q = [dot(line.d, p) - line.s0, t];
      const last = local.at(-1);
      if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 1e-5) local.push(q);
    }
    while (
      local.length > 1 &&
      Math.hypot(local[0][0] - local.at(-1)[0], local[0][1] - local.at(-1)[1]) < 1e-5
    )
      local.pop();
    if (local.length >= 3) faces.push({ edge: seg.line, points: local });
  };
  let now = 0;
  for (let guard = 0; loops.length && guard < 4000; guard++) {
    let best;
    for (const loop of loops) {
      const m = loop.length;
      for (let i = 0; i < m; i++) {
        const a = loop[i],
          b = loop[(i + 1) % m],
          line = lines[a.from];
        const pa = where(a, now),
          pb = where(b, now);
        const length = dot(line.d, pb) - dot(line.d, pa),
          rate = dot(line.d, b.v) - dot(line.d, a.v);
        if (rate < -EPS || length < 1e-6) {
          const t = length < 1e-6 ? now : now + length / -rate;
          if (!best || t < best.t - 1e-9) best = { t, kind: 'edge', loop, i };
        }
      }
      for (let i = 0; i < m; i++) {
        const a = loop[i],
          into = lines[a.into],
          from = lines[a.from];
        // Only a corner that points into the plan can cut a loop in two.
        if (into.d[0] * from.d[1] - into.d[1] * from.d[0] > -1e-6) continue;
        for (let k = 0; k < m; k++) {
          const x = loop[k],
            y = loop[(k + 1) % m];
          if (x === a || y === a) continue;
          const line = lines[x.from];
          const closing = line.w - dot(line.n, a.v);
          if (closing < EPS) continue;
          const gap = dot(line.n, a.p) - line.c;
          const t = gap / closing;
          if (!(t >= now - 1e-7) || (best && t >= best.t - 1e-9)) continue;
          const s = dot(line.d, where(a, t));
          if (s < dot(line.d, where(x, t)) - 1e-6 || s > dot(line.d, where(y, t)) + 1e-6) continue;
          best = { t: Math.max(t, now), kind: 'split', loop, i, k };
        }
      }
    }
    if (!best) return undefined;
    now = best.t;
    const { loop } = best;
    const m = loop.length;
    if (best.kind === 'edge') {
      const a = loop[best.i],
        b = loop[(best.i + 1) % m],
        prev = loop[(best.i + m - 1) % m],
        next = loop[(best.i + 2) % m];
      const pa = where(a, now),
        pb = where(b, now),
        p = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];
      a.seg.left.push([p, now]);
      close(a.seg);
      if (m <= 3) {
        // The last three walls meet in one point.
        prev.seg.right.push([p, now]);
        b.seg.left.push([p, now]);
        if (m === 3) {
          const q = where(next, now);
          b.seg.right.push([q, now]);
          next.seg.left.push([q, now]);
          close(b.seg);
          if (next !== prev || next.seg !== b.seg) close(next.seg);
        }
        loops.splice(loops.indexOf(loop), 1);
        continue;
      }
      const c = vertex(a.into, b.from, p, now);
      prev.seg.right.push([p, now]);
      c.seg = b.seg;
      c.seg.left.push([p, now]);
      const rest = [];
      for (let j = 0; j < m; j++) {
        const v = loop[(best.i + 2 + j) % m];
        if (v !== a && v !== b) rest.push(v);
      }
      rest.push(c);
      loops[loops.indexOf(loop)] = rest;
      if (rest.length === 2) {
        const [u, v] = rest,
          pu = where(u, now),
          pv = where(v, now);
        u.seg.right.push([pv, now]);
        u.seg.left.push([pu, now]);
        v.seg.left.push([pv, now]);
        v.seg.right.push([pu, now]);
        close(u.seg);
        close(v.seg);
        loops.splice(loops.indexOf(rest), 1);
      }
      continue;
    }
    const a = loop[best.i],
      x = loop[best.k],
      y = loop[(best.k + 1) % m],
      p = where(a, now);
    const prev = loop[(best.i + m - 1) % m];
    prev.seg.right.push([p, now]);
    a.seg.left.push([p, now]);
    const px = where(x, now),
      py = where(y, now),
      hit = x.seg;
    hit.left.push([px, now], [p, now]);
    hit.right.push([py, now]);
    close(hit);
    const v1 = vertex(a.into, x.from, p, now),
      v2 = vertex(x.from, a.from, p, now);
    v1.seg = { line: x.from, left: [[p, now]], right: [[py, now]] };
    v2.seg = a.seg;
    x.seg = { line: x.from, left: [[px, now]], right: [[p, now]] };
    // y … prev, v1   and   a.next … x, v2
    const one = [],
      two = [];
    for (let j = (best.k + 1) % m; j !== best.i; j = (j + 1) % m) one.push(loop[j]);
    one.push(v1);
    for (let j = (best.i + 1) % m; j !== (best.k + 1) % m; j = (j + 1) % m) two.push(loop[j]);
    two.push(v2);
    const at = loops.indexOf(loop);
    loops.splice(at, 1);
    for (const part of [one, two]) {
      if (part.length >= 3) loops.push(part);
      else if (part.length === 2) {
        const [u, v] = part,
          pu = where(u, now),
          pv = where(v, now);
        u.seg.left.push([pu, now]);
        u.seg.right.push([pv, now]);
        v.seg.left.push([pv, now]);
        v.seg.right.push([pu, now]);
        close(u.seg);
        close(v.seg);
      }
    }
  }
  return loops.length ? undefined : { faces, lines };
}

const polyArea = (pts) => {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    sum += a[0] * b[1] - b[0] * a[1];
  }
  return sum / 2;
};

/**
 * The faces of the roof over `rings` (an outward outline and, reversed, its courtyards), each
 * `{ edge, points: [[s, t], …] }` counterclockwise seen from outside, with the wall lines. Weights
 * count the walls of all rings in order: 1 slopes, 0 stands as a gable. Undefined when no attempt
 * covers the plan.
 */
export function solveRoof(rings, weights = []) {
  const plan = Math.abs(rings.reduce((sum, ring) => sum + planArea(ring), 0));
  for (let attempt = 0; attempt < 7; attempt++) {
    const nudged = rings.map((ring, r) =>
      ring.map(([x, z], i) => {
        const k = attempt * 0.0016 * (1 + r);
        return [
          x + k * Math.sin(12.9 * i + 4.1 * attempt),
          z + k * Math.cos(7.3 * i + 2.7 * attempt),
        ];
      }),
    );
    let result;
    try {
      result = solve(nudged, weights);
    } catch {
      result = undefined;
    }
    if (!result) continue;
    let covered = 0,
      bad = false;
    for (const face of result.faces) {
      if (face.points.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) bad = true;
      const a = polyArea(face.points);
      if (a < -0.05) bad = true;
      covered += a * result.lines[face.edge].w;
    }
    if (!bad && Math.abs(covered - plan) < Math.max(0.3, plan * 0.004)) return result;
  }
  return undefined;
}

/** The part of a polygon in (s, t) between two values of t. */
function band(points, t0, t1) {
  const cut = (pts, limit, keepAbove) => {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      const ia = keepAbove ? a[1] >= limit : a[1] <= limit,
        ib = keepAbove ? b[1] >= limit : b[1] <= limit;
      if (ia) out.push(a);
      if (ia !== ib) {
        const k = (limit - a[1]) / (b[1] - a[1]);
        out.push([a[0] + k * (b[0] - a[0]), limit]);
      }
    }
    return out;
  };
  const low = t0 > -Infinity ? cut(points, t0, true) : points;
  return Number.isFinite(t1) ? cut(low, t1, false) : low;
}

/** Ear clipping for the small simple polygons above; returns index triples. */
export function triangulate(points) {
  const index = points.map((_, i) => i),
    out = [];
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = points.length * points.length + 8;
  while (index.length > 3 && guard-- > 0) {
    let best = -1,
      quality = -Infinity;
    for (let i = 0; i < index.length; i++) {
      const [ia, ib, ic] = [
        index[(i + index.length - 1) % index.length],
        index[i],
        index[(i + 1) % index.length],
      ];
      const a = points[ia],
        b = points[ib],
        c = points[ic],
        q = area(a, b, c);
      if (q <= 1e-10) continue;
      const blocked = index.some((k) => {
        if (k === ia || k === ib || k === ic) return false;
        const p = points[k];
        return area(a, b, p) > -1e-9 && area(b, c, p) > -1e-9 && area(c, a, p) > -1e-9;
      });
      if (blocked) continue;
      const longest = Math.max(
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        Math.hypot(c[0] - b[0], c[1] - b[1]),
        Math.hypot(a[0] - c[0], a[1] - c[1]),
      );
      if (q / (longest * longest) > quality) {
        quality = q / (longest * longest);
        best = i;
      }
    }
    if (best < 0) {
      // Only slivers are left: drop the flattest corner.
      let flat = 0,
        least = Infinity;
      for (let i = 0; i < index.length; i++) {
        const q = Math.abs(
          area(
            points[index[(i + index.length - 1) % index.length]],
            points[index[i]],
            points[index[(i + 1) % index.length]],
          ),
        );
        if (q < least) {
          least = q;
          flat = i;
        }
      }
      index.splice(flat, 1);
      continue;
    }
    out.push([
      index[(best + index.length - 1) % index.length],
      index[best],
      index[(best + 1) % index.length],
    ]);
    index.splice(best, 1);
  }
  if (index.length === 3) out.push([index[0], index[1], index[2]]);
  return out;
}

/**
 * The solved roof as flat 3D polygons. `profile` is [[t, h], …] from the eave inward, height
 * constant past its last point (a deck). Each polygon is `{ edge, gable, deck, band, points: [[x, y, z]…],
 * plane: [[s, y]…] }`, counterclockwise from outside; `y0` is the eave.
 */
export function roofPolygons(solution, profile, y0) {
  const { faces, lines } = solution;
  const steps = [...profile];
  if (steps[0][0] > 0) steps.unshift([0, 0]);
  const height = (t) => {
    for (let i = 1; i < steps.length; i++)
      if (t <= steps[i][0]) {
        const [a, ha] = steps[i - 1],
          [b, hb] = steps[i];
        return b === a ? hb : ha + ((t - a) / (b - a)) * (hb - ha);
      }
    return steps.at(-1)[1];
  };
  const out = [];
  for (const { edge, points } of faces) {
    const line = lines[edge];
    const at = ([s, t]) => {
      const p = [
        line.d[0] * (s + line.s0) + line.n[0] * (line.c + line.w * t),
        line.d[1] * (s + line.s0) + line.n[1] * (line.c + line.w * t),
      ];
      return [p[0], y0 + height(t), -p[1]];
    };
    for (let i = 1; i <= steps.length; i++) {
      const t0 = i === 1 ? -Infinity : steps[i - 1][0],
        t1 = i === steps.length ? Infinity : steps[i][0];
      const piece = band(points, t0, t1);
      if (piece.length < 3 || Math.abs(polyArea(piece)) < 1e-4) continue;
      if (line.w === 0 && i === steps.length) continue; // nothing stands above a deck
      out.push({
        edge,
        gable: line.w === 0,
        deck: i === steps.length,
        band: i - 1,
        points: piece.map(at),
        flat: piece,
        plane: piece.map((q) => [q[0], y0 + height(q[1])]),
      });
    }
  }
  return out;
}

/** Highest t the solution reaches: half the width of the widest wing. */
export const roofReach = (solution) =>
  Math.max(...solution.faces.flatMap((f) => f.points.map((p) => p[1])));
