import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  dressed: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.92 },
  shadow: { slot: 'door', localRef: 'deep-masonry-shadow', roughness: 0.91 },
};
const C = { wall: rgb('aa9a81'), ashlar: rgb('b5a387'), roof: rgb('656460'), pane: rgb('4c463b') };
const white = 'palette:#ffffff';

function simplify(ring, tolerance) {
  const points = ring.slice();
  let i = 0;
  while (i < points.length && points.length > 3) {
    const a = points[(i + points.length - 1) % points.length],
      b = points[i],
      c = points[(i + 1) % points.length];
    const x = c[0] - a[0],
      z = c[1] - a[1],
      length = Math.hypot(x, z);
    const u = length && ((b[0] - a[0]) * x + (b[1] - a[1]) * z) / length;
    const d = length && Math.abs((b[0] - a[0]) * z - (b[1] - a[1]) * x) / length;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.002 || (u >= 0 && u <= length && d < tolerance)) {
      points.splice(i, 1);
      i = Math.max(0, i - 1);
    } else i++;
  }
  return points;
}

function usableRing(ring) {
  return (
    Math.abs(
      ring.reduce(
        (a, [x, z], i) =>
          a + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0],
        0,
      ),
    ) > 0.003 &&
    ring.every(
      (p, i) =>
        Math.hypot(p[0] - ring[(i + 1) % ring.length][0], p[1] - ring[(i + 1) % ring.length][1]) >
        0.0005,
    )
  );
}

function vault(out, pass, strip, crest) {
  const across = (p) =>
    (p[0] - pass.center[0]) * -pass.axis[1] + (p[1] - pass.center[1]) * pass.axis[0];
  const floor = (p) => {
    const t = Math.min(1, Math.max(0, (across(p) - strip.from) / (strip.to - strip.from)));
    return strip.low + (strip.high - strip.low) * t;
  };
  for (const [outer, ...holes] of strip.polygons) {
    const shell = outwardRing(simplify(outer, 0.002));
    if (!usableRing(shell)) continue;
    const inner = holes.map((r) => simplify(r, 0.002)).filter(usableRing);
    if (
      !out.addCap('dressed', white, shell, inner, floor, [0, -1, 0], (p) => p, C.ashlar) ||
      !out.addCap(
        'roof',
        white,
        shell,
        inner,
        () => crest,
        [0, 1, 0],
        (p) => p,
        C.roof,
      )
    ) {
      throw Error('Could not triangulate Alnwick passage ' + pass.way);
    }
    for (const ring of [shell, ...inner.map((r) => outwardRing(r).reverse())]) {
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) continue;
        if (
          [strip.from, strip.to].some(
            (u) => Math.abs(across(a) - u) < 0.00003 && Math.abs(across(b) - u) < 0.00003,
          )
        )
          continue;
        quad4(
          out,
          'stone',
          [a[0], floor(a), a[1]],
          [b[0], floor(b), b[1]],
          [b[0], crest, b[1]],
          [a[0], crest, a[1]],
          C.wall,
        );
      }
    }
  }
}

function battlements(out, W, y, detail, role) {
  const step = role === 'keep' || role === 'tower' ? 1.73 : 2.39;
  const count = Math.floor(W.length / step);
  const bay = W.length / count;
  const top = y + (role === 'wall' ? 0.92 : 1.37);
  if (detail > 1) {
    fbox(out, 'dressed', W, 0.019, W.length - 0.019, y - 0.23, y + 0.24, -0.67, 0.13, C.ashlar);
  }
  for (let j = 0; j < count; j++) {
    const u = (j + 0.5) * bay,
      half = Math.min(0.62, bay * 0.298);
    fbox(out, 'stone', W, u - half, u + half, y - 0.015, top, -0.61, 0.09, C.wall);
    if (detail === 3)
      fbox(
        out,
        'dressed',
        W,
        u - half - 0.06,
        u + half + 0.06,
        top - 0.1,
        top + 0.14,
        -0.69,
        0.16,
        C.ashlar,
      );
  }
}

function facadeWindows(out, W, block, detail) {
  if (detail < 2 || block.role === 'wall') return;
  const high = block.role === 'keep' || block.role === 'tower',
    count = Math.floor(W.length / (high ? 3.29 : 5.15));
  for (let j = 0; j < count; j++) {
    const u = (W.length * (j + 0.5)) / count;
    const low = block.grade + (high ? block.height * 0.38 : 2.93);
    for (const y of high ? [low, low + block.height * 0.25] : [low]) {
      opening(out, W, u, y, high ? 0.47 : 1.03, high ? 1.75 : 1.88, {
        head: detail === 3 || high ? 'pointed' : 'flat',
        d: 0.026,
        rise: 0.37,
        glassSlot: 'shadow',
        frameSlot: 'dressed',
        glass: C.pane,
        frame: C.ashlar,
        frameWidth: detail === 3 ? 0.055 : 0,
        frameDepth: 0.1,
        sill: detail === 3,
      });
    }
  }
}

function block(out, part, detail) {
  const crest = part.grade + part.height;
  const isWall = part.role === 'wall';
  const tolerance = [1.13, 0.22, 0.074, 0.035][detail];
  for (const [outer, ...holes] of part.gateMasonry) {
    const shell = simplify(outer, tolerance);
    extrude(out, 'stone', shell, part.base, crest, C.wall, {
      holes: holes.map((r) => simplify(r, tolerance)),
      topSlot: isWall ? 'dressed' : 'roof',
      topColor: isWall ? C.ashlar : C.roof,
    });
  }
  for (const arch of part.arches) {
    const pass = site.passages.find((p) => p.way === arch.way);
    for (const strip of arch.profiles[detail]) vault(out, pass, strip, crest);
  }
  if (detail < 1) return;
  const shell = outwardRing(simplify(part.ring, tolerance));
  for (const [i, a] of shell.entries()) {
    const W = wallFace(a, shell[(i + 1) % shell.length]);
    if (W.length < 0.93) continue;
    const castle = part.role !== 'range' && part.role !== 'court';
    if (castle && (detail > 1 || part.role === 'keep' || part.role === 'tower'))
      battlements(out, W, crest, detail, part.role);
    facadeWindows(out, W, part, detail);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const piece of site.blocks) block(out, piece, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
