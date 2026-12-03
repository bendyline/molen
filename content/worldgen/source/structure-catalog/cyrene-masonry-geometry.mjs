import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { buildLeptis } from './leptis-magna-geometry.mjs';
import { buildSabratha, surfaces as ruinSurfaces } from './sabratha-precinct-geometry.mjs';

export const surfaces = {
  ...ruinSurfaces,
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.94 },
};
const stone = rgb('b9ac91');
const worn = rgb('9f917b');
const pale = rgb('c2b49a');
const gray = rgb('a99a80');
const earth = rgb('a89b81');

function column(out, p, detail) {
  const { at, base, height, radius } = p;
  const y = base + height,
    r = radius,
    n = [6, 8, 12, 20][detail];
  const mantle = [
    [base, r * 1.07, r * 1.07],
    [base + Math.min(0.16, height * 0.12), r, r],
    [y - Math.min(0.53, height * 0.2), r * 0.83, r * 0.83],
    [y, r * 0.83, r * 0.83],
  ];
  if (p.cap) mantle.splice(3, 1, [y - 0.27, r * 1.09, r * 1.09], [y, r * 1.16, r * 1.16]);
  const layers = detail ? mantle : [mantle[0], mantle.at(-1)];
  lathe(out, p.marble ? 'marble' : 'limestone', at, layers, n, p.marble ? pale : stone);
  if (detail > 1 && height > 2.6) {
    const f = facade(at, [1, 0]);
    const joints = Math.floor(height / 1.19);
    for (let i = 1; i < joints; i++) {
      const z = base + (height * i) / joints;
      const rr = r * (1 - (i / joints) * 0.16);
      lathe(
        out,
        'course',
        at,
        [
          [z - 0.017, rr + 0.007, rr + 0.007],
          [z + 0.017, rr + 0.007, rr + 0.007],
        ],
        n,
        gray,
        { capTop: false },
      );
    }
    if (p.cap)
      fbox(out, 'course', f, -r * 1.18, r * 1.18, y - 0.095, y + 0.024, -r * 1.13, r * 1.13, pale);
  }
}

function lintel(out, item, detail) {
  const f = wallFace(item.a, item.b),
    w = item.width * 0.5,
    y = item.y;
  fbox(out, 'course', f, -0.18, f.length + 0.18, y, y + item.height, -w, w, stone, {
    bottom: true,
  });
  if (!detail) return;
  fbox(
    out,
    'limestone',
    f,
    -0.24,
    f.length + 0.24,
    y + item.height - 0.1,
    y + item.height + 0.13,
    -w - 0.07,
    w + 0.07,
    pale,
  );
  const n = Math.max(2, Math.round(f.length / 1.68));
  for (let i = 0; i < n; i++) {
    const u = (f.length * (i + 0.5)) / n;
    for (const d of [-w, w])
      fbox(
        out,
        'limestone',
        f,
        u - 0.18,
        u + 0.18,
        y + 0.16,
        y + item.height * 0.64,
        d - 0.04,
        d + 0.04,
        pale,
      );
  }
}

export function buildCyrene(target, site, detail) {
  if (site.theatre) {
    buildLeptis(target, site, detail);
    return;
  }
  if (site.bowl) {
    buildSabratha(target, site, detail);
    return;
  }
  buildSabratha(target, { ...site, runs: site.walls, pillars: [] }, detail);
  const out = withFootprintCaps(target);
  for (const c of site.columns) if (detail || c.height > 0.92) column(out, c, detail);
  for (const e of site.entablatures) lintel(out, e, detail);
  for (const p of site.paving) extrude(out, 'soil', p.ring, p.base, p.y, earth);
  if (detail > 1)
    for (const { a, b, y, width, h } of site.fragments) {
      const f = wallFace(a, b);
      fbox(out, 'rubble', f, 0, f.length, y - 0.07, y + h, -width * 0.5, width * 0.5, worn);
    }
}
