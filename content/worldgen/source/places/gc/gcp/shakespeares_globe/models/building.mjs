/**
 * Shakespeare's Globe: the 1997 reconstruction on Bankside of the playhouse of 1599. Twenty bays of oak
 * frame and white lime plaster stand in a ring under a thick thatched roof, open to the sky over the
 * yard. Two gabled stair towers project to the north and the east; inside are three tiers of galleries,
 * the stage with its two marbled columns, the lead pentice over it and the thatched attic hut.
 *
 * Frame (footprint.json): the anchor stands in the yard, +X runs east and +Z south. The ring's centre is
 * at C, its bays and towers follow the mapped outline, and the stage faces north-east as mapped.
 * Heights are read from photographs against the mapped 14 m ridge. One recipe draws four levels:
 * 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.08 },
  paint: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const PLASTER = rgb('f1ede2'),
  OAK = rgb('857866'),
  WOOD = rgb('8a6646'),
  THATCH = rgb('6f6650'),
  WORN = rgb('7f745a'),
  LEAD = rgb('d5d6d6'),
  SHADE = rgb('3b2f26'),
  DARK = rgb('2f2b27'),
  MARBLE = rgb('9a4a38'),
  GILT = rgb('c3a058'),
  STAGE = rgb('b08f68'),
  YARD = rgb('8f887e'),
  BRICK = rgb('8a5b47'),
  FLAG = rgb('c0272d');

const pick = (detail, ...values) => values[detail];

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

const C = [-1.7, 2.05],
  SIDES = 20,
  TURN = (4.5 * Math.PI) / 180, // first corner of the ring
  STEP = (2 * Math.PI) / SIDES;
const BASE = -1.2,
  EAVE = 10.4,
  RIDGE = 14.2;
const OUT = 16,
  IN = 9.9; // circumradii of the outer wall and of the gallery fronts
const apothem = (r) => r * Math.cos(STEP / 2);

/** The facade of side i of the ring at circumradius r, facing out, or in with `inward`. */
function side(i, r, inward = false) {
  const a = TURN + STEP * (i + 0.5),
    q = apothem(r);
  const F = facade([C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)], inward ? [-Math.sin(a), Math.cos(a)] : [Math.sin(a), -Math.cos(a)]);
  return { ...F, half: r * Math.sin(STEP / 2) };
}

/** A timber on a wall: a squared beam up close, a strip from farther off. */
function post(out, F, u0, u1, y0, y1, detail, color = OAK, d = 0.12) {
  if (detail === 3) fbox(out, 'timber', F, u0, u1, y0, y1, 0, d, color, { bottom: true });
  else flat(out, 'timber', F, u0, u1, y0, y1, detail === 2 ? 0.08 : 0.12, color);
}

/** A curved brace from [u, y] to [v, w], bulging outward. */
function brace(out, F, [u, y], [v, w], bulge, detail) {
  const n = detail === 3 ? 3 : 2,
    t = 0.11;
  const at = (k) => {
    const s = Math.sin((k * Math.PI) / 2),
      c = 1 - Math.cos((k * Math.PI) / 2);
    return [u + (v - u) * (k + (s - k) * bulge), y + (w - y) * (k + (c - k) * bulge)];
  };
  for (let i = 0; i < n; i++) {
    const a = at(i / n),
      b = at((i + 1) / n);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = (-(b[1] - a[1]) / len) * t,
      ny = ((b[0] - a[0]) / len) * t;
    const p = [
      [a[0] - nx, a[1] - ny],
      [b[0] - nx, b[1] - ny],
      [b[0] + nx, b[1] + ny],
      [a[0] + nx, a[1] + ny],
    ].map(([e, f]) => F.P(e, f, 0.1));
    quad4(out, 'timber', ...p, OAK);
  }
}

/** A small oak window of upright bars. */
function lattice(out, F, u, y, w, h, detail) {
  flat(out, 'paint', F, u - w / 2, u + w / 2, y, y + h, detail > 1 ? 0.06 : 0.12, DARK);
  if (detail < 3) return;
  for (const e of [-1, 1]) fbox(out, 'timber', F, u + (e * w) / 2 - 0.06, u + (e * w) / 2 + 0.06, y, y + h, 0, 0.13, OAK);
  fbox(out, 'timber', F, u - w / 2, u + w / 2, y + h - 0.02, y + h + 0.1, 0, 0.13, OAK, { bottom: true });
  for (const e of [-0.17, 0.17]) flat(out, 'timber', F, u + e * w - 0.03, u + e * w + 0.03, y, y + h, 0.11, OAK);
}

/** A boarded double door in its frame. */
function door(out, F, u, w, h, detail) {
  if (detail < 2) return flat(out, 'timber', F, u - w / 2, u + w / 2, BASE, h, 0.14, WOOD);
  flat(out, 'timber', F, u - w / 2, u + w / 2, -0.4, h, 0.13, WOOD);
  for (const e of [-1, 1]) fbox(out, 'timber', F, u + (e * w) / 2 - 0.12, u + (e * w) / 2 + 0.12, -0.4, h, 0, 0.2, OAK);
  fbox(out, 'timber', F, u - w / 2 - 0.12, u + w / 2 + 0.12, h, h + 0.22, 0, 0.22, OAK, { bottom: true });
  if (detail === 3) for (const y of [0.5, h - 0.5]) flat(out, 'paint', F, u - w / 2 + 0.14, u + w / 2 - 0.14, y, y + 0.09, 0.17, DARK);
}

const RAILS = [2, 3.9, 5.7, 7.4, 9];
const NORTH = 14, // the sides behind the two stair towers
  EAST = 0;

function outerWall(out, detail) {
  lathe(out, 'plaster', C, [[BASE, OUT, OUT], [EAVE + 0.3, OUT, OUT]], SIDES, PLASTER, { rotation: TURN, capTop: false });
  if (detail > 1) lathe(out, 'paint', C, [[BASE, OUT + 0.1, OUT + 0.1], [0.35, OUT + 0.1, OUT + 0.1], [0.42, OUT, OUT]], SIDES, BRICK, { rotation: TURN, capTop: false });
  for (let i = 0; i < SIDES; i++) {
    if (i === EAST || i === NORTH) continue;
    const F = side(i, OUT),
      h = F.half;
    if (detail === 0) {
      flat(out, 'timber', F, -0.2, 0.2, 0, EAVE, 0.12, OAK);
      flat(out, 'timber', F, -h, h, 5.4, 5.8, 0.13, OAK);
      continue;
    }
    // The corner posts belong half to each side.
    for (const e of [-1, 1]) flat(out, 'timber', F, e < 0 ? -h : h - 0.16, e < 0 ? -h + 0.16 : h, 0.3, EAVE + 0.1, detail === 1 ? 0.13 : 0.12, OAK);
    post(out, F, -0.12, 0.12, 0.3, EAVE + 0.1, detail);
    for (const y of detail === 1 ? [3.9, 5.7, 7.4] : RAILS) post(out, F, -h, h, y - 0.1, y + 0.1, detail, OAK, 0.1);
    if (detail > 1) {
      post(out, F, -h, h, 0.42, 0.64, detail, OAK, 0.1);
      for (const e of [-1, 1]) {
        brace(out, F, [e * (h - 0.1), 5.45], [e * (h - 1.25), 4], 0.8, detail);
        brace(out, F, [e * (h - 0.1), 9.1], [e * (h - 1), EAVE], 0.25, detail);
        if (i % 2) brace(out, F, [e * (h - 0.1), 1.9], [e * (h - 1.1), 0.6], 0.8, detail);
        for (const u of [0.85, 1.65]) post(out, F, e * u - 0.06, e * u + 0.06, 5.8, 7.3, detail, OAK, 0.09);
      }
    }
    for (const e of [-1, 1]) lattice(out, F, e * 1.25, 5.8, 0.72, 0.95, detail);
    if ([1, 4, 12, 16, 18].includes(i)) door(out, F, 1.25, 1.9, 2.5, detail);
  }
}

/** The thatched ring: thick eaves outside and in, the ridge with its row of hazel spars. */
function ringRoof(out, detail) {
  const r = { rotation: TURN, capTop: false };
  const n = SIDES;
  if (detail === 0) {
    lathe(out, 'thatch', C, [[EAVE - 0.3, OUT + 0.9, OUT + 0.9], [RIDGE, 12.9, 12.9]], n, THATCH, r);
    lathe(out, 'thatch', C, [[RIDGE, 12.9, 12.9], [10.6, 9.4, 9.4]], n, THATCH, r);
    return;
  }
  lathe(out, 'thatch', C, [[EAVE + 0.25, OUT - 0.1, OUT - 0.1], [EAVE - 0.5, OUT + 0.7, OUT + 0.7], [EAVE - 0.1, OUT + 0.95, OUT + 0.95], [RIDGE - 0.15, 13.2, 13.2]], n, THATCH, r);
  lathe(out, 'thatch', C, [[RIDGE - 0.15, 13.2, 13.2], [RIDGE + 0.1, 12.9, 12.9], [RIDGE - 0.15, 12.6, 12.6]], n, WORN, r);
  lathe(out, 'thatch', C, [[RIDGE - 0.15, 12.6, 12.6], [10.7, 9.35, 9.35], [10.3, 9.5, 9.5], [10.9, 10.4, 10.4]], n, THATCH, r);
  if (detail === 3)
    for (let i = 0; i < 40; i++) {
      const a = TURN + (i / 40) * 2 * Math.PI,
        q = i % 2 ? apothem(12.9) : 12.9;
      const [x, z] = [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)];
      abox(out, 'timber', [x - 0.04, RIDGE - 0.05, z - 0.04], [x + 0.04, RIDGE + 0.5, z + 0.04], OAK, { bottom: false });
    }
}

/** A stair tower on a side of the ring: three framed walls and a thatched gable. */
function stairTower(out, i, reach, detail) {
  const F = side(i, OUT),
    w = 3.15; // half its width
  const front = reach,
    y = 10,
    top = 14;
  const f = facade([F.P(0, 0, front)[0], F.P(0, 0, front)[2]], [F.P(1, 0, 0)[0] - F.P(0, 0, 0)[0], F.P(1, 0, 0)[2] - F.P(0, 0, 0)[2]]);
  // Walls: front with its gable, and both flanks.
  flat(out, 'plaster', f, -w, w, BASE, y, 0, PLASTER);
  tri(out, 'plaster', f.P(-w, y, 0), f.P(w, y, 0), f.P(0, top - 0.1, 0), PLASTER);
  const d0 = 0;
  for (const s of [-1, 1]) {
    const p = [F.P(s * w, BASE, d0 - 0.6), F.P(s * w, BASE, front), F.P(s * w, y + 0.2, front), F.P(s * w, y + 0.2, d0 - 0.6)];
    quad4(out, 'plaster', ...(s < 0 ? p : p.reverse()), PLASTER);
  }
  // The thatch: thick slopes with a raking end, running into the ring.
  const over = 0.55,
    end = front + 0.55,
    back = -4.2;
  const slope = (top - y) / w;
  for (const s of [-1, 1]) {
    const e = s * (w + over),
      ye = y - slope * over;
    const up = [F.P(e, ye + 0.35, end), F.P(e, ye + 0.35, back), F.P(0, top + 0.45, back), F.P(0, top + 0.45, end)];
    quad4(out, 'thatch', ...(s > 0 ? up : up.reverse()), THATCH);
    if (detail === 0) continue;
    const low = [F.P(e * 0.98, ye, end), F.P(e * 0.98, ye, back), F.P(0, top, back), F.P(0, top, end)];
    quad4(out, 'thatch', ...(s > 0 ? low.reverse() : low), THATCH);
    const lip = [F.P(e * 0.98, ye, end), F.P(e * 0.98, ye, back), F.P(e, ye + 0.35, back), F.P(e, ye + 0.35, end)];
    quad4(out, 'thatch', ...(s > 0 ? lip : lip.reverse()), WORN);
    const rake = [F.P(e * 0.98, ye, end), F.P(e, ye + 0.35, end), F.P(0, top + 0.45, end), F.P(0, top, end)];
    quad4(out, 'thatch', ...(s > 0 ? rake : rake.reverse()), WORN);
  }
  const flank = [-1, 1].map((s) => {
    const m = F.P(s * w, 0, front / 2),
      a = F.P(s * w, 0, 0),
      b = F.P(s * w, 0, 1);
    const dir = [b[0] - a[0], b[2] - a[2]];
    return { ...facade([m[0], m[2]], s > 0 ? [-dir[0], -dir[1]] : dir), half: front / 2 };
  });
  if (detail === 0) {
    flat(out, 'timber', f, -w, w, 5.4, 5.8, 0.12, OAK);
    flat(out, 'timber', f, -0.2, 0.2, 0, 13, 0.12, OAK);
    return;
  }
  const rails = [2, 4.3, 6.5, 8.2];
  for (const [G, h, face] of [[f, w, true], [flank[0], flank[0].half, false], [flank[1], flank[1].half, false]]) {
    for (const e of [-1, 1]) post(out, G, e < 0 ? -h : h - 0.26, e < 0 ? -h + 0.26 : h, 0, y, detail, OAK, 0.1);
    post(out, G, -0.11, 0.11, 0, face ? 13 : y, detail);
    for (const r of rails) post(out, G, -h, h, r - 0.1, r + 0.1, detail, OAK, 0.1);
    if (detail > 1) {
      if (face) {
        post(out, G, -h, h, y - 0.12, y + 0.12, detail, OAK, 0.11);
        post(out, G, -1.55, 1.55, 11.6, 11.8, detail, OAK, 0.1);
        for (const e of [-1, 1]) {
          brace(out, G, [e * (h - 0.2), 7.9], [e * 1.7, 9.9], 0.3, detail);
          brace(out, G, [e * (h - 0.2), 6.3], [e * 1.6, 4.5], 0.8, detail);
          brace(out, G, [e * (h - 0.2), 1.9], [e * 1.8, 0.3], 0.8, detail);
        }
      } else {
        for (const e of [-1, 1]) brace(out, G, [e * (h - 0.2), 6.3], [e * (h - 1.4), 4.5], 0.8, detail);
        for (const e of [-1, 1]) brace(out, G, [e * (h - 0.2), 8.9], [e * (h - 1), y - 0.4], 0.3, detail);
      }
    }
    // Paired windows on the stairs.
    for (const v of face ? [2.7, 6.7, 8.5] : [2.5, 5.2, 8.6]) lattice(out, G, face ? 0.62 : h - 1.3, v, 0.75, 0.95, detail);
    if (face) for (const v of [2.7, 6.7, 8.5]) lattice(out, G, -0.62, v, 0.75, 0.95, detail);
    if (!face && G === flank[0]) door(out, G, 0.4, 1.5, 2.2, detail);
  }
}

// ---------------------------------------------------------------------------------- the yard

const AXIS = (139.5 * Math.PI) / 180; // from the middle of the yard to the tiring house
/** Points in the stage's own frame: b across, t towards the tiring house. */
const S = (b, y, t) => [C[0] + t * Math.cos(AXIS) - b * Math.sin(AXIS), y, C[1] + t * Math.sin(AXIS) + b * Math.cos(AXIS)];
/** A wall of the stage facing the yard, u to the right as seen from the yard. */
const yardWall = (t) => facade([S(0, 0, t)[0], S(0, 0, t)[2]], [Math.sin(AXIS), -Math.cos(AXIS)]);
const HOUSE = [5, 6, 7, 8, 9]; // sides behind the stage

function galleries(out, detail) {
  // Yard floor.
  const ring = (r, y) => Array.from({ length: SIDES }, (_, i) => [C[0] + r * Math.cos(TURN + STEP * i), y, C[1] + r * Math.sin(TURN + STEP * i)]);
  fan(out, 'paint', ring(detail === 0 ? 9.95 : IN + 1.2, 0.35).reverse(), YARD);
  for (let i = 0; i < SIDES; i++) {
    const inside = HOUSE.includes(i);
    const F = side(i, detail === 0 ? 9.9 : 13.2, true);
    // The dark back of the galleries.
    flat(out, 'paint', F, -F.half, F.half, 0, 11.5, 0, SHADE);
    if (inside) continue;
    const G = side(i, IN, true),
      h = G.half;
    if (detail === 0) {
      for (const y of [1.2, 4.4, 7.6]) flat(out, 'timber', F, -F.half, F.half, y - 0.2, y + 1.1, 0.12, WOOD);
      continue;
    }
    for (const y of [1.1, 4.4, 7.6]) {
      // A sloping floor with a fascia and a balustrade.
      const far = F.half;
      const o = side(i, 13.2, true);
      quad4(out, 'timber', G.P(-h, y, 0), G.P(h, y, 0), o.P(far, y + 0.7, 0), o.P(-far, y + 0.7, 0), WOOD);
      quad4(out, 'timber', o.P(-far, y + 0.45, 0), o.P(far, y + 0.45, 0), G.P(h, y - 0.25, 0), G.P(-h, y - 0.25, 0), WOOD);
      flat(out, 'timber', G, -h, h, y - 0.25, y, 0, WOOD);
      if (detail === 3) {
        fbox(out, 'timber', G, -h, h, y + 0.88, y + 1, -0.12, 0.05, WOOD, { bottom: true });
        for (let k = 0; k < 7; k++) {
          const u = -h + ((k + 0.5) * 2 * h) / 7;
          fbox(out, 'timber', G, u - 0.05, u + 0.05, y, y + 0.9, -0.09, 0.01, WOOD);
        }
      } else {
        flat(out, 'timber', G, -h, h, y, y + 0.95, -0.04, WOOD);
        const back = [G.P(h, y, -0.08), G.P(-h, y, -0.08), G.P(-h, y + 0.95, -0.08), G.P(h, y + 0.95, -0.08)];
        quad4(out, 'timber', ...back, WOOD);
      }
    }
    if (detail > 1) {
      // The posts at the corners, and the head beam under the thatch.
      const a = TURN + STEP * i;
      const [x, z] = [C[0] + IN * Math.cos(a), C[1] + IN * Math.sin(a)];
      abox(out, 'timber', [x - 0.15, 0.3, z - 0.15], [x + 0.15, 10.9, z + 0.15], OAK, { bottom: false });
      fbox(out, 'timber', G, -h, h, 10.2, 10.6, -0.2, 0.06, OAK, { bottom: true });
      if (detail === 3) for (const y of [4, 7.2]) for (const e of [-1, 1]) brace(out, G, [e * (h - 0.15), y - 1], [e * (h - 0.9), y], 0.3, 2);
    } else flat(out, 'timber', G, -h, h, 10.2, 10.7, 0, OAK);
  }
}

function stage(out, detail) {
  const w = 6.55,
    deep = 8.6,
    y = 1.6;
  // The platform.
  const top = [S(-w, y, deep), S(w, y, deep), S(w, y, 0), S(-w, y, 0)];
  quad4(out, 'timber', ...top.reverse(), STAGE);
  const V = yardWall(0);
  flat(out, 'timber', V, -w, w, 0, y, 0, WOOD);
  for (const s of [-1, 1]) {
    const p = [S(s * w, 0, 0), S(s * w, 0, deep), S(s * w, y, deep), S(s * w, y, 0)];
    quad4(out, 'timber', ...(s > 0 ? p : p.reverse()), WOOD);
  }
  // The tiring house front: three doorways under a balcony.
  const H = yardWall(deep - 0.5);
  flat(out, 'timber', H, -7.6, 7.6, 0, 11, 0, WOOD);
  if (detail > 0) {
    for (const [u, half, h] of [[-4.3, 0.75, 2.6], [0, 1.3, 2.9], [4.3, 0.75, 2.6]]) flat(out, 'paint', H, u - half, u + half, y, y + h, 0.12, DARK);
    flat(out, 'paint', H, -6.4, 6.4, 5.9, 8.2, 0.12, SHADE);
    flat(out, 'paint', H, -6.5, 6.5, 4.9, 5.2, 0.16, GILT);
    if (detail > 1) {
      fbox(out, 'timber', H, -6.5, 6.5, 5.2, 5.5, 0, 0.5, OAK, { bottom: true });
      fbox(out, 'timber', H, -6.5, 6.5, 6.2, 6.35, 0.36, 0.5, STAGE, { bottom: true });
      for (let i = 0; i < (detail === 3 ? 26 : 13); i++) {
        const u = -6.3 + (12.6 * i) / (detail === 3 ? 25 : 12);
        fbox(out, 'timber', H, u - 0.06, u + 0.06, 5.5, 6.2, 0.38, 0.48, STAGE);
      }
      for (const u of [-5.8, -2.6, 2.6, 5.8]) {
        const p = H.P(u, 0, 0.35);
        lathe(out, 'paint', [p[0], p[2]], [[y, 0.24, 0.24], [4.9, 0.2, 0.2]], detail === 3 ? 8 : 5, MARBLE);
        const q = H.P(u, 0, 0.3);
        lathe(out, 'paint', [q[0], q[2]], [[5.6, 0.17, 0.17], [8.4, 0.15, 0.15]], detail === 3 ? 8 : 4, MARBLE);
      }
    }
  }
  // Two great columns of painted marble.
  for (const b of [-4.3, 4.3]) {
    const p = S(b, 0, 2.6),
      at = [p[0], p[2]],
      n = pick(detail, 4, 6, 8, 14);
    if (detail > 1) {
      lathe(out, 'paint', at, [[y, 0.62, 0.62], [y + 1.3, 0.62, 0.62], [y + 1.4, 0.45, 0.45]], detail === 3 ? 8 : 6, OAK);
      lathe(out, 'paint', at, [[y + 1.35, 0.42, 0.42], [7.9, 0.36, 0.36]], n, MARBLE);
      lathe(out, 'paint', at, [[7.85, 0.38, 0.38], [8.05, 0.45, 0.45], [8.6, 0.66, 0.66]], detail === 3 ? 8 : 6, GILT);
    } else lathe(out, 'paint', at, [[y, 0.45, 0.45], [8.7, 0.45, 0.45]], n, MARBLE);
  }
  // The heavens: a lead pentice on three sides of the boarded attic hut, with a flat painted soffit.
  const f = -0.5,
    g = 1.9,
    ow = 7,
    iw = 4.9,
    low = 8.8,
    high = 10.3,
    far = 8.4;
  quad4(out, 'lead', S(-ow, low, f), S(-iw, high, g), S(iw, high, g), S(ow, low, f), LEAD);
  for (const s of [-1, 1]) {
    const p = [S(s * ow, low, f), S(s * ow, low, far), S(s * iw, high, far), S(s * iw, high, g)];
    quad4(out, 'lead', ...(s > 0 ? p : p.reverse()), LEAD);
  }
  quad4(out, 'timber', S(-ow, low - 0.25, f), S(ow, low - 0.25, f), S(ow, low - 0.25, far), S(-ow, low - 0.25, far), WOOD);
  const edge = yardWall(f);
  flat(out, 'timber', edge, -ow, ow, low - 0.25, low, 0, WOOD);
  for (const s of [-1, 1]) {
    const p = [S(s * ow, low - 0.25, f), S(s * ow, low - 0.25, far), S(s * ow, low, far), S(s * ow, low, f)];
    quad4(out, 'timber', ...(s > 0 ? p : p.reverse()), WOOD);
  }
  const hut = yardWall(g),
    ridge = 15,
    eave = 10.1;
  tri(out, 'timber', hut.P(-iw + 0.1, high - 0.3, 0), hut.P(iw - 0.1, high - 0.3, 0), hut.P(0, ridge, 0), WOOD);
  for (const s of [-1, 1]) {
    // Thatched slopes from the gable back into the ring.
    const e = 0.5,
      b = s * (iw + 0.25),
      back = 13;
    const up = [S(b, eave + 0.3, g - e), S(b, eave + 0.3, back), S(0, ridge + 0.4, back), S(0, ridge + 0.4, g - e)];
    quad4(out, 'thatch', ...(s > 0 ? up.reverse() : up), THATCH);
    if (detail === 0) continue;
    const under = [S(b * 0.98, eave, g - e), S(b * 0.98, eave, back), S(0, ridge, back), S(0, ridge, g - e)];
    quad4(out, 'thatch', ...(s > 0 ? under : under.reverse()), THATCH);
    const lip = [S(b * 0.98, eave, g - e), S(b * 0.98, eave, back), S(b, eave + 0.3, back), S(b, eave + 0.3, g - e)];
    quad4(out, 'thatch', ...(s > 0 ? lip.reverse() : lip).slice().reverse(), WORN);
    const rake = [S(b * 0.98, eave, g - e), S(b, eave + 0.3, g - e), S(0, ridge + 0.4, g - e), S(0, ridge, g - e)];
    quad4(out, 'thatch', ...(s > 0 ? rake.reverse() : rake), WORN);
  }
  if (detail > 1) {
    flat(out, 'paint', hut, -0.8, 0.8, 11, 12.5, 0.12, DARK);
    for (const u of [-0.88, 0.88]) post(out, hut, u - 0.1, u + 0.1, 10.9, 12.6, detail);
    post(out, hut, -1, 1, 12.5, 12.7, detail);
    if (detail === 3) for (const y1 of [10.7, 11.4, 12.1, 13.1, 13.7]) for (const s of [-1, 1]) {
      const edgeAt = (iw - 0.2) * (1 - (y1 - high + 0.3) / (ridge - high + 0.3));
      if (edgeAt > 1.1) flat(out, 'timber', hut, s < 0 ? -edgeAt : 1.05, s < 0 ? -1.05 : edgeAt, y1, y1 + 0.05, 0.06, SHADE);
    }
  }
}

function flagpole(out, detail) {
  if (detail < 2) return;
  const F = side(NORTH, OUT),
    p = F.P(0, 0, 5.35),
    at = [p[0], p[2]];
  lathe(out, 'paint', at, [[9, 0.07, 0.07], [19.6, 0.045, 0.045]], detail === 3 ? 6 : 4, PLASTER);
  const q = (u, y, d) => {
    const v = F.P(u, y, 5.35 + d);
    return v;
  };
  for (const [a, b] of [[0, 0.03], [1, -0.03]]) {
    const r = [q(0.06, 17.6, b), q(2, 17.4, b + 0.02), q(2, 18.9, b + 0.02), q(0.06, 19.1, b)];
    quad4(out, 'paint', ...(a ? r.reverse() : r), FLAG);
  }
}

function build(out, detail) {
  outerWall(out, detail);
  ringRoof(out, detail);
  stairTower(out, NORTH, 4.5, detail);
  stairTower(out, EAST, 4.3, detail);
  galleries(out, detail);
  stage(out, detail);
  flagpole(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['plaster', 'thatch', 'lead', 'timber', 'paint'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
