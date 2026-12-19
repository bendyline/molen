import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../limestone-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const datum = 350;
export const surfaces = {
  exposed: { slot: 'wall', graph: 'stone_limestone_raw', roughness: .96 },
  weathered: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: .99 },
};
const palette = {
  bright: rgb('b2ada0'), gray: rgb('8a8c88'), dry: rgb('b3a38b'),
  recess: rgb('777873'), wet: rgb('696e6a'), soil: rgb('737354'), lichen: rgb('87856b'),
};
const smooth = value => {
  const unit = Math.min(1, Math.max(0, value));
  return unit * unit * (3 - 2 * unit);
};
const mix = (a, b, weight) => a.map((channel, i) => channel + (b[i] - channel) * weight);
const interval = (index, count, step) => index % step === 0 || index === count - 1;
const seam = (value, center, width) => 1 - smooth(Math.abs(value - center) / width);

function surfacePoint(station, column, samples, tier) {
  const { x, ground, routeClearance } = station.profile[column];
  const { z } = station;
  const fraction = column / (samples - 1);
  const faceEnd = Math.min(z + 19, 41 - z);
  const side = Math.min(fraction, 1 - fraction);
  const protection = smooth((routeClearance - 3) / 2.4);
  const envelope = smooth(faceEnd / 7.7) * smooth(side / .21) * protection;
  const inclined = fraction + .028 * Math.sin(z * .11) + .0014 * z;
  const joint = Math.sin(z * .59 + 2.5 * inclined) * Math.sin(z * .17 - inclined * 7);
  const middleBed = seam(inclined, .44 + .025 * Math.sin(z * .19), .072);
  const lowerBed = seam(inclined, .69 - .017 * Math.sin(z * .31), .045) * smooth((z + 4) / 17);
  const ledges = Math.max(middleBed, lowerBed);
  const mainRelief = 3.35 + .82 * Math.sin(z * .14 + inclined * 3)
    - 1.2 * middleBed - .77 * lowerBed + .62 * joint;
  const chippedEdge = tier < 2 ? 0 : .25 * Math.sin(z * 1.45 + inclined * 57);
  const uplift = envelope * (mainRelief + chippedEdge);
  return {
    point: [x, ground - datum - .3 + uplift, z],
    incline: inclined, envelope, joint, ledges,
  };
}

function addRock(out, corners) {
  const points = corners.map(corner => corner.point);
  const normal = normalFor(points[0], points[1], points[3]);
  const average = callback => corners.reduce((sum, corner) => sum + callback(corner), 0) / 4;
  const incline = average(corner => corner.incline);
  const joint = average(corner => corner.joint);
  const ledges = average(corner => corner.ledges);
  const z = average(corner => corner.point[2]);
  const streak = Math.sin(z * .57 + incline * 1.1) * .60 + Math.sin(z * .32 - incline * 5) * .40;
  const darker = ledges > .69 || streak > .81;
  const mineral = .45 + .38 * Math.sin(z * .15 - incline * 6);
  const dryStone = mix(palette.bright, palette.dry, mineral);
  const neutral = mix(dryStone, palette.gray, .27 + .20 * Math.sin(z * .24 + incline * 17));
  const shade = darker ? mix(palette.recess, palette.wet, .46 + joint * .3) : neutral;
  const upperGrowth = (incline < .26 || joint < -.55) && normal[1] > .45;
  const color = mix(palette.soil, upperGrowth ? mix(shade, palette.lichen, .5) : shade, .32 + .66 * average(corner => corner.envelope));
  const uv = points.map(([x, y, along]) => [along + .11 * x, y + .42 * x]);
  out.addQuad(darker || upperGrowth ? 'weathered' : 'exposed', 'metric:uv', points, normal, uv, color);
}

function buildWall(out, tier) {
  const [alongStep, acrossStep] = [[6, 8], [3, 4], [2, 2], [1, 1]][tier];
  const stations = controls.stations.filter((_, i) => interval(i, controls.stations.length, alongStep));
  const samples = stations[0].profile.length;
  const strip = station => station.profile.flatMap((_, index) =>
    interval(index, samples, acrossStep) ? [surfacePoint(station, index, samples, tier)] : [],
  );
  let previous = strip(stations[0]);
  for (const station of stations.slice(1)) {
    const next = strip(station);
    for (let i = 0; i < next.length - 1; i++) {
      addRock(out, [previous[i], next[i], next[i + 1], previous[i + 1]]);
    }
    previous = next;
  }
}

export const buildSkyline = outward(out => buildWall(out, 0), { ground: ['weathered'] });
export const buildDistrict = outward(out => buildWall(out, 1), { ground: ['weathered'] });
export const buildStreet = outward(out => buildWall(out, 2), { ground: ['weathered'] });
export const buildCloseup = outward(out => buildWall(out, 3), { ground: ['weathered'] });
export const buildMaster = buildCloseup;
