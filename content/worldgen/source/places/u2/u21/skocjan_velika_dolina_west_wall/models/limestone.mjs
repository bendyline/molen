import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../limestone-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

/**
 * The hillside the rock stands in, meters over the model's datum of 350 m: the elevation the World
 * draws (its zoom-13 samples, `pitch` meters apart, between them bilinear). The finer samples in
 * `limestone-controls.json` lie 1 to 6.6 m over that ground, which left the whole rock in the air.
 */
const hillside = {
  start: [-42.87, -31.82],
  pitch: 13.354,
  heights: [
    [48.3, 39.56, 30.15, 24.9, 24.99, 26.46],
    [47.43, 38.68, 29.5, 22.04, 17.64, 17.95],
    [48.36, 39.89, 30.84, 20.76, 11.3, 9.41],
    [47.39, 39.2, 29.66, 18.52, 8.04, 5.22],
    [44.61, 36.34, 26.01, 15.44, 7.33, 4.96],
    [42.43, 33.46, 22.76, 13.41, 7.73, 6.64],
    [41.48, 31.6, 21.32, 13.41, 9.08, 8.91],
  ],
};
function groundAt(x, z) {
  const { start, pitch, heights } = hillside;
  const column = (x - start[0]) / pitch;
  const row = (z - start[1]) / pitch;
  const i = Math.min(heights[0].length - 2, Math.max(0, Math.floor(column)));
  const j = Math.min(heights.length - 2, Math.max(0, Math.floor(row)));
  const along = line => line[i] + (line[i + 1] - line[i]) * (column - i);
  const above = along(heights[j]);
  return above + (along(heights[j + 1]) - above) * (row - j);
}
/** How deep the rock's rim lies in the hillside, and how far down its sides go on under it. */
const RIM = .7;
const ROOT = 2.5;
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
  const { x, routeClearance } = station.profile[column];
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
    point: [x, groundAt(x, z) - .3 - (RIM - .3) * (1 - envelope) + uplift, z],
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
  const rim = [];
  let previous = strip(stations[0]);
  rim.push(previous.toReversed());
  for (const station of stations.slice(1)) {
    const next = strip(station);
    for (let i = 0; i < next.length - 1; i++) {
      addRock(out, [previous[i], next[i], next[i + 1], previous[i + 1]]);
    }
    rim.push([previous[0], next[0]], [next.at(-1), previous.at(-1)]);
    previous = next;
  }
  rim.push(previous);
  for (const edge of rim) addRoot(out, edge);
}

/** The rock's sides under the hillside, for the coarser ground drawn round it from afar. */
function addRoot(out, edge) {
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i + 1].point, b = edge[i].point;
    const down = ([x, y, z]) => [x, y - ROOT, z];
    const points = [a, b, down(b), down(a)];
    out.addQuad('weathered', 'metric:uv', points, normalFor(points[0], points[1], points[3]),
      points.map(([x, y, along]) => [along + x, y]), palette.soil);
  }
}

export const buildSkyline = outward(out => buildWall(out, 0), { ground: ['weathered'] });
export const buildDistrict = outward(out => buildWall(out, 1), { ground: ['weathered'] });
export const buildStreet = outward(out => buildWall(out, 2), { ground: ['weathered'] });
export const buildCloseup = outward(out => buildWall(out, 3), { ground: ['weathered'] });
export const buildMaster = buildCloseup;
