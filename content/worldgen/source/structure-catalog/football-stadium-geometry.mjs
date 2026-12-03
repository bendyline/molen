import { beam } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, quad4, rgb } from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const turf = rgb('54874c');
const stripe = rgb('618e52');
const apron = rgb('597b50');
const chalk = rgb('f5f1dc');
const concrete = rgb('aaa9a0');
const skirt = rgb('747571');
const TAU = 2 * Math.PI;
export const mix = (a, b, t) => a + (b - a) * t;

export function footballFrame(site) {
  const { center, axis, cross, fieldY } = site;
  const xy = (u, v) => [
    center[0] + u * axis[0] + v * cross[0],
    center[1] + u * axis[1] + v * cross[1],
  ];
  const p = (u, h, v) => {
    const [x, z] = xy(u, v);
    return [x, fieldY + h, z];
  };
  const rect = (out, slot, a, b, c, d, h, tint) =>
    quad4(out, slot, p(a, h, d), p(b, h, d), p(b, h, c), p(a, h, c), tint);
  return { xy, p, rect };
}

export function markedFootballPitch(out, mesh, frame, site, level) {
  const { p, rect } = frame;
  const [halfLength, halfWidth] = site.field;
  extrude(mesh, 'concrete', site.outline, site.fieldY - 4.75, site.fieldY - 0.21, skirt);
  extrude(mesh, 'concrete', site.fieldDeck, site.fieldY - 3.5, site.fieldY, skirt, {
    topSlot: 'turf',
    topColor: apron,
  });
  const stripes = [6, 10, 14, 18][level];
  for (let i = 0; i < stripes; i++)
    rect(
      out,
      'turf',
      mix(-halfLength, halfLength, i / stripes),
      mix(-halfLength, halfLength, (i + 1) / stripes),
      -halfWidth,
      halfWidth,
      0.009,
      i % 2 ? turf : stripe,
    );

  const line = (a, b, c, d) => rect(out, 'mark', a, b, c, d, 0.028, chalk);
  const thickness = 0.11;
  for (const side of [-1, 1])
    line(-halfLength, halfLength, side * halfWidth - 0.055, side * halfWidth + 0.055);
  for (const end of [-halfLength, 0, halfLength])
    line(end - 0.055, end + 0.055, -halfWidth, halfWidth);
  const arc = (u, v, r, start, end, steps) => {
    const pt = (a, radius) => p(u + Math.cos(a) * radius, 0.029, v + Math.sin(a) * radius);
    for (let i = 0; i < steps; i++) {
      const a = mix(start, end, i / steps),
        b = mix(start, end, (i + 1) / steps);
      quad4(out, 'mark', pt(a, r), pt(b, r), pt(b, r + thickness), pt(a, r + thickness), chalk);
    }
  };
  arc(0, 0, 9.15, 0, TAU, [12, 20, 32, 40][level]);
  line(-0.085, 0.085, -0.085, 0.085);
  for (const end of [-1, 1]) {
    for (const [width, depth] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      const inner = end * (halfLength - depth),
        outer = end * halfLength;
      const a = Math.min(inner, outer),
        b = Math.max(inner, outer);
      line(a, b, -width, -width + thickness);
      line(a, b, width - thickness, width);
      line(inner - 0.055, inner + 0.055, -width, width);
    }
    const penalty = end * (halfLength - 11);
    line(penalty - 0.08, penalty + 0.08, -0.08, 0.08);
    if (level < 1) continue;
    const start = end > 0 ? Math.PI - 0.927 : -0.927;
    arc(penalty, 0, 9.15, start, start + 1.854, level > 1 ? 14 : 8);
    const goal = end * (halfLength + 0.068),
      back = goal + end * 1.72;
    for (const v of [-3.72, 3.72]) {
      beam(out, 'mark', p(goal, 0.024, v), p(goal, 2.45, v), 0.116, 0.116, chalk);
      if (level > 1) beam(out, 'frame', p(back, 0.033, v), p(goal, 2.43, v), 0.058, 0.058, chalk);
    }
    beam(out, 'mark', p(goal, 2.45, -3.75), p(goal, 2.45, 3.75), 0.109, 0.109, chalk);
    if (level > 1)
      beam(out, 'frame', p(back, 0.06, -3.72), p(back, 0.06, 3.72), 0.069, 0.069, chalk);
  }
}

/** Clockwise loops in the pitch frame, with the same subdivision on each tier lip. */
export function roundedStand([u, v, radius], straight, corner) {
  const points = [];
  const side = (a, b) => {
    for (let i = 0; i < straight; i++)
      points.push([mix(a[0], b[0], i / straight), mix(a[1], b[1], i / straight)]);
  };
  const curve = (u0, v0, from) => {
    for (let i = 0; i < corner; i++) {
      const a = from - ((Math.PI / 2) * i) / corner;
      points.push([u0 + radius * Math.cos(a), v0 + radius * Math.sin(a)]);
    }
  };
  side([-u + radius, v], [u - radius, v]);
  curve(u - radius, v - radius, Math.PI / 2);
  side([u, v - radius], [u, -v + radius]);
  curve(u - radius, -v + radius, 0);
  side([u - radius, -v], [-u + radius, -v]);
  curve(-u + radius, -v + radius, -Math.PI / 2);
  side([-u, -v + radius], [-u, v - radius]);
  curve(-u + radius, v - radius, -Math.PI);
  return points;
}

export function stadiumBand(out, slot, frame, a, h0, b, h1, tint) {
  const { p } = frame;
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad4(
      out,
      slot,
      p(a[i][0], h0, a[i][1]),
      p(a[j][0], h0, a[j][1]),
      p(b[j][0], h1, b[j][1]),
      p(b[i][0], h1, b[i][1]),
      tint,
    );
  }
}

export function spectatorTier(out, frame, tier, colors, level) {
  const { p } = frame;
  const steps = [1, 3, 5, 6][level],
    corners = [1, 2, 2, 3][level];
  const front = roundedStand(tier.front, steps, corners);
  const back = roundedStand(tier.back, steps, corners);
  const [base, top] = tier.height;
  stadiumBand(out, 'concrete', frame, back, top, front, base, concrete);
  if (level === 0) {
    stadiumBand(out, 'seats', frame, back, top + 0.06, front, base + 0.06, colors[0]);
    return;
  }
  stadiumBand(out, 'frame', frame, front, base - 0.55, front, base + 0.12, skirt);
  const rows = level === 3 ? tier.rows : level === 2 ? Math.ceil(tier.rows * 0.66) : 4;
  for (let row = 0; row < rows; row++) {
    const s = (row + 0.12) / rows,
      t = (row + 0.91) / rows;
    const y = mix(base, top, t) + 0.115;
    const inside = roundedStand(
      tier.front.map((v, i) => mix(v, tier.back[i], s)),
      steps,
      corners,
    );
    const outside = roundedStand(
      tier.front.map((v, i) => mix(v, tier.back[i], t)),
      steps,
      corners,
    );
    const pos = (a, b, t, h) => p(mix(a[0], b[0], t), h, mix(a[1], b[1], t));
    for (let i = 0; i < inside.length; i++) {
      const j = (i + 1) % inside.length;
      const gap = Math.min(
        0.18,
        0.47 / Math.hypot(inside[j][0] - inside[i][0], inside[j][1] - inside[i][1]),
      );
      const color = colors[(Math.floor(i / 2) + Math.floor(row / 6)) % colors.length];
      quad4(
        out,
        'seats',
        pos(outside[i], outside[j], gap, y),
        pos(outside[i], outside[j], 1 - gap, y),
        pos(inside[i], inside[j], 1 - gap, y),
        pos(inside[i], inside[j], gap, y),
        color,
      );
      if (level < 2) continue;
      quad4(
        out,
        'seats',
        pos(inside[i], inside[j], gap, y - 0.22),
        pos(inside[i], inside[j], 1 - gap, y - 0.22),
        pos(inside[i], inside[j], 1 - gap, y),
        pos(inside[i], inside[j], gap, y),
        color,
      );
    }
  }
}
