/** The cabin the Bonanza G36 and Baron G58 share: the Baron's fuselage grew out of the
 * Bonanza's, and both carry the same panel frame, side panels, six club seats and headliner.
 * Each builder keeps its own instruments, switches and engine quadrant. Model frame: +Y up,
 * +Z forward, +X the pilot's left.
 *
 *  - `beechSkin`      the skin's half width and roof height, from the builder's sections;
 *  - `beechColours`   the beige leather interior's materials;
 *  - `beechPanel`     instrument panel, padded hood, deck and the switch panel under it;
 *  - `sidewallPlate`  a switch or breaker plate on the pilot's side panel;
 *  - `beechCabin`     floor, seats, pedals, side panels, posts, headliner, visors and vents.
 */
import '../../../worldgen/scripts/install-deterministic-math.mjs';
import { cockpitBulkhead } from './cockpit-fit.mjs';
import { partPalette, place, roundedBox } from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { cabinLiner, gaPedal } from './ga-cabin.mjs';
import {
  armrestDepth,
  armrestRows,
  coaming,
  glassSurround,
  graph,
  headliner,
  mapPocket,
  panelStations,
  roofStation,
  smoothstep,
  sunVisor,
  surface,
  ventOutlet,
  wallPanel,
} from './ga-interior.mjs';
import { detailKit, fittedFloor, group, mat, sheet, T } from './mesh-kit.mjs';

/** `ringAt(z)` gives a section's points, 0 at the crown down the left side to 11 at the keel. */
export function beechSkin(ringAt) {
  const halfWidth = (z, y) => {
      const q = ringAt(z);
      for (let k = 0; k <= 10; k++)
        if (y <= q[k][1] && y >= q[k + 1][1])
          return q[k][0] + ((q[k + 1][0] - q[k][0]) * (y - q[k][1])) / (q[k + 1][1] - q[k][1] || 1);
      return y > q[0][1] ? 0 : q[10][0];
    },
    crownAt = (z, x) => {
      const q = ringAt(z),
        a = Math.abs(x);
      for (let k = 0; k < 6; k++)
        if (a >= q[k][0] && a <= q[k + 1][0])
          return q[k][1] + ((q[k + 1][1] - q[k][1]) * (a - q[k][0])) / (q[k + 1][0] - q[k][0] || 1);
      return q[6][1];
    };
  return { halfWidth, crownAt };
}

export function beechColours(root, prefix, { leather, band }) {
  const p = {
    face: mat(`${prefix}-panel`, '#383c40'),
    leather: mat(`${prefix}-leather`, leather),
    piping: mat(`${prefix}-seat-piping`, '#75674f', { metalness: 0, roughness: 0.9 }),
    // Ivory mouldings (Textron panel photographs of both types).
    sidewall: mat(`${prefix}-sidewall`, '#c8bfad'),
    band: mat(`${prefix}-side-leather`, band),
    ceiling: mat(`${prefix}-headliner`, '#d6d0c2'),
    carpet: mat(`${prefix}-carpet`, '#655b4c', { roughness: 1 }),
    belt: mat(`${prefix}-belts`, '#4e483e'),
  };
  root.userData.cabinLining = {
    frame: '#c8bfad',
    ceiling: '#d6d0c2',
    wall: '#c8bfad',
    floor: '#655b4c',
  };
  return p;
}

/** Which surface finish a cabin mesh takes, for `finishCockpit`. */
export const beechFinish = (p) => (mesh) => {
  // Surface preparation may clone materials; names remain stable through batching.
  const name = mesh.material.name;
  if (name === p.face.name) return 'panel';
  if ([p.leather, p.piping, p.band, p.ceiling, p.carpet].some((each) => each.name === name))
    return 'vinyl';
};

/**
 * The panel at `z` from wall to wall under `outline` ([x, y], pilot's left foot round to the
 * right), `holes` cut in it for the displays; the padded hood over it drooping at both ends, and
 * the deck to the foot of the windscreen at `screen`; and the switch panel from the outline's
 * feet down to `bottom`, whose face stands at the returned station.
 */
export function beechPanel(d, m, p, { z, outline, holes, bottom, screen = 1.405 }) {
  const { halfWidth, crownAt } = m.skin,
    fit = ([x, y, zz], margin = 0.012) => {
      const limit = halfWidth(zz, y) - margin;
      return [T.MathUtils.clamp(x, -limit, limit), y, zz];
    },
    feet = outline[0][1];
  sheet(
    d,
    outline.map(([x, y]) => fit([x, y, z])),
    p.face,
    [0, 0, -1],
    holes,
  );
  // Closed behind the display cut-outs, where a hairline between bezel and screen showed the
  // nose, and again from in front.
  for (const [dz, normal] of [
    [0.03, -1],
    [0.065, 1],
  ])
    sheet(
      d,
      outline.map(([x, y]) => fit([x, y, z + dz])),
      m.dark,
      [0, 0, normal],
    );
  coaming(d, {
    outline,
    z,
    overhang: (_, y) => 0.018 + 0.05 * smoothstep(feet + 0.05, feet + 0.24, y),
    thickness: 0.024,
    fit,
    material: m.dark,
    middle: [0, feet + 0.1],
    sill: (x, y) => fit([x, Math.min(y, crownAt(screen, x) - 0.008), screen], 0.006),
  });
  const proud = 0.008,
    half = Math.max(...outline.map(([x]) => x));
  surface(
    d,
    [
      [feet + 0.004, 0],
      [feet + 0.001, -proud],
      [bottom + 0.014, -proud],
      [bottom + 0.004, -proud + 0.004],
      [bottom, 0.006],
      [bottom + 0.004, 0.13],
    ].map(([y, dz]) => [-half, half].map((x) => fit([x, y, z + dz]))),
    p.face,
    { toward: () => [0, 0.05, -1], crease: 30 },
  );
  return z - proud;
}

/** Half width of the cabin inside its side panels: they stand well off the skin below the
 * sills, over the wing's root, and meet it at the windows. */
const sideWall = (halfWidth) => (z, y) =>
  halfWidth(z, y) - 0.095 * (1 - smoothstep(1.2, 1.44, y)) * (1 - 0.6 * smoothstep(1.4, 2.02, -z));

/** A plate `size` [along, up] on the pilot's side panel, in its own frame: +X aft, facing
 * inboard along -Z. `draw(kit)` adds its switches. */
export function sidewallPlate(cabin, name, m, { z, y, size, material, draw }) {
  const wall = sideWall(m.skin.halfWidth),
    h = size[1] / 2,
    lean = Math.atan2(wall(z, y + h) - wall(z, y - h), 2 * h),
    // The cabin narrows toward the panel.
    yaw = Math.atan2(wall(z + size[0] / 2, y) - wall(z - size[0] / 2, y), size[0]),
    g = group(cabin, name, [(wall(z, y + h) + wall(z, y - h)) / 2 - 0.036, y, z]);
  // Lying on the side panel, which leans out toward the sill.
  g.rotation.set(lean, Math.PI / 2 + yaw, 0, 'YXZ');
  const d = detailKit(g, name);
  d.add(place(roundedBox([size[0], size[1], 0.022], 0.006, 1, 2), [0, 0, 0.009]), material);
  draw(d, -0.002);
  d.finish();
}

const FLOOR = 0.7675;

/** Everything aft of and under the panel. `m` is the builder's hand-over: `skin`, `rings`,
 * `windows`, `windscreen` and its materials; `eye` the pilot's. */
export function beechCabin(d, cabin, root, m, p, { prefix, eye, bindings, ink, black }) {
  const { halfWidth, crownAt } = m.skin,
    wall = sideWall(halfWidth);
  // Floor on to the firewall, inside the tapering aft cabin.
  fittedFloor(d, m.rings, p.carpet, {
    y: FLOOR,
    front: 1.47,
    back: -2.02,
    width: 1.08,
    thickness: 0.03,
  });
  cockpitBulkhead(d, root, { z: 1.465, yFrom: 0.7, yTo: 1.45, material: m.dark });
  cockpitBulkhead(d, root, {
    z: -2.015,
    yFrom: 0.72,
    yTo: 1.82,
    material: p.band,
    steps: 12,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  // Six seats: the front pair, an aft-facing pair back to back with it, and a forward-facing
  // pair, closer together where the cabin narrows.
  const palette = {
    cushion: p.leather,
    trim: p.piping,
    metal: m.metal,
    strap: p.belt,
    buckle: m.metal,
  };
  for (const side of [-1, 1])
    for (const [x, y, zz, turn, width] of [
      [0.28, eye[1] - 0.78, eye[2] - 0.1, 0, 0.45],
      [0.27, 1.0, -0.5, Math.PI, 0.43],
      [0.235, 0.98, -1.68, 0, 0.42],
    ])
      crewSeat(d, 'light', {
        at: [side * x, y, zz],
        rotation: [0, turn, 0],
        width,
        floor: y - FLOOR,
        recline: turn ? 0.14 : 0.2,
        armrests: 'none',
        harness: zz > 0,
        palette,
      });

  // Side panels: ivory mouldings with an armrest, a leather band under the sills.
  const arm = 1.19,
    rows = armrestRows(arm),
    base = FLOOR - 0.004,
    rearSill = graph([
      [-2.02, 1.378],
      [-0.04, 1.45],
    ]);
  for (const side of [-1, 1]) {
    const card = { side, wall, inset: 0.01, material: p.sidewall, split: [11, p.band] };
    for (const [front, back, sill, armrest, marks] of [
      [1.44, -0.03, () => 1.49, { y: arm, from: 0, to: 0.62, reach: 0.045 }, [0.62, 0.55, 0.07]],
      [-0.04, -2.01, rearSill, { y: arm, from: -1.9, to: -0.3, reach: 0.036 }, [-0.37, -1.83]],
    ])
      wallPanel(d, {
        ...card,
        zs: panelStations(front, back, marks, 0.18),
        ys: (zz) => rows(base, sill(zz)),
        depth: armrestDepth({ front, back, bottom: base, top: sill, armrest }),
      });
    mapPocket(d, {
      side,
      wall,
      front: 1.0,
      back: 0.68,
      bottom: 0.86,
      top: 1.05,
      inset: 0.026,
      material: p.band,
      dark: m.dark,
    });
    for (const j of [-1, 1]) {
      const g = group(cabin, `${prefix}-pedal-${side}-${j}`, [side * 0.28 + j * 0.075, 0.86, 1.25]),
        pd = detailKit(g, g.name);
      gaPedal(pd, { side: j, drop: 0.06, tread: partPalette().tread });
      pd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.035,
      });
    }
  }
  // The one cabin door forward is on the right, over the wing: its lever in a dark recess.
  const door = -(wall(0.36, 1.34) - 0.028);
  d.add(place(roundedBox([0.008, 0.056, 0.16], 0.003, 1, 2), [door, 1.34, 0.36]), black);
  d.add(place(roundedBox([0.014, 0.022, 0.125], 0.005, 1, 2), [door + 0.014, 1.34, 0.35]), m.metal);

  // The footwells' sides, then the posts between the windows; the headliner takes over above.
  cabinLiner(d, root, {
    zFrom: 1.465,
    zTo: 1.1,
    yFrom: 0.66,
    yTo: 1.5,
    material: p.sidewall,
    zSteps: 3,
    rows: 3,
    reach: 0.68,
  });
  cabinLiner(d, root, {
    zFrom: 1.4,
    zTo: -2.015,
    yFrom: 1.4,
    yTo: 1.99,
    // Up to the headliner's edge: a longer strip would cut the corner of the dome in front of it.
    from: 0.38,
    material: p.sidewall,
    zSteps: 9,
    rows: 3,
    depth: 4,
    reach: 0.68,
    // Behind the edges of the side panels and the headliner.
    inset: 0.005,
  });
  headliner(
    d,
    [0.567, 0.562, 0.51, 0.4, 0.2, -0.08, -0.4, -0.78, -1.08, -1.38, -1.7, -2.01].map((zz) => {
      // Its front edge laps over the windscreen's trim, whose corners it covers.
      const lap = zz > 0.565 ? 0 : 0.012 * smoothstep(0.36, 0.53, zz);
      return roofStation(zz, {
        top: (x) => crownAt(zz, x) - 0.026 - lap,
        // Clear of the window trim's upper edge, which it covers.
        wall: (y) => halfWidth(zz, y) - 0.034 - lap,
        // The windows' tops stand 14 cm under the crown all the way back.
        low: crownAt(zz, 0) - 0.132,
      });
    }),
    p.ceiling,
  );
  // Moulded trim round every pane, square to the domed side.
  const axis = ([, , zz]) => [0, 1.3, zz];
  for (const { loop } of m.windows)
    glassSurround(d, loop, p.sidewall, { toward: axis, inset: 0.02, lap: 0.004, width: 0.032 });
  const screen = m.windscreen;
  glassSurround(d, screen, p.sidewall, {
    toward: [0, 1.4, 0.4],
    inset: 0.03,
    lap: 0.01,
    width: 0.05,
    // The foot of the windscreen is the hood's.
    skip: (i) => screen[i][2] > 1.35 && screen[(i + 1) % screen.length][2] > 1.35,
  });
  for (const side of [-1, 1])
    sunVisor(d, {
      at: [side * 0.25, crownAt(0.5, 0.25) - 0.066, 0.555],
      size: [0.3, 0.14],
      rotation: [-0.06, 0, side * -0.27],
      material: p.band,
      metal: m.metal,
    });
  // Overhead: a plate with two fresh-air outlets and a reading light for each row.
  for (const zz of [0.14, -1.06]) {
    const y = crownAt(zz, 0.08) - 0.028;
    d.add(place(roundedBox([0.25, 0.014, 0.12], 0.006, 1, 2), [0, y, zz]), p.sidewall);
    d.add(new T.CylinderGeometry(0.017, 0.02, 0.006, 16), ink, [0, y - 0.009, zz]);
    for (const x of [-0.08, 0.08])
      ventOutlet(d, {
        at: [x, y - 0.007, zz],
        radius: 0.023,
        rotation: [-Math.PI / 2, 0, 0],
        ring: m.metal,
        ball: black,
        vane: m.dark,
      });
  }
}
