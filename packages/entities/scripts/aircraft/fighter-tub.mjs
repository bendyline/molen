/** The tub of a single-seat fighter: side walls that follow the skin up to the canopy sill, the
 * padded sills on them, console tops and sides, floor, and the bulkheads fore and aft. A builder
 * gives its type's heights, widths and colours and adds the panels, seat and controls.
 *
 * The walls and sills are one node named `cockpit-side-trim`, which tells `cabin-sides.mjs` that
 * this type needs no generic side fittings. Model frame: +Y up, +Z forward, +X the pilot's left.
 */
import { cockpitBulkhead, skinSection, wallAt } from './cockpit-fit.mjs';
import { padSection, sweep } from './console-panels.mjs';
import { detailKit, quad, sheet, T } from './mesh-kit.mjs';

/** Sidewall liners from `yFrom` up to the canopy sill, `inset` inside the skin. Each station's
 * column climbs the wall in 1 cm steps and stops below `yTo` where that side's skin ends or jumps
 * to another surface (a shoulder or chine outboard), so the liner meets the sill instead of
 * leaving a painted strip above its last row, and never reaches out through the skin. Where the
 * skin swells past `half` (a shoulder, a chine) the wall stands there instead. `yTo` may be a
 * function of z, for a sill that slopes past a canopy bow the column would otherwise climb.
 * `lean` { from, to }: above height `from` the wall leans in, to half-width `to` at the sill, for a
 * skin whose shoulder runs out nearly flat from the sill (the column then follows its own line, not
 * the far wall's jumps).
 * Returns the top of each side's columns, [x, y, z] aft to forward. */
export function sillLiner(
  d,
  root,
  {
    zFrom,
    zTo,
    yFrom,
    yTo,
    material,
    zSteps = 14,
    ySteps = 8,
    inset = 0.008,
    half = Infinity,
    lean,
  },
) {
  const tops = {};
  for (const side of [1, -1]) {
    const columns = [];
    for (let i = 0; i <= zSteps; i++) {
      const z = zFrom + ((zTo - zFrom) * i) / zSteps,
        highest = typeof yTo === 'function' ? yTo(z) : yTo,
        segments = skinSection(root, z),
        limit = (y) =>
          lean && y > lean.from
            ? half + ((lean.to - half) * (y - lean.from)) / (highest - lean.from)
            : half,
        wall = (y) => {
          const x = wallAt(segments, y, side);
          return x === undefined || !lean ? x : side * Math.min(side * x, limit(y) + inset);
        };
      let lo = yFrom,
        last = wall(yFrom);
      if (last === undefined) {
        columns.push(undefined);
        continue;
      }
      for (let y = yFrom + 0.01; y <= highest + 1e-9; y += 0.01) {
        const x = wall(y);
        if (x === undefined || Math.abs(x - last) > 0.03) break;
        lo = y;
        last = x;
      }
      // The sill to a millimetre: whole centimetres would leave a saw edge along it.
      for (let k = 1; k < 10; k++) {
        const x = wall(lo + 0.001);
        if (x === undefined || Math.abs(x - last) > 0.03 || lo + 0.001 > highest) break;
        lo += 0.001;
        last = x;
      }
      columns.push(
        Array.from({ length: ySteps + 1 }, (_, j) => {
          const y = yFrom + ((lo - yFrom) * j) / ySteps,
            x = wall(y);
          return x === undefined ? undefined : [side * Math.min(side * x - inset, half), y, z];
        }),
      );
    }
    for (let i = 0; i < zSteps; i++)
      for (let j = 0; j < ySteps; j++) {
        const corners = [
          columns[i]?.[j],
          columns[i + 1]?.[j],
          columns[i + 1]?.[j + 1],
          columns[i]?.[j + 1],
        ];
        if (corners.every(Boolean)) quad(d, ...corners, material, [-side, 0, 0]);
      }
    tops[side] = columns.map((column) => column?.[ySteps]).filter(Boolean);
  }
  return tops;
}
/** A sill line without the small steps between one skin panel and the next: a pad laid along it
 * keeps a clean edge. */
const eased = (row) => {
  let line = row;
  for (let pass = 0; pass < 3; pass++)
    line = line.map((p, i) => {
      const [a, b] = [line[i - 1], line[i + 1]];
      return a && b ? p.map((v, k) => (k === 2 ? v : (a[k] + 2 * v + b[k]) / 4)) : p;
    });
  return line;
};
/** A shelf at height `y` from its outboard edge `x` out to the skin, both sides: the part of a
 * console top or floor that meets the curving wall. */
export function consoleShelf(
  d,
  root,
  { zFrom, zTo, y, x, material, steps = 8, inset = 0.008, half = Infinity },
) {
  for (const side of [1, -1]) {
    const row = [];
    for (let i = 0; i <= steps; i++) {
      const z = zFrom + ((zTo - zFrom) * i) / steps,
        wall = wallAt(skinSection(root, z), y, side);
      if (wall !== undefined) row.push([z, side * Math.min(side * wall - inset, half)]);
    }
    for (let i = 0; i + 1 < row.length; i++) {
      const [z0, w0] = row[i],
        [z1, w1] = row[i + 1];
      quad(d, [side * x, y, z0], [side * x, y, z1], [w1, y, z1], [w0, y, z0], material, [0, 1, 0]);
    }
  }
}

/**
 * Build the tub. `z` is { aft, seat, console, panel, front }: the rear bulkhead, the aft and
 * forward ends of the consoles, the instrument panel's plane and the front of the footwell.
 * `y` is { floor, deck, skirt, sill }: the floor, the console tops, the panel's lower edge (its
 * plane is closed to the walls above that) and a height above any sill (or a function of z).
 * `inner` is the consoles' inboard half-width, `half` the tub's greatest where the skin is wider,
 * and `lean` how its walls come in to the sill (see `sillLiner`).
 * `pad` is { wide, deep, round, from, to, lift } for the padded sills, or false. `paint` is
 * { wall, deck, floor, pad, bulkhead, panel }. Returns { tops, padAt, wallAt }: `padAt(side, z)`
 * is the sill's inboard top edge and `wallAt(side, y, z)` the liner's x.
 */
export function fighterTub(
  d,
  root,
  cabin,
  { z, y, inner, half = Infinity, lean, pad, paint, inset = 0.018 },
) {
  const trim = detailKit(cabin, 'cockpit-side-trim');
  const tops = sillLiner(trim, root, {
    zFrom: z.aft,
    zTo: z.front,
    yFrom: y.floor,
    yTo: y.sill,
    material: paint.wall,
    zSteps: 18,
    ySteps: 6,
    inset,
    half,
    lean,
  });
  const line = { 1: eased(tops[1]), [-1]: eased(tops[-1]) };
  const at = (side, zz) => {
    const row = line[side],
      i = Math.min(
        row.length - 1,
        Math.max(
          1,
          row.findIndex((p) => p[2] >= zz),
        ),
      ),
      [a, b] = [row[i - 1], row[i]],
      f = Math.max(0, Math.min(1, (zz - a[2]) / (b[2] - a[2])));
    return a.map((v, k) => (k === 2 ? zz : v + (b[k] - v) * f));
  };
  // Floor and console tops run out to the liners, a little past them so no seam shows.
  consoleShelf(d, root, {
    zFrom: z.aft,
    zTo: z.front,
    y: y.floor,
    x: 0,
    material: paint.floor,
    steps: 8,
    inset: inset - 0.004,
    half: half + 0.004,
  });
  consoleShelf(d, root, {
    zFrom: z.seat,
    zTo: z.console,
    y: y.deck,
    x: inner,
    material: paint.deck,
    steps: 8,
    inset: inset - 0.004,
    half: half + 0.004,
  });
  for (const side of [-1, 1]) {
    // The console's side toward the seat, with a rolled top edge, and its forward end.
    quad(
      d,
      [side * inner, y.floor, z.seat],
      [side * inner, y.floor, z.console],
      [side * inner, y.deck - 0.012, z.console],
      [side * inner, y.deck - 0.012, z.seat],
      paint.deck,
      [-side, 0, 0],
    );
    sweep(
      d,
      side,
      [
        [side * inner, y.deck, z.seat],
        [side * inner, y.deck, z.console],
      ],
      [
        [-0.012, 0.0004],
        [-0.004, -0.002],
        [0, -0.012],
      ],
      paint.deck,
      { caps: false, outward: true },
    );
    const segments = skinSection(root, z.console),
      skin = wallAt(segments, y.deck - 0.02, side) ?? side * (inner + 0.2),
      end = side * Math.min(side * skin, half + inset);
    // A skin that swells out to a shoulder may be much narrower at the floor than at the deck.
    const outboard = lean
      ? [0, 0.25, 0.5, 0.75, 1].map((t) => {
          const h = y.floor + (y.deck - y.floor) * t,
            wall = wallAt(segments, h, side) ?? end;
          return [side * Math.min(side * wall, side * end) - side * inset, h, z.console];
        })
      : [
          [end - side * inset, y.floor, z.console],
          [end - side * inset, y.deck, z.console],
        ];
    sheet(
      d,
      [[side * inner, y.floor, z.console], ...outboard, [side * inner, y.deck, z.console]],
      paint.deck,
      [0, 0, 1],
    );
  }
  cockpitBulkhead(d, root, {
    z: z.front,
    yFrom: y.floor,
    yTo: y.skirt + 0.1,
    material: paint.bulkhead,
    steps: 10,
    inset: inset - 0.004,
  });
  cockpitBulkhead(d, root, {
    z: z.panel + 0.004,
    yFrom: y.skirt,
    yTo: Math.min(at(1, z.panel)[1], at(-1, z.panel)[1]),
    material: paint.panel ?? paint.bulkhead,
    steps: 8,
    inset: inset - 0.004,
    half: half + 0.004,
  });
  cockpitBulkhead(d, root, {
    z: z.aft + 0.004,
    yFrom: y.floor,
    yTo: Math.min(tops[1][0][1], tops[-1][0][1]),
    material: paint.bulkhead,
    steps: 10,
    inset: inset - 0.004,
    normal: [0, 0, 1],
  });
  if (pad) {
    const { wide = 0.07, deep = 0.05, round = 0.014, from = z.seat, to = z.panel, lift = 0 } = pad,
      steps = 9;
    for (const side of [-1, 1])
      sweep(
        trim,
        side,
        Array.from({ length: steps + 1 }, (_, i) => {
          const p = at(side, from + ((to - from) * i) / steps);
          // Outboard of the liner, so the pad grows out of the wall.
          return [p[0] + side * 0.006, p[1] + lift, p[2]];
        }),
        padSection(wide + 0.006, deep, round),
        paint.pad,
        { crease: 60, outward: true },
      );
  }
  trim.finish();
  return {
    tops,
    padAt: (side, zz) => {
      const p = at(side, zz);
      return [p[0] - side * (pad?.wide ?? 0), p[1] + (pad?.lift ?? 0), zz];
    },
    wallAt: (side, yy, zz) =>
      side * Math.min(side * wallAt(skinSection(root, zz), yy, side) - inset, half),
  };
}

/** A canopy-bow mirror: a rounded glass in a dark shell, on a stalk from `foot`. */
export function bowMirror(d, at, [w, h], { shell, glass, foot, tilt = [0, 0, 0], proud = 0.0012 }) {
  const g = new T.Group();
  g.position.fromArray(at);
  g.rotation.set(...tilt);
  d.root.add(g);
  const oval = (sx, sy, z) =>
    Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        sx * Math.sign(c) * Math.pow(Math.abs(c), 0.55),
        sy * Math.sign(s) * Math.pow(Math.abs(s), 0.55),
        z,
      ];
    });
  const rim = oval(w / 2, h / 2, 0),
    back = oval(w * 0.42, h * 0.38, 0.022),
    face = oval(w / 2 - 0.004, h / 2 - 0.004, -proud),
    positions = [];
  for (let i = 0; i < 18; i++) {
    const j = (i + 1) % 18;
    positions.push(...rim[i], ...rim[j], ...back[j], ...rim[i], ...back[j], ...back[i]);
    positions.push(0, 0, 0.026, ...back[i], ...back[j]);
    positions.push(0, 0, -0.0006, ...rim[j], ...rim[i]);
  }
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  shape.computeVertexNormals();
  d.add(shape, shell, [0, 0, 0], g);
  const pane = [];
  for (let i = 1; i + 1 < 18; i++) pane.push(...face[0], ...face[i + 1], ...face[i]);
  const paneShape = new T.BufferGeometry();
  paneShape.setAttribute('position', new T.Float32BufferAttribute(pane, 3));
  paneShape.computeVertexNormals();
  d.add(paneShape, glass, [0, 0, 0], g);
  if (foot)
    d.rod(
      at.map((v, k) => (k === 2 ? v + 0.02 : v)),
      foot,
      0.006,
      shell,
    );
}
