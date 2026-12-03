import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tower,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  cobbles: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  stone: { slot: 'trim', graph: 'stone_basalt_raw', roughness: 0.97 },
};

const masonry = ['858777', '8b8774', '929280', '827f70'].map(rgb);
const ground = rgb('858466');
const mortar = rgb('747464');
const rock = rgb('898675');
const point = ([x, z], y) => [x, y, z];

function tier(out, t, detail, seed) {
  const { bottom, top, y0, y1 } = t;
  for (let i = 0; i < bottom.length; i++) {
    const a = bottom[i];
    const b = bottom[(i + 1) % bottom.length];
    const c = top[(i + 1) % top.length];
    const d = top[i];
    quad4(
      out,
      'cobbles',
      point(b, y0),
      point(a, y0),
      point(d, y1),
      point(c, y1),
      masonry[(i + seed) % masonry.length],
    );
    if (detail < 2 || !t.exposed.includes(i)) continue;
    const f = wallFace(a, b);
    const n = Math.max(1, Math.floor(f.length / (detail === 2 ? 1.07 : 0.64)));
    const rows = Math.max(1, Math.floor((y1 - y0) / 0.46));
    for (let j = 0; j < rows; j++) {
      const q = (j + 0.55) / rows;
      const inward = ((d[0] - a[0]) * f.normal[0] + (d[1] - a[1]) * f.normal[1]) * q;
      for (let k = 1; k < n - 1; k++) {
        const u = ((k + 0.49 + (j % 2 ? 0.22 : -0.12)) * f.length) / n;
        const y = y0 + (y1 - y0) * q;
        const size = 0.19 + ((k * 17 + n * 7 + j * 3) % 8) * 0.012;
        fbox(
          out,
          'stone',
          f,
          u - size,
          u + size,
          y - size * 0.61,
          y + size * 0.62,
          inward - 0.05,
          inward + 0.063,
          masonry[(k * 3 + j) % masonry.length],
        );
      }
    }
  }
  if (
    !out.addCap(
      'earth',
      '',
      top,
      [],
      () => y1,
      [0, 1, 0],
      (p) => p,
      ground,
    )
  )
    throw Error('Tak’alik Ab’aj terrace cap failed');
}

export function buildTakalikAbaj(target, s, detail) {
  const out = withFootprintCaps(target);
  for (const [i, part] of s.structures.entries()) {
    extrude(out, 'earth', part.tiers[0].bottom, part.foundation, part.tiers[0].y0, mortar, {
      top: false,
    });
    for (const t of part.tiers) tier(out, t, detail, i);
    for (const a of part.stairs) {
      const f = facade(a.origin, a.axis);
      const count = detail > 0 ? a.count : Math.min(a.count, 4);
      for (let step = 0; step < count; step++) {
        const u = (step * a.length) / count;
        const v = ((step + 1) * a.length) / count;
        const h = a.base + ((step + 1) * (a.top - a.base)) / count;
        fbox(
          out,
          'cobbles',
          f,
          u,
          v + 0.035,
          a.foundation,
          h,
          -a.width * 0.5,
          a.width * 0.5,
          masonry[1],
        );
      }
    }
  }
  for (const a of s.stelae)
    tower(out, 'stone', a.at, a.radius, detail > 1 ? 7 : 5, a.y - 0.18, a.y + a.h, rock, {
      rotation: a.rotation,
    });
}
