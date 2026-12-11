import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 1 },
  shale: { slot: 'trim', graph: 'stone_basalt_raw', roughness: .94 },
};
const sandstone = ['9b7e6d', 'a99281', '8e786b', 'ab8b72', '99877a', '9c826f'].map(rgb);
const shale = ['615e57', '746c62', '796b62'].map(rgb);
const damp = rgb('756654');
const soil = rgb('887f66');
const smooth = value => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, weight) => a.map((channel, index) => channel * (1 - weight) + b[index] * weight);

function bedFraction(station, row, rings) {
  const fraction = row / rings;
  const inside = Math.sin(Math.PI * fraction);
  const dip = (station.z + 15) * .00075;
  const warp = .01 * Math.sin(station.z * .09 + fraction * 8);
  return fraction + inside * (dip + warp);
}

function stoneVariation(z, row) {
  const column = Math.floor((z + 125) / 1.8);
  const bits = Math.imul(column + 7, 83492791) ^ Math.imul(row + 31, 19349663);
  return ((bits ^ (bits >>> 16)) & 1023) / 1023 - .5;
}

function position(station, row, rings, tier, endFactor) {
  const fraction = bedFraction(station, row, rings);
  const base = station.water - .12;
  const height = base + (station.stockTop - base) * fraction;
  const relief = Math.sin(Math.PI * fraction);
  const buttress = .39 + .27 * Math.abs(Math.sin(station.z * .18 + fraction * 1.5));
  const joint = stoneVariation(station.z, Math.floor(fraction * 4));
  const fracture = tier > 1 ? .31 * joint + .15 * stoneVariation(station.z, row) : 0;
  return [station.x - .06 - relief * endFactor * (buttress + fracture), height, station.z];
}

function triangle(out, slot, a, b, c, color) {
  const normal = normalFor(a, b, c);
  const aligned = [a, b, c].map(([, y, z]) => [.9848 * z + .1736 * y, .9848 * y - .1736 * z]);
  out.addTriangle(slot, 'metric:uv', [a, b, c], normal, aligned, color);
}

export function buildFace(out, stations, tier) {
  const [stride, rings] = [[8, 6], [4, 14], [2, 26], [1, 44]][tier];
  const rail = stations.filter((_, i) => i % stride === 0 || i === stations.length - 1);
  const min = rail[0].z, max = rail.at(-1).z;
  const fade = z => smooth(Math.min(z - min, max - z) / 11);
  for (let i = 0; i < rail.length - 1; i++) {
    const a = rail[i], b = rail[i + 1];
    const localFade = fade((a.z + b.z) / 2);
    for (let row = 0; row < rings; row++) {
      const fraction = (row + .5) / rings;
      const bed = fraction * 7 - a.z * .029 + Math.sin(a.z * .047) * .29;
      const bandIndex = Math.floor(bed);
      const index = Math.abs(bandIndex);
      const coal = fraction > .16 && fraction < .86 && index % 3 === 1
        && bed - bandIndex < .15 && Math.sin(a.z * .12 + fraction * 4) > -.54;
      const mineral = mix(
        sandstone[index % sandstone.length],
        sandstone[(index + 1) % sandstone.length],
        .32 + .26 * Math.sin(a.z * .083 + index),
      );
      const stone = fraction < .095 ? damp : coal ? shale[index % shale.length] : mineral;
      const color = mix(soil, stone, localFade * Math.min(1, (1 - fraction) * 6));
      const slot = coal ? 'shale' : 'sandstone';
      const p = position(a, row, rings, tier, fade(a.z));
      const q = position(b, row, rings, tier, fade(b.z));
      const r = position(b, row + 1, rings, tier, fade(b.z));
      const s = position(a, row + 1, rings, tier, fade(a.z));
      triangle(out, slot, p, q, r, color);
      triangle(out, slot, p, r, s, color);
    }
    const aTop = position(a, rings, rings, tier, fade(a.z));
    const bTop = position(b, rings, rings, tier, fade(b.z));
    const aInner = [a.x + .22, a.inner - .035, a.z];
    const bInner = [b.x + .22, b.inner - .035, b.z];
    triangle(out, 'sandstone', aTop, bInner, aInner, soil);
    triangle(out, 'sandstone', aTop, bTop, bInner, soil);
  }
}

const profile = (await import('../face-profile.json', { with: { type: 'json' } })).default;
export const buildSkyline = out => buildFace(out, profile.stations, 0);
export const buildDistrict = out => buildFace(out, profile.stations, 1);
export const buildStreet = out => buildFace(out, profile.stations, 2);
export const buildCloseup = out => buildFace(out, profile.stations, 3);
export const buildMaster = buildCloseup;
