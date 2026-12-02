import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  weathered: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.94 },
  limestone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  earth: { slot: 'trim', graph: 'gravel', roughness: 0.98 },
  scaffold: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const colors = Object.fromEntries(
  Object.entries({
    footing: 'bfb9af',
    weathered: 'cfc9c3',
    limestone: 'ddd6c8',
    replacement: 'ebe7db',
    marble: 'eeeae1',
    dark: '9d9482',
    earth: '8a7a65',
    steel: '636862',
    paleSteel: '929993',
    rail: '665951',
  }).map(([name, hex]) => [name, rgb(hex)]),
);

const turns = 2 * Math.PI;
const rad = (degrees) => (degrees * Math.PI) / 180;
const towardRamp = rad(plan.entranceDegrees);
const twoSides = [0, 1];
const position = (radius, angle, height) => [
  radius * Math.cos(angle),
  height,
  radius * Math.sin(angle),
];
const mix = (a, b, t) => a + (b - a) * t;
const add = (a, b, t = 1) => a.map((v, i) => v + t * b[i]);
const inverse = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalized = (v) => {
  const length = Math.hypot(...v);
  return v.map((value) => value / length);
};
function variation(base, index, magnitude = 0.11) {
  const shade = 1 + (((index * 31 + 17) % 37) / 36 - 0.5) * magnitude;
  return base.map((component) => Math.min(1, component * shade));
}

function wedge(out, name, ra, rb, h0, h1, begin, end, count, color, caps = true) {
  for (let i = 0; i < count; i++) {
    const a = mix(begin, end, i / count);
    const b = mix(begin, end, (i + 1) / count);
    const ao = position(rb, a, h0),
      bo = position(rb, b, h0);
    const at = position(rb, a, h1),
      bt = position(rb, b, h1);
    const ai = position(ra, a, h0),
      bi = position(ra, b, h0);
    const au = position(ra, a, h1),
      bu = position(ra, b, h1);
    quad4(out, name, bo, ao, at, bt, color);
    quad4(out, name, ai, bi, bu, au, color);
    quad4(out, name, at, au, bu, bt, color);
    if (caps && i === 0) quad4(out, name, ao, ai, au, at, color);
    if (caps && i === count - 1) quad4(out, name, bi, bo, bt, bu, color);
  }
}

function stoneCourse(
  out,
  inner,
  outer,
  bottom,
  top,
  begin,
  end,
  blocks,
  detail,
  seed,
  material = 'weathered',
) {
  const tint = colors[material];
  if (detail === 0) {
    wedge(
      out,
      material,
      inner,
      outer,
      bottom,
      top,
      begin,
      end,
      blocks,
      tint,
      end - begin < turns - 0.001,
    );
    return;
  }
  for (let i = 0; i < blocks; i++) {
    const index = seed + i;
    const a = mix(begin, end, i / blocks) + 0.012 / outer;
    const b = mix(begin, end, (i + 1) / blocks) - 0.012 / outer;
    const chips = (index % 11 === 1 ? 0.055 : 0.013) * Math.sin(index * 1.38);
    const inherited = material === 'limestone' && detail > 1 && index % 13 === 2;
    wedge(
      out,
      inherited ? 'weathered' : material,
      inner,
      outer + chips,
      bottom,
      top + chips,
      a,
      b,
      1,
      variation(inherited ? colors.weathered : tint, index, 0.17),
    );
  }
}

function platform(out, detail) {
  const subdivisions = [19, 29, 45, 58][detail];
  for (const [i, step] of plan.steps.entries()) {
    const [inner, outer, bottom, top] = step;
    const opening = i > 0 ? Math.asin((plan.ramp.width / 2 - 0.045) / inner) : 0;
    const from = towardRamp + opening;
    const to = towardRamp + turns - opening;
    if (detail < 2) {
      const tone = i < 2 ? colors.footing : colors.limestone;
      wedge(
        out,
        i < 2 ? 'weathered' : 'limestone',
        inner,
        outer,
        bottom,
        top,
        from,
        to,
        subdivisions,
        tone,
        i > 0,
      );
      continue;
    }
    // A continuous, darker backing keeps the narrow dressed-stone joints closed at distance.
    wedge(
      out,
      'weathered',
      inner + 0.018,
      outer - 0.036,
      bottom,
      top - 0.032,
      from,
      to,
      subdivisions,
      colors.footing,
      i > 0,
    );
    stoneCourse(
      out,
      inner,
      outer,
      bottom + 0.019,
      top,
      from,
      to,
      subdivisions,
      detail,
      23 * i,
      i < 2 ? 'weathered' : 'limestone',
    );
  }
  const floorInner = 6.55,
    floorOuter = 10.25,
    angleGap = rad(9);
  wedge(
    out,
    'weathered',
    floorInner,
    floorOuter,
    -1.27,
    0.84,
    towardRamp + angleGap,
    towardRamp + turns - angleGap,
    subdivisions,
    colors.weathered,
  );
  // The retaining face continues below the ramp and overlaps the floor under the exposed cut.
  wedge(
    out,
    'weathered',
    floorInner,
    7.02,
    -1.27,
    0.45,
    towardRamp - angleGap,
    towardRamp + angleGap,
    detail + 2,
    colors.footing,
  );
  if (detail > 1) {
    const ranges = [
      [6.57, 7.39, 0.86],
      [7.42, 8.51, 0.875],
      [8.54, 9.55, 0.893],
      [9.58, 10.25, 0.912],
    ];
    for (const [index, [inner, outer, y]] of ranges.entries()) {
      stoneCourse(
        out,
        inner,
        outer,
        0.836,
        y,
        towardRamp + angleGap,
        towardRamp + turns - angleGap,
        subdivisions,
        detail,
        71 + index * 19,
        index === 1 ? 'limestone' : 'weathered',
      );
    }
  }
}

function ramp(out, detail) {
  const slope = plan.ramp;
  const p = (t, side, height = 0) => {
    const radius = mix(slope.start, slope.end, t);
    return add(
      position(radius, towardRamp, mix(slope.bottom, slope.top, t) + height),
      position(side, towardRamp + Math.PI / 2, 0),
    );
  };
  const divides = [1, 3, 6, 9][detail];
  for (let i = 0; i < divides; i++) {
    const a = i / divides,
      b = (i + 1) / divides;
    const w = slope.width / 2;
    const tint = variation(colors.limestone, 29 + i, 0.09);
    const inset = detail > 1 ? 0.003 : 0;
    quad4(
      out,
      'limestone',
      p(a + inset, w),
      p(a + inset, -w),
      p(b - inset, -w),
      p(b - inset, w),
      tint,
    );
    quad4(out, 'weathered', p(b, w, -0.32), p(a, w, -0.32), p(a, w), p(b, w), colors.footing);
    quad4(out, 'weathered', p(a, -w, -0.32), p(b, -w, -0.32), p(b, -w), p(a, -w), colors.footing);
  }
  const w = slope.width / 2;
  quad4(out, 'weathered', p(0, w, -0.32), p(0, -w, -0.32), p(0, -w), p(0, w), colors.footing);
}

function foundation(out, detail) {
  const excavationRadius = plan.excavationRadius + 0.04;
  const n = [14, 22, 40, 52][detail];
  const center = [0, plan.excavationFloor, 0];
  for (let i = 0; i < n; i++) {
    const a = (turns * i) / n,
      b = (turns * (i + 1)) / n;
    tri(
      out,
      'earth',
      center,
      position(excavationRadius, b, center[1]),
      position(excavationRadius, a, center[1]),
      variation(colors.earth, i, 0.06),
    );
  }
  for (const [i, ring] of plan.labyrinth.entries()) {
    if (detail === 0 && i < 2) continue;
    const [inner, outer, crown, mouthDegrees, gapDegrees] = ring;
    const gap = rad(gapDegrees),
      start = towardRamp + rad(mouthDegrees) + gap / 2;
    stoneCourse(
      out,
      inner,
      outer,
      -1.14,
      crown,
      start,
      start + turns - gap,
      n - 2,
      detail < 2 ? 0 : detail,
      40 * i,
    );
    if (detail < 2) continue;
    const courseTop = mix(-1.14, crown, 0.56);
    // Narrow stepped offsets identify the masonry courses without blocking any passage.
    stoneCourse(
      out,
      inner - 0.035,
      inner + 0.015,
      courseTop - 0.071,
      courseTop,
      start + 0.01,
      start + turns - gap - 0.01,
      n - 1,
      detail,
      87 + 11 * i,
    );
  }
}

function drum(out, center, material, elev, height, lower, upper, count, flutes, tint) {
  for (let i = 0; i < count; i++) {
    const p = (step, radius, y) => {
      const angle = (turns * step) / count;
      const groove = flutes ? 1 - 0.073 * (step % 3 === 1 ? 1 : step % 3 === 2 ? 0.73 : 0) : 1;
      return add(position(radius * groove, angle, y), center);
    };
    const a = p(i, lower, elev),
      b = p(i + 1, lower, elev);
    const c = p(i + 1, upper, elev + height),
      d = p(i, upper, elev + height);
    quad4(out, material, b, a, d, c, tint);
    tri(out, material, [center[0], elev + height, center[2]], c, d, tint);
  }
}

function colonnade(out, detail) {
  const shaftSteps = [7, 12, 24, 60][detail];
  for (const [index, column] of plan.columns.entries()) {
    if (detail === 0 && !column.cap) continue;
    const angle = towardRamp + rad(column.angle);
    const center = position(column.radius, angle, 0);
    const material = column.inner ? 'marble' : 'limestone';
    const tone = column.inner ? colors.marble : colors.limestone;
    const shaft = column.inner ? 0.33 : 0.5;
    const floor = 0.916;
    const count = detail < 2 ? 1 : column.drums;
    const n = column.height / count;
    if (column.inner && detail > 0)
      drum(
        out,
        center,
        material,
        floor,
        0.18,
        shaft * 1.31,
        shaft,
        shaftSteps,
        false,
        colors.marble,
      );
    for (let j = 0; j < count; j++) {
      const rise = floor + j * n + (column.inner ? 0.18 : 0);
      const topRadius = shaft * (1 - (0.23 * ((j + 1) * n)) / 6.65);
      const footRadius = shaft * (1 - (0.23 * (j * n)) / 6.65);
      const stone = column.inner || (index + j * 3) % 7 < 3 ? colors.replacement : tone;
      drum(
        out,
        center,
        material,
        rise,
        n - 0.009,
        footRadius,
        topRadius,
        shaftSteps,
        detail > 2 && column.drums > 1,
        variation(stone, 11 + index * 13 + j, 0.065),
      );
    }
    if (!column.cap || detail === 0) continue;
    const y = floor + column.height + (column.inner ? 0.18 : 0);
    drum(out, center, material, y, 0.17, shaft * 0.78, shaft * 1.14, shaftSteps, false, tone);
    const h = shaft * 1.09;
    abox(
      out,
      material,
      [center[0] - h, y + 0.17, center[2] - h],
      [center[0] + h, y + 0.31, center[2] + h],
      tone,
    );
  }
  // Only the short dressed cella remnant and the two entrance jambs remain above the base.
  for (const [i, [a, b, top]] of plan.cellaFragments.entries()) {
    if (detail === 0 && i > 0) continue;
    const courses = detail < 2 ? 1 : Math.ceil((top - 0.92) / 0.42);
    for (let j = 0; j < courses; j++) {
      stoneCourse(
        out,
        7.36,
        8.06,
        mix(0.92, top, j / courses),
        mix(0.92, top, (j + 1) / courses) - 0.014,
        towardRamp + rad(a),
        towardRamp + rad(b),
        detail < 1 ? 2 : 4,
        detail,
        i * 31 + j * 9,
        j % 3 === 1 ? 'limestone' : 'weathered',
      );
    }
  }
}

function strut(out, a, b, width, tint = colors.steel) {
  const axis = normalized(inverse(b, a));
  const side = normalized(cross(axis, Math.abs(axis[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0]));
  const up = cross(axis, side);
  const end = (center, x, y) => add(add(center, side, (x * width) / 2), up, (y * width) / 2);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    quad4(
      out,
      'scaffold',
      end(a, ...corners[i]),
      end(a, ...corners[next]),
      end(b, ...corners[next]),
      end(b, ...corners[i]),
      tint,
    );
  }
}

function scaffolding(out, detail) {
  const nodes = [
    [-73, -33, -9],
    [-79, -58, -37, -17, -1],
    [-79, -67, -54, -41, -27, -14, -1],
  ][Math.min(detail, 2)];
  const heights = [
    [2.1, 9.8],
    [1.44, 3.71, 6.08, 8.24, 10.12],
    [1.44, 2.98, 4.52, 6.08, 7.63, 9.17, 10.12],
  ][Math.min(detail, 2)];
  const scaffoldPoint = (edge, i, y) =>
    position(edge === 0 ? 8.65 : 11.38, towardRamp + rad(nodes[i]), y);
  const at = (edge, i, y) => scaffoldPoint(edge, i, y);
  for (const surface of twoSides) {
    for (let i = 0; i < nodes.length; i++) {
      strut(
        out,
        at(surface, i, surface === 0 ? 0.95 : -0.24),
        at(surface, i, heights.at(-1) + 0.15),
        0.069,
      );
      if (i === 0) continue;
      for (const [level, y] of heights.entries()) {
        strut(out, at(surface, i - 1, y), at(surface, i, y), 0.052);
        if (level < 1 || detail === 0) continue;
        const prior = heights[level - 1];
        const direction = (i + level + surface) % 2 === 0;
        strut(
          out,
          at(surface, direction ? i - 1 : i, prior),
          at(surface, direction ? i : i - 1, y),
          0.039,
        );
        if (detail > 1 && (i === 1 || i === nodes.length - 1)) {
          strut(
            out,
            at(surface, direction ? i : i - 1, prior),
            at(surface, direction ? i - 1 : i, y),
            0.036,
          );
        }
      }
    }
  }
  for (const [i] of nodes.entries()) {
    for (const [j, y] of heights.entries()) {
      if (detail === 0 && j % 2 === 1) continue;
      strut(out, at(0, i, y), at(1, i, y), 0.051);
      if (j > 0 && detail > 1 && i % 2 === j % 2)
        strut(out, at(1, i, heights[j - 1]), at(0, i, y), 0.044);
    }
    if (i === 0) continue;
    const top = heights.at(-1) + 0.23;
    strut(out, at(1, i - 1, top), at(1, i, top), 0.16, colors.rail);
    if (detail > 0 && i % 2 === 1) {
      strut(out, position(12.05, towardRamp + rad(nodes[i]), -0.17), at(1, i, 4.8), 0.078);
    }
  }
  if (detail === 0) return;
  const rig = plan.hoist;
  const head = rig.map((end) => position(end[0], towardRamp + rad(end[1]), 3.82));
  strut(out, head[0], head[1], 0.2, colors.paleSteel);
  for (const point of head) {
    for (const delta of [-0.8, 0.8]) {
      strut(out, [point[0] + delta, 0.62, point[2]], point, 0.112, colors.paleSteel);
    }
  }
}

function fragments(out, detail) {
  if (detail < 1) return;
  for (const [i, [angle, radius, width, depth, height, restored]] of plan.fragments.entries()) {
    if (detail < 2 && !restored && i % 2 === 0) continue;
    const a = towardRamp + rad(angle);
    const c = position(radius, a, 0.91);
    const material = restored ? 'limestone' : 'weathered';
    const low = c[1];
    const color = restored ? colors.replacement : variation(colors.weathered, 11 + 9 * i, 0.22);
    const part = (x, y, z) => add(position(radius + x, a, y), position(z, a + Math.PI / 2, 0));
    const h = width / 2,
      k = depth / 2;
    const base = [
      [-h, -k],
      [-h, k],
      [h, k],
      [h, -k],
    ];
    const top = base.map(([x, z], j) =>
      part(x * (restored ? 0.99 : 0.85), low + height - (restored ? 0 : j * 0.028), z * 0.93),
    );
    for (const [j, p] of base.entries()) {
      const next = (j + 1) % base.length;
      quad4(
        out,
        material,
        part(p[0], low, p[1]),
        part(base[next][0], low, base[next][1]),
        top[next],
        top[j],
        color,
      );
    }
    quad4(out, material, top[0], top[1], top[2], top[3], color);
  }
}

function draw(out, detail) {
  platform(out, detail);
  ramp(out, detail);
  foundation(out, detail);
  colonnade(out, detail);
  scaffolding(out, detail);
  fragments(out, detail);
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
