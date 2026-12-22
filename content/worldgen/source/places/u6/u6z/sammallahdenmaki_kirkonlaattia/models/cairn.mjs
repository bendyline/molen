import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import controls from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = { granite: surface('foundation', 'stone_granite', 0.98) };
const tint = palette({
  matrix: '73776c',
  joint: '60655c',
  graphite: '767c75',
  silver: 'b7baba',
  gray: 'a0a7a2',
  lichen: 'bcc4ac',
  greenGray: '9fa895',
  buff: 'b0a893',
  pinkGranite: 'a99a91',
  bedrock: '989489',
  moss: '828a72',
});
const colors = [
  tint.graphite,
  tint.silver,
  tint.gray,
  tint.gray,
  tint.greenGray,
  tint.greenGray,
  tint.buff,
  tint.pinkGranite,
  tint.lichen,
];
const grade = floorSampler(controls.gradeGrid);
const [nw, ne, se, sw] = controls.outline;
const shade = (a, b, t) => a.map((channel, i) => mix(channel, b[i], t));
const inset = (q) => Math.max(0, 1 - q / 0.12) ** 2;
function exposedBedrock(u, v) {
  const band = Math.sin(u * 58 + v * 26) * Math.sin(u * 23 - v * 50);
  const center = Math.hypot((u - 0.43) / 0.13, (v - 0.48) / 0.09);
  const east = Math.hypot((u - 0.69) / 0.09, (v - 0.65) / 0.075);
  return Math.max(0, 1 - Math.min(center, east) + band * 0.18);
}
const rise = (u, v) => {
  const r = Math.max(Math.abs(2 * u - 1), Math.abs(2 * v - 1));
  const swell = Math.max(0, 1 - Math.abs(r - 0.86) / 0.35);
  const heel = Math.min(1, (1 - r) / 0.115);
  const rough = Math.sin(u * 23 + v * 12) * Math.sin(v * 19 - u * 13);
  return -0.085 + heel * (0.24 + swell * 0.27 + rough * 0.043 - exposedBedrock(u, v) * 0.08);
};

function at(u, v, h) {
  // Rock toes recess and advance along each of the four measured sides.
  const west = 0.017 + 0.013 * Math.sin(v * 27) + 0.004 * Math.cos(v * 57);
  const east = 0.02 + 0.012 * Math.sin(v * 24 + 1.1) + 0.005 * Math.cos(v * 48);
  const north = 0.019 + 0.011 * Math.sin(u * 32 + 2.1) + 0.004 * Math.cos(u * 66);
  const south = 0.016 + 0.012 * Math.sin(u * 31 - 1) + 0.003 * Math.cos(u * 55);
  const a = u + west * inset(u) - east * inset(1 - u);
  const b = v + north * inset(v) - south * inset(1 - v);
  const x = mix(mix(nw[0], ne[0], a), mix(sw[0], se[0], a), b);
  const z = mix(mix(nw[1], ne[1], a), mix(sw[1], se[1], a), b);
  return [x, grade([x, z]) + h, z];
}

function rubbleBed(out, level) {
  const divisions = [8, 10, 12, 16][level];
  const bands = [0.18, 0.37, 0.56, 0.72, 0.86, 0.94, 1];
  const rim = Array.from({ length: divisions * 4 }, (_, index) => {
    const q = index / divisions;
    if (q < 1) return [q, 0];
    if (q < 2) return [1, q - 1];
    if (q < 3) return [3 - q, 1];
    return [0, 4 - q];
  });
  const rings = bands.map((r, j) =>
    rim.map(([a, b], i) => {
      const irregularity =
        j === bands.length - 1
          ? -0.013 - 0.012 * Math.sin(i * 2.023)
          : 0.012 * Math.sin(i * 2.31 + j) + 0.011 * Math.sin(i * 1.29 - j);
      const u = mix(0.5, a, r + irregularity);
      const v = mix(0.5, b, r + irregularity);
      return { position: at(u, v, rise(u, v)), weathering: exposedBedrock(u, v) };
    }),
  );
  const center = at(0.5, 0.5, rise(0.5, 0.5));
  for (let i = 0; i < rim.length; i++) {
    const next = (i + 1) % rim.length;
    const core = rings[0];
    const patch = Math.max(core[i].weathering, core[next].weathering);
    face(
      out,
      'granite',
      [center, core[i].position, core[next].position],
      [0, 1, 0],
      shade(tint.gray, tint.moss, patch),
    );
    for (let band = 1; band < rings.length; band++) {
      const inner = rings[band - 1],
        outer = rings[band];
      const varied = 0.48 + 0.3 * Math.sin(i * 1.519 + band * 2.75) + 0.14 * Math.sin(i * 2.733);
      const starter = level < 2 ? shade(tint.matrix, tint.gray, 0.66) : tint.matrix;
      const grain = Math.sin(i * 1.972 - band * 2.77) < 0 ? tint.lichen : tint.silver;
      const speckle = shade(
        starter,
        band < rings.length - 1 ? grain : tint.greenGray,
        varied * (level < 2 ? 0.5 : 0.56),
      );
      const bed = shade(tint.bedrock, tint.moss, varied);
      const a = inner[i],
        b = outer[i],
        c = outer[next],
        d = inner[next];
      const near = shade(speckle, bed, (a.weathering + b.weathering + c.weathering) / 3);
      const far = shade(speckle, bed, (a.weathering + c.weathering + d.weathering) / 3);
      face(out, 'granite', [a.position, b.position, c.position], [0, 1, 0], near);
      face(
        out,
        'granite',
        [a.position, c.position, d.position],
        [0, 1, 0],
        shade(far, tint.silver, 0.075),
      );
    }
  }
}

function randomFrom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function boulders() {
  const random = randomFrom(6041010),
    chunks = [];
  const divisions = 38;
  for (let row = 0; row < divisions; row++) {
    for (let col = 0; col < divisions; col++) {
      const u = mix(0.024, 0.976, (col + mix(0.11, 0.89, random())) / divisions);
      const v = mix(0.024, 0.976, (row + mix(0.11, 0.89, random())) / divisions);
      const band = Math.max(Math.abs(2 * u - 1), Math.abs(2 * v - 1));
      const shoulder = band > 0.78;
      const selector = random();
      if (selector < (shoulder ? 0.13 : 0.2 + 0.69 * exposedBedrock(u, v))) continue;
      const size = mix(0.008, shoulder ? 0.023 : 0.02, 1 - random() ** 2);
      const height = shoulder ? mix(0.13, 0.265, random()) : mix(0.06, 0.15, random());
      const color = colors[Math.floor(random() * colors.length)];
      const lichen = random() > 0.42;
      const seed = Math.floor(random() * 0x100000000);
      chunks.push({ u, v, size, height, color, lichen, seed, shoulder, selector });
    }
  }
  return chunks;
}

const chunks = boulders();

function stone(out, stone, level) {
  const { u, v, size, height, color, lichen, seed } = stone;
  const random = randomFrom(seed);
  const yaw = random() * 2 * Math.PI,
    stretch = mix(0.67, 1.19, random());
  const sides = level <= 1 ? 4 : 5 + Number(random() > 0.6);
  const base = rise(u, v),
    center = at(u, v, base);
  const peak = at(
    u + size * mix(-0.25, 0.25, random()),
    v + size * mix(-0.23, 0.23, random()),
    base + height * 0.73,
  );
  const foot = [],
    facet = [],
    crown = [];
  for (let k = 0; k < sides; k++) {
    const theta = yaw + ((k + mix(-0.18, 0.18, random())) * 2 * Math.PI) / sides;
    const x = Math.cos(theta) * size * mix(0.72, 1.12, random());
    const z = Math.sin(theta) * size * stretch * mix(0.75, 1.17, random());
    const bed = rise(u + x, v + z);
    foot.push(at(u + x, v + z, Math.min(base - height * 0.72, bed - 0.034)));
    facet.push(
      at(u + 0.9 * x, v + 0.9 * z, Math.max(base, bed) + height * mix(-0.04, 0.19, random())),
    );
    crown.push(at(u + 0.56 * x, v + 0.56 * z, base + height * mix(0.54, 0.92, random())));
  }
  for (let k = 0; k < sides; k++) {
    const j = (k + 1) % sides;
    const outward = [
      facet[k][0] + facet[j][0] - 2 * center[0],
      0,
      facet[k][2] + facet[j][2] - 2 * center[2],
    ];
    const body = shade(color, tint.joint, mix(0.16, 0.5, random()));
    const top = shade(color, lichen ? tint.lichen : tint.silver, mix(0.18, 0.55, random()));
    face(out, 'granite', [foot[k], foot[j], facet[j]], outward, body);
    face(out, 'granite', [foot[k], facet[j], facet[k]], outward, body);
    if (level === 0) {
      face(out, 'granite', [facet[k], facet[j], peak], [outward[0], 1, outward[2]], top);
      continue;
    }
    face(out, 'granite', [facet[k], facet[j], crown[j]], [outward[0], 0.72, outward[2]], color);
    face(out, 'granite', [facet[k], crown[j], crown[k]], [outward[0], 0.72, outward[2]], color);
    face(out, 'granite', [crown[k], crown[j], peak], [0, 1, 0], top);
  }
}

function build(out, level) {
  rubbleBed(out, level);
  for (let i = 0; i < chunks.length; i++) {
    const rock = chunks[i];
    if (level === 0 && (!rock.shoulder || i % 12 !== 0)) continue;
    if (level === 1 && i % 8 !== 0) continue;
    if (level === 2 && i % 3 !== 0) continue;
    stone(out, rock, level);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['granite'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['granite'], grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['granite'], grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['granite'], grade: -3 });
export const buildMaster = buildCloseup;
