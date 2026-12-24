/**
 * Fittings a car module (road/cars/<slug>.mjs) draws on its own body: lamps, grilles, trim and
 * creases as outlines read off a photograph, laid on the finished skin so they follow its plan
 * curve and corner. They are generic shapes: no emblem, wordmark, lettering or maker's
 * trademarked grille or light signature (content/entities/NOTICE.md); badge spots stay plain.
 *
 * End coordinates [u, y]: u runs across the nose or tail from the centre line (0) to the plan
 * corner (1) and on along the side (1.2 is a tenth of the car's width further back); y is a
 * fraction of the height. side 1 or -1 draws one side, 0 both; negative u crosses the centre.
 * Side coordinates [z, y]: fractions of length (from the middle, + forward) and height.
 * Hood coordinates [u, z]: u across the half-width (0 centre, 1 fender edge), z along the length.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { fillPolygon } from './coachwork.mjs';

/**
 * Cut a [x, y] polygon into convex-enough pieces no wider or taller than the given steps, and at
 * the given `folds` ([[x, ...], [y, ...]]) where the surface under it turns.
 */
function gridded(outline, stepX, stepY, folds = [[], []]) {
  const half = (poly, k, at, keepLess) => {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        da = keepLess ? at - a[k] : a[k] - at,
        db = keepLess ? at - b[k] : b[k] - at;
      if (da >= 0) out.push(a);
      if (da > 0 !== db > 0 && da !== 0 && db !== 0)
        out.push(a.map((v, n) => v + ((b[n] - v) * da) / (da - db)));
    }
    return out;
  };
  let pieces = fillPolygon(outline);
  for (const [k, step] of [
    [0, stepX],
    [1, stepY],
  ]) {
    const values = outline.map((p) => p[k]),
      lo = Math.min(...values),
      hi = Math.max(...values),
      // Each stretch between two folds is cut evenly.
      edges = [
        lo,
        ...folds[k].filter((v) => v > lo + 0.002 && v < hi - 0.002).sort((a, b) => a - b),
        hi,
      ],
      cuts = edges.slice(1).flatMap((b, i) => {
        const a = edges[i],
          count = Math.max(1, Math.ceil((b - a) / step - 1e-9));
        return Array.from({ length: count }, (_, j) => a + ((b - a) * (j + 1)) / count);
      });
    for (const at of cuts.slice(0, -1)) {
      pieces = pieces.flatMap((p) =>
        p.every((q) => q[k] <= at + 1e-9) || p.every((q) => q[k] >= at - 1e-9)
          ? [p]
          : [half(p, k, at, true), half(p, k, at, false)].filter((q) => q.length > 2),
      );
    }
  }
  return pieces.flatMap((p) => p.slice(2).map((q, i) => [p[0], p[i + 1], q]));
}
/** A run of points with one more wherever it crosses a fold (see gridded). */
function folded(run, folds) {
  return run.flatMap((b, i) => {
    if (!i) return [b];
    const a = run[i - 1],
      at = [0, 1]
        .flatMap((k) => folds[k].map((v) => (v - a[k]) / (b[k] - a[k])))
        .filter((t) => t > 0.02 && t < 0.98)
        .sort((s, t) => s - t);
    return [...at.map((t) => a.map((v, k) => v + (b[k] - v) * t)), b];
  });
}
/** Outline drawn in by w toward its middle line (convex or gently curved shapes). */
export function shrink(outline, w, aspect = 1) {
  const n = outline.length,
    signed = outline.reduce((s, [x, y], i) => {
      const [u, v] = outline[(i + 1) % n];
      return s + x * v - u * y;
    }, 0);
  return outline.map((b, i) => {
    const a = outline[(i + n - 1) % n],
      c = outline[(i + 1) % n],
      normal = ([x0, y0], [x1, y1]) => {
        const dx = (x1 - x0) * aspect,
          dy = y1 - y0,
          l = Math.hypot(dx, dy) || 1;
        return [(-dy / l) * Math.sign(signed), (dx / l) * Math.sign(signed)];
      },
      p = normal(a, b),
      q = normal(b, c),
      m = [p[0] + q[0], p[1] + q[1]],
      k = Math.max(0.5, (m[0] ** 2 + m[1] ** 2) / 2);
    return [b[0] + (m[0] * w) / k / aspect, b[1] + (m[1] * w) / k];
  });
}

export function fittings(kit) {
  const { L, W, H, kits, materials, quadMesh, skinAt, cornerAt, sideX, beltAt } = kit;
  const { black } = materials;
  const sides = (side) => (side === 0 ? [1, -1] : [side]);
  // A point on an end's skin: [u, y/H] lifted off it by `lift`.
  const endPoint = (end, side, [u, v], lift) => {
    const y = v * H,
      corner = cornerAt(end, y),
      a = Math.abs(u),
      s = a <= 1 ? a * corner : corner + ((a - 1) * W) / 2;
    return skinAt(end, u < 0 ? -side : side, s, y, lift).p;
  };
  const sidePoint = (side, [u, v], lift) => {
    const z = u * L,
      y = Math.min(v * H, beltAt(z) - 0.004);
    return [side * (sideX(z, y) + lift), y, z];
  };
  const hoodPoint = ([u, v], lift) => {
    const z = v * L;
    return [u * kit.topX(z), kit.deckBase(z) + kit.deckLift(z, Math.abs(u)) + lift, z];
  };
  // On the side glass and its pillars, belt to roof edge, for a car that draws its windows.
  const glassPoint = (side, [u, v], lift) => {
    if (!kit.glassOn[side]) throw new Error('glass fittings need lines.windows');
    return kit.glassOn[side]([u * L, v * H], lift);
  };
  const mesh = (d, triangles, material, toward) =>
    quadMesh(
      d,
      triangles.map((t) => [...t, t[2]]),
      material,
      toward,
    );
  const endKit = (end) => (end > 0 ? kits.front : kits.rear);
  // Outline to triangles on a surface; `steps` in the outline's own units.
  const surface = (d, outline, at, material, toward, steps, folds) =>
    mesh(
      d,
      gridded(outline, ...steps, folds).map((t) => t.map(at)),
      material,
      toward,
    );
  const walls = (d, shape, low, high, material, inward = false, folds = [[], []]) => {
    const outline = folded([...shape, shape[0]], folds).slice(0, -1),
      n = outline.length,
      middle = [0, 1, 2].map((k) => outline.reduce((s, p) => s + high(p)[k], 0) / n);
    const quads = [];
    for (let i = 0; i < n; i++) {
      const a = outline[i],
        b = outline[(i + 1) % n],
        steps = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) / 0.14)),
        p = (t) => a.map((v, k) => v + (b[k] - v) * t);
      for (let j = 0; j < steps; j++)
        quads.push([
          low(p(j / steps)),
          low(p((j + 1) / steps)),
          high(p((j + 1) / steps)),
          high(p(j / steps)),
        ]);
    }
    quadMesh(d, quads, material, (q) =>
      q[0].map((v, k) => ((v + q[2][k]) / 2 - middle[k]) * (inward ? -1 : 1)),
    );
  };
  // An end turns at its plan corner and wherever its drawn profile does.
  const endFolds = (end) => [[-1, 1], kit.endRows(end).map((y) => y / H)];
  const endSteps = [0.085, 0.07],
    sideSteps = [0.05, 0.12];
  const out = {
    endPoint,
    sidePoint,
    hoodPoint,
    glassPoint,
    shrink,
    /** A flat patch on the nose (end 1) or tail (end -1). */
    patch(end, side, outline, material, lift = 0.004) {
      for (const s of sides(side))
        surface(
          endKit(end),
          outline,
          (p) => endPoint(end, s, p, lift),
          material,
          (q) => [q[0][0] * 0.6, 0, end * 0.8],
          endSteps,
          endFolds(end),
        );
    },
    /** A raised block on an end: a patch at `lift` with walls down to the skin. */
    block(end, side, outline, material, lift = 0.018, from = -0.004, wall = material) {
      out.patch(end, side, outline, material, lift);
      for (const s of sides(side))
        walls(
          endKit(end),
          outline,
          (p) => endPoint(end, s, p, from),
          (p) => endPoint(end, s, p, lift),
          wall,
          false,
          endFolds(end),
        );
    },
    /** A line of width w (fraction of the height) along [u, y] points. */
    line(end, side, points, w, material, lift = 0.012, closed = false) {
      const run = folded(closed ? [...points, points[0]] : points, endFolds(end)),
        dense = run.flatMap((p, i) => {
          if (!i) return [p];
          const a = run[i - 1],
            n = Math.max(1, Math.ceil(Math.abs(p[0] - a[0]) / 0.1));
          return Array.from({ length: n }, (_, k) =>
            a.map((v, j) => v + ((p[j] - v) * (k + 1)) / n),
          );
        }),
        aspect = W / 2 / H,
        edge = dense.map((p, i) => {
          const a = dense[Math.max(0, i - 1)],
            b = dense[Math.min(dense.length - 1, i + 1)],
            dx = (b[0] - a[0]) * aspect,
            dy = b[1] - a[1],
            l = Math.hypot(dx, dy) || 1,
            off = [((-dy / l) * w) / 2 / aspect, ((dx / l) * w) / 2];
          return [
            [p[0] + off[0], p[1] + off[1]],
            [p[0] - off[0], p[1] - off[1]],
          ];
        });
      for (const s of sides(side))
        quadMesh(
          endKit(end),
          edge
            .slice(1)
            .map((e, i) =>
              [edge[i][0], e[0], e[1], edge[i][1]].map((p) => endPoint(end, s, p, lift)),
            ),
          material,
          (q) => [q[0][0] * 0.6, 0, end * 0.8],
        );
    },
    /**
     * A lamp: a dark housing on the outline with a bevelled rim, `lens` [[outline, material,
     * lift?], ...] the lit shapes inside it. Lens outlines use the same coordinates.
     */
    lamp(end, side, outline, lens = [], { housing = black, rim = black, lift = 0.012 } = {}) {
      out.block(end, side, outline, housing, lift, -0.006, rim);
      for (const [shape, material, up] of lens)
        out.patch(end, side, shape, material, up ?? lift + 0.004);
    },
    /** A recess: the skin's opening in dark, its walls and floor set in by `depth`. */
    opening(end, side, outline, { floor = black, trim, trimWidth = 0.012, lift = 0.005 } = {}) {
      out.patch(end, side, outline, floor, lift);
      if (trim) out.line(end, side, outline, trimWidth, trim, lift + 0.008, true);
    },
    /** Evenly spaced bars across an outline: `count` level ('h') or upright ('v') ones. */
    bars(end, side, outline, count, w, material, { way = 'h', lift = 0.014 } = {}) {
      const k = way === 'h' ? 1 : 0,
        values = outline.map((p) => p[k]),
        [lo, hi] = [Math.min(...values), Math.max(...values)];
      for (let i = 0; i < count; i++) {
        const at = lo + ((hi - lo) * (i + 0.5)) / count,
          hits = outline
            .flatMap((a, n) => {
              const b = outline[(n + 1) % outline.length];
              if (a[k] > at === b[k] > at) return [];
              return [a[1 - k] + ((b[1 - k] - a[1 - k]) * (at - a[k])) / (b[k] - a[k])];
            })
            .sort((a, b) => a - b);
        for (let n = 0; n + 1 < hits.length; n += 2)
          out.line(
            end,
            side,
            way === 'h'
              ? [
                  [hits[n], at],
                  [hits[n + 1], at],
                ]
              : [
                  [at, hits[n]],
                  [at, hits[n + 1]],
                ],
            w,
            material,
            lift,
          );
      }
    },
    /** A flat patch on the body side. */
    sidePatch(side, outline, material, lift = 0.004) {
      for (const s of sides(side))
        surface(
          kits.details,
          outline,
          (p) => sidePoint(s, p, lift),
          material,
          [s, 0, 0],
          sideSteps,
        );
    },
    /** A raised strip or panel on the body side. */
    sideBlock(side, outline, material, lift = 0.012) {
      out.sidePatch(side, outline, material, lift);
      for (const s of sides(side))
        walls(
          kits.details,
          outline,
          (p) => sidePoint(s, p, -0.002),
          (p) => sidePoint(s, p, lift),
          material,
        );
    },
    /** A line of width w (m) along [z, y] points on the body side. */
    sideLine(side, points, w, material, lift = 0.005, point = sidePoint) {
      const dense = points.flatMap((p, i) => {
        if (!i) return [p];
        const a = points[i - 1],
          n = Math.max(1, Math.ceil(Math.abs(p[0] - a[0]) / 0.05));
        return Array.from({ length: n }, (_, k) => a.map((v, j) => v + ((p[j] - v) * (k + 1)) / n));
      });
      const edge = dense.map((p, i) => {
        const a = dense[Math.max(0, i - 1)],
          b = dense[Math.min(dense.length - 1, i + 1)],
          dz = (b[0] - a[0]) * L,
          dy = (b[1] - a[1]) * H,
          l = Math.hypot(dz, dy) || 1;
        return [1, -1].map((k) => [
          p[0] + ((-dy / l) * k * w) / 2 / L,
          p[1] + ((dz / l) * k * w) / 2 / H,
        ]);
      });
      for (const s of sides(side))
        quadMesh(
          kits.details,
          edge
            .slice(1)
            .map((e, i) => [edge[i][0], e[0], e[1], edge[i][1]].map((p) => point(s, p, lift))),
          material,
          [s, 0.1, 0],
        );
    },
    /** The same on the side glass and pillars: pillar trims, a painted fin, a van's shuts. */
    glassLine(side, points, w, material, lift = 0.008) {
      out.sideLine(side, points, w, material, lift, glassPoint);
    },
    /** A flat patch on the side glass and pillars, belt to roof edge. */
    glassPatch(side, outline, material, lift = 0.006) {
      for (const s of sides(side))
        surface(
          kits.details,
          outline,
          (p) => glassPoint(s, p, lift),
          material,
          [s, 0, 0],
          sideSteps,
        );
    },
    /** A line of width w (m) along [u, z] points on the hood or deck: shut lines, creases. */
    hoodLine(points, w, material, lift = 0.005) {
      for (const s of [1, -1]) {
        const dense = points.flatMap((p, i) => {
            if (!i) return [p];
            const a = points[i - 1],
              n = Math.max(
                1,
                Math.ceil(Math.max(Math.abs(p[1] - a[1]) / 0.03, Math.abs(p[0] - a[0]) / 0.09)),
              );
            return Array.from({ length: n }, (_, k) =>
              a.map((v, j) => v + ((p[j] - v) * (k + 1)) / n),
            );
          }),
          edge = dense.map((p, i) => {
            const a = dense[Math.max(0, i - 1)],
              b = dense[Math.min(dense.length - 1, i + 1)],
              dx = ((b[0] - a[0]) * W) / 2,
              dz = (b[1] - a[1]) * L,
              l = Math.hypot(dx, dz) || 1;
            return [1, -1].map((k) => [
              s * (p[0] + ((-dz / l) * k * w) / W),
              p[1] + ((dx / l) * k * w) / 2 / L,
            ]);
          });
        quadMesh(
          kits.details,
          edge
            .slice(1)
            .map((e, i) => [edge[i][0], e[0], e[1], edge[i][1]].map((p) => hoodPoint(p, lift))),
          material,
          [0, 1, 0],
        );
        // A line on the centre is its own mirror image.
        if (points.every((p) => p[0] === 0)) break;
      }
    },
    /** A flat patch on the hood or deck, [u, z]. */
    hoodPatch(outline, material, lift = 0.004) {
      surface(kits.details, outline, (p) => hoodPoint(p, lift), material, [0, 1, 0], [0.2, 0.05]);
    },
    /**
     * Part of a headlamp lying in the top of a wing, [u, z]. It belongs to the car's front rather
     * than its hood: it stays put when the hood opens (narrow that with the recipe's hoodHalf) and
     * its light material shines with the headlamps.
     */
    wingLamp(outline, material, lift = 0.004) {
      surface(kits.front, outline, (p) => hoodPoint(p, lift), material, [0, 1, 0], [0.2, 0.05]);
    },
  };
  return out;
}
/** An ellipse outline about [cx, cy]; radii in the same units as the outline. */
export const ellipse = (cx, cy, rx, ry, n = 14, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + (i * 2 * Math.PI) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
