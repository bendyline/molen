import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { site } from './site-controls.mjs';

const ref = 'palette:#ffffff';
const rock = [0.55, 0.5, 0.41];
const course = [0.64, 0.59, 0.49];
const floor = [0.49, 0.45, 0.39];
const ivory = [0.68, 0.57, 0.43];
const aged = [0.52, 0.42, 0.306];
const dark = [0.25, 0.21, 0.17];
const tau = 2 * Math.PI;
const shaftRadius = 1.7;
const stairCore = 0.25;
const upperLandingStart = Math.PI / 2 - 0.42;
const upperLandingEnd = Math.PI / 2 + 0.52;
const shade = (rgb, scalar) => rgb.map((p) => p * scalar);
const quad = (out, key, pts, color) => out.addQuad(key, ref, pts, normalFor(...pts), [], color);
const triangle = (out, key, pts, color) =>
  out.addTriangle(key, ref, pts, normalFor(...pts), [], color);
const unit = ([x, z]) => {
  const length = Math.hypot(x, z);
  return [x / length, z / length];
};
const delta = (a, b) => [b[0] - a[0], b[1] - a[1]];
const facing = ([x, z]) => Math.atan2(x, z);
const laterals = ([x, z]) => [z, -x];

// Width and typical clear height from the 1857 IGC survey. The infrequent
// widened spaces and shallow crown are visualization estimates.
const kinds = {
  'entry-stair': [1.15, 2.15],
  'exit-stair': [1.15, 2.15],
  quarry: [1.15, 2.15],
  ossuary: [1.15, 2.15],
  passion: [3.2, 3.14],
};
function galleryNodes(route, level) {
  const nodes = [];
  const y = level;
  for (const [i, control] of route.entries()) {
    const prior = route[i - 1],
      next = route[i + 1];
    const incoming = prior
      ? unit(delta(prior.point, control.point))
      : unit(delta(control.point, next.point));
    const outgoing = next ? unit(delta(control.point, next.point)) : incoming;
    const n0 = laterals(incoming),
      n1 = laterals(outgoing),
      side = unit([n0[0] + n1[0], n0[1] + n1[1]]);
    const shear = Math.min(1.36, 1 / Math.max(0.61, side[0] * n1[0] + side[1] * n1[1]));
    const [half, height] = kinds[control.kind];
    const node = {
      ...control,
      side,
      shear,
      half,
      height,
      facing: facing(outgoing),
      y,
    };
    if (control.kind === 'entry-stair') node.shaftDirection = outgoing;
    if (control.kind === 'exit-stair') node.shaftDirection = incoming.map((value) => -value);
    nodes.push(node);
  }
  return nodes;
}

export function routeGeometry() {
  return galleryNodes(site.route, site.routeDepth);
}

function xz(node, x, y) {
  const [a, b] = node.point,
    [dx, dz] = node.side;
  return [a + dx * x * node.shear, node.y + y, b + dz * x * node.shear];
}

const archHeight = (node, f) =>
  node.mouthHeight ?? node.height - 0.22 + 0.22 * Math.sin(Math.PI * f);

function passagePoint(node, f, height) {
  const lateral = (2 * f - 1) * node.half;
  const point = xz(node, lateral, height);
  if (node.shaftDirection) {
    const distance = Math.sqrt(shaftRadius * shaftRadius - lateral * lateral);
    point[0] += node.shaftDirection[0] * distance;
    point[2] += node.shaftDirection[1] * distance;
  }
  return point;
}

// Group the repeating limestone supports into bays. The spacing is
// schematic and the two returns of each rib follow the same profile.
function vaultFrames(out, from, to, detail) {
  if (!detail.joinery || from.half !== 1.15 || to.half !== 1.15) return;
  const dx = to.point[0] - from.point[0],
    dz = to.point[1] - from.point[1];
  const length = Math.hypot(dx, dz);
  const count = Math.floor(length / 14);
  for (let k = 0; k < count; k++) {
    const t = (k + 0.5) / count;
    const pos = [from.point[0] + t * dx, from.y, from.point[1] + t * dz];
    const frame = transform(out, Math.atan2(dx, dz), pos);
    const segments = detail.boneFaces ? 8 : 4;
    const arc = (i, s, outer) => {
      const a = (Math.PI * i) / segments;
      const x = outer ? 1.18 : 1.035;
      return [
        Math.cos(a) * x,
        (outer ? 1.94 : 1.78) + (outer ? 0.33 : 0.26) * Math.sin(a),
        s * 0.19,
      ];
    };
    for (let i = 0; i < segments; i++) {
      const stone = shade(course, 0.87 + 0.1 * Math.cos(3 * i + k));
      quad(
        frame,
        'ashlar',
        [
          arc(i, -1, false),
          arc(i + 1, -1, false),
          arc(i + 1, 1, false),
          arc(i, 1, false),
        ].reverse(),
        stone,
      );
      for (const sign of [-1, 1]) {
        const face = [
          arc(i, sign, false),
          arc(i, sign, true),
          arc(i + 1, sign, true),
          arc(i + 1, sign, false),
        ];
        quad(frame, 'ashlar', sign > 0 ? face : face.reverse(), stone);
      }
    }
    for (const sign of [-1, 1]) {
      const axis = 1.104 * sign;
      box(
        frame,
        'ashlar',
        [axis - 0.07, 0, -0.192],
        [axis + 0.07, 1.81, 0.192],
        shade(course, 0.89),
      );
    }
  }
}
function passage(out, from, to, detail) {
  vaultFrames(out, from, to, detail);
  const deck = (left, right) =>
    quad(
      out,
      'foundation',
      [
        passagePoint(from, left, 0),
        passagePoint(to, left, 0),
        passagePoint(to, right, 0),
        passagePoint(from, right, 0),
      ],
      floor,
    );
  if (from.shaftDirection || to.shaftDirection) {
    for (let i = 0; i < detail.tunnelFacets; i++)
      deck(i / detail.tunnelFacets, (i + 1) / detail.tunnelFacets);
  } else if (from.y === to.y) deck(0, 1);
  else {
    // Use the centreline as a shared edge so sloped floor triangulation follows the descent.
    deck(0, 0.5);
    deck(0.5, 1);
  }
  const dressed = from.kind === 'ossuary' || from.kind === 'portal';
  const lined = dressed || from.kind === 'passion';
  for (const side of [-1, 1]) {
    const f = side > 0 ? 1 : 0;
    const pts = [
      passagePoint(from, f, 0),
      passagePoint(to, f, 0),
      passagePoint(to, f, archHeight(to, f)),
      passagePoint(from, f, archHeight(from, f)),
    ];
    quad(
      out,
      dressed ? 'ashlar' : 'rough',
      side > 0 ? pts : pts.reverse(),
      lined && detail.name === 'district' ? aged : dressed ? course : rock,
    );
    if (lined && detail.joinery) {
      // Three horizontal courses, interleaved with darker bands.
      for (let band = 0; band < 3; band++) {
        const height = 0.48 + 0.49 * band;
        const at = (node, y) => passagePoint(node, side > 0 ? 0.973 : 0.027, y);
        const strip = [
          at(from, height),
          at(to, height),
          at(to, height + 0.14),
          at(from, height + 0.14),
        ];
        quad(out, 'rough', side > 0 ? strip : strip.reverse(), shade(ivory, 0.87));
      }
    }
  }
  const arch = (node, f) => passagePoint(node, f, archHeight(node, f));
  for (let i = 0; i < detail.tunnelFacets; i++) {
    const a = i / detail.tunnelFacets,
      b = (i + 1) / detail.tunnelFacets;
    quad(
      out,
      'rough',
      [arch(from, a), arch(from, b), arch(to, b), arch(to, a)],
      shade(rock, 0.89 + 0.1 * Math.sin(i * 2.7)),
    );
  }
}

export function stairRotation(portal, landing) {
  const mouth = Math.atan2(landing.shaftDirection[1], landing.shaftDirection[0]);
  const top = upperLandingStart + (portal.landingRotation ?? 0) - portal.heading;
  const turns = Math.round((mouth + (portal.steps * tau) / 18 - top) / tau);
  return (top + turns * tau - mouth) / portal.steps;
}

function upperLanding(out, portal, detail) {
  const {
    landingPad: [left, back, right, front],
    point: [x, z],
    heading,
    floor: surface,
  } = portal;
  const slab = transform(out, heading, [x, surface, z]);
  const walkingColor = shade(floor, 0.97);
  if (detail.closedLandings) {
    box(slab, 'foundation', [left, -0.14, back], [right, 0, front], walkingColor);
    return;
  }
  const c = Math.cos(heading);
  const s = Math.sin(heading);
  const landingStart = upperLandingStart + (portal.landingRotation ?? 0);
  const landingEnd = upperLandingEnd + (portal.landingRotation ?? 0);
  const dx = portal.stair[0] - x;
  const dz = portal.stair[1] - z;
  const sx = c * dx - s * dz;
  const sz = s * dx + c * dz;
  const radius = shaftRadius - 0.04;
  const uv = (a, r, y = 0) => [sx + Math.cos(a) * r, y, sz + Math.sin(a) * r];
  const boundary = (a, y) => {
    const di = Math.cos(a);
    const dj = Math.sin(a);
    const toX = di ? (di > 0 ? right - sx : left - sx) / di : Infinity;
    const toZ = dj ? (dj > 0 ? front - sz : back - sz) / dj : Infinity;
    const r = Math.min(toX, toZ);
    return uv(a, r, y);
  };
  const count = detail.boneFaces ? 20 : 12;
  const corners = [
    [left, back],
    [left, front],
    [right, front],
    [right, back],
  ].map(([x, z]) => (Math.atan2(z - sz, x - sx) + tau) % tau);
  const angles = [
    ...Array.from({ length: count + 1 }, (_, i) => (i * tau) / count),
    ...corners,
    landingStart,
    landingEnd,
  ].sort((a, b) => a - b);
  for (let i = 1; i < angles.length; i++) {
    const [a, b] = [angles[i - 1], angles[i]];
    const rimA = uv(a, radius);
    const rimB = uv(b, radius);
    const edgeA = boundary(a, 0);
    const edgeB = boundary(b, 0);
    quad(slab, 'foundation', [rimA, rimB, edgeB, edgeA], walkingColor);
    if (a >= landingStart && b <= landingEnd) {
      quad(slab, 'foundation', [uv(a, stairCore), uv(b, stairCore), rimB, rimA], walkingColor);
    } else {
      quad(slab, 'rough', [rimA, uv(a, radius, -0.14), uv(b, radius, -0.14), rimB], rock);
      if (detail.boneFaces) {
        beam(
          slab,
          'iron',
          uv(a, radius + 0.025, 0.98),
          uv(b, radius + 0.025, 0.98),
          0.045,
          0.045,
          dark,
        );
        if (i % 4 === 1)
          beam(slab, 'iron', uv(a, radius + 0.027), uv(a, radius + 0.027, 0.98), 0.04, 0.04, dark);
      }
    }
  }
}

function denfertLandingRoom(out, detail) {
  const {
    landingPad: [left, back, right, front],
    heading,
    point: [x, z],
    floor: elevation,
  } = site.entrance;
  const room = transform(out, heading, [x, elevation, z]);
  const liner = [0.69, 0.65, 0.57];
  const headroom = 2.78;
  const doorHeight = 2.24;
  const partition = front - 0.31;
  const doorLeft = 9.98;
  const doorRight = 11.62;

  if (detail.name === 'street') {
    const wall = ([x0, z0], [x1, z1], low = 0) => {
      const points = [
        [x0, low, z0],
        [x1, low, z1],
        [x1, headroom, z1],
        [x0, headroom, z0],
      ];
      quad(room, 'plaster', points, liner);
      quad(room, 'plaster', points.toReversed(), liner);
    };
    wall([left, back], [right, back]);
    wall([left, back], [left, partition]);
    wall([right, back], [right, partition]);
    wall([left, partition], [doorLeft, partition]);
    wall([doorRight, partition], [right, partition]);
    wall([doorLeft, partition], [doorRight, partition], doorHeight);
    return;
  }

  // Keep the short turn from the street vestibule to the spiral landing open.
  box(room, 'plaster', [left, 0, back - 0.13], [right, headroom, back], liner);
  box(room, 'plaster', [left, 0, back], [left + 0.12, headroom, partition], liner);
  box(room, 'plaster', [right - 0.12, 0, back], [right, headroom, partition], liner);
  box(room, 'plaster', [left, 0, partition], [doorLeft, headroom, partition + 0.13], liner);
  box(room, 'plaster', [doorRight, 0, partition], [right, headroom, partition + 0.13], liner);
  box(
    room,
    'plaster',
    [doorLeft, doorHeight, partition],
    [doorRight, headroom, partition + 0.13],
    liner,
  );

  if (detail.name === 'master') {
    for (const jamb of [doorLeft, doorRight])
      box(
        room,
        'iron',
        [jamb - 0.025, 0, partition - 0.017],
        [jamb + 0.025, doorHeight, partition + 0.15],
        dark,
      );
    box(
      room,
      'iron',
      [doorLeft, doorHeight - 0.036, partition - 0.017],
      [doorRight, doorHeight, partition + 0.15],
      dark,
    );
  }
}

function stair(out, portal, landing, detail, radius = shaftRadius) {
  const {
    stair: [x, z],
    floor: surface,
    steps,
    sealedHeadroom = 0,
  } = portal;
  const start = landing.y;
  const span = surface - start;
  const ceiling = surface + sealedHeadroom;
  const [dx, dz] = landing.shaftDirection;
  const mouth = Math.atan2(dz, dx);
  const p = (a, y, r) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
  loft(
    out,
    'ashlar',
    [
      radialRing(start, stairCore, stairCore, 12, [x, z]),
      radialRing(surface + 0.14, stairCore, stairCore, 12, [x, z]),
    ],
    shade(course, 0.86),
  );

  // The gallery and shaft share the same chord edges across the opening. The
  // gallery ceiling terminates at the wall, outside the clear spiral swept area.
  const portalAngles = Array.from({ length: detail.tunnelFacets + 1 }, (_, i) => {
    const f = i / detail.tunnelFacets;
    return mouth + Math.asin(((2 * f - 1) * landing.half) / radius);
  });
  const first = portalAngles[0],
    last = portalAngles.at(-1);
  const outerArc = first + tau - last;
  const angles = [
    ...portalAngles,
    ...Array.from(
      { length: detail.stairFacets },
      (_, i) => last + (outerArc * (i + 1)) / detail.stairFacets,
    ),
  ];
  for (let i = 1; i < angles.length; i++) {
    const [a, b] = [angles[i - 1], angles[i]];
    const bottom =
      i <= detail.tunnelFacets
        ? [
            archHeight(landing, (i - 1) / detail.tunnelFacets),
            archHeight(landing, i / detail.tunnelFacets),
          ]
        : [0, 0];
    const shell = (angle, y) => p(angle, y, radius);
    quad(
      out,
      'rough',
      [
        shell(a, start + bottom[0]),
        shell(b, start + bottom[1]),
        shell(b, ceiling),
        shell(a, ceiling),
      ],
      shade(rock, 0.85 + (i % 3) * 0.04),
    );
    triangle(out, 'foundation', [[x, start, z], shell(b, start), shell(a, start)], floor);
    if (sealedHeadroom)
      triangle(out, 'rough', [[x, ceiling, z], shell(a, ceiling), shell(b, ceiling)], rock);
  }
  // One model riser per recorded step in close-up. Distant interiors use a coarser helical floor.
  const slopedTread = sealedHeadroom > 0 && !detail.boneFaces;
  const group = slopedTread ? 2 : detail.authoredStairs ? 1 : 7;
  const rotation = stairRotation(portal, landing);
  const treadInner = stairCore * 0.96;
  if (sealedHeadroom) {
    const from = mouth + rotation * steps;
    const to = from + rotation;
    quad(
      out,
      'foundation',
      [
        p(from, surface, treadInner),
        p(to, surface, treadInner),
        p(to, surface, radius),
        p(from, surface, radius),
      ],
      floor,
    );
  }
  for (let i = 0; i < steps; i += group) {
    const j = Math.min(i + group, steps);
    const from = mouth + rotation * i,
      to = mouth + rotation * j;
    const low = start + (span * i) / steps,
      high = start + (span * j) / steps;
    const front = slopedTread ? low : high;
    const top = [
      p(from, front, treadInner),
      p(to, high, treadInner),
      p(to, high, radius),
      p(from, front, radius),
    ];
    quad(out, 'foundation', top, shade(floor, 0.89 + 0.095 * Math.cos(i * 1.2)));
    if (slopedTread) continue;
    if (detail.authoredStairs) {
      // These four edges join adjacent stair undersides into a continuous soffit.
      const underside = [
        p(from, low - 0.12, treadInner),
        p(to, high - 0.12, treadInner),
        p(to, high - 0.12, radius),
        p(from, low - 0.12, radius),
      ];
      quad(out, 'rough', underside.toReversed(), rock);
      if (detail.boneFaces && !sealedHeadroom)
        quad(out, 'rough', [top[2], top[3], underside[3], underside[2]], shade(rock, 0.91));
    }
    quad(
      out,
      'rough',
      [
        p(from, low, treadInner),
        p(from, high, treadInner),
        p(from, high, radius),
        p(from, low, radius),
      ],
      shade(course, 0.94),
    );
  }
  if (!detail.joinery) return;
  // Short chords follow the outer wall without cutting across the walking line.
  const handrail = (step, offset, railRadius) =>
    p(mouth + step * rotation, start + (span * step) / steps + 0.99 + offset, railRadius);
  const railStep = detail.boneFaces ? 2 : 3;
  for (let i = 3; i < steps; i += railStep) {
    const j = Math.min(i + railStep, steps);
    const inner = radius - 0.145,
      outer = inner + 0.036;
    const a = handrail(i, 0.016, inner),
      b = handrail(j, 0.016, inner);
    if (detail.boneFaces)
      quad(out, 'iron', [a, b, handrail(j, 0.016, outer), handrail(i, 0.016, outer)], dark);
    quad(out, 'iron', [a, handrail(i, -0.016, inner), handrail(j, -0.016, inner), b], dark);
    if (detail.boneFaces && i % 10 === 3 && i + 5 < steps) {
      beam(
        out,
        'iron',
        handrail(i, -0.055, radius - 0.004),
        handrail(i, -0.016, inner + 0.013),
        0.025,
        0.025,
        dark,
      );
    }
  }
}

function skull(out, x, y, z, s, color) {
  const perimeter = [
    [-0.085, 0.038],
    [-0.061, 0.094],
    [0.025, 0.108],
    [0.084, 0.073],
    [0.085, 0.006],
    [0.052, -0.055],
    [-0.031, -0.065],
    [-0.065, -0.017],
  ];
  const back = perimeter.map(([a, b]) => [x + a * s, y + b * s, z - 0.067 * s]);
  const front = perimeter.map(([a, b]) => [x + a * s * 0.89, y + b * s * 0.89, z + 0.009 * s]);
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length;
    quad(out, 'rough', [back[j], back[i], front[i], front[j]], shade(color, 0.87 + (i % 3) * 0.09));
    triangle(out, 'rough', [[x, y + 0.023 * s, z + 0.021 * s], front[j], front[i]], color);
  }
  for (const side of [-1, 1]) {
    const cx = x + side * 0.035 * s,
      w = 0.018 * s,
      base = y + 0.011 * s;
    quad(
      out,
      'rough',
      [
        [cx - w, base, z + 0.023 * s],
        [cx + w, base, z + 0.023 * s],
        [cx + w * 0.86, base + 0.022 * s, z + 0.022 * s],
        [cx - w * 0.82, base + 0.024 * s, z + 0.023 * s],
      ],
      dark,
    );
  }
  triangle(
    out,
    'rough',
    [
      [x - 0.009 * s, y - 0.02 * s, z + 0.024 * s],
      [x + 0.009 * s, y - 0.02 * s, z + 0.024 * s],
      [x, y + 0.001 * s, z + 0.024 * s],
    ],
    dark,
  );
}

function longBone(out, x, y, z, angle, s, color) {
  const a = Math.cos(angle) * 0.091 * s,
    b = Math.sin(angle) * 0.091 * s;
  const u = Math.sin(angle) * 0.017 * s,
    v = Math.cos(angle) * 0.017 * s;
  const points = [
    [x - a - u, y - b + v, z],
    [x + a - u, y + b + v, z],
    [x + a + u, y + b - v, z],
    [x - a + u, y - b - v, z],
  ];
  quad(out, 'rough', points.reverse(), color);
}

function hague(out, panelWidth, panelHeight, z, detail, seed) {
  const cols = Math.ceil(panelWidth / (detail.boneSpacing ?? 0.23));
  const bands = detail.boneBands ?? 9;
  for (let row = 0; row < bands; row++) {
    const low = 0.25 + (panelHeight * row) / bands,
      high = 0.25 + (panelHeight * (row + 1)) / bands;
    for (let col = 0; col < cols; col++) {
      const left = -panelWidth / 2 + (panelWidth * col) / cols,
        right = -panelWidth / 2 + (panelWidth * (col + 1)) / cols;
      const k = col * 13 + row * 29 + seed;
      const x = (left + right) / 2,
        y = (low + high) / 2;
      const color = shade(row % 3 === 2 ? ivory : aged, 0.87 + 0.15 * Math.sin(k * 1.46));
      const bottom = low + 0.008 * Math.cos(k * 1.25),
        rim = z + 0.007 * Math.sin(k * 2.8);
      quad(
        out,
        'rough',
        [
          [left, bottom, rim],
          [right, bottom, rim],
          [right, high, rim],
          [left, high, rim],
        ],
        shade(aged, 0.7 + 0.12 * Math.cos(k)),
      );
      if (row % 3 === 2) {
        skull(out, x + 0.01 * Math.sin(k), y, rim + 0.058, 0.82 + 0.13 * Math.cos(k * 1.53), color);
      } else {
        longBone(out, x, y, rim + 0.014, 0.18 * Math.sin(k), 0.95, color);
      }
    }
  }
  box(out, 'ashlar', [-panelWidth * 0.5, 0, z - 0.18], [panelWidth * 0.5, 0.26, z + 0.03], course);
}

const barrelProfile = [
  [0, 0.81],
  [0.45, 0.99],
  [0.64, 1.05],
  [1.28, 1.17],
  [1.47, 1.17],
  [2.27, 1.04],
  [2.46, 1.01],
  [2.82, 0.91],
  [3.06, 0.83],
];
const barrelSkullCourses = [0.545, 1.375, 2.365];
const headShape = [
  [-1, -0.24],
  [-0.64, -0.78],
  [0.48, -0.84],
  [0.98, -0.31],
  [0.88, 0.47],
  [0.28, 1],
  [-0.66, 0.73],
];
const endShape = [
  [-0.92, -0.53],
  [0.78, -0.8],
  [0.9, 0.65],
  [-0.6, 0.92],
];

function barrelRadius(y) {
  const i = barrelProfile.findIndex(([upper]) => y < upper);
  const [y0, a] = barrelProfile[i - 1];
  const [y1, b] = barrelProfile[i];
  return a + ((b - a) * (y - y0)) / (y1 - y0);
}

function barrelRelief(out, facets, angle, y, seed, cranium) {
  const span = tau / facets;
  const radial = barrelRadius(y) * (Math.cos(span / 2) / Math.cos((angle % span) - span / 2));
  const base = 0.68 + 0.2 * Math.sin(seed * 2.03);
  const color = shade(cranium || seed % 4 === 0 ? ivory : aged, base);
  const depth = (cranium ? 0.091 : 0.036) * (0.86 + 0.16 * Math.sin(seed * 2.48));
  const width = (cranium ? 0.095 : 0.073) * (0.88 + 0.21 * Math.sin(seed * 1.74));
  const height = (cranium ? 0.093 : 0.066) * (0.92 + 0.18 * Math.cos(seed * 2.35));
  const turn = 0.68 * Math.sin(seed * 3.07);
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const place = (u, v, lift) => {
    const r = radial + lift;
    return [
      r * Math.sin(angle) + u * Math.cos(angle),
      y + v,
      r * Math.cos(angle) - u * Math.sin(angle),
    ];
  };
  const face = (cranium ? headShape : endShape).map(([u, v], i) =>
    place(
      width * (c * u - s * v),
      height * (s * u + c * v),
      cranium ? 0.019 : i % 2 === 0 ? depth : -0.008,
    ),
  );
  if (!cranium) {
    triangle(out, 'rough', [face[0], face[1], face[2]], color);
    triangle(out, 'rough', [face[0], face[2], face[3]], shade(color, 0.78));
    return;
  }
  const tip = place(width * 0.12, height * 0.13, depth);
  for (const [i, before] of face.entries()) {
    const after = face[(i + 1) % face.length];
    triangle(out, 'rough', [before, after, tip], shade(color, 0.86 + 0.11 * Math.sin(i + seed)));
  }
}

function theBarrel(out, detail) {
  const count = detail.boneFaces ? 20 : 9;
  const point = (r, y, i) => [r * Math.sin((tau * i) / count), y, r * Math.cos((tau * i) / count)];
  for (let row = 1; row < barrelProfile.length; row++) {
    const [y0, r0] = barrelProfile[row - 1],
      [y1, r1] = barrelProfile[row];
    const course = !detail.boneFaces && row % 2 === 0 && row < 7;
    for (let i = 0; i < count; i++) {
      const color = shade(course ? ivory : aged, 0.52 + 0.09 * Math.cos(i * 2.18 + row));
      quad(
        out,
        'rough',
        [point(r0, y0, i), point(r0, y0, i + 1), point(r1, y1, i + 1), point(r1, y1, i)],
        color,
      );
    }
  }
  if (!detail.boneFaces) return;

  const rows = detail.name === 'master' ? 33 : 27;
  const spacing = detail.name === 'master' ? 0.105 : 0.13;
  for (let row = 0; row < rows; row++) {
    const level = 0.1 + (2.85 * (row + 0.5)) / rows;
    if (barrelSkullCourses.some((course) => Math.abs(level - course) < 0.09)) continue;
    const columns = Math.round((tau * barrelRadius(level)) / spacing);
    for (let i = 0; i < columns; i++) {
      const seed = 317 * row + 47 * i + 6;
      const angle = (tau * (i + 0.3 + 0.31 * (row % 2) + 0.14 * Math.sin(seed * 2.36))) / columns;
      barrelRelief(out, count, angle, level + 0.034 * Math.sin(seed), seed, false);
    }
  }
  for (const [row, level] of barrelSkullCourses.entries()) {
    const heads = Math.round((tau * barrelRadius(level)) / 0.205);
    for (let i = 0; i < heads; i++) {
      const seed = 101 * row + 17 * i;
      const angle = (tau * (i + 0.43 + 0.16 * Math.sin(seed * 1.15))) / heads;
      barrelRelief(out, count, angle, level + 0.03 * Math.cos(seed * 2.43), seed, true);
    }
  }
}

// Leave a continuous walk on either side of the barrel. Relief panels
// represent a few bays of the ossuary walls rather than measured exhibits.
function ossuary(out, nodes, detail) {
  const a = nodes[17].point,
    b = nodes[18].point;
  theBarrel(transform(out, 0, [(a[0] + b[0]) / 2, site.routeDepth, (a[1] + b[1]) / 2]), detail);
  if (!detail.boneFaces) return;
  for (const i of [10, 13, 20, 23]) {
    const from = nodes[i],
      to = nodes[i + 1],
      dx = to.point[0] - from.point[0],
      dz = to.point[1] - from.point[1];
    const length = Math.hypot(dx, dz);
    for (const sign of [-1, 1]) {
      const x = (from.point[0] + to.point[0]) / 2 + (sign * 0.99 * dz) / length;
      const z = (from.point[1] + to.point[1]) / 2 - (sign * 0.99 * dx) / length;
      const face = transform(out, Math.atan2(-sign * dz, sign * dx), [x, site.routeDepth, z]);
      hague(face, 3.45, 1.54, 0, detail, i + sign);
    }
  }
}
export function buildCatacombInterior(out, detail) {
  if (detail.name === 'skyline') {
    const reduced = { ...detail, tunnelFacets: 2, stairFacets: 8 };
    const nodes = routeGeometry();
    for (let i = 1; i < nodes.length; i++) passage(out, nodes[i - 1], nodes[i], reduced, i);
    stair(out, site.entrance, nodes[0], reduced);
    stair(out, site.exit, nodes.at(-1), reduced);
    upperLanding(out, site.entrance, detail);
    upperLanding(out, site.exit, detail);
    return;
  }
  const nodes = routeGeometry();
  stair(out, site.entrance, nodes[0], detail);
  stair(out, site.exit, nodes.at(-1), detail);
  upperLanding(out, site.entrance, detail);
  upperLanding(out, site.exit, detail);
  if (detail.joinery) denfertLandingRoom(out, detail);
  for (let i = 1; i < nodes.length; i++) {
    const from = nodes[i - 1];
    const to = nodes[i];

    passage(out, from, to, detail, i);
  }
  ossuary(out, nodes, detail);
}
