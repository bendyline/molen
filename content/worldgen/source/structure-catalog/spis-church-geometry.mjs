import {
  extrude,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/** Surveyed church walls retain their buttress offsets at street level. */
export function simplifyChurchRing(ring, tolerance) {
  const points = ring.slice();
  for (let i = points.length - 1; i >= 0 && points.length > 4; i--) {
    const [x, z] = points[i];
    const [a, b] = points.at(i - 1);
    const [c, d] = points[(i + 1) % points.length];
    const length = Math.hypot(c - a, d - b);
    const projection = ((x - a) * (c - a) + (z - b) * (d - b)) / length;
    if (
      projection > 0 &&
      projection < length &&
      Math.abs((x - a) * (d - b) - (z - b) * (c - a)) < tolerance * length
    ) {
      points.splice(i, 1);
    }
  }
  return points;
}

export function churchFaces(outline) {
  const ring = outwardRing(outline);
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
}

/** A pointed window with raised dressed stone and flush mullions. */
export function lancet(out, S, u, y, width, height, level, style) {
  const half = width * 0.5;
  const rise = Math.min(height * 0.53, width * 0.86);
  const spring = height - rise;
  const arch = pointedArch(half, rise, [3, 5, 7, 9][level]);
  const P = (v, h, d = 0.051) => S.P(u + v, y + h, d);
  fan(
    out,
    style.glass.slot,
    [
      P(-half, 0),
      P(half, 0),
      ...arch
        .slice()
        .reverse()
        .map(([v, h]) => P(v, spring + h)),
    ],
    style.glass.color,
  );

  if (level < 1) return;
  const { slot, color } = style.trim;
  const w = style.border ?? 0.107;
  const lip = level === 1 ? 0.082 : 0.11;
  const strip = (a, b, h, k) =>
    quad4(out, slot, P(a, h, lip), P(b, h, lip), P(b, k, lip), P(a, k, lip), color);
  strip(-half - w, -half, -0.06, spring);
  strip(half, half + w, -0.06, spring);
  const scale = 1 + w / half;
  for (let i = 0; i + 1 < arch.length; i++) {
    const [a, h] = arch[i];
    const [b, k] = arch[i + 1];
    quad4(
      out,
      slot,
      P(a, spring + h, lip),
      P(b, spring + k, lip),
      P(b * scale, spring + k * scale, lip),
      P(a * scale, spring + h * scale, lip),
      color,
    );
  }
  strip(-half - w, half + w, -0.09, 0);
  if (level >= 2 && width >= 0.95) strip(-0.034, 0.034, 0.08, height - 0.24);
  if (level >= 3 && width >= 1.15) strip(-half, half, height * 0.46, height * 0.46 + 0.065);
}

export function churchVolume(out, polygons, from, top, slot, color, roof, level, options = {}) {
  for (const [original, ...holes] of polygons) {
    const ring = level === 0 ? simplifyChurchRing(original, 0.56) : original;
    extrude(out, slot, ring, from, top, color, {
      holes,
      topSlot: roof.slot,
      topColor: roof.color,
      ...options,
    });
  }
}

export function churchBand(out, S, low, high, slot, color, depth = 0.18) {
  fbox(out, slot, S, -0.014, S.length + 0.014, low, high, -0.099, depth, color);
}
