/**
 * Tiled hip roofs of one pitch over any outline with courts. Every eave carries one plane, and the
 * planes meet in straight hips, valleys and ridges: a point belongs to the nearest eave whose strip,
 * the wedge between the bisectors at its two ends, holds it.
 */
const EPS = 1e-6;
const SNAP = 2e-3;
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0) / 2;

/** The part of a convex polygon on the positive side of a signed distance. */
function clip(polygon, distance) {
  const out = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = distance(a),
      db = distance(b);
    if (da >= -EPS) out.push(a);
    if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
}
const real = (polygon) => polygon.length > 2 && Math.abs(area(polygon)) > 1e-5;

/** A convex polygon without the convex region where all distances are positive. */
function subtract(polygon, region) {
  const out = [];
  let inside = polygon;
  for (const distance of region) {
    const piece = clip(inside, (p) => -distance(p));
    if (real(piece)) out.push(piece);
    inside = clip(inside, distance);
    if (!real(inside)) return out;
  }
  return out;
}

function eaves(rings) {
  return rings.flatMap((ring, hole) => {
    const inward = Math.sign(area(ring)) * (hole ? -1 : 1);
    const lines = ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(-(b[1] - a[1]) / length) * inward, ((b[0] - a[0]) / length) * inward];
      return { n, distance: (p) => (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1] };
    });
    return lines.map((line, i) => {
      const strip = [line.distance];
      for (const [other, end] of [
        [lines[(i + ring.length - 1) % ring.length], ring[(i + ring.length - 1) % ring.length]],
        [lines[(i + 1) % ring.length], ring[(i + 2) % ring.length]],
      ]) {
        // The neighbor's far end lies behind this eave at a corner that points into the roof.
        const side = line.distance(end) < 0 ? -1 : 1;
        strip.push((p) => side * (other.distance(p) - line.distance(p)));
      }
      return { distance: line.distance, strip };
    });
  });
}

/** Outer loops of pieces that touch: shared edges cancel. */
function merge(pieces) {
  const points = [];
  const id = (p) => {
    let k = points.findIndex((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < SNAP);
    if (k < 0) k = points.push(p) - 1;
    return k;
  };
  const rings = pieces.map((piece) => (area(piece) > 0 ? piece : [...piece].reverse()).map(id));
  const net = new Map();
  for (const ring of rings)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      if (a === b) return;
      const chain = between(points[a], points[b], points).map((p) => points.indexOf(p));
      chain.slice(1).forEach((to, j) => {
        const from = chain[j];
        const key = from < to ? `${from},${to}` : `${to},${from}`;
        net.set(key, (net.get(key) ?? 0) + (from < to ? 1 : -1));
      });
    });
  const edges = new Map();
  for (const [key, count] of net) {
    if (!count) continue;
    if (Math.abs(count) > 1) throw Error('Kykkos roof: roof planes overlap');
    const pair = key.split(',').map(Number);
    if (count < 0) pair.reverse();
    edges.set(pair.join(), pair);
  }
  const loops = [];
  const keep = (loop) => {
    const ring = corners(loop.map((k) => points[k]));
    if (ring.length > 2 && Math.abs(area(ring)) > 1e-2) loops.push(ring);
  };
  while (edges.size) {
    const [key, [start, second]] = edges.entries().next().value;
    edges.delete(key);
    let loop = [start];
    let from = start,
      at = second;
    for (;;) {
      // A corner met twice closes a loop of its own there.
      const seen = loop.indexOf(at);
      if (seen >= 0) {
        keep(loop.slice(seen));
        loop = loop.slice(0, seen);
        if (seen === 0) break;
      }
      loop.push(at);
      const way = Math.atan2(points[at][1] - points[from][1], points[at][0] - points[from][0]);
      const next = [...edges.values()]
        .filter(([a]) => a === at)
        .map(([a, b]) => {
          const turn = Math.atan2(points[b][1] - points[a][1], points[b][0] - points[a][0]) - way;
          return { b, turn: Math.atan2(Math.sin(turn), Math.cos(turn)) };
        })
        .sort((a, b) => b.turn - a.turn)[0];
      if (!next) throw Error('Kykkos roof: an open roof plane');
      edges.delete(`${at},${next.b}`);
      from = at;
      at = next.b;
    }
  }
  return loops;
}
/** Points of a pool on the way from a to b, both included. */
function between(a, b, pool) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return pool
    .map((p) => {
      const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
      const off = Math.abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]);
      return { p, t, off };
    })
    .filter(({ p, t, off }) => p === a || p === b || (off < SNAP && t > SNAP && t < length - SNAP))
    .sort((x, y) => x.t - y.t)
    .map(({ p }) => p);
}
function corners(ring, tolerance = SNAP) {
  return ring.filter((b, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      c = ring[(i + 1) % ring.length];
    const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const off = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    return length < SNAP || Math.abs(off) / length > tolerance;
  });
}

/**
 * Roof planes as triangles [x, y, z] that look upward.
 * drawn: outline, then courts. triangulate(outline, holes) gives a flat list of plan corners.
 * eave(p): height of the eaves, linear on both sides of the plan line x = fold.
 * most: the greatest rise; the roof is flat above it.
 */
export function hipRoof(drawn, triangulate, { eave, pitch, most = Infinity, fold = null }) {
  // Mapped outlines hold points a few millimeters off a straight wall; they make no hip.
  const rings = drawn.map((ring) => corners(ring, 0.03));
  const lines = eaves(rings);
  const plan = triangulate(rings[0], rings.slice(1));
  const cells = Array.from({ length: plan.length / 3 }, (_, i) =>
    plan.slice(i * 3, i * 3 + 3),
  ).filter(real);
  const planes = [];
  for (const line of lines) {
    let pieces = cells
      .map((cell) => line.strip.reduce((polygon, side) => clip(polygon, side), cell))
      .filter(real);
    for (const other of lines)
      if (other !== line)
        pieces = pieces.flatMap((piece) =>
          subtract(piece, [(p) => line.distance(p) - other.distance(p), ...other.strip]),
        );
    const reach = most / pitch;
    for (const side of fold === null ? [() => 1] : [(p) => p[0] - fold, (p) => fold - p[0]])
      for (const flat of Number.isFinite(reach) ? [false, true] : [false]) {
        const part = pieces
          .map((piece) => clip(piece, side))
          .filter(real)
          .map((piece) =>
            Number.isFinite(reach)
              ? clip(piece, (p) => (flat ? line.distance(p) - reach : reach - line.distance(p)))
              : piece,
          )
          .filter(real);
        if (part.length)
          planes.push({
            loops: merge(part),
            height: (p) => eave(p) + (flat ? most : Math.max(0, line.distance(p)) * pitch),
          });
      }
  }
  // Corners of one plane are kept on the edges of its neighbors, so that no gap can open there.
  const pool = planes.flatMap(({ loops }) => loops.flat());
  const triangles = [];
  for (const { loops, height } of planes) {
    const outer = loops.filter((ring) => area(ring) > 0),
      holes = loops.filter((ring) => area(ring) < 0);
    if (holes.length) throw Error('Kykkos roof: a roof plane with a hole');
    for (const ring of outer) {
      const full = ring.flatMap((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const chain = between(a, b, pool).filter(
          (p, j, all) => j === 0 || Math.hypot(p[0] - all[j - 1][0], p[1] - all[j - 1][1]) > SNAP,
        );
        return chain.slice(0, -1);
      });
      const corner = triangulate(full, []);
      for (let i = 0; i < corner.length; i += 3) {
        const p = corner.slice(i, i + 3);
        if (Math.abs(area(p)) < 1e-4) continue;
        if (area(p) > 0) p.reverse();
        triangles.push(p.map((q) => [q[0], height(q), q[1]]));
      }
    }
  }
  return triangles;
}
