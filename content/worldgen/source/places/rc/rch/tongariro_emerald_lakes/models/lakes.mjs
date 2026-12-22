import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../lake-shape.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { basins } = controls;

export const surfaces = {
  scoria: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.95 },
  sediment: { slot: 'trim', graph: 'earth_rammed', roughness: 0.94 },
  mineral: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  water: { slot: 'foundation', localRef: 'local:volcanic-lake-water', roughness: 0.23 },
  ripples: { slot: 'trim', localRef: 'local:water-crest', roughness: 0.27 },
};
const sediment = ['a89778', 'a29173', 'b7a680', 'a79b82', 'b09f7c', 'a08d70', 'aea083'].map(rgb);
const lava = ['746c60', '777267', '84775e', '716550', '887765', '6f6254'].map(rgb);
const pale = ['bdb695', 'b9ad8d', 'c1b594', 'b5a781'].map(rgb);
const ref = 'palette:#ffffff';
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

function contains(ring, [x, z]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) inside = !inside;
  }
  return inside;
}
function up(out, key, a, b, c, color) {
  const winding = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(winding) < 1e-8) return;
  if (winding > 0) tri(out, key, a, b, c, color);
  else tri(out, key, a, c, b, color);
}
function shoreBand(out, basin, lod) {
  const n = basin.sediment.length;
  const rows = [1, 2, 4, 5][lod];
  const sections = basin.sediment;
  const shorePoint = (station, t, index) => {
    const [x, z] = mix(station.edge, station.outer, t);
    const steps = [basin.y + 0.012, ...station.profile, station.outerY];
    const lower = Math.min(3, Math.floor(t * 4));
    const texture = Math.sin(index * 2.37 + t * 5.4) * Math.sin(t * Math.PI) * 0.13;
    return [x, lerp(steps[lower], steps[lower + 1], t * 4 - lower) + texture, z];
  };
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    for (let j = 0; j < rows; j++) {
      const lo = j / rows,
        hi = (j + 1) / rows;
      const a = shorePoint(sections[i], lo, i),
        b = shorePoint(sections[next], lo, next);
      const c = shorePoint(sections[next], hi, next),
        d = shorePoint(sections[i], hi, i);
      const useMineral = lod > 0 && ((j === 0 && i % 7 < 4) || (j === 1 && i % 13 < 3));
      const useScoria = lod > 1 && j >= rows - 2 && i % 7 < 4;
      const key = useScoria ? 'scoria' : useMineral ? 'mineral' : 'sediment';
      const palette = useScoria ? lava : useMineral ? pale : sediment;
      const color = palette[Math.floor(i * 0.37 + j * 2.7) % palette.length];
      up(out, key, a, b, c, color);
      up(out, key, a, c, d, color);
    }
    if (lod < 2 || i % 3 !== 0) continue;
    const {
      outer: [x, z],
      outerY: y,
    } = sections[i];
    const radius = 0.12 + 0.3 * ((i * 0.6180339887) % 1),
      crown = [x + 0.08, y + radius * 0.59, z + 0.07];
    const collar = Array.from({ length: 5 }, (_, k) => {
      const a = k * Math.PI * 0.4;
      return [x + Math.cos(a) * radius, y - 0.07, z + Math.sin(a) * radius];
    });
    for (let k = 0; k < collar.length; k++)
      up(
        out,
        'scoria',
        collar[k],
        collar[(k + 1) % collar.length],
        crown,
        lava[(i + k) % lava.length],
      );
  }
}

function water(out, basin, lod) {
  const [deep, near, edge] = basin.tints.map(rgb),
    caps = withFootprintCaps(out);
  const level = () => basin.y;
  function cap(outline, holes, color) {
    if (!caps.addCap('water', ref, outline, holes, level, [0, 1, 0], () => [0, 0], color))
      throw new Error('Unable to triangulate the traced water surface');
  }
  if (lod === 0) cap(basin.outline, [], near);
  else {
    cap(basin.outline, basin.insideShore, edge);
    for (const inner of basin.insideShore) {
      const transitions = basin.transitionWater.filter((r) => contains(inner, r[0]));
      cap(inner, transitions, near);
      for (const transition of transitions) {
        const cores = basin.deepWater.filter((r) => contains(transition, r[0]));
        cap(transition, cores, tint(near, deep, 0.58));
        for (const core of cores) cap(core, [], deep);
      }
    }
  }
  if (lod === 0) return;
  const count = [0, 11, 31, 49][lod];
  const [[x0, z0], [x1, z1]] = basin.outline.reduce(
    ([[x0, z0], [x1, z1]], [x, z]) => [
      [Math.min(x0, x), Math.min(z0, z)],
      [Math.max(x1, x), Math.max(z1, z)],
    ],
    [
      [Infinity, Infinity],
      [-Infinity, -Infinity],
    ],
  );
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, (i * 0.61803398875 + 0.03) % 1),
      z = lerp(z0, z1, (i * 0.7548776662 + 0.19) % 1);
    const w = lerp(0.8, 2.1, (i * 0.37966) % 1),
      h = lerp(0.011, 0.053, (i * 0.77966) % 1),
      y = basin.y + 0.013 + (i % 13) * 0.002;
    const a = [x - w, y, z + 0.15 * w],
      b = [x + 0.09 * w, y, z - h],
      c = [x + w, y, z - 0.15 * w],
      d = [x - 0.11 * w, y, z + h];
    if ([a, b, c, d].every(([x, , z]) => basin.deepWater.some((r) => contains(r, [x, z])))) {
      const color = tint(deep, near, 0.11 + 0.23 * ((i * 0.5473) % 1));
      up(out, 'ripples', a, b, c, color);
      up(out, 'ripples', a, c, d, color);
    }
  }
}

function build(out, lod) {
  for (const basin of basins) {
    shoreBand(out, basin, lod);
    water(out, basin, lod);
  }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['water'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['water'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['water'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['water'] });
export const buildMaster = buildCloseup;
