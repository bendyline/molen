import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.98 },
  earth: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  shade: { slot: 'window', graph: 'wood_vertical', roughness: 0.99 },
};

const wood = rgb('766047');
const dark = rgb('59463a');
const pale = rgb('bdac88');
const shade = rgb('947459');
const plan = ([x, , z]) => [x, z];
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const patch = (out, slot, f, a, b, y, z, d, tint) =>
  quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, z, d), f.P(a, z, d), tint);

function tapered(out, site, t, detail) {
  const { at, base, top, width, depth, shape } = t;
  const h = top - base;
  const profile = !detail
    ? [
        [0, 1],
        [0.61, 0.64],
        [1, shape === 'rounded' ? 0.31 : 0.092],
      ]
    : shape === 'rounded'
      ? [
          [0, 1],
          [0.15, 0.96],
          [0.65, 0.78],
          [0.88, 0.52],
          [1, 0.32],
        ]
      : [
          [0, 1],
          [0.23, 0.9],
          [0.52, 0.67],
          [0.76, 0.48],
          [1, 0.092],
        ];
  const n = shape === 'pyramid' ? (detail > 1 ? 8 : 4) : [6, 8, 12, 16][detail];
  lathe(
    out,
    'adobe',
    at,
    profile.map(([v, r]) => [base + h * v, width * r, depth * r]),
    n,
    site.tint,
  );
  if (t.finial && detail > 1) {
    const r = Math.max(0.063, width * 0.125);
    lathe(
      out,
      'earth',
      at,
      [
        [top - 0.06, r * 0.4, r * 0.4],
        [top + 0.065, r, r],
        [top + 0.18, r * 0.54, r * 0.54],
        [top + 0.26, r * 0.27, r * 0.27],
      ],
      6,
      pale,
    );
  }
  if (t.thatched) {
    const r = Math.min(width, depth);
    lathe(
      out,
      'wood',
      at,
      [
        [top - 0.24, r * 0.68, r * 0.68],
        [top + 0.13, r * 0.7, r * 0.7],
        [top + 0.95, r * 0.34, r * 0.34],
        [top + 1.48, 0.06, 0.06],
      ],
      n,
      wood,
    );
  }
}

function body(out, site, detail) {
  const { outline, y, foundation, roof, tint, entries, layers, buttresses } = site;
  out.addCap(
    'earth',
    '',
    outwardRing(outline),
    [],
    () => roof,
    [0, 1, 0],
    (p) => p,
    tint,
  );
  for (const [i, f] of faces(outline).entries()) {
    const l = f.length,
      door = entries.find((d) => d.face === i);
    if (door) {
      const a = l * door.center - door.width * 0.5,
        b = a + door.width,
        top = y + door.height;
      patch(out, 'adobe', f, 0, a, foundation, roof, 0, tint);
      patch(out, 'adobe', f, b, l, foundation, roof, 0, tint);
      patch(out, 'adobe', f, a, b, top, roof, 0, tint);
      patch(out, 'shade', f, a, b, foundation, top, -0.34, dark);
      for (const [x, sign] of [
        [a, 1],
        [b, -1],
      ]) {
        const p = [
          f.P(x, foundation, 0),
          f.P(x, foundation, -0.34),
          f.P(x, top, -0.34),
          f.P(x, top, 0),
        ];
        quad4(out, 'adobe', ...(sign > 0 ? p.reverse() : p), shade);
      }
      quad4(
        out,
        'adobe',
        f.P(a, top, 0),
        f.P(b, top, 0),
        f.P(b, top, -0.34),
        f.P(a, top, -0.34),
        shade,
      );
      if (detail > 1) {
        for (const x of [a - 0.12, b])
          fbox(out, 'wood', f, x, x + 0.12, foundation, top, 0.002, 0.081, wood);
        fbox(out, 'wood', f, a - 0.12, b + 0.12, top, top + 0.16, 0.006, 0.083, wood);
      }
    } else patch(out, 'adobe', f, 0, l, foundation, roof, 0, tint);
    if (detail > 0) {
      const n = buttresses[i];
      const rows = detail > 1 ? layers : layers.filter((_, i) => i % 2 === 0);
      for (const t of rows)
        for (let j = 0; j < n; j++) {
          const a = (l * (j + 0.48)) / n,
            y0 = y + (roof - y) * t;
          if (door && Math.abs(a - l * door.center) < door.width * 0.55 && y0 < y + door.height)
            continue;
          fbox(
            out,
            'wood',
            f,
            a - 0.082,
            a + 0.082,
            y0 - 0.073,
            y0 + 0.073,
            -0.065,
            0.43 + 0.062 * ((j + i) % 4),
            wood,
          );
        }
    }
  }
}

export function buildIvorianMosque(target, site, detail) {
  const out = withFootprintCaps(target);
  body(out, site, detail);
  for (const strip of site.plinths)
    extrude(out, 'earth', strip.ring, strip.base, strip.top, site.tint);
  for (const t of site.towers) tapered(out, site, t, detail);
  for (const [i, f] of faces(site.outline).entries()) {
    const n = site.buttresses[i],
      len = f.length;
    for (let j = 0; j < n; j++) {
      const u = (len * (j + 0.5)) / n,
        door = site.entries.find((e) => e.face === i);
      if (door && Math.abs(u - len * door.center) < door.width * 0.56) continue;
      const at = plan(f.P(u, 0, -0.12));
      const h = site.pinnacle * (0.79 + 0.08 * ((i * 3 + j) % 5)),
        w = Math.min(site.pierWidth, (len / n) * 0.35);
      tapered(
        out,
        site,
        {
          at,
          base: site.foundation,
          top: site.roof + h,
          width: w,
          depth: w * 0.87,
          shape: site.pierShape,
          finial: site.finials,
        },
        detail,
      );
    }
  }
}
