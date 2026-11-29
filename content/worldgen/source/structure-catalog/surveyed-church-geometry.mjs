import {
  fan,
  fbox,
  gableRoof,
  outwardRing,
  pointedArch,
  quad4,
  roundArch,
  tri,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export function pane(out, f, u, y, w, h, style) {
  const { head, level, panel, frame, field, surround, depth = 0.04 } = style;
  const width = w * 0.5;
  const steps = level === 1 ? 2 : 4;
  const rise = head === 'pointed' ? Math.min(w * 0.83, h * 0.53) : head === 'round' ? width : 0;
  const arch =
    head === 'pointed'
      ? pointedArch(width, rise, steps)
      : head === 'round'
        ? roundArch(width, steps * 2)
        : [
            [-width, 0],
            [width, 0],
          ];
  const path = [[-width, 0], [width, 0], ...arch.reverse().map(([x, v]) => [x, h - rise + v])];
  fan(
    out,
    panel,
    path.map(([x, v]) => f.P(u + x, y + v, depth)),
    field,
  );
  const inset = level === 1 ? 0.084 : 0.119;
  const outer = ([x, v]) =>
    f.P(u + x * (1 + inset / width), y + v + ((2 * v) / h - 1) * inset, depth + 0.022);
  const inner = ([x, v]) => f.P(u + x, y + v, depth + 0.015);
  for (let i = 0; i < path.length; i++) {
    const a = path[i],
      b = path[(i + 1) % path.length];
    quad4(out, frame, outer(a), outer(b), inner(b), inner(a), surround);
  }
}

export const centroid = (ring) =>
  ring.reduce(([x, z], [u, v]) => [x + u / ring.length, z + v / ring.length], [0, 0]);

export function loft(out, slot, footprint, levels, color, cap = false) {
  const ring = outwardRing(footprint);
  const [cx, cz] = centroid(ring);
  const p = ([x, z], [y, scale]) => [cx + (x - cx) * scale, y, cz + (z - cz) * scale];
  for (let level = 1; level < levels.length; level++) {
    const lower = levels[level - 1];
    const upper = levels[level];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      if (upper[1] === 0) tri(out, slot, p(a, lower), p(b, lower), [cx, upper[0], cz], color);
      else quad4(out, slot, p(a, lower), p(b, lower), p(b, upper), p(a, upper), color);
    }
  }
  if (cap) {
    const top = levels.at(-1);
    for (let i = 0; i < ring.length; i++)
      tri(out, slot, [cx, top[0], cz], p(ring[i], top), p(ring[(i + 1) % ring.length], top), color);
  }
}

export function gableOverQuad(out, slot, ring, eave, ridge, color, ends, short = false) {
  const distance = ([x, z], [u, v]) => Math.hypot(u - x, v - z);
  const midpoint = ([x, z], [u, v]) => [(x + u) * 0.5, (z + v) * 0.5];
  const firstIsLong = distance(ring[0], ring[1]) > distance(ring[1], ring[2]);
  const corners = firstIsLong === short ? ring : [...ring.slice(1), ring[0]];
  gableRoof(
    out,
    slot,
    midpoint(corners[0], corners[1]),
    midpoint(corners[2], corners[3]),
    (distance(corners[0], corners[1]) + distance(corners[2], corners[3])) * 0.5,
    eave,
    ridge,
    color,
    ends,
  );
}

export function oculus(out, f, u, y, radius, style) {
  const { level, frame, border, panel, field, ribs = 0, depth = 0 } = style;
  const samples = [10, 14, 20, 28][level];
  const p = (i, r, d) => {
    const angle = (2 * Math.PI * i) / samples;
    return f.P(u + r * Math.cos(angle), y + r * Math.sin(angle), d);
  };
  for (let i = 0; i < samples; i++) {
    const j = i + 1;
    tri(
      out,
      panel,
      f.P(u, y, depth + 0.028),
      p(i, radius, depth + 0.028),
      p(j, radius, depth + 0.028),
      field,
    );
    const outer = radius * 1.14;
    quad4(
      out,
      frame,
      p(i, radius, depth + 0.07),
      p(i, outer, depth + 0.12),
      p(j, outer, depth + 0.12),
      p(j, radius, depth + 0.07),
      border,
    );
  }
  if (level > 1 && ribs) {
    for (let i = 0; i < ribs; i++) {
      const angle = 2 * Math.PI * (i / ribs);
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const r = radius * 0.92;
      const w = radius * 0.042;
      quad4(
        out,
        frame,
        f.P(u + s * w, y - c * w, depth + 0.057),
        f.P(u + c * r + s * w, y + s * r - c * w, depth + 0.057),
        f.P(u + c * r - s * w, y + s * r + c * w, depth + 0.057),
        f.P(u - s * w, y + c * w, depth + 0.057),
        border,
      );
    }
    fbox(
      out,
      frame,
      f,
      u - radius * 0.09,
      u + radius * 0.09,
      y - radius * 0.1,
      y + radius * 0.1,
      depth + 0.045,
      depth + 0.13,
      border,
    );
  }
}
