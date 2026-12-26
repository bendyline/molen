import {
  face,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  facade,
  fbox,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const colors = palette({
  tread: 'a2a398',
  worn: '98998e',
  edge: 'b6b7af',
  riser: '999b91',
  base: '77796f',
  cheek: '949585',
  cap: 'a0a290',
  moss: '7d865b',
});
export const surfaces = {
  dress: surface('trim', 'stone_limestone_raw', 0.96),
  stone: surface('wall', 'stone_limestone_weathered', 0.98),
};
const F = facade([0, 0], site.along);
const up = [0, 1, 0];
const nose = [-site.along[0], 0, -site.along[1]];
const across = [site.sideways[0], 0, site.sideways[1]];
const negate = (normal) => normal.map((value) => -value);

function strip(out, surfaceName, start, end, left, right, color) {
  face(
    out,
    surfaceName,
    [
      F.P(start.u, start.y, left),
      F.P(start.u, start.y, right),
      F.P(end.u, end.y, right),
      F.P(end.u, end.y, left),
    ],
    up,
    color,
  );
}

function steps(out, flight, tier, flightIndex) {
  const { start, end, width } = flight;
  const samples = site.measurements.filter((point) => point.flight === flightIndex);
  const half = width / 2;
  const stride = tier === 0 ? 6 : tier === 1 ? 3 : 1;
  const treads = [
    ...samples.filter((_, index) => index % stride === 0 && index !== samples.length - 1),
    samples.at(-1),
  ];
  let previous = treads[0].y + site.surface;
  for (let i = 1; i < treads.length; i++) {
    const a = treads[i - 1];
    const b = treads[i];
    const top = b.y + site.surface;
    const near = tier <= 1 ? a.y + site.surface : i === 1 && flightIndex === 0 ? previous : top;
    const far = tier <= 1 ? top : near;
    const faceStart = { u: a.u, y: near };
    const faceEnd = { u: b.u, y: far };
    const split =
      tier === 3
        ? [-half, -half + width * (0.32 + (i % 3) * 0.025), half - width * 0.28, half]
        : [-half, half];
    if (tier >= 2 && near > previous + 0.001) {
      face(
        out,
        'stone',
        [
          F.P(a.u, previous, -half),
          F.P(a.u, previous, half),
          F.P(a.u, near, half),
          F.P(a.u, near, -half),
        ],
        nose,
        colors.riser,
      );
    }
    for (let j = 1; j < split.length; j++) {
      const color =
        tier === 3 && (i * 3 + j * 5 + flightIndex) % 6 === 1 ? colors.worn : colors.tread;
      const noseEnd = tier >= 2 ? { u: a.u + 0.035, y: near } : faceStart;
      if (tier >= 2) strip(out, 'dress', faceStart, noseEnd, split[j - 1], split[j], colors.edge);
      strip(out, 'dress', noseEnd, faceEnd, split[j - 1], split[j], color);
    }
    const bottom = Math.min(a.left, a.right) - 1.2;
    const bottomEnd = Math.min(b.left, b.right) - 1.2;
    // The foot of the stair stands clear of the ground where the terrain falls away below it.
    if (i === 1 && flightIndex === 0)
      face(
        out,
        'stone',
        [
          F.P(a.u, bottom, -half),
          F.P(a.u, bottom, half),
          F.P(a.u, near, half),
          F.P(a.u, near, -half),
        ],
        nose,
        colors.riser,
      );
    for (const sign of [-1, 1]) {
      face(
        out,
        'stone',
        [
          F.P(a.u, bottom, sign * half),
          F.P(b.u, bottomEnd, sign * half),
          F.P(b.u, far, sign * half),
          F.P(a.u, near, sign * half),
        ],
        sign > 0 ? across : negate(across),
        colors.base,
      );
    }
    // The underside and the top end close the block, so nobody looks through it from down the slope.
    face(
      out,
      'stone',
      [
        F.P(a.u, bottom, -half),
        F.P(a.u, bottom, half),
        F.P(b.u, bottomEnd, half),
        F.P(b.u, bottomEnd, -half),
      ],
      negate(up),
      colors.base,
    );
    if (i === treads.length - 1)
      face(
        out,
        'stone',
        [
          F.P(b.u, bottomEnd, -half),
          F.P(b.u, bottomEnd, half),
          F.P(b.u, far, half),
          F.P(b.u, far, -half),
        ],
        negate(nose),
        colors.base,
      );
    previous = far;
  }
  if (tier === 0) return;
  // Landing cheeks use a common local stone with restrained small moss patches on cap blocks.
  const cheekLength = Math.min(flight.landing + 0.55, (end - start) * 0.3);
  const leftGround = samples[0].left - 1.1;
  const rightGround = samples[0].right - 1.1;
  for (const sign of [-1, 1]) {
    const a = sign < 0 ? -half - 0.34 : half;
    const b = a + 0.34;
    const bottom = sign < 0 ? leftGround : rightGround;
    const cap = samples[0].y + site.surface + 0.61 + (flightIndex % 2) * 0.09;
    fbox(
      out,
      'stone',
      F,
      start + 0.09,
      start + cheekLength,
      bottom,
      cap - 0.12,
      a,
      b,
      colors.cheek,
    );
    fbox(
      out,
      'dress',
      F,
      start + 0.07,
      start + cheekLength + 0.024,
      cap - 0.12,
      cap,
      a - 0.035,
      b + 0.035,
      colors.cap,
    );
    if (tier >= 2) {
      const mossStart = start + (sign < 0 ? 0.19 : 0.38);
      strip(
        out,
        'stone',
        { u: mossStart, y: cap + 0.004 },
        { u: start + cheekLength * 0.91, y: cap + 0.004 },
        a + 0.03,
        b - 0.075,
        colors.moss,
      );
    }
  }
}

function build(out, tier) {
  for (const [index, flight] of site.flights.entries()) steps(out, flight, tier, index);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
