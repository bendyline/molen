import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  carvings: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.92 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 1 },
};

const stone = ['aa7750', 'a77555', 'c18a5f', 'b37e58', 'ba8b63'].map(rgb);
const carved = rgb('bc946b');
const shade = rgb('745033');
const dark = rgb('493526');
const dust = rgb('b19b76');

function cell(out, t, detail, index) {
  const p = facade(t.at, t.axis).P;
  const { base, width, height, overlap, depth, doorWidth, doorHeight } = t;
  const w = width * 0.5;
  const h = base + height;
  const n = t.rockHeight;
  const color = stone[index % stone.length];
  const band = (a, b, y, z) => quad4(out, 'rock', p(a, y), p(b, y), p(b, z), p(a, z), color);
  const [l, r] = [-w - overlap[0], w + overlap[1]];
  const ground = Math.min(t.foundation, base - 0.75);
  const lowerA = p(l, ground, -depth * 0.14);
  const lowerB = p(r, ground, -depth * 0.12);
  const outerA = p(l * 0.88, h - n * 0.39, -depth * 0.15);
  const outerB = p(r * 0.92, h - n * 0.31, -depth * 0.19);
  const roofA = p(l * 0.59, h + n * 0.79, -depth * 0.32);
  const roofB = p(r * 0.66, h + n * 0.92, -depth * 0.38);
  const farA = p(l * 0.86, h + n * 0.34, -depth);
  const farB = p(r * 0.81, h + n * 0.39, -depth);
  const capColor = stone[(index + 1) % stone.length];
  const coarse = detail === 0 && !t.primary;
  if (coarse) {
    quad4(out, 'rock', lowerA, lowerB, outerB, outerA, color);
    quad4(out, 'rock', outerA, outerB, roofB, roofA, capColor);
  } else {
    quad4(out, 'rock', lowerA, p(-w, ground), p(-w, h), outerA, color);
    quad4(out, 'rock', p(w, ground), lowerB, outerB, p(w, h), color);
    quad4(out, 'rock', p(-w, h), p(w, h), roofB, roofA, capColor);
    tri(out, 'rock', outerA, p(-w, h), roofA, color);
    tri(out, 'rock', p(w, h), outerB, roofB, color);
  }
  if ((detail > 1 && t.primary) || (t.chamber > 8 && detail > 0)) {
    const panel = (u, v) => {
      const result = roofA.map((a, i) => {
        const near = a + (roofB[i] - a) * u;
        const far = farA[i] + (farB[i] - farA[i]) * u;
        return near + (far - near) * v;
      });
      result[1] +=
        n * Math.sin(Math.PI * v) * Math.sin(Math.PI * u) * Math.sin(5.8 * u + v * 2.4) * 0.14;
      return result;
    };
    const size = t.chamber > 8 ? (detail > 1 ? 8 : 5) : 4;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const x = i / size,
          z = j / size,
          u = (i + 1) / size,
          v = (j + 1) / size;
        quad4(
          out,
          'rock',
          panel(x, z),
          panel(u, z),
          panel(u, v),
          panel(x, v),
          stone[(i + j * 2) % stone.length],
        );
      }
    }
  } else quad4(out, 'rock', roofA, roofB, farB, farA, color);
  quad4(out, 'rock', outerB, lowerB, p(r * 0.96, ground, -depth), farB, color);
  tri(out, 'rock', outerB, farB, roofB, capColor);
  quad4(out, 'rock', lowerA, outerA, farA, p(l * 0.92, ground, -depth), color);
  tri(out, 'rock', outerA, roofA, farA, capColor);
  quad4(out, 'rock', p(l * 0.92, ground, -depth), farA, farB, p(r * 0.96, ground, -depth), color);
  if (coarse) return;
  const d = doorWidth * 0.5;
  const uh = base + doorHeight;
  band(-w, -d, ground, uh);
  band(d, w, ground, uh);
  band(-w, w, uh, h);
  band(-d, d, ground, base);
  const sillDepth = Math.min(depth * 0.81, t.chamber);
  const back = (x, y) => p(x, y, -sillDepth);
  quad4(out, 'rock', back(-d, base), back(d, base), back(d, uh), back(-d, uh), dark);
  quad4(out, 'rock', p(-d, base), p(d, base), back(d, base), back(-d, base), carved);
  quad4(out, 'rock', p(-d, base), back(-d, base), back(-d, uh), p(-d, uh), shade);
  quad4(out, 'rock', back(d, base), p(d, base), p(d, uh), back(d, uh), shade);
  quad4(out, 'rock', p(-d, uh), back(-d, uh), back(d, uh), p(d, uh), shade);
  if (t.plain || (detail === 1 && !t.primary && index % 5 !== 0)) return;
  const f = facade(t.at, t.axis);
  const j = Math.min(0.32, width * 0.06);
  for (const k of [-1, 1]) {
    const u = k * (w - j * 1.67);
    fbox(
      out,
      'carvings',
      f,
      u - j * 0.52,
      u + j * 0.52,
      base,
      h - height * 0.43,
      0.01,
      0.16,
      carved,
    );
    if (detail)
      fbox(
        out,
        'carvings',
        f,
        u - j * 0.78,
        u + j * 0.78,
        h - height * 0.45,
        h - height * 0.38,
        0.01,
        0.27,
        carved,
      );
  }
  fbox(out, 'carvings', f, -w, w, h - height * 0.38, h - height * 0.32, 0.015, 0.23, carved);
  if (detail > 0)
    fbox(out, 'carvings', f, -d * 1.38, d * 1.38, uh + 0.04, uh + 0.22, 0.015, 0.15, carved);
  const steps = detail > 0 ? t.steps : 2;
  for (let i = 0; i < steps; i++) {
    const a = w * (0.32 + 0.68 * (i / steps));
    const b = a + (w * 0.68) / steps;
    const y = h - height * 0.3;
    for (const [ll, rr] of [
      [-b, -a],
      [a, b],
    ])
      fbox(
        out,
        'carvings',
        f,
        ll,
        rr,
        y,
        y + height * (0.105 + (0.175 * (i + 1)) / steps),
        0.014,
        0.19,
        carved,
      );
  }
}

export function buildHegra(target, s, detail) {
  const out = withFootprintCaps(target);
  for (const [i, tomb] of s.entrances.entries()) cell(out, tomb, detail, i);
  for (const part of s.remains)
    extrude(
      out,
      part.earth ? 'earth' : 'rock',
      part.ring,
      part.base,
      part.top,
      part.earth ? dust : stone[1],
    );
}
