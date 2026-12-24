/** What stands over the Mustang's panel: the black hood that runs back from the foot of the
 * windscreen, the padded crash roll along its aft edge, and the K-14 gunsight on its crown. Shapes
 * follow the USAAF cockpit photograph and the stock J 26 in REFERENCES.md. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  bar,
  lathe,
  place,
  roundedBox,
  tube,
} from '../../../../../../packages/entities/scripts/aircraft/cockpit-parts.mjs';
import {
  artDisc,
  artLine,
  artText,
  polar,
  printed,
} from '../../../../../../packages/entities/scripts/aircraft/gauge-atlas.mjs';

const material = (name, color, roughness, metalness = 0) =>
  new T.MeshStandardMaterial({ name, color, roughness, metalness });
/** Paint and leather of the hood, roll and sight; none is bare metal. */
export const HOOD_MATERIALS = {
  shroud: material('hood-black', '#1d2022', 0.9),
  leather: material('crash-roll-leather', '#3d4142', 0.72),
  casting: material('sight-casting', '#23272a', 0.6, 0.1),
  cover: material('sight-cover-grey', '#565c5e', 0.55, 0.25),
  stencil: material('sight-stencil', '#8a877a', 0.9),
  cable: material('sight-cable-braid', '#8b8b80', 0.9),
};

/** A grid of `rows` of points as a smooth surface whose faces point along `outward(point)`. */
function sheet(rows, outward) {
  const wide = rows[0].length,
    positions = rows.flat().flatMap((p) => p.toArray()),
    indices = [],
    v = new T.Vector3(),
    w = new T.Vector3();
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j + 1 < wide; j++) {
      const a = rows[i][j],
        b = rows[i][j + 1],
        c = rows[i + 1][j];
      const flip = v.subVectors(b, a).cross(w.subVectors(c, a)).dot(outward(a)) < 0;
      const [p, q, r, s] = [
        i * wide + j,
        i * wide + j + 1,
        (i + 1) * wide + j + 1,
        (i + 1) * wide + j,
      ];
      indices.push(...(flip ? [p, r, q, p, s, r] : [p, q, r, p, r, s]));
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** How far the hood lies above the bare metal of the canopy sill it covers. */
const LAP = 0.003;

/** The hood's two edges: the roll's centreline and the line on the deck under the glass. */
function hoodEdges({ hood }, deckTop, sill) {
  const mirrored = (points) => [
    ...points,
    ...points
      .slice(0, -1)
      .reverse()
      .map(([x, y, z]) => [-x, y, z]),
  ];
  const curve = (points) =>
    new T.CatmullRomCurve3(mirrored(points).map((p) => new T.Vector3(...p)));
  return {
    aft: curve(hood.line),
    // At the sill the front edge lies on the canopy ledge; elsewhere it tucks under the skin.
    front: curve(
      hood.deck.map((x, i) =>
        i ? [x, deckTop(x, hood.front) - 0.008, hood.front] : [x, sill + LAP, hood.front - 0.03],
      ),
    ),
  };
}

/**
 * The hood, its roll and the closing panel round the instruments. The hood is one skin from the
 * roll to the deck, so nothing shows between the roll and the panel: the aircraft's roll is the
 * padded lip of the hood, not a bar standing clear of it.
 */
export function addHood(cabin, layout, { mesh, deckTop, cabinWidth, sill, screw }) {
  const { hood, panelZ } = layout,
    { aft, front } = hoodEdges(layout, deckTop, sill),
    N = 56,
    ROWS = 5;
  const up = new T.Vector3(0, 1, 0),
    line = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N,
        p = aft.getPoint(u),
        q = front.getPoint(u);
      // Outward across the roll, in its own cross-section.
      const out = new T.Vector3(p.x, 0, 0)
        .multiplyScalar(0.6)
        .addScaledVector(up, 0.25)
        .projectOnPlane(aft.getTangent(u))
        .normalize();
      return { p, q, out };
    });
  // At the sill everything stays inboard of the windscreen, whose foot stands on the same ledge.
  const ledge = (z) => cabinWidth(sill, z) + 0.008;
  const within = (point, inset = 0) => {
    const limit = ledge(point.z) - inset;
    return point.setX(Math.min(limit, Math.max(-limit, point.x)));
  };
  const skin = (lift) =>
    Array.from({ length: ROWS + 1 }, (_, row) =>
      line.map(({ p, q, out }) => {
        const t = row / ROWS,
          point = p
            .clone()
            .addScaledVector(out, lift * hood.roll)
            .lerp(q, t)
            .addScaledVector(out, 0.006 * Math.sin(Math.PI * t));
        return within(point.setY(Math.max(point.y, sill + LAP)));
      }),
    );
  // Inside, the skin runs on down over the canopy ledge and the top of the wall, as the black side
  // sheets of the real cockpit do ahead of the arch.
  const lined = skin(-0.45).map((row) => {
    const skirt = (end, side) => {
      const { z } = end;
      return [sill + LAP, 2.05, 2.03].map(
        (y) => new T.Vector3(side * (cabinWidth(y, z) - 0.0235), y, z),
      );
    };
    return [...skirt(row[0], 1).reverse(), ...row, ...skirt(row.at(-1), -1)];
  });
  // Outside, its edge turns down onto the ledge.
  const outer = skin(0.86).map((row) => {
    const foot = ({ z }, side) => new T.Vector3(side * ledge(z), sill - 0.001, z);
    return [foot(row[0], 1), ...row, foot(row.at(-1), -1)];
  });
  const centre = new T.Vector3(0, 1.95, 0.6);
  const outside = (p) => p.clone().sub(centre).setZ(0);
  // Toward the pilot: under the roof that is down, but over the ledge it is up and inboard.
  const inside = (p) =>
    p.y < sill + 0.012 ? new T.Vector3(-Math.sign(p.x), 0.5, 0) : outside(p).negate();
  mesh(
    cabin,
    'panel-hood',
    mergeGeometries([sheet(outer, outside), sheet(lined, inside)]),
    HOOD_MATERIALS.shroud,
  );
  // The roll: a fat leather-covered pad, its ends seated on the sill at the windscreen arch.
  mesh(
    cabin,
    'crash-roll',
    new T.TubeGeometry(aft, 72, hood.roll, 14, false),
    HOOD_MATERIALS.leather,
  );
  for (const u of [0, 1])
    mesh(
      cabin,
      `crash-roll-end-${u}`,
      new T.SphereGeometry(hood.roll, 14, 8),
      HOOD_MATERIALS.leather,
      aft.getPoint(u).toArray(),
    );
  // The bulkhead the instrument panel is shock-mounted on, closing the hood round it.
  const z = panelZ + 0.022,
    rim = line.map(({ p, q, out }) => {
      const a = p.clone().addScaledVector(out, 0.3 * hood.roll);
      return within(a.lerp(q, (z - a.z) / (q.z - a.z)), 0.011);
    }),
    shape = new T.Shape(rim.map(({ x, y }) => new T.Vector2(x, y))),
    sides = [2.03, 1.95, 1.86, 1.79, 1.745].map((y) => [cabinWidth(y, z) - 0.004, y]);
  for (const [x, y] of sides) shape.lineTo(-x, y);
  for (const [x, y] of sides.toReversed()) shape.lineTo(x, y);
  shape.closePath();
  mesh(
    cabin,
    'panel-bulkhead',
    new T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }),
    HOOD_MATERIALS.shroud,
    [0, 0, z],
  );
  for (const side of [-1, 1])
    for (const [i, [x, y]] of [
      [0.262, 2.165],
      [0.318, 2.1],
      [0.352, 2.03],
      [0.36, 1.95],
      [0.36, 1.87],
      [0.36, 1.8],
    ].entries())
      screw(cabin, `bulkhead-fastener-${side}-${i}`, side * x, y, z - 0.001);
}

/**
 * The K-14 on the hood's crown: a big leather crash pad over the sight head, the wingspan scale
 * round its back edge, the range drum on the pilot's left, and the tilted reflector plate at eye
 * level. The head stands on a ring mount on a shelf from the panel bulkhead.
 */
export function addGunsight(cabin, layout, api) {
  const { group, mesh, glass, silver, text } = api,
    { casting, cover, leather, cable, stencil } = HOOD_MATERIALS,
    ink = '#d9d7c8';
  // Local origin: the pad's lower edge, on the plane of the wingspan scale.
  const sight = group(cabin, 'k14-gunsight', [0, 2.264, layout.hood.line.at(-1)[2] + 0.004]);
  mesh(
    sight,
    'sight-head',
    place(roundedBox([0.132, 0.087, 0.086], 0.007, 1), [0, -0.004, 0.022]),
    casting,
  );
  // The pad: a half dome, flat below, bulging toward the pilot.
  const [a, b, c] = [0.0725, 0.076, 0.041],
    SOFT = 0.62;
  const dome = Array.from({ length: 8 }, (_, j) =>
    Array.from({ length: 23 }, (_, i) => {
      const turn = (Math.PI * i) / 22,
        rise = (Math.PI / 2) * (j / 7),
        r = j === 7 ? 0 : Math.pow(Math.cos(rise), SOFT);
      return new T.Vector3(a * r * Math.cos(turn), b * r * Math.sin(turn), -c * Math.sin(rise));
    }),
  );
  const underside = [dome.map((ring) => ring[0]), dome.map((ring) => ring.at(-1))];
  mesh(
    sight,
    'sight-pad',
    mergeGeometries([
      sheet(dome, (p) => new T.Vector3(p.x, p.y + 0.004, -0.03)),
      sheet(underside, () => new T.Vector3(0, -1, 0)),
    ]),
    leather,
  );
  // NO HAND HOLD, stencilled across the front of the pad.
  text(sight, 'sight-pad-no', 'NO', 0, 0.03, -c - 0.0008, 0.0011, stencil);
  text(sight, 'sight-pad-warning', 'HAND HOLD', 0, 0.018, -c - 0.0008, 0.0011, stencil);
  // Wingspan in feet round the back of the pad, 60 at the top.
  const R = 0.0845,
    scale = new T.CircleGeometry(R, 30, 0, Math.PI).rotateY(Math.PI),
    sp = scale.getAttribute('position'),
    su = scale.getAttribute('uv');
  for (let i = 0; i < sp.count; i++)
    su.setXY(i, 0.5 - sp.getX(i) / R / 2, 0.5 - sp.getY(i) / R / 2);
  let art = artDisc(1.02, '#15181a');
  for (const [feet, degrees] of [
    [100, -52],
    [90, -39],
    [80, -26],
    [70, -13],
    [60, 0],
    [50, 15],
    [40, 34],
    [35, 50],
  ]) {
    const turn = (degrees * Math.PI) / 180,
      [x, y] = polar(turn, 0.94);
    art += artText(feet, x, y, 0.066, { fill: ink, spin: turn });
  }
  const wingspan = printed(scale, art, R * 2);
  wingspan.name = 'sight-wingspan-scale';
  wingspan.position.z = 0.002;
  sight.add(wingspan);
  // The oblong access cover below the pad, with its two catches.
  mesh(
    sight,
    'sight-cover',
    place(roundedBox([0.122, 0.036, 0.005], 0.0024, 1), [0, -0.024, -0.0225]),
    cover,
  );
  for (const side of [-1, 1]) {
    mesh(sight, `sight-cover-catch-${side}`, new T.BoxGeometry(0.005, 0.01, 0.004), casting, [
      side * 0.022,
      -0.016,
      -0.026,
    ]);
    mesh(
      sight,
      `sight-cover-screw-${side}`,
      new T.CylinderGeometry(0.003, 0.003, 0.003, 8).rotateX(Math.PI / 2),
      silver,
      [side * 0.055, -0.036, -0.0255],
    );
    // Lens windows in the top of the head, throwing the reticles up at the reflector.
    mesh(sight, `sight-lens-${side}`, new T.CylinderGeometry(0.024, 0.024, 0.003, 18), cover, [
      side * 0.031,
      0.0405,
      0.036,
    ]);
    // Clamps holding the foot of the reflector.
    mesh(
      sight,
      `sight-reflector-clamp-${side}`,
      bar([side * 0.056, 0.036, 0.062], [side * 0.056, 0.093, 0.05], 0.0042, 8),
      casting,
    );
  }
  // Range drum and dimmer on the pilot's left, turned about a cross-shaft.
  const drum = (name, radius, at, wide, marks) => {
    const profile = [
        [0, 0],
        [radius, 0],
        [radius, wide * 0.55],
        [radius * 0.93, wide * 0.6],
        [radius * 0.93, wide * 0.95],
        [radius * 0.82, wide],
        [0, wide],
      ],
      side = place(lathe(profile, 20), at, [0, 0, -Math.PI / 2]);
    mesh(sight, name, side, casting);
    const rim = new T.CylinderGeometry(radius + 0.0004, radius + 0.0004, wide * 0.42, 24, 1, true);
    let numbers = `<rect x="-1" y="-1" width="2" height="2" fill="#15181a"/>`;
    for (let i = 0; i < marks; i++) {
      const x = -1 + (2 * (i + 0.5)) / marks;
      numbers += artLine([x, -1], [x, i % 3 ? -0.2 : 0.7], 0.022, ink);
    }
    const band = printed(rim, numbers, [2 * Math.PI * radius, wide * 0.42]);
    band.rotation.z = -Math.PI / 2;
    band.position.set(at[0] + wide * 0.28, at[1], at[2]);
    sight.add(band);
  };
  drum('sight-range-drum', 0.027, [0.066, -0.013, 0.02], 0.026, 30);
  drum('sight-dimmer', 0.012, [-0.066, -0.006, 0.02], 0.014, 12);
  // The reflector leans back over the lenses; its top corners are cut and its edges look dark.
  const w = 0.066,
    h = 0.074,
    outline = [
      [-w, 0],
      [w, 0],
      [w, h - 0.01],
      [w - 0.01, h],
      [-w + 0.01, h],
      [-w, h - 0.01],
    ],
    plate = new T.Group();
  plate.name = 'sight-reflector';
  plate.position.set(0, 0.082, 0.056);
  plate.rotation.x = -0.72;
  sight.add(plate);
  mesh(
    plate,
    'canopy-gunsight-glass',
    new T.ExtrudeGeometry(new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y))), {
      depth: 0.003,
      bevelEnabled: false,
    }),
    glass,
    [0, 0, -0.0015],
  );
  mesh(
    plate,
    'sight-reflector-edge',
    tube(
      outline.map(([x, y]) => [x, y, 0]),
      0.0011,
      5,
      true,
    ),
    cover,
  );
  // Ring mount, and the shelf it stands on.
  mesh(
    sight,
    'sight-mount-ring',
    place(
      lathe(
        [
          [0, 0],
          [0.036, 0],
          [0.036, 0.006],
          [0.031, 0.008],
          [0.031, 0.022],
          [0, 0.022],
        ],
        22,
      ),
      [0, -0.069, 0.016],
    ),
    cover,
  );
  mesh(
    sight,
    'sight-mount-shelf',
    place(roundedBox([0.108, 0.008, 0.15], 0.0036, 1), [0, -0.0715, 0.058]),
    casting,
  );
  for (const side of [-1, 1])
    mesh(sight, `sight-mount-strap-${side}`, new T.BoxGeometry(0.004, 0.05, 0.03), casting, [
      side * 0.054,
      -0.052,
      0.052,
    ]);
  // Braided supply cable from the head down behind the panel.
  mesh(
    sight,
    'sight-cable',
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [-0.066, -0.028, 0.03],
          [-0.098, -0.034, 0.012],
          [-0.12, -0.022, 0.03],
          [-0.122, -0.022, 0.07],
          [-0.118, -0.034, 0.105],
        ].map((point) => new T.Vector3(...point)),
      ),
      20,
      0.0055,
      7,
      false,
    ),
    cable,
  );
}
