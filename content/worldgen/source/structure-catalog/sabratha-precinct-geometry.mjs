import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  course: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.98 },
  soil: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  rubble: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
};
const tones = [rgb('afa18b'), rgb('bbb09a'), rgb('b8a787'), rgb('a59881')];
const stone = rgb('b3a58d');
const carved = rgb('c1b49c');
const earth = rgb('af9f83');
const sand = rgb('baab91');
const xyz = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];

function survivingWall(out, w, detail, index) {
  const f = wallFace(w.a, w.b);
  const length = f.length;
  const r = w.width * 0.5;
  const a = w.ya + w.h;
  const b = w.yb + w.h;
  const tint = tones[index % tones.length];
  for (const side of [-1, 1]) {
    const k = side * r;
    const face = [
      f.P(0, w.ya - 0.64, k),
      f.P(length, w.yb - 0.64, k),
      f.P(length, b, k),
      f.P(0, a, k),
    ];
    quad4(out, 'limestone', ...(side === 1 ? face : face.reverse()), tint);
  }
  quad4(out, 'rubble', f.P(0, a, r), f.P(length, b, r), f.P(length, b, -r), f.P(0, a, -r), stone);
  quad4(
    out,
    'limestone',
    f.P(0, w.ya - 0.64, -r),
    f.P(0, w.ya - 0.64, r),
    f.P(0, a, r),
    f.P(0, a, -r),
    tint,
  );
  quad4(
    out,
    'limestone',
    f.P(length, w.yb - 0.64, r),
    f.P(length, w.yb - 0.64, -r),
    f.P(length, b, -r),
    f.P(length, b, r),
    tint,
  );
  if (detail > 1) {
    const m = Math.max(1, Math.ceil(length / (detail > 2 ? 2.8 : 5.6)));
    for (let i = 0; i < m; i++) {
      const u = (length * (i + 0.27)) / m;
      const v = (length * (i + 0.82)) / m;
      const h = a + ((b - a) * (i + 0.57)) / m;
      fbox(
        out,
        'rubble',
        f,
        u,
        v,
        h - 0.23,
        h + 0.082 + (i % 3) * 0.064,
        -r * 0.86,
        r * 0.84,
        carved,
      );
    }
  }
}

function masonry(out, s, detail) {
  for (const [i, p] of s.platforms.entries())
    extrude(out, 'limestone', p.ring, p.base, p.top, stone, {
      topSlot: i ? 'course' : 'soil',
      topColor: earth,
    });
  for (const [i, w] of s.runs.entries()) survivingWall(out, w, detail, i);
  for (const p of s.pillars) {
    const r = p.radius;
    const y = p.base;
    const h = y + p.height;
    const plinth = Math.min(0.19, p.height * 0.25);
    lathe(
      out,
      'course',
      p.at,
      [
        [y - 0.46, r * 1.24, r * 1.24],
        [y + plinth, r * 1.16, r * 1.16],
        [y + plinth + 0.09, r, r],
        [h, r * 0.91, r * 0.93],
      ],
      detail > 1 ? 12 : detail ? 8 : 5,
      carved,
    );
    if (detail > 1 && p.height > 1.4) {
      const a = y + p.height * 0.55;
      lathe(
        out,
        'course',
        p.at,
        [
          [a, r * 1.008, r * 1.008],
          [a + 0.072, r, r],
        ],
        12,
        stone,
        { capTop: false },
      );
    }
  }
}

const swell = (p, s, t) => [s[0] + (p[0] - s[0]) * t, s[1] + (p[1] - s[1]) * t];
function amphitheatre(out, s, detail) {
  const b = s.bowl;
  const f = facade(b.origin, b.axis);
  const n = detail === 0 ? 24 : detail === 1 ? 36 : 72;
  const arena = outwardRing(b.arena.filter((_, i) => i % (72 / n) === 0));
  const count = detail > 1 ? 8 : detail ? 6 : 4;
  const outside = arena.map((p) => swell(p, b.origin, 1.71));
  const ground = (p) => {
    const d = Math.hypot(p[0] - b.origin[0], p[1] - b.origin[1]);
    return b.rim - Math.min(0.64, Math.max(0, d - 38) * 0.028);
  };
  out.addCap('soil', 'metric:uv', s.outline, [outside], ground, [0, 1, 0], (p) => p, sand);
  extrude(out, 'soil', arena, b.floor - 0.16, b.floor, earth);
  for (let band = 0; band < count; band++) {
    const t = band / count;
    const k = (band + 1) / count;
    const inner = 1 + t * 0.71;
    const outer = 1 + k * 0.71;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = arena[i],
        c = arena[j];
      const A = swell(a, b.origin, inner),
        B = swell(c, b.origin, inner);
      const C = swell(c, b.origin, outer),
        D = swell(a, b.origin, outer);
      const angle = Math.atan2(
        (a[0] - b.origin[0]) * f.normal[0] + (a[1] - b.origin[1]) * f.normal[1],
        (a[0] - b.origin[0]) * f.along[0] + (a[1] - b.origin[1]) * f.along[1],
      );
      const passage = Math.abs(Math.sin(angle)) < 0.12;
      const y =
        b.floor +
        (b.rim - b.floor) * (passage ? Math.max(0, t - 0.1) : k) -
        (i % 3) * (detail > 0 ? 0.055 : 0);
      const low = b.floor + (b.rim - b.floor) * (passage ? Math.max(0, t - 0.22) : t) - 0.17;
      const stoneBand = !passage && (band < 2 || (i + band * 7) % 11 < 7);
      const material = stoneBand ? 'rubble' : 'soil';
      const tint = stoneBand ? tones[(i + band) % tones.length] : earth;
      tri(out, material, xyz(A, y), xyz(C, y), xyz(B, y), tint);
      tri(out, material, xyz(A, y), xyz(D, y), xyz(C, y), tint);
      quad4(out, material, xyz(B, low), xyz(A, low), xyz(A, y), xyz(B, y), tint);
    }
  }
  if (!detail) return;
  for (const side of [-1, 1]) {
    // The observed excavation trench leads away from the centre. The entry remains open.
    const axis = side > 0 ? f.along : f.along.map((x) => -x);
    const bank = facade(b.origin, axis);
    const x = b.sizes[0] + 1.86;
    for (const z of [-1, 1]) {
      const a = z * 1.92;
      fbox(
        out,
        'limestone',
        bank,
        x,
        x + 9.32,
        b.floor - 0.14,
        b.floor + 1.16,
        a - 0.42,
        a + 0.42,
        stone,
      );
    }
  }
}
export function buildSabratha(mesh, s, detail) {
  const out = withFootprintCaps(mesh);
  if (s.bowl) amphitheatre(out, s, detail);
  else masonry(out, s, detail);
}
