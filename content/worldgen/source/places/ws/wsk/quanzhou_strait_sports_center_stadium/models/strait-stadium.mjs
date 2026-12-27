/** Quanzhou Strait stadium bowl, pale petal roofs and cardinal track setting. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  bowl: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.88 },
  seat: { slot: 'trim', graph: 'metal_painted', metallic: 0.1, roughness: 0.72 },
  cover: { slot: 'roof', graph: 'metal_painted', metallic: 0.22, roughness: 0.61 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.69 },
  lane: { slot: 'foundation', localRef: 'palette:#ffffff', metallic: 0, roughness: 0.91 },
};

const concrete = rgb('adada2');
const dark = rgb('6f7773');
const silver = rgb('b9bbb2');
const panels = [rgb('d1d3cc'), rgb('ccd0cd'), rgb('d9d8cf')];
const blue = [rgb('576e8a'), rgb('647999'), rgb('69859d')];
const running = rgb('a76e5c');
const grass = rgb('7b9060');
const chalk = rgb('c7c3ae');

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function trackEdge(n, y, r) {
  return [-1, 1].flatMap((side) =>
    Array.from({ length: n }, (_, i) => {
      const a = (side > 0 ? Math.PI / 2 : (3 * Math.PI) / 2) - (Math.PI * i) / (n - 1);
      return [side * 42.195 + Math.cos(a) * r, y, Math.sin(a) * r];
    }),
  );
}

function field(out, detail) {
  const n = detail.track;
  loft(out, 'lane', [trackEdge(n, 0.17, 50.3), trackEdge(n, 0.21, 50.2)], running);
  loft(out, 'lane', [trackEdge(n, 0.21, 36.5), trackEdge(n, 0.23, 36.47)], grass);
  if (detail.lines)
    for (let i = 0; i <= 8; i++) {
      const r = 36.5 + i * 1.22;
      loft(out, 'lane', [trackEdge(n, 0.226, r + 0.048), trackEdge(n, 0.232, r)], chalk, {
        cap: false,
      });
    }
  if (detail.lines) {
    for (const x of [-52.5, 0, 52.5])
      box(out, 'lane', [x - 0.06, 0.234, -33.1], [x + 0.06, 0.248, 33.1], chalk);
    for (const z of [-33.1, 33.1])
      box(out, 'lane', [-52.5, 0.233, z - 0.06], [52.5, 0.248, z + 0.06], chalk);
  }
}

const p = (a, y, s) => [117.3 * s * Math.cos(a), y, 91.0 * s * Math.sin(a)];
function insideRings(out, detail) {
  const n = detail.oval;
  const ring = (y, s) => radialRing(y, 117.3 * s, 91.0 * s, n);
  loft(out, 'bowl', [ring(-2, 1.012), ring(0.41, 1.012), ring(0.42, 0.812)], concrete, {
    cap: false,
  });
  loft(out, 'bowl', [ring(-2, 0.82), ring(0.145, 0.82)], concrete);
  loft(out, 'bowl', [ring(0.37, 0.98), ring(5.83, 0.995), ring(6.28, 1.02)], concrete, {
    cap: false,
  });
  loft(out, 'trim', [ring(6.04, 0.997), ring(7.25, 0.995), ring(7.54, 0.968)], dark, {
    cap: false,
  });
  const stand = (k, a) => 0.6 + 19.25 * k + 4.69 * k * Math.sin(a) ** 2;
  for (let row = 0; row < detail.rows; row++) {
    const t0 = row / detail.rows;
    const t1 = (row + 1) / detail.rows;
    const s0 = 0.801 + 0.183 * t0;
    const s1 = 0.801 + 0.183 * t1;
    const inner = [];
    const outer = [];
    const riser = [];
    for (let i = 0; i < n; i++) {
      const a = (-2 * Math.PI * i) / n;
      inner.push(p(a, stand(t1, a), s0));
      outer.push(p(a, stand(t1, a), s1));
      riser.push(p(a, stand(t0, a), s0));
    }
    loft(out, 'seat', [outer, inner], blue[row % blue.length], { cap: false });
    if (detail.oval > 22) loft(out, 'bowl', [inner, riser], concrete, { cap: false });
  }
  if (detail.oval > 22) {
    const top = (radius, lift) =>
      Array.from({ length: n }, (_, i) => {
        const a = (-2 * Math.PI * i) / n;
        return p(a, stand(1, a) + lift, radius);
      });
    loft(out, 'bowl', [top(0.996, -0.08), top(0.999, 0.56), top(0.976, 0.62)], concrete, {
      cap: false,
    });
    for (let i = 0; i < n; i += detail.oval < 40 ? 3 : 2) {
      const a = (-2 * Math.PI * i) / n;
      beam(
        out,
        'bowl',
        p(a, 2.2, 1.002),
        p(a, stand(1.0, a) - 0.12, 0.993),
        detail.oval < 40 ? 1.65 : 1.21,
        0.62,
        concrete,
      );
    }
  }
}

function canopy(out, detail, center, halfSpan, main) {
  const n = main ? detail.roof : Math.max(2, Math.floor(detail.roof * 0.5));
  const rail = (i) => {
    const t = (i / n) * 2 - 1;
    const a = center - halfSpan * t;
    const bloom = Math.cos((t * Math.PI) / 2);
    const y = main ? 25.2 + 8.6 * bloom : 21.44 + 4.75 * bloom;
    return [
      p(a, y - 1.3, 0.978 + 0.035 * bloom),
      p(a, y + 0.52, 0.936),
      p(a, y - 1.05 * bloom, main ? 0.929 - 0.161 * bloom : 0.935 - 0.105 * bloom),
    ];
  };
  for (let i = 1; i <= n; i++) {
    const [a, b, c] = rail(i - 1);
    const [d, e, f] = rail(i);
    const tint = panels[i < n / 5 ? 0 : i > n * 0.8 ? 2 : 1];
    face(out, 'cover', [a, d, e, b], tint);
    face(out, 'cover', [b, e, f, c], tint);
    if (detail.oval > 22) {
      const lower = ([x, y, z]) => [x, y - 0.48, z];
      face(out, 'trim', [c, f, lower(f), lower(c)], silver);
      face(out, 'cover', [lower(b), lower(e), lower(d), lower(a)], silver);
      face(out, 'cover', [lower(c), lower(f), lower(e), lower(b)], silver);
      if (i % 2 === 0) {
        beam(out, 'trim', lower(d), lower(f), 0.42, 0.48, silver);
        const [x, y, z] = lower(d);
        beam(out, 'trim', [x * 0.995, 7.1, z * 0.995], [x, y, z], 0.51, 0.61, concrete);
      }
    }
  }
}

function features(out, detail) {
  for (const x of [-88, 88])
    for (const z of [-61, 61]) {
      beam(out, 'trim', [x, -1, z], [x * 1.035, 43.2, z * 1.062], 0.94, 0.9, silver);
      box(
        out,
        'trim',
        [x * 1.035 - 1.99, 42.15, z * 1.062 - 0.87],
        [x * 1.035 + 1.99, 44.2, z * 1.062 + 0.87],
        silver,
      );
    }
  const n = detail.oval < 24 ? 2 : detail.oval < 40 ? 4 : 11;
  for (const x of [-28, 30])
    for (let i = 0; i < n; i++) {
      const t = i / n;
      box(out, 'bowl', [x - 9.6, -2, 79.4], [x + 9.6, 0.24 + 6.3 * t, 101.6 - 11.3 * t], concrete);
    }
  if (detail.oval > 22) {
    box(out, 'trim', [-115.9, 8.8, -7.7], [-113.6, 19.0, 7.7], dark);
    box(out, 'trim', [109.6, 7.78, -5.45], [110.6, 14.6, 5.45], dark);
  }
}

function build(out, detail) {
  insideRings(out, detail);
  field(out, detail);
  canopy(out, detail, Math.PI * 0.5, 0.86, true);
  canopy(out, detail, -Math.PI * 0.5, 0.86, true);
  canopy(out, detail, 0, 0.44, false);
  canopy(out, detail, Math.PI, 0.44, false);
  features(out, detail);
}

export const buildSkyline = outward(
  (out) => build(out, { oval: 20, rows: 3, track: 7, roof: 5, lines: false }),
  { maxTriangles: 1000, bowl: true },
);
export const buildDistrict = outward(
  (out) => build(out, { oval: 32, rows: 6, track: 12, roof: 9, lines: false }),
  { maxTriangles: 4000, bowl: true },
);
export const buildStreet = outward(
  (out) => build(out, { oval: 60, rows: 11, track: 20, roof: 17, lines: true }),
  { bowl: true },
);
export const buildCloseup = outward(
  (out) => build(out, { oval: 94, rows: 21, track: 34, roof: 31, lines: true }),
  { bowl: true },
);
